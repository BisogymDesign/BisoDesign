import type { Check, CheckGroup, CheckStatus, SiteReport } from "./types";
import { GROUP_LABELS } from "./types";

/**
 * Reads one page's HTML and turns it into plain-English findings.
 * Tag patterns use [^<>] so a hostile page can't make them slow.
 */

export type PageFacts = {
  url: string;
  host: string;
  html: string;
  bytes: number;
  ttfb: number;
  headers: Record<string, string | string[] | undefined>;
  https: "ok" | "broken" | "none";
  /** Does http:// send people to https://? null = couldn't tell. */
  httpRedirects: boolean | null;
  sitemap: boolean | null;
  now?: Date;
};

/** Removes every <tag>…</tag> block in one linear pass. */
function stripBlocks(html: string, open: string, close: string): string {
  const lower = html.toLowerCase();
  let out = "";
  let i = 0;
  for (;;) {
    const a = lower.indexOf(open, i);
    if (a < 0) return out + html.slice(i);
    out += html.slice(i, a) + " ";
    const b = lower.indexOf(close, a + open.length);
    if (b < 0) return out;
    i = b + close.length;
  }
}

const tags = (html: string, name: string) => html.match(new RegExp(`<${name}\\b[^<>]{0,4000}>`, "gi")) ?? [];

