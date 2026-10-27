"use client";

import { useEffect, useState } from "react";

const resultSlides = [
  {
    year: "2024",
    image: "/images/results-2024.jpeg",
    label: "Academic Results",
  },
  {
    year: "2025",
    image: "/images/results-2025.jpeg",
    label: "Academic Results",
  },
  {
    year: "2026",
    image: "/images/results-2026.jpeg",
    label: "Academic Results",
  },
];

export default function Results() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % resultSlides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [isPaused]);

  const activeResult = resultSlides[activeSlide];

  return (
    <section
      id="results"
      className="scroll-mt-24 overflow-hidden bg-[#07111f] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">

        {/* Section heading */}
        <div className="mb-10 flex flex-col justify-between gap-6 sm:mb-12 lg:flex-row lg:items-end">

          <div className="max-w-3xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-cyan-400" />

              <p className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-400">
                TEJ Institute
              </p>
            </div>

            <h2 className="text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Results that
              <span className="block text-cyan-400">
                speak for themselves.
              </span>
            </h2>

            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-400 sm:text-lg">
              Every result represents dedication, consistent effort,
              and the pursuit of academic excellence.
            </p>
          </div>

          {/* Current year indicator */}
          <div className="flex items-center gap-4 lg:pb-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 text-cyan-400"
                aria-hidden="true"
              >
                <path
                  d="M4 19V5m0 14h16M8 15l4-4 3 3 5-7"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Celebrating achievements
              </p>
              <p className="mt-1 text-xl font-bold text-white">
                {activeResult.year}
              </p>
            </div>
          </div>
        </div>

        {/* Results image showcase */}
        <div
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b1728] shadow-2xl shadow-black/30 sm:rounded-3xl"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setIsPaused(false);
            }
          }}
        >
          {/* Image header */}
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-4 sm:px-7 sm:py-5">
            <div>
              <p className="text-sm font-bold text-white sm:text-base">
                {activeResult.label}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                TEJ Institute · {activeResult.year}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              <span className="text-xs font-semibold text-slate-300">
                Our achievements
              </span>
            </div>
          </div>

          {/* Images: natural dimensions, no cropping */}
          <div className="relative">
            {resultSlides.map((slide, index) => (
              <div
                key={slide.year}
                className={
                  index === activeSlide
                    ? "block"
                    : "hidden"
                }
                aria-hidden={index !== activeSlide}
              >
                <img
                  src={slide.image}
                  alt={`TEJ Institute academic results for ${slide.year}`}
                  className="block h-auto w-full object-contain"
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                />
              </div>
            ))}
          </div>

          {/* Image navigation */}
          <div className="flex flex-col gap-5 border-t border-white/10 bg-[#0b1728] px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                Browse results
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {resultSlides.map((slide, index) => (
                  <button
                    key={slide.year}
                    type="button"
                    onClick={() => setActiveSlide(index)}
                    aria-pressed={activeSlide === index}
                    aria-label={`Show results for ${slide.year}`}
                    className={`rounded-full px-5 py-2.5 text-sm font-bold transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1728] ${
                      activeSlide === index
                        ? "bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/10"
                        : "border border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/30 hover:bg-white/10"
                    }`}
                  >
                    {slide.year}
                  </button>
                ))}
              </div>
            </div>

            {/* Previous / Next */}
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <p className="text-sm font-medium tabular-nums text-slate-500">
                <span className="text-white">
                  {String(activeSlide + 1).padStart(2, "0")}
                </span>
                {" / "}
                {String(resultSlides.length).padStart(2, "0")}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide(
                      (activeSlide - 1 + resultSlides.length) %
                        resultSlides.length
                    )
                  }
                  aria-label="Previous results"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white transition hover:border-cyan-400 hover:bg-cyan-400 hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path
                      d="m15 18-6-6 6-6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide(
                      (activeSlide + 1) % resultSlides.length
                    )
                  }
                  aria-label="Next results"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white transition hover:border-cyan-400 hover:bg-cyan-400 hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path
                      d="m9 18 6-6-6-6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Closing message */}
        <div className="mt-8 flex flex-col gap-3 text-center sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p className="text-sm leading-7 text-slate-400">
            Years of effort. Countless milestones. A shared commitment to excellence.
          </p>

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
            Learn · Achieve · Excel
          </p>
        </div>
      </div>
    </section>
  );
}