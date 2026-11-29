"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CHRISTMAS_OFFER } from "@/lib/season";
import { useCountdown, useSeason } from "./useSeason";

const pad = (n: number) => String(n).padStart(2, "0");

/** Sparkles that burst out of the gift when the offer is revealed. */
const SPARKS = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2;
  const d = 90 + (i % 3) * 45;
  return { dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.75 - 30, delay: (i % 4) * 0.06, gold: i % 2 === 0 };
});

/**
 * The homepage Christmas offer: a cinematic gift photo (generated with Kling AI). When it
 * scrolls into view the gift "opens" — a golden 15% OFF tag pops out with a burst of sparkles —
 * next to a live countdown to the real end date. Click the photo to replay.
 */
export default function ChristmasGift() {
  const { offer } = useSeason();
  const left = useCountdown(CHRISTMAS_OFFER.ends);
  const [open, setOpen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          window.setTimeout(() => setOpen(true), 500);
          io.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [offer]);

  const replay = () => {
    setOpen(false);
    window.setTimeout(() => setOpen(true), 60);
  };

  if (!offer || !left) return null;

  const units: [number, string][] = [
    [left.days, "days"],
    [left.hours, "hours"],
    [left.minutes, "mins"],
    [left.seconds, "secs"],
  ];

  return (
    <section className="mx-auto max-w-6xl px-6 py-16" aria-labelledby="xmas-offer-title">
      <div className="xmas-panel relative overflow-hidden rounded-[2rem] p-6 md:p-12">
        <div className="xmas-lights" aria-hidden />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_1.15fr]">
          <div className="order-2 lg:order-1">
            <p className="font-label text-xs font-bold uppercase tracking-[0.28em] text-[#f5c96a]">🎁 Your Christmas gift</p>
            <h2 id="xmas-offer-title" className="mt-4 font-heading text-4xl font-extrabold leading-[1.05] md:text-5xl xl:text-6xl">
              Unwrap <span className="xmas-gold-text">{CHRISTMAS_OFFER.percent}% off</span> your new website.
            </h2>
            <p className="mt-5 max-w-lg text-ink/80 md:text-lg">
              Start the new year with a website that finally does your business justice. Agree your project by{" "}
              {CHRISTMAS_OFFER.endsLabel} and get {CHRISTMAS_OFFER.percent}% off any website or redesign package — we can start
              in January.
            </p>

            <div className="mt-8 flex gap-2.5 sm:gap-3" role="timer" aria-label="Time left on the Christmas offer">
              {units.map(([v, l]) => (
                <div key={l} className="xmas-digit flex w-[4.4rem] flex-col items-center rounded-2xl py-3 sm:w-20">
                  <span className="font-heading text-3xl font-extrabold tabular-nums text-ink sm:text-4xl">{pad(v)}</span>
                  <span className="mt-0.5 font-label text-[10px] uppercase tracking-[0.2em] text-[#f5c96a]">{l}</span>
                </div>
              ))}
            </div>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={CHRISTMAS_OFFER.contactHref} className="xmas-cta">
                Claim my {CHRISTMAS_OFFER.percent}% off →
              </Link>
              <a href="#pricing" className="btn-ghost">
                See the offer prices
              </a>
            </div>
          </div>

          {/* The gift */}
          <div
            ref={stageRef}
            className={`gift-photo order-1 lg:order-2 ${open ? "is-open" : ""}`}
            onClick={replay}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && replay()}
            aria-label="Reveal the Christmas offer"
          >
            <div className="gift-photo-frame">
              <Image
                src="/xmas/gift-kling.webp"
                alt="A red Christmas gift box tied with a gold satin ribbon, surrounded by soft golden lights and snowflakes"
                width={2000}
                height={1129}
                sizes="(min-width: 1024px) 600px, 100vw"
                className="h-auto w-full"
                priority={false}
              />
              <div className="gift-photo-flash" aria-hidden />
            </div>
            <div className="gift-glow" aria-hidden />
            {SPARKS.map((s, i) => (
              <span
                key={i}
                className={`gift-spark ${s.gold ? "gift-spark-gold" : ""}`}
                style={{ ["--dx" as string]: `${s.dx}px`, ["--dy" as string]: `${s.dy}px`, animationDelay: `${s.delay}s` }}
                aria-hidden
              />
            ))}
            <div className="gift-tag" aria-hidden={!open}>
              <span className="block font-heading text-4xl font-extrabold leading-none md:text-5xl">{CHRISTMAS_OFFER.percent}%</span>
              <span className="mt-1 block font-label text-[11px] font-bold uppercase tracking-[0.3em]">off</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
