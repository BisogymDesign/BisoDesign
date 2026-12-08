import type { Metadata } from "next";
import GuideLinks from "@/components/GuideLinks";
import SiteCheckForm from "@/components/SiteCheckForm";
import { guides } from "@/data/guides";

export const metadata: Metadata = {
  title: "Website Guides for Small Businesses",
  description: "Straightforward guides to website redesign and maintenance for UK small businesses: checklists, real costs and what to ask before you pay anyone.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-24">
      <h1 className="max-w-3xl font-heading text-4xl font-extrabold leading-tight md:text-6xl">
        Straight answers about <span className="text-gradient">your website</span>
      </h1>
      <p className="mt-5 max-w-2xl text-muted md:text-lg">What to check, what things cost, and when you don&apos;t need to spend anything.</p>
      <div className="mt-14">
        <GuideLinks title="Redesign" slugs={guides.filter((g) => g.service === "redesign").map((g) => g.slug)} />
      </div>
      <div className="mt-14">
        <GuideLinks title="Looking after your website" slugs={guides.filter((g) => g.service === "care").map((g) => g.slug)} />
      </div>
      <div className="mt-16 max-w-2xl">
        <h2 className="font-heading text-2xl font-bold">Check your website, free</h2>
        <p className="mb-5 mt-2 text-muted">See what needs attention in about ten seconds. No email needed.</p>
        <SiteCheckForm id="guides-check" />
      </div>
    </div>
  );
}
