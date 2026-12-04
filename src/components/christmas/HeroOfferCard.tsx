"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CHRISTMAS_OFFER } from "@/lib/season";
import { useCountdown, useSeason } from "./useSeason";

const pad = (n: number) => String(n).padStart(2, "0");

const SPARKS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const d = 70 + (i % 3) * 35;
  return { dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.7 - 20, delay: (i % 4) * 0.06, gold: i % 2 === 0 };
});

/**
 * The Christmas offer, right in the hero (desktop): gift photo with the 15% reveal,
 * live countdown and the claim button — visible the moment the page loads.
 */
export default function HeroOfferCard() {
  const { offer } = useSeason();
  const left = useCountdown(CHRISTMAS_OFFER.ends);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!offer) return;
    const id = window.setTimeout(() => setOpen(true), 1100);
    return () => window.clearTimeout(id);
  }, [offer]);

  if (!offer || !left) return null;

  const replay = () => {
    setOpen(false);
    window.setTimeout(() => setOpen(true), 60);
  };

  return (
    <motion.aside
      initial={{ opacity: 0, x: 30, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      className="xmas-panel relative overflow-hidden rounded-[1.75rem] p-5"
      aria-label="Christmas offer"
    >
      <div className="xmas-lights" aria-hidden />
      <div
        className={`gift-photo mt-5 ${open ? "is-open" : ""}`}
        onClick={replay}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && replay()}
        aria-label="Reveal the Christmas offer"
      >
        <div className="gift-photo-frame">
          <Image
            src="/xmas/gift-kling.webp"
            alt="A red Christmas gift box tied with a gold satin ribbon"
            width={2000}
            height={1129}
            sizes="440px"
            priority
            className="h-auto w-full"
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
        <div className="gift-tag gift-tag-sm" aria-hidden={!open}>
          <span className="block font-heading text-3xl font-extrabold leading-none">{CHRISTMAS_OFFER.percent}%</span>
          <span className="mt-0.5 block font-label text-[10px] font-bold uppercase tracking-[0.3em]">off</span>
        </div>
      </div>

      <p className="mt-5 font-label text-[11px] font-bold uppercase tracking-[0.24em] text-[#f5c96a]">🎁 {CHRISTMAS_OFFER.name}</p>
      <p className="mt-1.5 font-heading text-xl font-extrabold leading-tight">
        <span className="xmas-gold-text">{CHRISTMAS_OFFER.percent}% off</span> new websites & redesigns
      </p>

      <div className="mt-4 grid grid-cols-4 gap-2" role="timer" aria-label="Time left on the Christmas offer">
        {(
          [
            [left.days, "days"],
            [left.hours, "hrs"],
            [left.minutes, "min"],
            [left.seconds, "sec"],
          ] as [number, string][]
        ).map(([v, l]) => (
          <div key={l} className="xmas-digit flex flex-col items-center rounded-xl py-2">
            <span className="font-heading text-2xl font-extrabold tabular-nums">{pad(v)}</span>
            <span className="font-label text-[9px] uppercase tracking-[0.2em] text-[#f5c96a]">{l}</span>
          </div>
        ))}
      </div>

      <Link href={CHRISTMAS_OFFER.contactHref} className="xmas-cta mt-5 w-full justify-center">
        Claim my {CHRISTMAS_OFFER.percent}% off →
      </Link>
      <p className="mt-2.5 text-center text-[11px] text-muted">
        Agree your project by {CHRISTMAS_OFFER.endsLabel} · start in January
      </p>
    </motion.aside>
  );
}
