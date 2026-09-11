"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/* ============================================================
   EDIT STUDENT TESTIMONIALS HERE
   ============================================================ */

const testimonials = [
  {
    name: "Tanvi Rane",
    category: "NEET Preparation",
    text: "Write the real student experience here. Keep it natural and genuine.",
    photo: "/testimonials/student-1.jpg",
  },

  {
    name: "Anshika Singh",
    category: "HSC Boards",
    text: "Tej is great for detailed explanation of each topic in depth with reason.... Basic concepts are crystal clear till last❤️",
    photo: "/testimonials/student-2.jpg",
  },

  {
    name: "STUDENT NAME 3",
    category: "Class 12",
    text: "Write the third student's real experience here.",
    photo: "/testimonials/student-3.jpg",
  },

  {
    name: "STUDENT NAME 4",
    category: "Class 10",
    text: "Write the fourth student's real experience here.",
    photo: "/testimonials/student-4.jpg",
  },

  {
    name: "STUDENT NAME 5",
    category: "Competitive Preparation",
    text: "Write the fifth student's real experience here.",
    photo: "/testimonials/student-5.jpg",
  },
];

/* ============================================================
   DO NOT EDIT BELOW THIS LINE
   ============================================================ */

export default function Testimonials() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((current) =>
        current === testimonials.length - 1 ? 0 : current + 1
      );
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const testimonial = testimonials[activeIndex];

  const previous = () => {
    setActiveIndex((current) =>
      current === 0 ? testimonials.length - 1 : current - 1
    );
  };

  const next = () => {
    setActiveIndex((current) =>
      current === testimonials.length - 1 ? 0 : current + 1
    );
  };

  return (
    <section className="bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">

        {/* Heading */}

        <div className="text-center">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">
            Student & Parent Experience
          </p>

          <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            Learning experiences that matter.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-400">
            Hear directly from students and parents about their experience
            with TEJ Institute.
          </p>
        </div>

        {/* Testimonial */}

        <div className="relative mx-auto mt-14 max-w-5xl">

          <article
            key={activeIndex}
            className="grid overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.04] lg:grid-cols-[320px_1fr]"
          >

            {/* Student Photo */}

            <div className="relative min-h-[360px] bg-slate-900">
              <Image
                src={testimonial.photo}
                alt={testimonial.name}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 320px"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

              {/* Student Name on Mobile / Image */}

              <div className="absolute bottom-5 left-5 lg:hidden">
                <p className="font-black text-white">
                  {testimonial.name}
                </p>

                <p className="text-sm text-slate-300">
                  {testimonial.category}
                </p>
              </div>
            </div>

            {/* Testimonial Content */}

            <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-14">

              {/* Stars */}

              <div className="flex gap-1 text-xl text-amber-400">
                ★★★★★
              </div>

              {/* Quote */}

              <blockquote className="mt-7 text-2xl font-semibold leading-relaxed text-white sm:text-3xl">
                “{testimonial.text}”
              </blockquote>

              {/* Student Details */}

              <div className="mt-9 border-t border-white/10 pt-6">

                <p className="hidden font-black text-white lg:block">
                  {testimonial.name}
                </p>

                <p className="mt-1 text-sm text-cyan-400">
                  {testimonial.category}
                </p>

              </div>

            </div>

          </article>

          {/* Controls */}

          <div className="mt-8 flex items-center justify-between">

            {/* Previous / Next */}

            <div className="flex gap-3">

              <button
                type="button"
                onClick={previous}
                aria-label="Previous testimonial"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-lg transition hover:bg-white/10"
              >
                ←
              </button>

              <button
                type="button"
                onClick={next}
                aria-label="Next testimonial"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-lg transition hover:bg-white/10"
              >
                →
              </button>

            </div>

            {/* Dots */}

            <div className="flex items-center gap-2">

              {testimonials.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show testimonial ${index + 1}`}
                  className="p-1"
                >
                  <span
                    className={`block h-2 rounded-full transition-all ${
                      activeIndex === index
                        ? "w-8 bg-cyan-400"
                        : "w-2 bg-white/30 hover:bg-white/60"
                    }`}
                  />
                </button>
              ))}

            </div>

            {/* Counter */}

            <div className="text-sm font-bold text-white/50">
              <span className="text-cyan-400">
                {String(activeIndex + 1).padStart(2, "0")}
              </span>
              {" / "}
              {String(testimonials.length).padStart(2, "0")}
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}