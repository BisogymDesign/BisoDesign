import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { carePlans } from "@/data/care";
import ScrollReveal from "@/components/ScrollReveal";
import PricingCard from "@/components/PricingCard";
import FaqAccordion from "@/components/FaqAccordion";
import SiteCheckStrip from "@/components/SiteCheckStrip";
import GuideLinks from "@/components/GuideLinks";

export const metadata: Metadata = {
  // kept under 60 characters so Google shows all of it
  title: { absolute: "Website Maintenance & Care Plans UK, £29/mo | BisoDesign" },
  description:
    "Website maintenance packages for UK businesses: backups, security updates, uptime monitoring, monthly changes and plain-English Google reports. Three care plans with fixed monthly prices from £29, looked after remotely anywhere in the UK.",
  alternates: { canonical: "/website-care-plans" },
};

const INCLUDED = [
  { icon: "💾", title: "Backups", text: "Your site and content backed up, so nothing is ever lost." },
  { icon: "🛡️", title: "Security updates", text: "Software kept up to date and vulnerabilities patched." },
  { icon: "📡", title: "Uptime monitoring", text: "If your site goes down, I know within minutes — usually before you do." },
  { icon: "⚡", title: "Speed checks", text: "Pages kept fast on phones, where most of your customers are." },
  { icon: "📝", title: "Content changes", text: "New prices, photos, opening hours or a new offer — just send a message." },
  { icon: "📬", title: "Form testing", text: "Contact and quote forms checked so no enquiry silently goes missing." },
  { icon: "📈", title: "Google reports", text: "What people searched, how many found you, and what to improve next." },
  { icon: "🔔", title: "Renewal reminders", text: "Domain and SSL renewals tracked so nothing expires by surprise." },
];

const WITHOUT = [
  "A broken contact form loses enquiries for weeks before anyone notices",
  "Old prices and opening hours confuse customers",
  "Out-of-date software leaves the door open to hackers",
  "Every small change means chasing someone and paying ad hoc",
];
const WITH = [
  "Forms, speed and uptime checked every month",
  "Changes done quickly — just message what you need",
  "Security handled quietly in the background",
  "One fixed monthly price, no surprise invoices",
];

/** Plan comparison — rows are the questions people actually compare maintenance packages on. */
const COMPARE: { row: string; cells: (string | boolean)[] }[] = [
  { row: "Backups", cells: [true, true, true] },
  { row: "Security & software updates", cells: [true, true, true] },
  { row: "Uptime monitoring & alerts", cells: [true, true, true] },
  { row: "Monthly health check (speed, forms, links)", cells: [true, true, true] },
  { row: "Changes included each month", cells: ["30 min", "2 hours", "4 hours"] },
  { row: "Plain-English Google report", cells: [false, true, true] },
  { row: "Ongoing SEO improvements", cells: [false, true, true] },
  { row: "Support response", cells: ["Normal", "Same working day", "Same working day"] },
  { row: "Automations monitored", cells: [false, false, true] },
  { row: "New page every quarter", cells: [false, false, true] },
  { row: "Quarterly strategy call", cells: [false, false, true] },
];

const FAQ = [
  {
    id: "cp-cost",
    question: "How much does website maintenance cost?",
    answer:
      "My website maintenance packages are £29, £59 or £99 a month. Essential covers backups, security, monitoring and small changes; Growth adds up to 2 hours of changes, SEO improvements and a monthly Google report; Partner adds 4 hours, automation monitoring and a new page every quarter.",
  },
  {
    id: "cp-what",
    question: "What is a website care plan?",
    answer:
      "A fixed monthly fee that covers everything needed to keep your website safe, fast and up to date: backups, security updates, monitoring, testing and a set amount of changes each month — so you never have to think about it.",
  },
  {
    id: "cp-new",
    question: "Do I need a care plan if my website is new?",
    answer:
      "A new site still needs updates, backups and the odd change — and the first months after launch are when you'll want tweaks most. A care plan keeps it improving instead of slowly going out of date.",
  },
  {
    id: "cp-other",
    question: "Can you look after a website you didn't build?",
    answer:
      "Often, yes. I'll start with a free health check to see how your site is built and what state it's in, then tell you honestly whether a care plan makes sense — or whether a redesign would save you money long term.",
  },
  {
    id: "cp-small",
    question: "What counts as a change?",
    answer:
      "Things like updating text, prices, photos, opening hours, adding a team member, a new offer banner or a blog post. Bigger work — like a brand-new section or feature — is quoted separately at a fixed price, before it starts.",
  },
  {
    id: "cp-hours",
    question: "What if I need more time in a month?",
    answer: "No problem — extra work is quoted upfront at a fixed price, so there are never surprise invoices. Included time is per month and doesn't roll over.",
  },
  {
    id: "cp-contract",
    question: "Is there a long contract?",
    answer: "No. Care plans are monthly — you can change plan or cancel with 30 days' notice.",
  },
  {
    id: "cp-where",
    question: "Do you work with businesses outside my area?",
    answer:
      "Yes. Care plans are delivered remotely, so it doesn't matter whether you're in Wales, Devon, Cheltenham or Scotland — you get the same service by email, WhatsApp and video call.",
  },
];

