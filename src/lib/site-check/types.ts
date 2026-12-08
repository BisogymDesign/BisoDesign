export type CheckStatus = "pass" | "warn" | "fail";

export type CheckGroup = "google" | "phone" | "speed" | "safety";

export const GROUP_LABELS: Record<CheckGroup, string> = {
  google: "Found on Google",
  phone: "Easy to contact",
  speed: "Speed",
  safety: "Safety & upkeep",
};

export type Check = {
  id: string;
  group: CheckGroup;
  status: CheckStatus;
  /** What was found, in one short line. */
  title: string;
  /** Why it matters / what to do, in plain English. */
  detail: string;
};

export type SiteReport = {
  url: string;
  host: string;
  score: number;
  groups: { id: CheckGroup; label: string; score: number }[];
  checks: Check[];
  /** e.g. "WordPress" — only when the page gives it away. */
  platform: string | null;
  /** True when the page is mostly drawn by JavaScript, so some checks can't see everything. */
  limited: boolean;
  verdict: "healthy" | "fix" | "redesign";
};

export type SiteCheckErrorCode = "invalid" | "unreachable" | "blocked" | "not-found" | "not-a-page" | "timeout" | "busy";

export class SiteCheckError extends Error {
  constructor(
    public code: SiteCheckErrorCode,
    message: string
  ) {
    super(message);
  }
}
