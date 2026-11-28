"use client";

import { CHRISTMAS_OFFER } from "@/lib/season";
import { useSeason } from "./useSeason";

/** The small print for the Christmas offer — shown under discounted prices while it runs. */
export default function OfferTerms() {
  const { offer } = useSeason();
  if (!offer) return null;
  return (
    <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-muted">
      <span className="text-[#f5c96a]">🎄 {CHRISTMAS_OFFER.name}:</span> {CHRISTMAS_OFFER.percent}% off the package price
      for {CHRISTMAS_OFFER.appliesTo} agreed by {CHRISTMAS_OFFER.endsLabel} 2026 — your project can start in January.
      Prices shown are rounded down to the nearest £5. Excludes monthly care plans and optional extras; one offer per
      project.
    </p>
  );
}
