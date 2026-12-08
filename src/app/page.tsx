import Link from "next/link";
import { readContent } from "@/lib/store";
import { solutions } from "@/data/solutions";
import HeroScene from "@/components/HeroSceneLazy";
import ScrollReveal from "@/components/ScrollReveal";
import PortfolioCard from "@/components/PortfolioCard";
import PricingCard from "@/components/PricingCard";
import ServiceCard from "@/components/ServiceCard";
import TestimonialCard from "@/components/TestimonialCard";
import LiveDemo from "@/components/LiveDemo";
import SavingsCalculator from "@/components/SavingsCalculator";
import Comparison from "@/components/Comparison";
import SiteMockup from "@/components/SiteMockup";
import SiteCheckForm from "@/components/SiteCheckForm";
import { templates } from "@/data/templates";
import OfferTerms from "@/components/christmas/OfferTerms";
import ChristmasGift from "@/components/christmas/ChristmasGift";
import HeroOfferBadge from "@/components/christmas/HeroOfferBadge";
import HeroOfferCard from "@/components/christmas/HeroOfferCard";

const pains = [
  {
    k: "01",
    title: "Missed calls become lost jobs",
    text: "You're on a job, the phone rings, you can't answer — and that customer quietly books someone else.",
  },
  {
    k: "02",
    title: "Your evenings vanish into admin",
    text: "Quotes, invoices, replies, reminders. The work you love gets squeezed by the work you don't.",
  },
  {
    k: "03",
    title: "Online, you look like everyone else",
    text: "You're better than the competition — but your website doesn't show it, so customers can't tell.",
  },
];

const featuredTemplateSlugs = ["vehicle-recovery", "beauty-salon", "cleaning-company"];

const highlights = [
  { k: "01", title: "Hand-coded", text: "No page builders or bloated templates — fast sites you fully own." },
  { k: "02", title: "Fixed price", text: "A clear quote before any work starts. No surprises later." },
  { k: "03", title: "Built to sell", text: "WhatsApp, click-to-call, bookings and reviews built in from day one." },
  { k: "04", title: "Direct contact", text: "You talk to the person building your site — before, during and after." },
];

const featuredSolutionSlugs = [
  "instant-enquiry-alerts",
  "online-booking",
  "review-requests",
  "instant-quote-calculator",
  "payment-links-invoices",
  "ai-website-assistant",
];

function SectionHeading({
  label,
  title,
  link,
}: {
  label: string;
  title: React.ReactNode;
  link?: { href: string; text: string };
}) {
  return (
    <ScrollReveal>
      <div className="mb-12 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="hud-label">{label}</p>
          <h2 className="mt-3 font-heading text-3xl font-bold md:text-5xl">{title}</h2>
        </div>
        {link && (
          <Link
            href={link.href}
            className="font-label text-xs uppercase tracking-[0.18em] text-muted transition-colors hover:text-flare-cyan"
          >
            {link.text}
          </Link>
        )}
      </div>
    </ScrollReveal>
  );
}