export default function WebsiteCarePlansPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Website care plans",
      serviceType: "Website maintenance",
      description: metadata.description,
      url: `${SITE_URL}/website-care-plans`,
      provider: { "@id": `${SITE_URL}/#business` },
      areaServed: { "@type": "Country", name: "United Kingdom" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Website care plans",
        itemListElement: carePlans.map((p) => ({
          "@type": "Offer",
          name: `${p.name} care plan`,
          description: p.tagline,
          priceSpecification: { "@type": "UnitPriceSpecification", price: p.monthly, priceCurrency: "GBP", unitText: "MONTH" },
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* Hero */}
      <ScrollReveal>
        <p className="hud-label">Website care plans & maintenance · UK-wide</p>
        <h1 className="mt-4 max-w-4xl font-heading text-4xl font-extrabold leading-tight md:text-6xl">
          Website care plans: your site kept <span className="text-gradient">safe, fast and up to date</span>.
        </h1>
        <p className="mt-6 max-w-2xl text-muted md:text-lg">
          You&apos;ve got a business to run. With a simple website maintenance package — one fixed monthly fee — I look
          after your site: backups, security, monitoring and the changes you need, so it keeps working for you and you
          never have to think about it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#plans" className="btn-primary">
            Choose a plan
          </a>
          <Link href="/free-website-check" className="btn-ghost">
            Free website health check
          </Link>
        </div>
        <p className="mt-5 font-label text-xs uppercase tracking-[0.16em] text-muted">From £29/month · No long contract · Remote care anywhere in the UK</p>
      </ScrollReveal>

      <ScrollReveal className="mt-20">
        <SiteCheckStrip id="care-check" title="How is your website doing today?" text="Check it free in about ten seconds and see what a care plan would fix first." />
      </ScrollReveal>

      {/* Included */}
      <ScrollReveal className="mt-24">
        <p className="hud-label">What&apos;s looked after</p>
        <h2 className="mt-3 font-heading text-3xl font-bold md:text-4xl">Everything your website needs, every month</h2>
      </ScrollReveal>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {INCLUDED.map((x, i) => (
          <ScrollReveal key={x.title} delay={(i % 4) * 0.05} className="h-full">
            <div className="glass neon h-full rounded-2xl p-6">
              <span className="text-3xl">{x.icon}</span>
              <h3 className="mt-4 font-heading text-base font-bold">{x.title}</h3>
              <p className="mt-2 text-sm text-muted">{x.text}</p>
            </div>
          </ScrollReveal>
        ))}
      </div>

      {/* Plans */}
      <div id="plans" className="scroll-mt-28">
        <ScrollReveal className="mt-28">
          <p className="hud-label">Plans & prices</p>
          <h2 className="mt-3 font-heading text-3xl font-bold md:text-4xl">Pick the level of care you need</h2>
          <p className="mt-4 max-w-2xl text-muted">Fixed monthly prices. Change plan or cancel with 30 days&apos; notice.</p>
        </ScrollReveal>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {carePlans.map((plan, i) => (
            <ScrollReveal key={plan.id} delay={i * 0.08} className="h-full">
              <PricingCard pkg={plan} href={plan.href} cta={`Choose ${plan.name}`} />
            </ScrollReveal>
          ))}
        </div>
      </div>

      {/* Comparison table */}
      <ScrollReveal className="mt-20">
        <p className="hud-label">Side by side</p>
        <h2 className="mt-3 font-heading text-3xl font-bold md:text-4xl">Website maintenance packages compared</h2>
      </ScrollReveal>
      <ScrollReveal className="mt-8">
        <div className="glass neon overflow-x-auto overflow-y-hidden rounded-3xl">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="p-4 font-label text-xs uppercase tracking-[0.16em] text-muted">What&apos;s included</th>
                {carePlans.map((p) => (
                  <th key={p.id} className={`p-4 text-center ${p.highlighted ? "bg-white/[0.04]" : ""}`}>
                    <span className="block font-heading text-base font-bold">{p.name}</span>
                    <span className="block font-heading text-lg font-extrabold text-gradient">£{p.monthly}/mo</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((r) => (
                <tr key={r.row} className="border-b border-white/5 last:border-0">
                  <td className="p-4 text-ink/90">{r.row}</td>
                  {r.cells.map((c, i) => (
                    <td key={i} className={`p-4 text-center ${carePlans[i].highlighted ? "bg-white/[0.04]" : ""}`}>
                      {c === true ? (
                        <span className="text-flare-cyan" aria-label="Included">✓</span>
                      ) : c === false ? (
                        <span className="text-muted/50" aria-label="Not included">—</span>
                      ) : (
                        <span className="font-semibold">{c}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ScrollReveal>

      {/* Example monthly report */}
      <ScrollReveal className="mt-20">
        <div className="grid items-center gap-10 md:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="hud-label">Every month, in your inbox</p>
            <h2 className="mt-3 font-heading text-3xl font-bold">You always know what was done</h2>
            <p className="mt-4 text-muted">
              No vague invoices. Each month you get a short, plain-English report: what was checked, what was changed,
              and how your website is doing on Google — with one or two suggestions for what would help most next.
            </p>
          </div>
          <div className="glass neon neon-on rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <p className="font-heading text-lg font-bold">Care report · November</p>
              <span className="chip">Example</span>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                ["Uptime", "100%"],
                ["Forms tested", "4/4"],
                ["Changes done", "5"],
              ].map(([l, v]) => (
                <div key={l} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <p className="text-xs text-muted">{l}</p>
                  <p className="font-heading text-xl font-extrabold text-gradient">{v}</p>
                </div>
              ))}
            </div>
            <ul className="mt-5 space-y-2.5 text-sm">
              {[
                ["✓", "Security updates applied, backups verified"],
                ["✓", "Winter prices and Christmas opening hours published"],
                ["✓", "Contact and quote forms tested end to end"],
                ["↗", "Google: more people found you for “emergency plumber” this month"],
                ["→", "Next: add a page for the town you get most calls from"],
              ].map(([icon, text]) => (
                <li key={text} className="flex gap-3">
                  <span className="w-4 flex-none text-flare-cyan">{icon}</span>
                  <span className="text-ink/90">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ScrollReveal>

      {/* Without vs with */}
      <ScrollReveal className="mt-28">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass rounded-3xl p-8">
            <p className="font-label text-xs uppercase tracking-[0.2em] text-muted">Without a care plan</p>
            <ul className="mt-5 space-y-4">
              {WITHOUT.map((t) => (
                <li key={t} className="flex items-start gap-3 text-muted">
                  <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full border border-white/15 text-xs">✕</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="glass neon neon-on rounded-3xl p-8">
            <p className="hud-label">With a BisoDesign care plan</p>
            <ul className="mt-5 space-y-4">
              {WITH.map((t) => (
                <li key={t} className="flex items-start gap-3 text-ink/90">
                  <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-flare-gradient text-xs font-bold text-night">✓</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ScrollReveal>

      {/* UK-wide */}
      <ScrollReveal className="mt-28">
        <div className="glass neon hud rounded-3xl p-8 md:p-12">
          <p className="hud-label">Remote care, wherever you are</p>
          <h2 className="mt-3 font-heading text-3xl font-bold">Looking after websites across the UK</h2>
          <p className="mt-4 max-w-3xl text-muted">
            Website care doesn&apos;t need a visit. Whether your business is in Wales, Devon, Cheltenham, London or the
            Highlands, everything happens online — changes by email or WhatsApp, a monthly report in your inbox, and a
            video call whenever you&apos;d like to talk things through.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["England", "Wales", "Scotland", "Northern Ireland"].map((r) => (
              <span key={r} className="chip">
                📍 {r}
              </span>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* Redesign link */}
      <ScrollReveal className="mt-10">
        <Link href="/website-redesign" className="glass neon group flex flex-col items-start justify-between gap-4 rounded-2xl p-6 md:flex-row md:items-center">
          <div>
            <p className="hud-label">Site too old to look after?</p>
            <p className="mt-2 font-heading text-lg font-bold">A redesign can cost less than patching an old site for years.</p>
          </div>
          <span className="btn-ghost whitespace-nowrap">Website redesign →</span>
        </Link>
      </ScrollReveal>

      {/* FAQ */}
      <ScrollReveal className="mt-28">
        <p className="hud-label">Questions</p>
        <h2 className="mt-3 font-heading text-3xl font-bold md:text-4xl">Website care plan FAQ</h2>
      </ScrollReveal>
      <div className="mt-10 max-w-3xl">
        <FaqAccordion items={FAQ} />
      </div>

      <ScrollReveal className="mt-24">
        <GuideLinks slugs={["website-maintenance-checklist", "website-maintenance-cost"]} />
      </ScrollReveal>

      {/* CTA */}
      <ScrollReveal className="mt-24">
        <div className="glass neon neon-on hud relative overflow-hidden rounded-3xl p-10 text-center">
          <div className="ambient-grid absolute inset-0 opacity-60" aria-hidden />
          <div className="relative">
            <h2 className="font-heading text-2xl font-bold md:text-3xl">Not sure which plan fits?</h2>
            <p className="mx-auto mt-3 max-w-md text-muted">
              Start with a free health check. I&apos;ll look at your site and recommend the simplest plan that covers what you
              need — even if that&apos;s the smallest one.
            </p>
            <Link href="/free-website-check" className="btn-primary mt-8">
              Get my free health check
            </Link>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
