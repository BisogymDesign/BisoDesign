"use client";

import { useId, useState } from "react";
import type { FaqItem } from "@/types/content";

/** Every answer stays in the page (just folded away), so search engines can read all of them. */
export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const uid = useId();

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panel = `${uid}-${item.id}`;
        return (
          <div key={item.id} className={`glass neon overflow-hidden rounded-2xl ${isOpen ? "neon-on" : ""}`}>
            <h3>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                aria-expanded={isOpen}
                aria-controls={panel}
              >
                <span className="font-heading text-base font-bold">{item.question}</span>
                <span
                  aria-hidden
                  className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-flare-cyan/40 text-lg text-flare-cyan transition-transform duration-200 ${
                    isOpen ? "rotate-45" : ""
                  }`}
                >
                  +
                </span>
              </button>
            </h3>
            <div
              id={panel}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className={`overflow-hidden ${isOpen ? "" : "invisible"}`}>
                <p className="px-6 pb-5 text-sm leading-relaxed text-muted">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
