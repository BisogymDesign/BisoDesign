"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { CHRISTMAS_OFFER } from "@/lib/season";
import { useCountdown, useSeason } from "./useSeason";

const pad = (n: number) => String(n).padStart(2, "0");

/** Festive badge above the hero headline, with the time left; falls back to the normal "available" chip. */
export default function HeroOfferBadge() {
  const { offer, ready } = useSeason();
  const left = useCountdown(CHRISTMAS_OFFER.ends);
  if (ready && offer && left) {
    return (
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        {/* Phones & tablets: a compact card with the gift, so the offer is seen without scrolling */}
        <Link href={CHRISTMAS_OFFER.contactHref} className="xmas-badge flex items-center gap-3 rounded-2xl p-2.5 pr-4 lg:hidden">
          <span className="relative block w-24 flex-none overflow-hidden rounded-xl">
            <Image src="/xmas/gift-kling.webp" alt="" width={2000} height={1129} sizes="96px" priority className="h-auto w-full" />
            <span className="absolute right-1 top-1 rounded-md bg-[#f5c96a] px-1.5 py-0.5 font-heading text-[10px] font-extrabold text-[#2a1404]">
              −{CHRISTMAS_OFFER.percent}%
            </span>
          </span>
          <span className="min-w-0">
            <span className="block font-label text-[10px] font-bold uppercase tracking-[0.18em] text-[#f5c96a]">🎁 {CHRISTMAS_OFFER.name}</span>
            <span className="block font-heading text-sm font-bold leading-tight text-ink">
              {CHRISTMAS_OFFER.percent}% off websites & redesigns
            </span>
            <span className="mt-0.5 block font-label text-[11px] tabular-nums text-muted">
              {left.days}d {pad(left.hours)}h {pad(left.minutes)}m left · <span className="text-[#f5c96a]">Claim →</span>
            </span>
          </span>
        </Link>
        <Link
          href={CHRISTMAS_OFFER.contactHref}
          className="xmas-badge hidden flex-wrap items-center gap-x-2 gap-y-0.5 rounded-full px-4 py-2 font-label text-xs font-semibold text-ink lg:inline-flex"
        >
          <span className="text-base">🎁</span>
          <span>
            {CHRISTMAS_OFFER.name}: <span className="text-[#f5c96a]">{CHRISTMAS_OFFER.percent}% off</span> until {CHRISTMAS_OFFER.endsLabel}
          </span>
          <span className="tabular-nums text-muted">
            · {left.days}d {pad(left.hours)}h {pad(left.minutes)}m left
          </span>
          <span className="text-[#f5c96a]">→</span>
        </Link>
      </motion.div>
    );
  }
  return (
    <div className="chip !border-flare-cyan/30 !text-flare-cyan">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
      Available for new projects
    </div>
  );
}
