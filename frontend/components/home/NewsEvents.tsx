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
        console.error("News events loading error:", error);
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
        current >= items.length - 1 ? 0 : current + 1
      );
    }, 5000);

    return () => clearInterval(timer);
  }, [items.length]);

  // Keep the active index valid if the list changes.
  useEffect(() => {
    setActiveIndex((current) =>
      items.length === 0 ? 0 : Math.min(current, items.length - 1)
    );
  }, [items.length]);

  function previousSlide() {
    setActiveIndex((current) =>
      current === 0 ? items.length - 1 : current - 1
    );
  }

  function nextSlide() {
    setActiveIndex((current) =>
      current >= items.length - 1 ? 0 : current + 1
    );
  }

  if (loading) {
    return (
      <section className="bg-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="h-[360px] animate-pulse rounded-[32px] bg-slate-200 sm:h-[460px]" />
        </div>
      </section>
    );
  }

  if (items.length === 0) return null;

  const activeItem = items[activeIndex];

  const formattedDate = activeItem.eventDate
    ? new Date(activeItem.eventDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "TEJ Institute";

  return (
    <section className="bg-slate-50 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-600">
              TEJ Institute
            </p>

            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
              News, Events &amp; Updates
            </h2>

            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-500 sm:text-lg sm:leading-8">
              Stay updated with the latest events, announcements,
              achievements and activities at TEJ Institute.
            </p>
          </div>

          <div className="hidden text-sm font-bold text-slate-400 sm:block">
            Latest Updates
          </div>
        </div>

        {/* Featured event */}
        <div className="relative mt-10 overflow-hidden rounded-3xl bg-slate-950 shadow-2xl sm:mt-12 sm:rounded-[32px]">
          <div className="grid lg:grid-cols-[1.05fr_.95fr]">
            {/* Image area: preserves the complete original image */}
            <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden bg-slate-900 sm:min-h-[360px] lg:min-h-[520px]">
              {/* Soft background fills unused space for any image ratio */}
              <img
                key={`bg-${activeItem.id}`}
                src={activeItem.imageUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-2xl"
              />

              <img
                key={activeItem.id}
                src={activeItem.imageUrl}
                alt={activeItem.title}
                className="relative z-10 block max-h-[560px] w-full object-contain"
                loading="eager"
              />

              <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/40 via-transparent to-black/10" />

              <div className="absolute left-4 top-4 z-30 sm:left-6 sm:top-6">
                <span className="rounded-full bg-white px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-900 shadow-lg sm:px-4 sm:text-xs">
                  {activeItem.category}
                </span>
              </div>

              <div className="absolute bottom-4 left-4 z-30 sm:bottom-6 sm:left-6">
                <p className="text-xs font-bold text-white drop-shadow sm:text-sm">
                  {formattedDate}
                </p>
              </div>
            </div>

            {/* Event details */}
            <div className="flex min-w-0 flex-col justify-center px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-14">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">
                {activeItem.category}
              </p>

              <h3 className="mt-4 break-words text-2xl font-black leading-tight text-white sm:mt-5 sm:text-4xl">
                {activeItem.title}
              </h3>

              {activeItem.description && (
                <p className="mt-5 whitespace-pre-line break-words text-sm leading-7 text-slate-300 sm:mt-6 sm:text-lg sm:leading-8">
                  {activeItem.description}
                </p>
              )}

              <div className="mt-6 flex items-center gap-3 sm:mt-8">
                <span className="h-px w-10 shrink-0 bg-cyan-400" />
                <span className="text-sm font-bold text-slate-400">
                  {formattedDate}
                </span>
              </div>

              <div className="mt-8 flex items-center justify-between gap-4 sm:mt-10">
                <div className="flex flex-wrap items-center gap-2">
                  {items.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-label={`Show update ${index + 1}: ${item.title}`}
                      aria-current={index === activeIndex ? "true" : undefined}
                      className={`h-2 rounded-full transition-all ${
                        index === activeIndex
                          ? "w-8 bg-cyan-400"
                          : "w-2 bg-slate-700 hover:bg-slate-500"
                      }`}
                    />
                  ))}
                </div>

                {items.length > 1 && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={previousSlide}
                      aria-label="Previous update"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition hover:bg-white/10 sm:h-11 sm:w-11"
                    >
                      ←
                    </button>

                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="Next update"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition hover:bg-white/10 sm:h-11 sm:w-11"
                    >
                      →
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Event thumbnails */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {items.slice(0, 4).map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View ${item.title}`}
              aria-pressed={index === activeIndex}
              className={`group min-w-0 overflow-hidden rounded-2xl border text-left transition ${
                index === activeIndex
                  ? "border-cyan-400 bg-white shadow-lg"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
              }`}
            >
              {/* Fixed thumbnail frame, complete image stays visible */}
              <div className="relative flex h-36 items-center justify-center overflow-hidden bg-slate-900 sm:h-44 lg:h-40">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-xl"
                />

                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className="relative z-10 h-full w-full object-contain transition duration-300 group-hover:scale-[1.03]"
                />

                <span className="absolute left-2 top-2 z-20 max-w-[calc(100%-1rem)] truncate rounded-full bg-white px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-slate-900 sm:text-[10px]">
                  {item.category}
                </span>
              </div>

              <div className="p-3 sm:p-4">
                <p className="text-[10px] font-bold text-slate-400 sm:text-xs">
                  {item.eventDate
                    ? new Date(item.eventDate).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "TEJ Institute"}
                </p>

                <h4 className="mt-2 line-clamp-2 break-words text-xs font-black leading-5 text-slate-900 sm:text-sm sm:leading-6">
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