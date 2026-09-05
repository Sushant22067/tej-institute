"use client";

import { useState } from "react";
import { faqs } from "@/lib/data";

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="scroll-mt-24 bg-slate-50"
    >
      <div className="mx-auto max-w-4xl px-5 py-24 lg:px-8">

        <div className="text-center">

          <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">
            Frequently Asked Questions
          </p>

          <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            Questions, answered.
          </h2>

        </div>

        <div className="mt-12 space-y-3">

          {faqs.map((faq, index) => {

            const isOpen = open === index;

            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >

                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left"
                >

                  <span className="font-black">
                    {faq.question}
                  </span>

                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-lg font-bold transition ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  >
                    +
                  </span>

                </button>

                {isOpen && (
                  <div className="px-6 pb-6">
                    <p className="leading-7 text-slate-600">
                      {faq.answer}
                    </p>
                  </div>
                )}

              </div>
            );

          })}

        </div>

      </div>
    </section>
  );
}