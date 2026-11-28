"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CHRISTMAS_OFFER } from "@/lib/season";
import { useSeason } from "./useSeason";

/** Festive badge above the hero headline; falls back to the normal "available" chip. */
export default function HeroOfferBadge() {
  const { offer, ready } = useSeason();
  if (ready && offer) {
    return (
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Link href={CHRISTMAS_OFFER.contactHref} className="xmas-badge inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-label text-xs font-semibold text-ink">
          <span className="text-base">🎄</span>
          {CHRISTMAS_OFFER.name}: {CHRISTMAS_OFFER.percent}% off until {CHRISTMAS_OFFER.endsLabel}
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
