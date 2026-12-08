import { analyse } from "./analyse";
import { errorCode, isTimeout, isTlsError, normaliseUrl, safeGet, type Fetched } from "./fetch";
import { SiteCheckError, type SiteReport } from "./types";

/** Checks one public web page and reports on it. Nothing is stored. */
export async function checkSite(input: string): Promise<SiteReport> {
  const start = normaliseUrl(input);
  const secure = new URL(start);
  secure.protocol = "https:";
  const plain = new URL(start);
  plain.protocol = "http:";

  let page: Fetched;
  let https: "ok" | "broken" | "none" = "ok";
  try {
    page = await safeGet(secure);
    if (page.url.protocol !== "https:") https = "none";
  } catch (e) {
    if (e instanceof SiteCheckError) throw e;
    const code = errorCode(e);
    if (code === "EBLOCKED") throw new SiteCheckError("invalid", "That isn't a public website address.");
    if (code === "ENOTFOUND" || code === "EAI_AGAIN") {
      throw new SiteCheckError("unreachable", "We couldn't find a website at that address. Check the spelling and try again.");
    }
    https = isTlsError(e) ? "broken" : "none";
    try {
      page = await safeGet(plain, { timeout: 7000 });
      if (page.url.protocol === "https:") throw e;
    } catch (e2) {
      if (e2 instanceof SiteCheckError) throw e2;
      if (isTlsError(e2)) throw new SiteCheckError("unreachable", "The site's security certificate is broken, so browsers (and we) can't open it safely. That needs fixing first.");
      if (isTimeout(e) || isTimeout(e2)) throw new SiteCheckError("timeout", "The site took too long to answer. It may be down or very slow. Try again in a minute.");
      throw new SiteCheckError("unreachable", "The site didn't answer. It may be down, or it may block automated checks.");
    }
  }

  const challenge = /cf-mitigated|just a moment\.\.\.|attention required! \| cloudflare|captcha-delivery/i.test(
    `${Object.keys(page.headers).join(" ")} ${page.body.slice(0, 4000)}`
  );
  if ([401, 403, 405, 406, 429].includes(page.status) || (page.status >= 400 && challenge) || (page.status === 503 && challenge)) {
    throw new SiteCheckError("blocked", "This site blocks automated checks. Send me the address and I'll look at it by hand, free.");
  }
  if (page.status >= 400) {
    throw new SiteCheckError("not-found", `The site answered with an error (${page.status}) instead of a page. Check the address and try again.`);
  }
  if (!/html/i.test(String(page.headers["content-type"] ?? "text/html")) || !/<(html|head|body|title|!doctype)/i.test(page.body.slice(0, 5000))) {
    throw new SiteCheckError("not-a-page", "That address isn't a web page. Try your homepage.");
  }

  const origin = new URL("/", page.url);
  const httpOrigin = new URL(origin);
  httpOrigin.protocol = "http:";
  const [httpRes, robots, sitemap] = await Promise.all([
    https === "ok" ? safeGet(httpOrigin, { timeout: 5000, maxBytes: 0 }).catch(() => null) : null,
    safeGet(new URL("/robots.txt", origin), { timeout: 4000, maxBytes: 60_000 }).catch(() => null),
    safeGet(new URL("/sitemap.xml", origin), { timeout: 4000, maxBytes: 4000 }).catch(() => null),
  ]);

  const inRobots = robots?.status === 200 && /^\s*sitemap\s*:/im.test(robots.body);
  const atDefault = sitemap?.status === 200 && /<(\?xml|urlset|sitemapindex)/i.test(sitemap.body);

  return analyse({
    url: page.url.toString(),
    host: page.url.hostname,
    html: page.body,
    bytes: page.bytes,
    ttfb: page.ttfb,
    headers: page.headers,
    https,
    httpRedirects: httpRes && httpRes.status < 400 ? httpRes.url.protocol === "https:" : null,
    sitemap: robots || sitemap ? Boolean(inRobots || atDefault) : null,
  });
}