function attr(tag: string, name: string): string | null {
  const m = new RegExp(`[\\s"']${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, "i").exec(tag);
  return m ? (m[1] ?? m[2] ?? m[3] ?? "") : null;
}

const decode = (s: string) =>
  s
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&copy;|&#169;/gi, "©")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;|&rsquo;/gi, "'")
    .replace(/&[a-z]+;|&#x?[0-9a-f]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function analyse(f: PageFacts): SiteReport {
  const noComments = stripBlocks(f.html, "<!--", "-->");
  const markup = stripBlocks(stripBlocks(noComments, "<script", "</script>"), "<style", "</style>");
  const visible = decode(stripBlocks(stripBlocks(markup, "<noscript", "</noscript>"), "<svg", "</svg>").replace(/<[^<>]*>/g, " "));
  const bodyText = visible;

  const metas = tags(markup, "meta");
  const meta = (key: string) => {
    const t = metas.find((m) => (attr(m, "name") ?? attr(m, "property") ?? "").toLowerCase() === key);
    return t ? decode(attr(t, "content") ?? "") : null;
  };
  const header = (k: string) => String(f.headers[k] ?? "");
  const scriptTags = tags(noComments, "script");
  const externalScripts = scriptTags.filter((s) => attr(s, "src"));
  const links = tags(markup, "link");
  const anchors = tags(markup, "a").map((a) => (attr(a, "href") ?? "").trim().toLowerCase());
  const images = tags(markup, "img");

  const limited = bodyText.length < 250 && externalScripts.length > 0;

  const checks: Check[] = [];
  const weights: Record<string, number> = {};
  const add = (id: string, group: CheckGroup, weight: number, status: CheckStatus, title: string, detail: string) => {
    checks.push({ id, group, status, title, detail });
    weights[id] = weight;
  };

  // ── Google ──
  const noindex = /noindex/i.test(`${meta("robots") ?? ""} ${meta("googlebot") ?? ""} ${header("x-robots-tag")}`);
  add(
    "indexable",
    "google",
    4,
    noindex ? "fail" : "pass",
    noindex ? "Google is told not to show this page" : "Google is allowed to show this page",
    noindex
      ? "The page carries a “noindex” instruction, often left over from when the site was being built. Until it's removed you won't appear in search."
      : "Nothing on the page blocks search engines."
  );

  const title = decode(/<title\b[^<>]*>([^<]{0,400})/i.exec(markup)?.[1] ?? "");
  const weakTitle = /^(home|homepage|welcome|untitled|index|my site|new page)\b.{0,12}$/i.test(title);
  add(
    "title",
    "google",
    3,
    !title ? "fail" : weakTitle || title.length < 15 || title.length > 70 ? "warn" : "pass",
    !title ? "No page title" : `Page title: “${title.length > 70 ? `${title.slice(0, 67)}…` : title}”`,
    !title
      ? "The title is the blue headline in Google. Without one, Google makes something up."
      : weakTitle || title.length < 15
        ? "It's too vague to win a click. Say what you do and where, like “Emergency Plumber in Leeds”."
        : title.length > 70
          ? "It's long enough that Google will cut it off. Aim for about 60 characters with the important words first."
          : "A clear length for Google's results."
  );

  const desc = meta("description") ?? "";
  add(
    "description",
    "google",
    2,
    !desc ? "fail" : desc.length < 50 || desc.length > 180 ? "warn" : "pass",
    !desc ? "No description for Google" : desc.length < 50 ? "The Google description is very short" : desc.length > 180 ? "The Google description gets cut off" : "Has a description for Google",
    !desc
      ? "This is the sales line under your name in search results. Right now Google picks a random sentence instead."
      : desc.length < 50
        ? "You have room for about 150 characters to say why someone should choose you."
        : desc.length > 180
          ? "Google shows roughly the first 150 characters, so put the best part first."
          : "You control the line people read before they click."
  );

  if (!limited) {
    const h1 = tags(markup, "h1").length;
    add(
      "h1",
      "google",
      2,
      h1 === 1 ? "pass" : "warn",
      h1 === 1 ? "One clear main heading" : h1 === 0 ? "No main heading" : `${h1} competing main headings`,
      h1 === 1 ? "Visitors and Google can tell what the page is about." : "A page should have one main heading (H1) that says exactly what it's about."
    );
  }

  if (f.sitemap !== null) {
    add(
      "sitemap",
      "google",
      1,
      f.sitemap ? "pass" : "warn",
      f.sitemap ? "Has a sitemap" : "No sitemap found",
      f.sitemap ? "Google has a list of your pages." : "A sitemap is the list of pages you hand to Google so it doesn't miss any."
    );
  }

  const structured = /application\/ld\+json/i.test(noComments) || /\bitemscope\b/i.test(markup);
  add(
    "structured",
    "google",
    1,
    structured ? "pass" : "warn",
    structured ? "Business details are labelled for Google" : "Business details aren't labelled for Google",
    structured ? "Structured data helps Google understand who you are." : "Structured data tells Google your name, area and services in a form it can't misread."
  );

  const share = Boolean(meta("og:title") && meta("og:image"));
  add(
    "share",
    "google",
    1,
    share ? "pass" : "warn",
    share ? "Looks good when shared" : "Plain when shared on WhatsApp or Facebook",
    share ? "Links to your site show a title and picture." : "Without sharing tags, your link appears with no picture, so fewer people tap it."
  );

  // ── Contact / phone ──
  const viewport = meta("viewport");
  add(
    "viewport",
    "phone",
    4,
    viewport && /width\s*=/i.test(viewport) ? "pass" : "fail",
    viewport && /width\s*=/i.test(viewport) ? "Set up for phones" : "Not set up for phones",
    viewport && /width\s*=/i.test(viewport)
      ? "The page adapts to small screens."
      : "Phones show a shrunken desktop page that people have to pinch and zoom. Most will leave instead."
  );

  const tel = anchors.some((h) => h.startsWith("tel:"));
  const wa = anchors.some((h) => /wa\.me|api\.whatsapp|whatsapp:/.test(h));
  const mail = anchors.some((h) => h.startsWith("mailto:"));
  const form = tags(markup, "form").some((t) => !/search/i.test(t)) && tags(markup, "textarea").length + tags(markup, "input").length > 0;
  const contactLink = anchors.some((h) => /contact|enquir|inquir|quote|book/.test(h));
  if (!limited) {
    add(
      "tap",
      "phone",
      3,
      tel || wa ? "pass" : "warn",
      tel ? "One tap to call" : wa ? "One tap to WhatsApp" : "No tap-to-call or WhatsApp button",
      tel || wa ? "Someone on their phone can reach you straight away." : "People on a phone want to tap and talk. Making them copy a number loses some of them."
    );
    add(
      "contact",
      "phone",
      3,
      form || contactLink || mail || tel || wa ? "pass" : "fail",
      form ? "Enquiry form on the page" : contactLink || mail || tel || wa ? "There's a way to get in touch" : "No obvious way to get in touch",
      form || contactLink || mail || tel || wa
        ? "Visitors can find how to reach you. It's worth sending yourself a test enquiry every month."
        : "We couldn't find a form, phone link, email or contact page from here."
    );
    if (images.length >= 3) {
      const alt = images.filter((i) => attr(i, "alt") !== null).length;
      const share2 = alt / images.length;
      add(
        "alt",
        "phone",
        1,
        share2 >= 0.8 ? "pass" : "warn",
        share2 >= 0.8 ? "Pictures are described" : `${plural(images.length - alt, "picture")} with no description`,
        share2 >= 0.8 ? "People using screen readers, and Google Images, know what they show." : "Short descriptions help blind visitors and Google understand your photos."
      );
    }
  }
  const lang = attr(tags(markup, "html")[0] ?? "", "lang");
  add(
    "lang",
    "phone",
    1,
    lang ? "pass" : "warn",
    lang ? "Page language is set" : "Page language isn't set",
    lang ? "Browsers and screen readers read it correctly." : "Screen readers may read your English text with the wrong accent."
  );

  // ── Speed ──
  const s = f.ttfb / 1000;
  add(
    "response",
    "speed",
    3,
    s <= 1.2 ? "pass" : s <= 2.5 ? "warn" : "fail",
    `Server answered in ${s < 0.1 ? "under 0.1" : s.toFixed(1)} seconds`,
    s <= 1.2 ? "The page starts loading promptly." : "Nothing can appear until the server answers. Slow hosting or too many plugins are the usual cause."
  );
  const kb = Math.round(f.bytes / 1024);
  add(
    "weight",
    "speed",
    2,
    kb <= 250 ? "pass" : kb <= 600 ? "warn" : "fail",
    `${kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`} of page code`,
    kb <= 250 ? "A sensible size, before pictures." : "That's heavy before a single picture loads. It's typical of page builders."
  );
  const files = externalScripts.length + links.filter((l) => /stylesheet/i.test(attr(l, "rel") ?? "")).length;
  add(
    "files",
    "speed",
    2,
    files <= 25 ? "pass" : files <= 50 ? "warn" : "fail",
    `${plural(files, "script and style file")} to load`,
    files <= 25 ? "Not much standing between a visitor and your content." : "Every file is another thing a phone has to fetch. Unused plugins and trackers add up quickly."
  );
  const compressed = /gzip|br|deflate|zstd/i.test(header("content-encoding"));
  add(
    "compression",
    "speed",
    1,
    compressed || f.bytes < 4000 ? "pass" : "warn",
    compressed || f.bytes < 4000 ? "Pages are compressed" : "Pages aren't compressed",
    compressed || f.bytes < 4000 ? "They travel to visitors in a smaller package." : "A simple server setting would make every page download faster."
  );

  // ── Safety ──
  add(
    "https",
    "safety",
    4,
    f.https === "ok" ? "pass" : "fail",
    f.https === "ok" ? "Secure connection (padlock)" : f.https === "broken" ? "The security certificate is broken" : "No secure connection",
    f.https === "ok" ? "Browsers show your site as safe." : "Browsers warn visitors that your site isn't safe. Many will turn back, and Google prefers secure sites."
  );
  if (f.https === "ok" && f.httpRedirects !== null) {
    add(
      "redirect",
      "safety",
      2,
      f.httpRedirects ? "pass" : "warn",
      f.httpRedirects ? "Old links lead to the secure version" : "The insecure version still opens",
      f.httpRedirects ? "Everyone ends up on the safe address." : "Anyone typing your address the old way lands on an unprotected copy. It should redirect."
    );
  }
  if (f.https === "ok") {
    const insecure = [...images, ...tags(markup, "iframe"), ...tags(markup, "source"), ...externalScripts].filter((t) => /^http:\/\//i.test(attr(t, "src") ?? "")).length;
    add(
      "mixed",
      "safety",
      1,
      insecure ? "warn" : "pass",
      insecure ? `${plural(insecure, "item")} loaded insecurely` : "Everything loads securely",
      insecure ? "Browsers may block these, leaving gaps on your page." : "No insecure pictures or scripts."
    );
  }
  const generator = meta("generator") ?? "";
  const version = /wordpress\s+(\d+(?:\.\d+)+)/i.exec(generator)?.[1];
  if (version) {
    add(
      "version",
      "safety",
      1,
      "warn",
      `Announces it runs WordPress ${version}`,
      "Showing the exact version tells attackers which weaknesses to try. Keep it updated and hide the number."
    );
  }
  const year = (f.now ?? new Date()).getFullYear();
  let latest = 0;
  for (const m of Array.from(visible.matchAll(/(?:©|\bcopyright\b)[^0-9]{0,30}((?:19|20)\d{2})(?:\s?[-–—]\s?((?:19|20)\d{2}))?/gi))) {
    latest = Math.max(latest, Number(m[1]), Number(m[2] ?? 0));
  }
  if (latest) {
    add(
      "copyright",
      "safety",
      1,
      latest >= year - 1 ? "pass" : "warn",
      latest >= year - 1 ? "Looks looked-after" : `The footer still says ${latest}`,
      latest >= year - 1 ? "The footer date is current." : "Small, but it makes customers wonder whether you're still trading."
    );
  }

  const value: Record<CheckStatus, number> = { pass: 1, warn: 0.45, fail: 0 };
  const scoreOf = (list: Check[]) => {
    const total = list.reduce((n, c) => n + weights[c.id], 0);
    return total ? Math.round((list.reduce((n, c) => n + weights[c.id] * value[c.status], 0) / total) * 100) : 100;
  };
  const score = scoreOf(checks);
  const groups = (Object.keys(GROUP_LABELS) as CheckGroup[]).map((id) => ({
    id,
    label: GROUP_LABELS[id],
    score: scoreOf(checks.filter((c) => c.group === id)),
  }));

  const lowerHtml = f.html.toLowerCase();
  const platform = /wp-content|wp-includes/.test(lowerHtml)
    ? "WordPress"
    : /static\.wixstatic\.com|wix\.com website builder/.test(lowerHtml)
      ? "Wix"
      : /static1\.squarespace\.com|squarespace-cdn/.test(lowerHtml)
        ? "Squarespace"
        : /cdn\.shopify\.com/.test(lowerHtml)
          ? "Shopify"
          : /data-wf-site|assets\.website-files\.com/.test(lowerHtml)
            ? "Webflow"
            : /img1\.wsimg\.com/.test(lowerHtml)
              ? "GoDaddy"
              : null;

  const notForPhones = checks.some((c) => c.id === "viewport" && c.status === "fail");
  return {
    url: f.url,
    host: f.host.replace(/^www\./, ""),
    score,
    groups,
    checks,
    platform,
    limited,
    verdict: notForPhones || score < 60 ? "redesign" : score < 88 ? "fix" : "healthy",
  };
}
