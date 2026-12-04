"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { CHRISTMAS_OFFER } from "@/lib/season";
import { useCountdown, useSeason } from "./useSeason";

const pad = (n: number) => String(n).padStart(2, "0");

/** Floating Christmas-offer card with a live countdown to the real end date. */
export default function OfferPill() {
  const { offer } = useSeason();
  const left = useCountdown(CHRISTMAS_OFFER.ends);
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(true);
  // On the homepage the offer is already in the hero, so the pill waits until you scroll past it.
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem("xmas-pill") === "closed");
    } catch {
      setDismissed(false);
    }
  }, []);

  const close = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem("xmas-pill", "closed");
    } catch {
      /* private mode — fine */
    }
  };

  const show = offer && !dismissed && left !== null && !pathname.startsWith("/admin") && (pathname !== "/" || pastHero);

  return (
    <AnimatePresence>
      {show && left && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 260, damping: 24, delay: 1.2 }}
          className="xmas-pill fixed bottom-4 left-3 z-50 max-w-[calc(100vw-6.5rem)] sm:bottom-6 sm:left-6 sm:max-w-sm"
          role="complementary"
          aria-label="Christmas offer"
        >
          <div className="relative overflow-hidden rounded-2xl border border-[#f5c96a]/40 bg-night/85 p-3 pr-9 shadow-[0_10px_40px_-10px_rgba(220,38,38,0.6)] backdrop-blur-xl sm:p-4 sm:pr-10">
            <div className="xmas-shimmer pointer-events-none absolute inset-0" aria-hidden />
            <button
              type="button"
              onClick={close}
              aria-label="Hide the Christmas offer"
              className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-xs text-muted transition-colors hover:bg-white/10 hover:text-ink"
            >
              ✕
            </button>
            <Link href={CHRISTMAS_OFFER.contactHref} className="relative flex items-center gap-3">
              <span className="xmas-gift-icon flex h-10 w-10 flex-none items-center justify-center rounded-xl text-xl sm:h-12 sm:w-12 sm:text-2xl">🎁</span>
              <span className="min-w-0">
                <span className="block font-label text-[10px] font-bold uppercase tracking-[0.2em] text-[#f5c96a]">
                  {CHRISTMAS_OFFER.name}
                </span>
                <span className="block font-heading text-sm font-bold leading-tight text-ink sm:text-base">
                  {CHRISTMAS_OFFER.percent}% off {CHRISTMAS_OFFER.appliesTo}
                </span>
                <span className="mt-1 block font-label text-[11px] tabular-nums text-muted">
                  Ends in{" "}
                  <span className="text-ink">
                    {left.days}d {pad(left.hours)}h {pad(left.minutes)}m <span className="hidden sm:inline">{pad(left.seconds)}s</span>
                  </span>
                </span>
              </span>
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
