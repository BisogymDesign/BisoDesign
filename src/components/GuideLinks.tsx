import Link from "next/link";
import { guides } from "@/data/guides";

/** List of helpful guides, used at the foot of the service pages and of each guide. */
export default function GuideLinks({ slugs, title = "Helpful guides" }: { slugs: string[]; title?: string }) {
  const list = slugs.map((s) => guides.find((g) => g.slug === s)).filter((g): g is (typeof guides)[number] => Boolean(g));
  return (
    <section>
      <h2 className="font-heading text-2xl font-bold md:text-3xl">{title}</h2>
      <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
        {list.map((g) => (
          <li key={g.slug}>
            <Link href={`/guides/${g.slug}`} className="group grid gap-1 py-5 md:grid-cols-[20rem_1fr] md:gap-8">
              <span className="font-heading text-lg font-bold transition-colors group-hover:text-flare-cyan">{g.short}</span>
              <span className="text-muted">{g.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
