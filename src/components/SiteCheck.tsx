"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Check, CheckStatus, SiteReport } from "@/lib/site-check/types";

type State =
  | { step: "idle" }
  | { step: "running"; host: string }
  | { step: "error"; message: string }
  | { step: "done"; report: SiteReport };

const STAGES = ["Opening your website", "Reading it the way Google does", "Checking phones and contact buttons", "Checking speed and safety"];

const TONE: Record<CheckStatus, { color: string; icon: string; label: string }> = {
  fail: { color: "#fb7185", icon: "M6 6l8 8M14 6l-8 8", label: "Needs fixing" },
  warn: { color: "#fbbf24", icon: "M10 5v6M10 14.2v.3", label: "Could be better" },
  pass: { color: "#34d399", icon: "M5 10.5l3.5 3.5L15 7", label: "Working well" },
};

const scoreColor = (n: number) => (n >= 88 ? "#34d399" : n >= 60 ? "#fbbf24" : "#fb7185");

const VERDICT = {
  healthy: {
    title: "Your website is in good shape.",
    text: "Nothing urgent here. If you'd rather not think about updates, backups and checks, a care plan keeps it this way.",
    href: "/website-care-plans",
    cta: "See care plans from £29/month",
  },
  fix: {
    title: "Good foundations, with a few things to fix.",
    text: "You don't need a new website. These are the sort of jobs a care plan takes off your hands, month by month.",
    href: "/website-care-plans",
    cta: "See care plans from £29/month",
  },
  redesign: {
    title: "Repairs may cost more than a fresh start.",
    text: "There's enough here that rebuilding is likely to be better value than patching, and your Google rankings can come with you.",
    href: "/website-redesign",
    cta: "See redesigns from £395",
  },
} as const;

function StatusIcon({ status }: { status: CheckStatus }) {
  const t = TONE[status];
  return (
    <svg viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 flex-none" aria-hidden>
      <circle cx="10" cy="10" r="10" fill={t.color} opacity=".16" />
      <path d={t.icon} fill="none" stroke={t.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ScoreRing({ score }: { score: number }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-40 w-40 flex-none" role="img" aria-label={`Score: ${score} out of 100`}>
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="9" />
        <motion.circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          stroke={scoreColor(score)}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - score / 100) }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-5xl font-extrabold tabular-nums">{score}</span>
        <span className="text-xs text-muted">out of 100</span>
      </div>
    </div>
  );
}

