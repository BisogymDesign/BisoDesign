import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import SiteCheck from "@/components/SiteCheck";
import ScrollReveal from "@/components/ScrollReveal";
import FaqAccordion from "@/components/FaqAccordion";

export const metadata: Metadata = {
  title: { absolute: "Free Website Health Check UK, instant results | BisoDesign" },
  description:
    "Check any website free in about ten seconds. See whether customers can find it on Google, use it on a phone and trust it, with every problem explained in plain English.",
  alternates: { canonical: "/free-website-check" },
};

const LOOKS_AT = [
  { title: "Found on Google", items: ["Whether Google is allowed to show the page", "The title and description people see in search", "Headings, sitemap and business details"] },
  { title: "Easy to contact", items: ["Whether it's set up for phones", "Tap-to-call, WhatsApp and enquiry forms", "Descriptions for people using screen readers"] },
  { title: "Speed", items: ["How quickly the server answers", "How heavy the page is", "How many files a phone has to fetch"] },
  { title: "Safety & upkeep", items: ["The padlock and secure redirects", "Anything loaded insecurely", "Signs that nobody is looking after it"] },
];

const NEXT = [
  { range: "88–100", title: "In good shape", text: "Keep doing what you're doing. A care plan makes sure it stays that way.", href: "/website-care-plans", link: "Website care plans" },
  { range: "60–87", title: "Worth fixing", text: "No need for a new site. Work through the list, or let a care plan do it month by month.", href: "/website-care-plans", link: "Website care plans" },
  { range: "Below 60", title: "Time to compare costs", text: "Rebuilding is often better value than repairing this many things, and your rankings can come with you.", href: "/website-redesign", link: "Website redesign" },
];

const FAQ = [
  { id: "wc-free", question: "Is the website check really free?", answer: "Yes. There's no sign-up and no email needed. If you'd like help with what it finds, you can ask me, but you don't have to." },
  { id: "wc-save", question: "Do you keep the address I type in?", answer: "No. The check reads the public page once, shows you the result and forgets it. If you choose to send me a message about the result, I'll see what you send." },
  {
    id: "wc-accurate",
    question: "How accurate is it?",
    answer:
      "It's good at finding common technical problems on the page you enter. It can't judge design, wording, or how easy the site is to use, and some websites block automatic checks. For a proper opinion, ask me to look by hand. That's free too.",
  },
  {
    id: "wc-google",
    question: "Will fixing these things put me at the top of Google?",
    answer:
      "Nobody can promise that. Fixing them removes obstacles, so Google can understand your pages and visitors are less likely to leave. Ranking also depends on your competition, your content and how many other sites link to you.",
  },
];

export default function FreeWebsiteCheckPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Free website health check",
      url: `${SITE_URL}/free-website-check`,
      description: metadata.description,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: 0, priceCurrency: "GBP" },
      provider: { "@id": `${SITE_URL}/#business` },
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

      <h1 className="max-w-3xl font-heading text-4xl font-extrabold leading-tight md:text-6xl">
        Free website <span className="text-gradient">health check</span>
      </h1>
      <p className="mb-8 mt-5 max-w-2xl text-muted md:text-lg">
        Type your web address and see in about ten seconds whether customers can find you, reach you and trust your site. No
        email, no sign-up.
      </p>
      <SiteCheck />

      <ScrollReveal className="mt-28">
        <h2 className="font-heading text-3xl font-bold md:text-4xl">What it looks at</h2>
        <div className="mt-8 grid gap-x-10 gap-y-8 border-t border-white/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {LOOKS_AT.map((g) => (
            <div key={g.title}>
              <h3 className="font-heading text-lg font-bold">{g.title}</h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
                {g.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </ScrollReveal>

      <ScrollReveal className="mt-24">
        <h2 className="font-heading text-3xl font-bold md:text-4xl">What to do with your score</h2>
        <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
          {NEXT.map((n) => (
            <div key={n.range} className="grid gap-2 py-6 md:grid-cols-[9rem_14rem_1fr_auto] md:items-center md:gap-8">
              <p className="font-heading text-2xl font-extrabold tabular-nums">{n.range}</p>
              <p className="font-heading text-lg font-bold">{n.title}</p>
              <p className="text-muted">{n.text}</p>
              <Link href={n.href} className="whitespace-nowrap font-semibold text-flare-cyan underline-offset-4 hover:underline">
                {n.link}
              </Link>
            </div>
          ))}
        </div>
      </ScrollReveal>

      <ScrollReveal className="mt-24">
        <h2 className="font-heading text-3xl font-bold md:text-4xl">Questions about the check</h2>
      </ScrollReveal>
      <div className="mt-8 max-w-3xl">
        <FaqAccordion items={FAQ} />
      </div>
    </div>
  );
}
