"use client";

import { useEffect, useState } from "react";
import { isFestive, isOfferActive } from "@/lib/season";

/**
 * Seasonal state, decided in the browser after mount so static pages never show an
 * expired offer (and server/client HTML always match). Re-checked every minute.
 */
export function useSeason() {
  const [state, setState] = useState({ festive: false, offer: false, ready: false });
  useEffect(() => {
    const check = () => setState({ festive: isFestive(), offer: isOfferActive(), ready: true });
    check();
    const id = window.setInterval(check, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return state;
}

/** Time left until an ISO date, updated every second while mounted. */
export function useCountdown(iso: string) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const end = Date.parse(iso);
    const tick = () => setLeft(Math.max(0, end - Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [iso]);
  if (left === null) return null;
  const s = Math.floor(left / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}
