"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export type Testimonial = {
  id: string;
  name: string;
  category: string;
  text: string;
  mediaType: "VIDEO" | "IMAGE" | "TEXT" | string;
  mediaUrl?: string | null;
  thumbnailUrl?: string | null;
};

type Props = { testimonials?: Testimonial[] };

export default function Testimonials({ testimonials: supplied }: Props) {
  const [items, setItems] = useState<Testimonial[]>(supplied ?? []);
  const [index, setIndex] = useState(0);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (supplied) {
      setItems(supplied);
      return;
    }
    let cancelled = false;
    fetch("/api/testimonials", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load testimonials");
        const data = await response.json();
        if (!cancelled) setItems(Array.isArray(data.testimonials) ? data.testimonials : []);
      })
      .catch(() => { if (!cancelled) setLoadError(true); });
    return () => { cancelled = true; };
  }, [supplied]);

  useEffect(() => {
    if (items.length < 2 || items[index]?.mediaType === "VIDEO") return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % items.length), 7000);
    return () => window.clearInterval(timer);
  }, [index, items]);

  useEffect(() => {
    if (index >= items.length) setIndex(0);
  }, [index, items.length]);

  if (!items.length) {
    if (loadError) return null;
    return null;
  }

  const item = items[index];
  const move = (next: number) => setIndex((next + items.length) % items.length);

  return (
    <section id="testimonials" aria-labelledby="testimonials-heading" className="overflow-hidden bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
            <span className="h-2 w-2 rounded-full bg-cyan-400" /> Student experiences
          </span>
          <h2 id="testimonials-heading" className="mt-6 text-3xl font-black tracking-tight sm:text-5xl">Real students. Real experiences.</h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">Discover what students have to say about their learning experience at TEJ Institute.</p>
        </div>

        <div className="mx-auto mt-12 max-w-6xl sm:mt-16">
          <article key={item.id} className="grid overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] shadow-2xl shadow-black/20 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="relative min-h-[280px] overflow-hidden bg-slate-900 sm:min-h-[400px] lg:min-h-[480px]">
              {item.mediaType === "VIDEO" && item.mediaUrl ? (
                <video key={item.mediaUrl} src={item.mediaUrl} poster={item.thumbnailUrl || undefined} controls playsInline preload="metadata" className="absolute inset-0 h-full w-full bg-black object-contain" aria-label={`${item.name}'s testimonial video`} />
              ) : item.mediaType === "IMAGE" && item.mediaUrl ? (
                <Image src={item.mediaUrl} alt={`${item.name} at TEJ Institute`} fill priority={index === 0} sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" unoptimized />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/60 p-8 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-300/10 text-3xl font-black text-cyan-300">{item.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</div>
                  <p className="mt-5 text-sm font-semibold text-slate-300">TEJ Institute</p>
                  <p className="mt-1 text-xs text-slate-500">Student testimonial</p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/70 to-transparent lg:hidden" />
              <div className="absolute bottom-5 left-5 right-5 lg:hidden"><p className="text-lg font-bold">{item.name}</p><p className="mt-1 text-sm text-cyan-300">{item.category}</p></div>
            </div>

            <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
              <div className="flex items-center justify-between gap-3"><span className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">The TEJ experience</span><span className="text-3xl leading-none text-cyan-300/60" aria-hidden="true">“</span></div>
              <blockquote className="mt-6 break-words text-xl font-semibold leading-relaxed text-white sm:text-2xl lg:text-3xl">{item.text}</blockquote>
              <div className="mt-9 border-t border-white/10 pt-6"><p className="hidden text-lg font-bold sm:block">{item.name}</p><p className="mt-1 text-sm font-medium text-cyan-300">{item.category}</p><p className="mt-3 text-xs text-slate-500">TEJ Institute student experience</p></div>
            </div>
          </article>

          {items.length > 1 && <div className="mt-7 flex items-center justify-between gap-4">
            <div className="flex gap-2">
              <button type="button" onClick={() => move(index - 1)} aria-label="Previous testimonial" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xl transition hover:border-cyan-400/50 hover:bg-cyan-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">←</button>
              <button type="button" onClick={() => move(index + 1)} aria-label="Next testimonial" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xl transition hover:border-cyan-400/50 hover:bg-cyan-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">→</button>
            </div>
            <div className="flex items-center justify-center gap-1.5" aria-label="Choose testimonial">{items.map((entry, i) => <button key={entry.id} type="button" onClick={() => move(i)} aria-label={`Show testimonial ${i + 1}`} aria-current={index === i ? "true" : undefined} className="flex h-8 items-center justify-center px-1"><span className={`block h-2 rounded-full transition-all duration-300 ${index === i ? "w-7 bg-cyan-400" : "w-2 bg-white/25 hover:bg-white/60"}`} /></button>)}</div>
            <p className="text-sm font-bold tabular-nums text-slate-400"><span className="text-cyan-300">{String(index + 1).padStart(2, "0")}</span> / {String(items.length).padStart(2, "0")}</p>
          </div>}
        </div>
      </div>
    </section>
  );
}
