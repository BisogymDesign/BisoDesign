/**
 * Seasonal settings — the Christmas offer and festive theme.
 *
 * The offer is a genuine, time-limited reduction on the normal published prices.
 * Everything that shows it checks the date in the visitor's browser, so it switches
 * itself off at the end date even without a redeploy. To run it again next year,
 * change the dates here.
 */
export const CHRISTMAS_OFFER = {
  name: "Christmas offer",
  percent: 15,
  starts: "2026-11-28T00:00:00Z",
  ends: "2026-12-31T23:59:59Z", // UK time is GMT in December
  endsLabel: "31 December",
  appliesTo: "new websites and redesigns",
  contactHref: "/about?interest=christmas#contact",
};

/** Snow and festive touches run a little longer than the offer itself. */
export const FESTIVE_SEASON = { from: "2026-11-25T00:00:00Z", until: "2027-01-06T23:59:59Z" };

export const isOfferActive = (now = Date.now()) =>
  now >= Date.parse(CHRISTMAS_OFFER.starts) && now <= Date.parse(CHRISTMAS_OFFER.ends);

export const isFestive = (now = Date.now()) =>
  now >= Date.parse(FESTIVE_SEASON.from) && now <= Date.parse(FESTIVE_SEASON.until);

const gbp = (n: number) => `£${n.toLocaleString("en-GB")}`;

/** "£495" → { was: "£495", now: "£420", save: "£75" } — rounded down to the nearest £5. */
export function offerPrice(price: string): { was: string; now: string; save: string } | null {
  const n = Number(price.replace(/[^\d.]/g, ""));
  if (!n) return null;
  const now = Math.floor((n * (100 - CHRISTMAS_OFFER.percent)) / 100 / 5) * 5;
  return { was: gbp(n), now: gbp(now), save: gbp(n - now) };
}
