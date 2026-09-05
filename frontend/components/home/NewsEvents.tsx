"use client";

import { useEffect, useState } from "react";

type NewsEvent = {
  id: string;
  title: string;
  description: string | null;
  category:
    | "NEWS"
    | "EVENT"
    | "ANNOUNCEMENT"
    | "ACHIEVEMENT"
    | "WORKSHOP"
    | "GALLERY";
  imageUrl: string;
  eventDate: string | null;
  displayOrder: number;
};

export default function NewsEvents() {
  const [items, setItems] = useState<NewsEvent[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadNewsEvents() {
      try {
        const response = await fetch("/api/news-events", {
          cache: "no-store",
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setItems(data.newsEvents ?? []);
        }
      } catch (error) {
        console.error(
          "News events loading error:",
          error
        );
      } finally {
        setLoading(false);
      }
    }

    loadNewsEvents();
  }, []);

  useEffect(() => {
    if (items.length <= 1) return;

    const timer = setInterval(() => {
      setActiveIndex((current) =>
        current === items.length - 1
          ? 0
          : current + 1
      );
    }, 5000);

    return () => clearInterval(timer);
  }, [items.length]);

  function previousSlide() {
    setActiveIndex((current) =>
      current === 0
        ? items.length - 1
        : current - 1
    );
  }

  function nextSlide() {
    setActiveIndex((current) =>
      current === items.length - 1
        ? 0
        : current + 1
    );
  }

  if (loading) {
    return (
      <section className="bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="h-[460px] animate-pulse rounded-[32px] bg-slate-200" />
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return null;
  }

  const activeItem = items[activeIndex];

  const formattedDate = activeItem.eventDate
    ? new Date(
        activeItem.eventDate
      ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "TEJ Institute";

  return (
    <section className="bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">

        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-600">
              TEJ Institute
            </p>

            <h2 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
              News, Events & Updates
            </h2>

            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-500">
              Stay updated with the latest events,
              announcements, achievements and activities
              at TEJ Institute.
            </p>
          </div>

          <div className="hidden text-sm font-bold text-slate-400 sm:block">
            Latest Updates
          </div>
        </div>

        <div className="relative mt-12 overflow-hidden rounded-[32px] bg-slate-950 shadow-2xl">
          <div className="grid min-h-[460px] lg:grid-cols-[1.05fr_.95fr]">

            <div className="relative min-h-[280px] overflow-hidden lg:min-h-[460px]">
              <img
                key={activeItem.id}
                src={activeItem.imageUrl}
                alt={activeItem.title}
                className="absolute inset-0 h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

              <div className="absolute left-6 top-6">
                <span className="rounded-full bg-white px-4 py-2 text-xs font-black uppercase tracking-widest text-slate-900 shadow-lg">
                  {activeItem.category}
                </span>
              </div>

              <div className="absolute bottom-6 left-6 right-6">
                <p className="text-sm font-bold text-white/70">
                  {formattedDate}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-center px-7 py-10 sm:px-10 lg:px-14">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">
                {activeItem.category}
              </p>

              <h3 className="mt-5 text-3xl font-black leading-tight text-white sm:text-4xl">
                {activeItem.title}
              </h3>

              {activeItem.description && (
                <p className="mt-6 text-base leading-8 text-slate-400 sm:text-lg">
                  {activeItem.description}
                </p>
              )}

              <div className="mt-8 flex items-center gap-3">
                <span className="h-px w-10 bg-cyan-400" />

                <span className="text-sm font-bold text-slate-500">
                  {formattedDate}
                </span>
              </div>

              <div className="mt-10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {items.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setActiveIndex(index)
                      }
                      aria-label={`Show update ${
                        index + 1
                      }`}
                      className={`h-2 rounded-full transition-all ${
                        index === activeIndex
                          ? "w-8 bg-cyan-400"
                          : "w-2 bg-slate-700 hover:bg-slate-500"
                      }`}
                    />
                  ))}
                </div>

                {items.length > 1 && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={previousSlide}
                      aria-label="Previous update"
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition hover:bg-white/10"
                    >
                      ←
                    </button>

                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="Next update"
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition hover:bg-white/10"
                    >
                      →
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.slice(0, 4).map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`group overflow-hidden rounded-2xl border text-left transition ${
                index === activeIndex
                  ? "border-cyan-400 bg-white shadow-lg"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
              }`}
            >
              <div className="relative h-32 overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-black/20" />

                <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-900">
                  {item.category}
                </span>
              </div>

              <div className="p-4">
                <p className="text-xs font-bold text-slate-400">
                  {item.eventDate
                    ? new Date(
                        item.eventDate
                      ).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }
                      )
                    : "TEJ Institute"}
                </p>

                <h4 className="mt-2 line-clamp-2 text-sm font-black leading-6 text-slate-900">
                  {item.title}
                </h4>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}