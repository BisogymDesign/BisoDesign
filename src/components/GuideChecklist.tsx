"use client";

import { useEffect, useState } from "react";

/** A checklist readers can tick; their ticks are remembered in their own browser. */
export default function GuideChecklist({ id, items }: { id: string; items: string[] }) {
  const key = `guide-${id}`;
  const [done, setDone] = useState<number[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(saved)) setDone(saved.filter((n) => typeof n === "number"));
    } catch {
      /* storage unavailable — ticking still works for this visit */
    }
  }, [key]);

  const toggle = (i: number) => {
    const next = done.includes(i) ? done.filter((n) => n !== i) : [...done, i];
    setDone(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  return (
    <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
      {items.map((item, i) => (
        <li key={item}>
          <label className="flex cursor-pointer items-start gap-4 py-4">
            <input type="checkbox" checked={done.includes(i)} onChange={() => toggle(i)} className="mt-1 h-5 w-5 flex-none cursor-pointer accent-[#22d3ee] [color-scheme:dark]" />
            <span className={`leading-relaxed transition-colors ${done.includes(i) ? "text-muted line-through decoration-white/30" : "text-ink/90"}`}>{item}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}
