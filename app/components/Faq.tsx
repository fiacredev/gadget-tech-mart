"use client";
import { useState } from "react";
import { PlusIcon } from "./Icons";
import { faqs } from "../lib/data";

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="wrapper scroll-mt-24 py-12 md:py-16">
      <div className="mx-auto mb-8 max-w-xl text-center">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand">Need help?</span>
        <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-ink md:text-[38px]">
          Frequently Asked Questions
        </h2>
      </div>
      <div className="mx-auto max-w-3xl space-y-3">
        {faqs.map((f, i) => {
          const isOpen = open === i;
          return (
            <div
              key={f.q}
              className={`rounded-2xl border transition-colors ${
                isOpen ? "border-brand/30 bg-sky/60" : "border-black/5 bg-surface"
              }`}
            >
              <h3>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-${i}`}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[13px] font-semibold text-ink"
                >
                  {f.q}
                  <span className={isOpen ? "text-brand" : "text-muted"}>
                    <PlusIcon open={isOpen} />
                  </span>
                </button>
              </h3>
              {isOpen && (
                <p id={`faq-${i}`} className="px-5 pb-4 text-[12px] leading-relaxed text-muted">
                  {f.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
