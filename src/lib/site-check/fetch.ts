import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import zlib from "node:zlib";
import { SiteCheckError } from "./types";

/**
 * Fetches a public web page that a visitor typed in.
 *
 * Because the address comes from a stranger, this must never be usable to reach anything that
 * isn't the public internet: the IP is validated at connection time (so a hostname can't change
 * its answer between the check and the request), on every redirect, on standard ports only.
 */

const blocked = new net.BlockList();
for (const [ip, bits] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as [string, number][]) {
  blocked.addSubnet(ip, bits, "ipv4");
}
// IPv6: only global unicast is allowed, minus documentation and tunnelling ranges.
const globalV6 = new net.BlockList();
globalV6.addSubnet("2000::", 3, "ipv6");
blocked.addSubnet("2001:db8::", 32, "ipv6");
blocked.addSubnet("2001::", 32, "ipv6");
blocked.addSubnet("2002::", 16, "ipv6");

export function isPublicIp(ip: string): boolean {
  const family = net.isIP(ip);
  if (family === 4) return !blocked.check(ip, "ipv4");
  if (family === 6) return globalV6.check(ip, "ipv6") && !blocked.check(ip, "ipv6");
  return false;
}

const PRIVATE_SUFFIX = /\.(local|localhost|internal|intranet|lan|home|corp|private|arpa|test|invalid|onion)$/i;

/** Turns what a visitor typed into a safe URL, or throws. */
export function normaliseUrl(input: string): URL {
  const raw = input.trim();
  const bad = () => new SiteCheckError("invalid", "That doesn't look like a website address. Try something like yourbusiness.co.uk.");
  if (!raw || raw.length > 300 || /\s/.test(raw)) throw bad();
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw bad();
  }
  assertAllowed(url);
  url.hash = "";
  url.search = "";
  return url;
}

function assertAllowed(url: URL) {
  const host = url.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "");
  const ok =
    (url.protocol === "https:" || url.protocol === "http:") &&
    !url.username &&
    !url.password &&
    url.port === "" &&
    host.includes(".") &&
    net.isIP(host) === 0 &&
    !PRIVATE_SUFFIX.test(host);
  if (!ok) throw new SiteCheckError("invalid", "That doesn't look like a public website address. Try something like yourbusiness.co.uk.");
}

const guardedLookup: net.LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { all: true }, (err, addresses) => {
    if (err) return callback(err, "", 0);
    if (!addresses.length || addresses.some((a) => !isPublicIp(a.address))) {
      const e: NodeJS.ErrnoException = new Error("Address is not public");
      e.code = "EBLOCKED";
      return callback(e, "", 0);
    }
    if ((options as dns.LookupOptions).all) {
      (callback as unknown as (e: null, a: dns.LookupAddress[]) => void)(null, addresses);
    } else {
      callback(null, addresses[0].address, addresses[0].family);
    }
  });
};

export type Fetched = {
  url: URL;
  status: number;
  headers: http.IncomingHttpHeaders;
  body: string;
  /** Decoded size that was read, in bytes. */
  bytes: number;
  /** Time until the server started answering, in ms (last hop). */
  ttfb: number;
};

const UA = "Mozilla/5.0 (compatible; BisoDesignSiteCheck/1.0; +https://www.bisodesign.co.uk/free-website-check)";

function once(url: URL, signal: AbortSignal, maxBytes: number): Promise<Fetched> {
  assertAllowed(url);
  return new Promise((resolve, reject) => {
    const started = performance.now();
    const lib = url.protocol === "https:" ? https : http;
    const req = lib.request(
      url,
      {
        method: "GET",
        agent: false,
        lookup: guardedLookup,
        signal,
        headers: {
          "user-agent": UA,
          accept: "text/html,application/xhtml+xml,*/*;q=0.5",
          "accept-language": "en-GB,en;q=0.8",
          "accept-encoding": "gzip, deflate, br",
        },
      },
      (res) => {
        const ttfb = performance.now() - started;
        const done = (body: Buffer) =>
          resolve({ url, status: res.statusCode ?? 0, headers: res.headers, body: body.toString("utf8"), bytes: body.length, ttfb });
        if (maxBytes === 0) {
          res.destroy();
          return done(Buffer.alloc(0));
        }
        const enc = String(res.headers["content-encoding"] ?? "").toLowerCase();
        const stream =
          enc === "gzip" || enc === "x-gzip"
            ? res.pipe(zlib.createGunzip())
            : enc === "br"
              ? res.pipe(zlib.createBrotliDecompress())
              : enc === "deflate"
                ? res.pipe(zlib.createInflate())
                : res;
        const chunks: Buffer[] = [];
        let size = 0;
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          done(Buffer.concat(chunks).subarray(0, maxBytes));
        };
        stream.on("data", (c: Buffer) => {
          if (finished) return;
          chunks.push(c);
          size += c.length;
          if (size >= maxBytes) {
            finish();
            res.destroy();
          }
        });
        stream.on("end", finish);
        const fail = (e: Error) => {
          if (!finished) reject(e);
        };
        stream.on("error", fail);
        res.on("error", fail);
      }
    );
    req.on("error", reject);
    req.end();
  });
}

/** GET with manual, re-validated redirects. */
export async function safeGet(
  start: URL,
  { timeout = 9000, maxBytes = 1_200_000, redirects = 5 }: { timeout?: number; maxBytes?: number; redirects?: number } = {}
): Promise<Fetched> {
  const signal = AbortSignal.timeout(timeout);
  let url = start;
  for (let hop = 0; ; hop++) {
    const res = await once(url, signal, maxBytes);
    const location = res.headers.location;
    if (res.status >= 300 && res.status < 400 && location && hop < redirects) {
      url = new URL(location, url);
      continue;
    }
    return res;
  }
}

const TLS_ERRORS = /^(CERT_|ERR_TLS|DEPTH_ZERO|SELF_SIGNED|UNABLE_TO_|EPROTO|ERR_SSL)/;

export const errorCode = (e: unknown) => String((e as NodeJS.ErrnoException)?.code ?? (e as Error)?.name ?? "");
export const isTlsError = (e: unknown) => TLS_ERRORS.test(errorCode(e));
export const isTimeout = (e: unknown) => /^(TimeoutError|AbortError|ABORT_ERR|ETIMEDOUT|23|20)$/.test(errorCode(e));
