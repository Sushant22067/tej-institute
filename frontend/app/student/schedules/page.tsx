"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type ScheduleItem = {
  id: string;
  title: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room?: string | null;
  teacher?: string | null;
  batch?: { name: string } | null;
  subject?: { name: string } | null;
};

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

function parseMinutes(raw: string): number | null {
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toUpperCase();

  if (minutes > 59 || hours > 24) return null;
  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

function formatTime(raw: string): string {
  const mins = parseMinutes(raw);
  if (mins === null) return raw;

  const h24 = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 || 12;

  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

function sortByStart(a: ScheduleItem, b: ScheduleItem): number {
  const ma = parseMinutes(a.startTime);
  const mb = parseMinutes(b.startTime);
  if (ma !== null && mb !== null) return ma - mb;
  return a.startTime.localeCompare(b.startTime);
}

function getSlotState(
  item: ScheduleItem,
  todayIndex: number,
  nowMinutes: number,
): "LIVE" | "NEXT" | "DONE" | null {
  if (item.dayOfWeek !== todayIndex) return null;

  const start = parseMinutes(item.startTime);
  const end = parseMinutes(item.endTime);
  if (start === null || end === null) return null;

  if (nowMinutes >= start && nowMinutes < end) return "LIVE";
  if (nowMinutes < start) return "NEXT";
  return "DONE";
}

export default function SchedulePage() {
  const todayIndex = new Date().getDay();

  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDay, setSelectedDay] = useState<number>(todayIndex);
  const [viewMode, setViewMode] = useState<"day" | "week">("day");
  const [nowMinutes, setNowMinutes] = useState(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  const loadSchedule = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/student/schedules", {
        credentials: "same-origin",
        cache: "no-store",
        signal,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        throw new Error(
          data.error || data.message || "Unable to load schedule.",
        );
      }

      setItems(Array.isArray(data.schedules) ? data.schedules : []);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadSchedule(controller.signal);
    return () => controller.abort();
  }, [loadSchedule]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      setNowMinutes(now.getHours() * 60 + now.getMinutes());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const countsByDay = useMemo(() => {
    const counts = Array<number>(7).fill(0);
    for (const item of items) {
      if (item.dayOfWeek >= 0 && item.dayOfWeek <= 6) {
        counts[item.dayOfWeek] += 1;
      }
    }
    return counts;
  }, [items]);

  const dayItems = useMemo(
    () =>
      items
        .filter((item) => item.dayOfWeek === selectedDay)
        .sort(sortByStart),
    [items, selectedDay],
  );

  const firstUpcomingId = useMemo(() => {
    const todaySorted = items
      .filter((item) => item.dayOfWeek === todayIndex)
      .sort(sortByStart);
    const next = todaySorted.find(
      (item) => getSlotState(item, todayIndex, nowMinutes) === "NEXT",
    );
    return next?.id ?? null;
  }, [items, todayIndex, nowMinutes]);

  const weekGroups = useMemo(
    () =>
      DAYS.map((dayName, dayIndex) => ({
        dayName,
        dayIndex,
        classes: items
          .filter((item) => item.dayOfWeek === dayIndex)
          .sort(sortByStart),
      })).filter((group) => group.classes.length > 0),
    [items],
  );

  const renderRow = (item: ScheduleItem) => {
    const state = getSlotState(item, todayIndex, nowMinutes);
    const isNext = state === "NEXT" && item.id === firstUpcomingId;

    const borderTone =
      state === "LIVE"
        ? "border-l-emerald-600"
        : isNext
          ? "border-l-[#075b9f]"
          : state === "DONE"
            ? "border-l-slate-300"
            : "border-l-[#0b1b36]";

    return (
      <article
        key={item.id}
        className={`grid items-center gap-3 border-l-2 p-4 transition hover:bg-[#fafbfd] sm:grid-cols-[172px_1fr_auto] sm:px-5 ${borderTone} ${
          state === "DONE" ? "opacity-70" : ""
        }`}
      >
        <div>
          <p className="text-sm font-black tabular-nums text-[#0b1b36]">
            {formatTime(item.startTime)} – {formatTime(item.endTime)}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
            {DAYS[item.dayOfWeek]}
          </p>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-sm border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#075b9f]">
              {item.subject?.name ?? "Class"}
            </span>

            {state === "LIVE" && (
              <span className="inline-flex items-center gap-1 rounded-sm border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-emerald-600"
                />
                Ongoing
              </span>
            )}

            {isNext && (
              <span className="rounded-sm border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                Up next
              </span>
            )}

            {state === "DONE" && (
              <span className="rounded-sm border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Finished
              </span>
            )}
          </div>

          <h3 className="mt-1.5 text-sm font-black text-[#0b1b36]">
            {item.title}
          </h3>

          {item.batch?.name && (
            <p className="mt-0.5 text-xs text-slate-500">
              Batch: {item.batch.name}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-600 sm:justify-end">
          {item.teacher && (
            <span className="rounded-sm border border-slate-200 bg-[#f8fafd] px-2.5 py-1">
              {item.teacher}
            </span>
          )}
          {item.room && (
            <span className="rounded-sm border border-slate-200 bg-[#f8fafd] px-2.5 py-1">
              Room {item.room}
            </span>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-950">
      <header className="border-b border-slate-200 bg-white px-4 sm:px-6">
        <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between gap-4">
          <nav
            aria-label="Section links"
            className="flex h-full items-center gap-6 text-xs font-bold sm:text-sm"
          >
            <Link
              href="/student"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Overview
            </Link>
            <span className="flex h-full items-center border-b-2 border-[#075b9f] text-[#0b1b36]">
              Calendar
            </span>
            <Link
              href="/student/attendance"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Attendance
            </Link>
          </nav>

          <div className="inline-flex rounded-sm border border-slate-200 bg-[#fafbfd] p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setViewMode("day")}
              className={`rounded-sm px-2.5 py-1 transition ${
                viewMode === "day"
                  ? "bg-[#0b1b36] text-white"
                  : "text-slate-600 hover:text-[#0b1b36]"
              }`}
            >
              Day
            </button>
            <button
              type="button"
              onClick={() => setViewMode("week")}
              className={`rounded-sm px-2.5 py-1 transition ${
                viewMode === "week"
                  ? "bg-[#0b1b36] text-white"
                  : "text-slate-600 hover:text-[#0b1b36]"
              }`}
            >
              Week ({items.length})
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
        <section className="border-b border-slate-200 pb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#075b9f]">
            Campus
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-[#0b1b36]">
            Class Schedule
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Timings, faculty, and classroom details for your enrolled batches.
          </p>
        </section>

        {viewMode === "day" && (
          <section className="space-y-2">
            <div className="grid grid-cols-7 divide-x divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white">
              {DAYS.map((day, index) => {
                const active = selectedDay === index;
                const isToday = index === todayIndex;
                const count = countsByDay[index];

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(index)}
                    className={`flex flex-col items-center justify-center px-1.5 py-3 text-center transition ${
                      active
                        ? "bg-[#0b1b36] text-white"
                        : "bg-white text-slate-700 hover:bg-[#fafbfd]"
                    }`}
                  >
                    <span className="text-xs font-black sm:text-sm">
                      {day.slice(0, 3)}
                    </span>
                    <span
                      className={`mt-1 font-mono text-[10px] font-bold tabular-nums ${
                        active
                          ? "text-sky-200"
                          : isToday
                            ? "text-[#075b9f]"
                            : "text-slate-400"
                      }`}
                    >
                      {count > 0 ? `${count}` : isToday ? "Today" : "—"}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedDay !== todayIndex && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedDay(todayIndex)}
                  className="text-xs font-bold text-[#075b9f] hover:underline"
                >
                  Jump to today ({DAYS[todayIndex]})
                </button>
              </div>
            )}
          </section>
        )}

        {loading ? (
          <div
            className="overflow-hidden rounded-md border border-slate-200 bg-white divide-y divide-slate-100"
            aria-busy="true"
          >
            {[0, 1, 2].map((n) => (
              <div key={n} className="animate-pulse p-5">
                <div className="h-4 w-32 rounded-sm bg-slate-200" />
                <div className="mt-2.5 h-3.5 w-52 rounded-sm bg-slate-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => loadSchedule()}
              className="rounded-sm bg-rose-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-800"
            >
              Retry
            </button>
          </div>
        ) : viewMode === "week" ? (
          weekGroups.length === 0 ? (
            <div className="rounded-md border border-slate-200 bg-white p-10 text-center">
              <h2 className="text-sm font-black text-[#0b1b36]">
                No classes scheduled yet
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Your weekly timetable will appear once published.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {weekGroups.map((group) => (
                <section
                  key={group.dayName}
                  className="overflow-hidden rounded-md border border-slate-200 bg-white"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 bg-[#fafbfd] px-4 py-2.5 sm:px-5">
                    <h2 className="text-xs font-black uppercase tracking-[0.14em] text-[#0b1b36]">
                      {group.dayName}
                      {group.dayIndex === todayIndex ? " · Today" : ""}
                    </h2>
                    <span className="font-mono text-[11px] font-bold tabular-nums text-slate-500">
                      {group.classes.length}
                    </span>
                  </div>
                  <div className="divide-y divide-slate-200">
                    {group.classes.map(renderRow)}
                  </div>
                </section>
              ))}
            </div>
          )
        ) : dayItems.length === 0 ? (
          <div className="rounded-md border border-slate-200 bg-white p-10 text-center">
            <h2 className="text-sm font-black text-[#0b1b36]">
              No classes on {DAYS[selectedDay]}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Use this slot for revision, notes, or a practice test.
            </p>
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => setViewMode("week")}
                className="mt-3 rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0b1b36] hover:border-[#075b9f] hover:text-[#075b9f]"
              >
                See full week ({items.length})
              </button>
            )}
          </div>
        ) : (
          <section className="overflow-hidden rounded-md border border-slate-200 bg-white divide-y divide-slate-200">
            {dayItems.map(renderRow)}
          </section>
        )}
      </main>
    </div>
  );
}