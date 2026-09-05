"use client";

import { useEffect, useState } from "react";

const resultSlides = [
  {
    year: "2022",
    image: "/images/results-2022.png",
  },
  {
    year: "2023",
    image: "/images/results-2023.png",
  },
  {
    year: "2024",
    image: "/images/results-2024.png",
  },
  {
    year: "2025",
    image: "/images/results-2025.png",
  },
  {
    year: "2026",
    image: "/images/results-2026.png",
  },
];

export default function Results() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((current) =>
        current === resultSlides.length - 1 ? 0 : current + 1
      );
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="results"
      className="scroll-mt-24 bg-[#07111f]"
    >
      {/* =========================
          HEADER
      ========================== */}

      <div className="mx-auto max-w-7xl px-5 pt-24 lg:px-8">

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">

          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">
              TEJ Institute
            </p>

            <h2 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl">
              Our Results
            </h2>

            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-400">
              A journey of learning, preparation and achievement.
            </p>
          </div>

          <p className="text-sm font-semibold text-slate-500">
            2022 — Present
          </p>

        </div>

      </div>

      {/* =========================
          SLIDER
      ========================== */}

      <div className="relative mt-10 h-[560px] overflow-hidden sm:h-[620px] lg:h-[680px]">

        {/* Sliding track */}

        <div
          className="flex h-full transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: `translateX(-${activeSlide * 100}%)`,
          }}
        >

          {resultSlides.map((slide) => (
            <div
              key={slide.year}
              className="relative h-full min-w-full shrink-0"
            >

              <img
                src={slide.image}
                alt={`TEJ Institute results ${slide.year}`}
                className="h-full w-full object-cover"
              />

            </div>
          ))}

        </div>

        {/* Very subtle bottom gradient ONLY for navigation */}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-32 bg-gradient-to-t from-black/50 to-transparent" />

        {/* =========================
            YEAR NAVIGATION
        ========================== */}

        <div className="absolute bottom-7 left-0 right-0 z-30">

          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 lg:px-8">

            <div className="flex items-center gap-2 overflow-x-auto">

              {resultSlides.map((slide, index) => (
                <button
                  key={slide.year}
                  type="button"
                  onClick={() => setActiveSlide(index)}
                  className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-black transition-all duration-300 ${
                    activeSlide === index
                      ? "bg-white text-slate-950"
                      : "border border-white/30 bg-black/20 text-white backdrop-blur-md hover:bg-white/10"
                  }`}
                >
                  {slide.year}
                </button>
              ))}

            </div>

            <div className="ml-4 hidden items-center gap-2 text-sm font-bold sm:flex">

              <span className="text-cyan-400">
                {String(activeSlide + 1).padStart(2, "0")}
              </span>

              <span className="text-white/40">
                /
              </span>

              <span className="text-white/70">
                {String(resultSlides.length).padStart(2, "0")}
              </span>

            </div>

          </div>

        </div>

      </div>

      {/* =========================
          OVERALL ACHIEVEMENTS
      ========================== */}

      <div className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">

        <div className="overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.05]">

          <div className="grid sm:grid-cols-2 lg:grid-cols-4">

            {/* Students */}

            <div className="border-b border-white/10 p-6 sm:border-r lg:border-b-0">

              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Students
              </p>

              <p className="mt-2 text-4xl font-black text-white">
                80
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Students guided
              </p>

            </div>

            {/* Results */}

            <div className="border-b border-white/10 p-6 lg:border-r lg:border-b-0">

              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Results
              </p>

              <p className="mt-2 text-4xl font-black text-cyan-400">
                75
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Academic achievements
              </p>

            </div>

            {/* Top Scores */}

            <div className="border-b border-white/10 p-6 sm:border-r sm:border-b-0">

              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Top Scores
              </p>

              <p className="mt-2 text-4xl font-black text-white">
                30
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Outstanding performances
              </p>

            </div>

            {/* Achievements */}

            <div className="p-6">

              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Achievements
              </p>

              <p className="mt-2 text-4xl font-black text-cyan-400">
                25
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Milestones achieved
              </p>

            </div>

          </div>

          {/* Achievement progress bar */}

          <div className="border-t border-white/10 px-6 py-5">

            <div className="flex items-center justify-between">

              <span className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500">
                Overall Achievement
              </span>

              <span className="text-xs font-bold text-cyan-400">
                85%
              </span>

            </div>

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">

              <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-blue-600 to-cyan-400" />

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}