export default async function HomePage() {
  const content = await readContent();
  // Only show real testimonials — never placeholder text on the live site.
  const testimonials = content.testimonials.filter(
    (t) => t.quote.trim() && !/placeholder/i.test(t.quote)
  );
  const featured = featuredSolutionSlugs
    .map((slug) => solutions.find((s) => s.slug === slug))
    .filter((s): s is (typeof solutions)[number] => Boolean(s));

  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative -mt-20 flex min-h-[100vh] items-center overflow-hidden px-6 pb-16 pt-36">
        <HeroScene />
        <div className="hero-floor" aria-hidden />
        <div className="scanline" aria-hidden />
        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1fr_400px] xl:grid-cols-[1fr_440px]">
          <div>
          <div className="max-w-3xl">
            <HeroOfferBadge />
            <p className="mt-6 font-label text-xs uppercase tracking-[0.28em] text-flare-peach/90">
              {content.tagline}
            </p>
            <h1 className="mt-4 font-heading text-4xl font-extrabold leading-[1.05] sm:text-5xl md:text-6xl lg:text-[3.5rem] xl:text-[4rem]">
              {content.heroTitle.split(". ").map((part, i, arr) => (
                <span key={i} className={i === arr.length - 1 ? "block text-gradient" : "block"}>
                  {part}
                  {i < arr.length - 1 ? "." : ""}
                </span>
              ))}
            </h1>
            <p className="mt-8 max-w-xl text-muted md:text-lg">{content.heroSubtitle}</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/about#contact" className="btn-primary">
                Get a free quote →
              </Link>
              <Link href="/solutions" className="btn-ghost">
                Explore solutions
              </Link>
            </div>
          </div>

          {/* HUD stats strip */}
          <div className="glass mt-16 grid max-w-3xl grid-cols-3 divide-x divide-white/5 rounded-2xl">
            {[
              { v: "~1s", l: "Mobile load" },
              { v: `${solutions.length}`, l: "Solutions" },
              { v: "100%", l: "Hand-coded" },
            ].map((s) => (
              <div key={s.l} className="px-4 py-4 md:px-6">
                <p className="font-heading text-xl font-extrabold text-gradient md:text-2xl">{s.v}</p>
                <p className="mt-1 font-label text-[10px] uppercase tracking-[0.18em] text-muted">
                  {s.l}
                </p>
              </div>
            ))}
          </div>
          </div>

          {/* Seasonal offer, visible without scrolling on larger screens (renders nothing outside the offer dates) */}
          <div className="hidden lg:block">
            <HeroOfferCard />
          </div>
        </div>
      </section>

      {/* ── Seasonal offer for phones & tablets, straight after the hero (desktop shows it inside the hero) ── */}
      <div className="lg:hidden">
        <ChristmasGift />
      </div>

      {/* ── Highlights ── */}
      <section className="mx-auto max-w-6xl px-6 pt-20">
        <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {highlights.map((h, i) => (
            <ScrollReveal key={h.title} delay={i * 0.08} className="h-full">
              <div className="glass neon h-full rounded-2xl p-5 md:p-6">
                <p className="font-label text-[10px] tracking-[0.2em] text-flare-cyan/80">// {h.k}</p>
                <p className="mt-3 font-heading text-base font-bold text-gradient md:text-lg">
                  {h.title}
                </p>
                <p className="mt-2 text-sm text-muted">{h.text}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ── Already have a website? Free check, redesign and care plans ── */}
      <section className="mx-auto max-w-6xl px-6 pt-24" aria-labelledby="existing-site">
        <ScrollReveal>
          <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#0d0b13]/85 lg:grid lg:grid-cols-[1.2fr_1fr]">
            <div className="p-7 md:p-12">
              <h2 id="existing-site" className="text-balance font-heading text-3xl font-bold md:text-5xl">
                Already have a website? <span className="text-gradient">Check it free.</span>
              </h2>
              <p className="mb-7 mt-4 max-w-lg text-muted md:text-lg">
                See in about ten seconds whether customers can find it, use it on a phone and trust it. No email needed.
              </p>
              <SiteCheckForm id="home-check" />
            </div>
            <div className="grid border-t border-white/10 lg:border-l lg:border-t-0">
              {[
                { href: "/website-redesign", title: "Website redesign", text: "A faster, modern site that keeps the Google rankings you've earned.", price: "from £395" },
                { href: "/website-care-plans", title: "Website care plans", text: "Backups, security, monitoring and monthly changes, all looked after.", price: "from £29/month" },
              ].map((x) => (
                <Link
                  key={x.href}
                  href={x.href}
                  className="group flex flex-col justify-center border-white/10 p-7 transition-colors hover:bg-white/[0.04] md:px-10 [&+&]:border-t"
                >
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="font-heading text-xl font-bold transition-colors group-hover:text-flare-cyan">{x.title}</span>
                    <span className="font-heading font-bold text-flare-peach">{x.price}</span>
                  </span>
                  <span className="mt-2 text-muted">{x.text}</span>
                </Link>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ── Empathy: sound familiar? ── */}
      <section className="mx-auto max-w-6xl px-6 pt-28">
        <SectionHeading
          label="Sound familiar?"
          title={
            <>
              You didn&apos;t start your business <span className="text-gradient">to do admin</span>.
            </>
          }
        />
        <div className="grid gap-6 md:grid-cols-3">
          {pains.map((p, i) => (
            <ScrollReveal key={p.k} delay={i * 0.08} className="h-full">
              <div className="glass neon h-full rounded-2xl border-t-2 !border-t-flare-orange/70 p-7">
                <p className="font-label text-[10px] tracking-[0.2em] text-flare-orange">PROBLEM_{p.k}</p>
                <p className="mt-4 font-heading text-lg font-bold">{p.title}</p>
                <p className="mt-2 text-sm text-muted">{p.text}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
        <ScrollReveal className="mt-10">
          <p className="mx-auto max-w-3xl text-center font-heading text-xl font-semibold leading-relaxed md:text-2xl">
            None of this is your fault — there&apos;s only one of you. My job is to build the website
            and the systems that <span className="text-gradient">work while you work</span>, so no customer
            is ever left waiting again.
          </p>
        </ScrollReveal>
      </section>

      {/* ── Live demo ── */}
      <section className="mx-auto max-w-6xl px-6 py-28">
        <SectionHeading
          label="Try it yourself"
          title={
            <>
              Watch an automation <span className="text-gradient">work in real time</span>
            </>
          }
        />
        <ScrollReveal>
          <LiveDemo />
        </ScrollReveal>
      </section>

      {/* ── Services ── */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeading
          label="What I do"
          title={
            <>
              Websites <span className="text-gradient">+</span> automations
            </>
          }
          link={{ href: "/services", text: "All services →" }}
        />
        <div className="grid gap-6 md:grid-cols-3">
          {content.services.slice(0, 3).map((service, i) => (
            <ScrollReveal key={service.id} delay={i * 0.1} className="h-full">
              <ServiceCard service={service} index={i} />
            </ScrollReveal>
          ))}
        </div>
        {/* Popular services — also tells Google which pages matter most */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { href: "/website-redesign", label: "Already have a site?", title: "Website redesign services", note: "Modern, faster, rankings kept · from £395" },
            { href: "/website-care-plans", label: "Keep it looked after", title: "Website care plans & maintenance", note: "Backups, security & changes · from £29/month" },
            { href: "/catalog", label: "Need ideas?", title: "The design catalogue", note: "Shops, 360° product pages, apps & more" },
          ].map((x, i) => (
            <ScrollReveal key={x.href} delay={i * 0.08} className="h-full">
              <Link href={x.href} className="glass neon group flex h-full flex-col rounded-2xl p-6">
                <span className="font-label text-[10px] uppercase tracking-[0.2em] text-flare-cyan/80">{x.label}</span>
                <span className="mt-2 font-heading text-lg font-bold transition-colors group-hover:text-flare-cyan">{x.title} →</span>
                <span className="mt-1 text-sm text-muted">{x.note}</span>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ── Solutions library teaser ── */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeading
          label="Automation library"
          title={
            <>
              Put the boring work <span className="text-gradient">on autopilot</span>
            </>
          }
          link={{ href: "/solutions", text: `All ${solutions.length} guides →` }}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((s, i) => (
            <ScrollReveal key={s.slug} delay={i * 0.06} className="h-full">
              <Link
                href={`/solutions/${s.slug}`}
                className="glass neon group flex h-full items-start gap-4 rounded-2xl p-5 transition-transform hover:-translate-y-1"
              >
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-flare-cyan/30 bg-flare-cyan/5 font-label text-[10px] font-semibold tracking-wider text-flare-cyan">
                  {s.code.replace("-", "")}
                </span>
                <div className="min-w-0">
                  <h3 className="font-heading text-sm font-bold md:text-base">{s.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted md:text-sm">{s.tagline}</p>
                  <p className="mt-2 font-label text-[11px] uppercase tracking-[0.16em] text-flare-cyan">
                    From {s.priceFrom}
                    <span className="ml-1 inline-block transition-transform group-hover:translate-x-1">→</span>
                  </p>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ── Time-back calculator ── */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <ScrollReveal>
          <SavingsCalculator />
        </ScrollReveal>
      </section>

      {/* ── Templates teaser ── */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeading
          label="Website templates"
          title={
            <>
              See your future website <span className="text-gradient">today</span>
            </>
          }
          link={{ href: "/templates", text: `All ${templates.length} templates →` }}
        />
        <div className="grid gap-6 md:grid-cols-3">
          {featuredTemplateSlugs
            .map((slug) => templates.find((t) => t.slug === slug))
            .filter((t): t is (typeof templates)[number] => Boolean(t))
            .map((t, i) => (
              <ScrollReveal key={t.slug} delay={i * 0.08} className="h-full">
                <Link
                  href={`/templates/${t.slug}`}
                  className="glass neon group flex h-full flex-col rounded-2xl p-4 transition-transform hover:-translate-y-1.5"
                >
                  <SiteMockup template={t} />
                  <p className="mt-4 font-label text-[10px] uppercase tracking-[0.2em] text-flare-cyan/80">
                    {t.industry}
                  </p>
                  <p className="mt-1 font-heading font-bold">{t.name}</p>
                  <span className="mt-3 font-label text-xs uppercase tracking-[0.16em] text-flare-cyan transition-transform group-hover:translate-x-1">
                    See why it works →
                  </span>
                </Link>
              </ScrollReveal>
            ))}
        </div>
      </section>

      {/* ── Comparison ── */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeading
          label="Your options, honestly"
          title={
            <>
              Why business owners <span className="text-gradient">choose BisoDesign</span>
            </>
          }
        />
        <ScrollReveal>
          <Comparison />
        </ScrollReveal>
      </section>

      {/* ── Portfolio ── */}
      <section id="portfolio" className="scroll-mt-28 mx-auto max-w-6xl px-6 py-24">
        <SectionHeading
          label="Selected work"
          title="Portfolio"
          link={{ href: "/about#contact", text: "Have a project in mind? →" }}
        />
        <div className="grid gap-6 md:grid-cols-3">
          {content.portfolio.map((item, i) => (
            <ScrollReveal key={item.id} delay={i * 0.1} className="h-full">
              <PortfolioCard item={item} />
            </ScrollReveal>
          ))}
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-24">
          <SectionHeading label="Client feedback" title="What clients say" />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial, i) => (
              <ScrollReveal key={testimonial.id} delay={i * 0.1} className="h-full">
                <TestimonialCard testimonial={testimonial} />
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}

      {/* ── Pricing ── */}
      <section id="pricing" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-24">
        <SectionHeading
          label="Pricing"
          title="Straightforward packages"
          link={{ href: "/pricing", text: "Full pricing & FAQ →" }}
        />
        <div className="grid gap-6 md:grid-cols-3">
          {content.pricing.map((pkg, i) => (
            <ScrollReveal key={pkg.id} delay={i * 0.1} className="h-full">
              <PricingCard pkg={pkg} offer />
            </ScrollReveal>
          ))}
        </div>
        <OfferTerms />
      </section>

      {/* ── Final CTA ── */}
      <section className="mx-auto max-w-6xl px-6 pb-28">
        <ScrollReveal>
          <div className="glass neon neon-on hud relative overflow-hidden rounded-3xl p-10 text-center md:p-16">
            <div className="ambient-grid absolute inset-0 opacity-70" aria-hidden />
            <div className="relative">
              <p className="hud-label justify-center">Ready when you are</p>
              <h2 className="mt-4 font-heading text-3xl font-extrabold md:text-5xl">
                More calls. <span className="text-gradient">Less admin.</span>
              </h2>
              <p className="mx-auto mt-4 max-w-md text-muted">
                Tell me about your business — I&apos;ll reply within 24 hours with ideas and a
                fixed quote. No obligation.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/about#contact" className="btn-primary">
                  Get a free quote →
                </Link>
                <Link href="/solutions" className="btn-ghost">
                  Browse solutions
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
