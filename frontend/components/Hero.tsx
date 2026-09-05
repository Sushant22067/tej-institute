"use client";

import { useEffect, useState } from "react";

const slides = [
  {
    eyebrow: "ADMISSIONS OPEN",
    title: "New batches.",
    highlight: "New beginnings.",
    description:
      "Start your academic journey with focused learning, strong concepts and structured preparation at TEJ Institute.",
    primary: "Explore Courses",
    secondary: "Enquire Now",
    image: "/images/hero-1.png",
  },

  {
    eyebrow: "TEJ INSTITUTE",
    title: "Build strong",
    highlight: "foundations.",
    description:
      "Understand concepts properly, practise consistently and develop the confidence to take on your academic goals.",
    primary: "Discover TEJ",
    secondary: "Talk to Us",
    image: "/images/hero-2.png",
  },

  {
    eyebrow: "COMPETITIVE PREPARATION",
    title: "Prepare with",
    highlight: "purpose.",
    description:
      "A focused learning environment for students working towards competitive examinations and long-term academic goals.",
    primary: "View Programs",
    secondary: "Enquire Now",
    image: "/images/hero-3.png",
  },

  {
    eyebrow: "TEJ INSTITUTE • EST. 2022",
    title: "Your journey.",
    highlight: "Our guidance.",
    description:
      "Learn with discipline, practise with consistency and keep improving with the right academic support.",
    primary: "Know More",
    secondary: "Contact TEJ",
    image: "/images/hero-4.png",
  },
];

export default function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((current) => {
        if (current === slides.length - 1) {
          return 0;
        }

        return current + 1;
      });
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  const slide = slides[activeSlide];

  return (
    <section
      id="top"
      className="relative h-[720px] min-h-[680px] overflow-hidden bg-[#07111f] sm:h-[760px] lg:h-[780px]"
    >
      {/* =====================================================
          BACKGROUND IMAGE
      ====================================================== */}

      {slides.map((item, index) => (
        <div
          key={item.image}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            activeSlide === index
              ? "z-10 opacity-100"
              : "z-0 opacity-0"
          }`}
        >
          <img
            src={item.image}
            alt=""
            className={`h-full w-full object-cover ${
              activeSlide === index
                ? "animate-[heroZoom_6s_ease-out_forwards]"
                : ""
            }`}
          />
        </div>
      ))}

      {/* =====================================================
          DARK OVERLAYS
      ====================================================== */}

      {/* General dark overlay */}

      <div className="absolute inset-0 z-20 bg-black/25" />

      {/* Left-side gradient for text */}

      <div className="absolute inset-0 z-20 bg-gradient-to-r from-[#020817]/95 via-[#020817]/65 to-transparent" />

      {/* Bottom gradient */}

      <div className="absolute inset-x-0 bottom-0 z-20 h-56 bg-gradient-to-t from-[#020817]/80 to-transparent" />

      {/* =====================================================
          HERO CONTENT
      ====================================================== */}

      <div className="relative z-30 mx-auto flex h-full max-w-7xl items-center px-5 lg:px-8">

        <div
          key={activeSlide}
          className="max-w-2xl animate-[heroTextIn_.8s_ease-out]"
        >

          {/* Eyebrow */}

          <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-white/15 bg-black/20 px-4 py-2.5 backdrop-blur-md">

            <span className="relative flex h-2.5 w-2.5">

              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-60" />

              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-400" />

            </span>

            <span className="text-xs font-black tracking-[0.15em] text-white">
              {slide.eyebrow}
            </span>

          </div>

          {/* Heading */}

          <h1 className="text-5xl font-black leading-[0.98] tracking-[-0.045em] text-white sm:text-6xl lg:text-7xl">

            {slide.title}

            <br />

            <span className="text-cyan-400">
              {slide.highlight}
            </span>

          </h1>

          {/* Description */}

          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-200 sm:text-xl">
            {slide.description}
          </p>

          {/* Buttons */}

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">

            <a
              href="#courses"
              className="rounded-xl bg-white px-7 py-4 text-center font-black text-slate-950 shadow-xl transition hover:-translate-y-0.5 hover:bg-slate-100"
            >
              {slide.primary} →
            </a>

            <a
              href="#contact"
              className="rounded-xl border border-white/20 bg-black/20 px-7 py-4 text-center font-bold text-white backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/10"
            >
              {slide.secondary}
            </a>

          </div>

          {/* Trust points */}

          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-white/75">

            <span>✓ Expert Guidance</span>

            <span>✓ Structured Learning</span>

            <span>✓ Regular Assessment</span>

          </div>

        </div>

      </div>

      {/* =====================================================
          SLIDE CONTROLS
      ====================================================== */}

      <div className="absolute bottom-8 left-0 right-0 z-40">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 lg:px-8">

          {/* Progress dots */}

          <div className="flex items-center gap-2">

            {slides.map((item, index) => (
              <button
                key={item.image}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                onClick={() => setActiveSlide(index)}
                className="group p-1"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-500 ${
                    activeSlide === index
                      ? "w-12 bg-cyan-400"
                      : "w-5 bg-white/40 group-hover:bg-white/70"
                  }`}
                />
              </button>
            ))}

          </div>

          {/* Slide counter */}

          <div className="flex items-center gap-2 text-sm font-bold">

            <span className="text-cyan-400">
              {String(activeSlide + 1).padStart(2, "0")}
            </span>

            <span className="text-white/40">
              /
            </span>

            <span className="text-white/60">
              {String(slides.length).padStart(2, "0")}
            </span>

          </div>

        </div>

      </div>

      {/* =====================================================
          ANIMATIONS
      ====================================================== */}

      <style jsx>{`
        @keyframes heroTextIn {
          from {
            opacity: 0;
            transform: translateY(24px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes heroZoom {
          from {
            transform: scale(1);
          }

          to {
            transform: scale(1.06);
          }
        }
      `}</style>
    </section>
  );
}