import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { getGuide, guides } from "@/data/guides";
import GuideChecklist from "@/components/GuideChecklist";
import GuideLinks from "@/components/GuideLinks";
import SiteCheckForm from "@/components/SiteCheckForm";

type Params = { params: { slug: string } };

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export function generateMetadata({ params }: Params): Metadata {
  const g = getGuide(params.slug);
  if (!g) return {};
  return {
    title: { absolute: g.metaTitle },
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { type: "article", title: g.title, description: g.description, url: `${SITE_URL}/guides/${g.slug}` },
  };
}

const SERVICE = {
  redesign: { href: "/website-redesign", title: "Would you rather hand this over?", text: "I redesign websites for UK businesses, with your Google rankings protected. Fixed prices from £395.", cta: "See website redesign" },
  care: { href: "/website-care-plans", title: "Would you rather hand this over?", text: "I look after websites for UK businesses from £29 a month, with no long contract.", cta: "See website care plans" },
} as const;

export default function GuidePage({ params }: Params) {
  const g = getGuide(params.slug);
  if (!g) notFound();
  const service = SERVICE[g.service];
  const url = `${SITE_URL}/guides/${g.slug}`;
  const updated = new Date(`${g.updated}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: g.title,
      description: g.description,
      datePublished: g.updated,
      dateModified: g.updated,
      mainEntityOfPage: url,
      author: { "@id": `${SITE_URL}/#business` },
      publisher: { "@id": `${SITE_URL}/#business` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
        { "@type": "ListItem", position: 3, name: g.short, item: url },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <article className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/guides" className="underline-offset-4 hover:text-ink hover:underline">
            Guides
          </Link>
        </nav>
        <h1 className="mt-4 text-balance font-heading text-4xl font-extrabold leading-[1.1] md:text-5xl">{g.title}</h1>
        <p className="mt-6 text-lg leading-relaxed text-ink/90">{g.intro}</p>
        <p className="mt-4 text-sm text-muted">
          <time dateTime={g.updated}>Updated {updated}</time>
        </p>

        <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-y border-white/10 py-4 text-sm">
          {g.sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="text-muted underline-offset-4 hover:text-ink hover:underline">
              {s.heading}
            </a>
          ))}
        </nav>

        {g.sections.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-28 pt-12">
            <h2 className="font-heading text-2xl font-bold md:text-3xl">{s.heading}</h2>
            {s.blocks.map((b, i) => {
              if ("p" in b)
                return (
                  <p key={i} className="mt-4 text-lg leading-relaxed text-ink/90">
                    {b.p}
                  </p>
                );
              if ("checklist" in b) return <GuideChecklist key={i} id={`${g.slug}-${s.id}`} items={b.checklist} />;
              if ("list" in b)
                return (
                  <ul key={i} className="mt-5 space-y-4">
                    {b.list.map((item) => {
                      const cut = item.indexOf(". ");
                      const lead = cut > 0 && cut < 70 ? item.slice(0, cut + 1) : null;
                      return (
                        <li key={item} className="border-l-2 border-flare-violet/60 pl-5 leading-relaxed text-ink/85">
                          {lead ? (
                            <>
                              <strong className="text-ink">{lead}</strong>
                              {item.slice(cut + 1)}
                            </>
                          ) : (
                            item
                          )}
                        </li>
                      );
                    })}
                  </ul>
                );
              return (
                <div key={i} className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[30rem] text-left">
                    <thead>
                      <tr className="border-b border-white/20 text-sm text-muted">
                        {b.table.head.map((h) => (
                          <th key={h} scope="col" className="py-3 pr-6 font-medium">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {b.table.rows.map((r) => (
                        <tr key={r[0]} className="border-b border-white/10 align-top">
                          <th scope="row" className="py-4 pr-6 font-heading font-bold">
                            {r[0]}
                          </th>
                          <td className="py-4 pr-6 font-heading font-bold tabular-nums">{r[1]}</td>
                          <td className="py-4 leading-relaxed text-ink/85">{r[2]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })}
          </section>
        ))}

        <aside className="mt-16 rounded-3xl border border-white/10 bg-[#0d0b13]/90 p-7 md:p-10">
          <h2 className="font-heading text-2xl font-bold">{service.title}</h2>
          <p className="mt-2 text-ink/85">{service.text}</p>
          <Link href={service.href} className="btn-primary mt-5">
            {service.cta}
          </Link>
          <div className="mt-8 border-t border-white/10 pt-7">
            <p className="mb-4 font-semibold">Or check your website now, free</p>
            <SiteCheckForm id="guide-check" />
          </div>
        </aside>

        <div className="mt-16">
          <GuideLinks title="More guides" slugs={guides.filter((x) => x.slug !== g.slug).map((x) => x.slug)} />
        </div>
      </article>
    </div>
  );
}