function Findings({ status, checks, open }: { status: CheckStatus; checks: Check[]; open: boolean }) {
  if (!checks.length) return null;
  return (
    <details open={open} className="group border-t border-white/10 py-5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
        <span className="font-heading text-lg font-bold">
          {TONE[status].label} <span className="ml-1 text-muted">{checks.length}</span>
        </span>
        <span className="text-xl leading-none text-muted transition-transform group-open:rotate-45" aria-hidden>
          +
        </span>
      </summary>
      <ul className="mt-5 grid gap-x-10 gap-y-5 md:grid-cols-2">
        {checks.map((c) => (
          <li key={c.id} className="flex gap-3">
            <StatusIcon status={c.status} />
            <div className="min-w-0">
              <p className="break-words font-semibold leading-snug">{c.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{c.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function SiteCheck() {
  const [state, setState] = useState<State>({ step: "idle" });
  const [stage, setStage] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const started = useRef(false);

  const run = useCallback(async (address: string) => {
    const host = address.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
    if (!host) return;
    setStage(0);
    setState({ step: "running", host });
    try {
      const res = await fetch("/api/website-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: address }),
      });
      const data = await res.json();
      if (!res.ok) return setState({ step: "error", message: data.error ?? "Something went wrong. Please try again." });
      const report = data.report as SiteReport;
      // carried into the contact form if they ask for help — stays in this browser tab
      try {
        sessionStorage.setItem(
          "site-check",
          JSON.stringify({ host: report.host, score: report.score, issues: report.checks.filter((c) => c.status !== "pass").map((c) => c.title).slice(0, 6) })
        );
      } catch {
        /* private mode — the form still works, just without the summary */
      }
      setState({ step: "done", report });
    } catch {
      setState({ step: "error", message: "We couldn't run the check. Check your connection and try again." });
    }
  }, []);

  // Arriving from another page with ?url=… starts the check immediately.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const url = new URLSearchParams(window.location.search).get("url");
    if (url) {
      if (inputRef.current) inputRef.current.value = url;
      run(url);
    }
  }, [run]);

  useEffect(() => {
    if (state.step !== "running") return;
    const id = window.setInterval(() => setStage((n) => Math.min(n + 1, STAGES.length - 1)), 1300);
    return () => window.clearInterval(id);
  }, [state.step]);

  // Runs when the box actually appears: the progress list animates out first, so an effect on `state` would be too early.
  const reveal = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    el.focus({ preventScroll: true });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(inputRef.current?.value ?? "");
  };

  const running = state.step === "running";

  return (
    <div>
      <form onSubmit={onSubmit} className="max-w-2xl">
        <label htmlFor="site-check-url" className="sr-only">
          Your website address
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            ref={inputRef}
            id="site-check-url"
            name="url"
            type="text"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            spellCheck={false}
            required
            placeholder="yourbusiness.co.uk"
            className="field min-w-0 flex-1 !rounded-full !border-white/25 !px-6 !py-4 !text-base"
          />
          <button type="submit" disabled={running} className="btn-primary whitespace-nowrap !py-4 disabled:opacity-60">
            {running ? "Checking…" : "Check my website"}
          </button>
        </div>
      </form>

      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {state.step === "running" && (
            <motion.ol key="run" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-8 max-w-2xl space-y-3">
              <li className="font-heading text-lg font-bold">Checking {state.host}</li>
              {STAGES.map((s, i) => (
                <li key={s} className={`flex items-center gap-3 transition-opacity duration-500 ${i <= stage ? "opacity-100" : "opacity-30"}`}>
                  <span className={`h-2 w-2 rounded-full ${i < stage ? "bg-emerald-400" : i === stage ? "animate-pulse bg-flare-cyan" : "bg-white/25"}`} />
                  {s}
                </li>
              ))}
            </motion.ol>
          )}

          {state.step === "error" && (
            <motion.div key="err" ref={reveal} tabIndex={-1} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-8 max-w-2xl scroll-mt-28 rounded-2xl border border-[#fbbf24]/30 outline-none bg-[#fbbf24]/5 p-6">
              <p className="font-semibold">{state.message}</p>
              <p className="mt-2 text-sm text-muted">
                Prefer a person to look?{" "}
                <Link href="/about?interest=care-check#contact" className="text-ink underline underline-offset-4">
                  Send me the address
                </Link>{" "}
                and I&apos;ll check it by hand, free.
              </p>
            </motion.div>
          )}

          {state.step === "done" && (
            <motion.div
              key={state.report.url}
              ref={reveal}
              tabIndex={-1}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 scroll-mt-28 rounded-3xl border border-white/10 bg-[#0d0b13]/90 p-6 outline-none md:p-10"
            >
              <div className="flex flex-col gap-8 md:flex-row md:items-center">
                <ScoreRing score={state.report.score} />
                <div className="min-w-0 flex-1">
                  <p className="break-all text-muted">
                    {state.report.host}
                    {state.report.platform && <span> · built with {state.report.platform}</span>}
                  </p>
                  <h2 className="mt-1 font-heading text-2xl font-bold md:text-3xl">{VERDICT[state.report.verdict].title}</h2>
                  <dl className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                    {state.report.groups.map((g, i) => (
                      <div key={g.id}>
                        <div className="flex justify-between text-sm">
                          <dt>{g.label}</dt>
                          <dd className="tabular-nums text-muted">{g.score}</dd>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ background: scoreColor(g.score) }}
                            initial={{ width: 0 }}
                            animate={{ width: `${g.score}%` }}
                            transition={{ duration: 0.8, delay: 0.2 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                          />
                        </div>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {state.report.limited && (
                <p className="mt-6 rounded-xl bg-white/5 px-4 py-3 text-sm text-muted">
                  There&apos;s very little text in this page&apos;s code, often because it loads its content with JavaScript. A quick check can&apos;t see everything on it.
                </p>
              )}

              <div className="mt-8">
                <Findings status="fail" open checks={state.report.checks.filter((c) => c.status === "fail")} />
                <Findings status="warn" open checks={state.report.checks.filter((c) => c.status === "warn")} />
                <Findings status="pass" open={state.report.verdict === "healthy"} checks={state.report.checks.filter((c) => c.status === "pass")} />
              </div>

              <div className="mt-2 rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:flex md:items-center md:justify-between md:gap-8">
                <p className="max-w-xl text-ink/90">{VERDICT[state.report.verdict].text}</p>
                <div className="mt-5 flex flex-none flex-col gap-3 md:mt-0">
                  <Link href={VERDICT[state.report.verdict].href} className="btn-primary whitespace-nowrap">
                    {VERDICT[state.report.verdict].cta}
                  </Link>
                  <Link href="/about?interest=site-check#contact" className="btn-ghost whitespace-nowrap">
                    Ask me about this result
                  </Link>
                </div>
              </div>
              <p className="mt-5 text-xs leading-relaxed text-muted">
                An automatic look at one page, not a full audit: it can&apos;t judge your design, your wording or how the site feels to use. Nothing you type here is saved.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
