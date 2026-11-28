"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CHRISTMAS_OFFER } from "@/lib/season";
import { useCountdown, useSeason } from "./useSeason";

const pad = (n: number) => String(n).padStart(2, "0");

/** 16 sparkles that burst out of the box when it opens. */
const SPARKS = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  const d = 110 + (i % 3) * 40;
  return { dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.8 - 60, delay: (i % 4) * 0.05, gold: i % 2 === 0 };
});

/**
 * The homepage Christmas offer: a 3D gift box that slowly turns, opens when it scrolls
 * into view (or on click) and reveals the real discount, with a live countdown to the end date.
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
          window.setTimeout(() => setOpen(true), 450);
          io.disconnect();
        }
      },
      { threshold: 0.55 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [offer]);

  if (!offer || !left) return null;

  const units: [number, string][] = [
    [left.days, "days"],
    [left.hours, "hours"],
    [left.minutes, "mins"],
    [left.seconds, "secs"],
  ];

  return (
    <section className="mx-auto max-w-6xl px-6 py-16" aria-labelledby="xmas-offer-title">
      <div className="xmas-panel relative overflow-hidden rounded-[2rem] p-8 md:p-14">
        <div className="xmas-lights" aria-hidden />
        <div className="relative grid items-center gap-12 md:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="font-label text-xs font-bold uppercase tracking-[0.28em] text-[#f5c96a]">🎁 Your Christmas gift</p>
            <h2 id="xmas-offer-title" className="mt-4 font-heading text-4xl font-extrabold leading-[1.05] md:text-6xl">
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

          {/* 3D gift box */}
          <div
            ref={stageRef}
            className={`gift-stage ${open ? "is-open" : ""}`}
            onClick={() => setOpen((o) => !o)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOpen((o) => !o)}
            aria-label={open ? "Close the gift" : "Open the gift"}
          >
            <div className="gift-glow" aria-hidden />
            <div className="gift-tag" aria-hidden={!open}>
              <span className="block font-heading text-5xl font-extrabold leading-none md:text-6xl">{CHRISTMAS_OFFER.percent}%</span>
              <span className="mt-1 block font-label text-xs font-bold uppercase tracking-[0.3em]">off</span>
            </div>
            {SPARKS.map((s, i) => (
              <span
                key={i}
                className={`gift-spark ${s.gold ? "gift-spark-gold" : ""}`}
                style={{ ["--dx" as string]: `${s.dx}px`, ["--dy" as string]: `${s.dy}px`, animationDelay: `${s.delay}s` }}
                aria-hidden
              />
            ))}
            <div className="gift-3d" aria-hidden>
            <div className="gift-spin">
              <div className="gift">
                <div className="gift-body">
                  <span className="gift-face gift-front" />
                  <span className="gift-face gift-back" />
                  <span className="gift-face gift-left" />
                  <span className="gift-face gift-right" />
                </div>
                <div className="gift-lid">
                  <span className="gift-lface gift-lfront" />
                  <span className="gift-lface gift-lback" />
                  <span className="gift-lface gift-lleft" />
                  <span className="gift-lface gift-lright" />
                  <span className="gift-ltop" />
                  <span className="gift-bow gift-bow-l" />
                  <span className="gift-bow gift-bow-r" />
                  <span className="gift-knot" />
                </div>
              </div>
            </div>
            </div>
            <p className="gift-hint">{open ? "Tap to close" : "Tap to open"}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
