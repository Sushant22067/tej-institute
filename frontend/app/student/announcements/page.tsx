"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type Announcement = {
  id: string;
  title: string;
  message: string;
  priority: string;
  createdAt: string;
  updatedAt?: string;
};

type PriorityFilter = "ALL" | "URGENT" | "HIGH" | "NORMAL" | "LOW";

const PRIORITY_RANK: Record<string, number> = {
  URGENT: 0,
  HIGH: 1,
  NORMAL: 2,
  LOW: 3,
};

const COLLAPSE_AT = 260;

function normalizePriority(raw: string): "URGENT" | "HIGH" | "NORMAL" | "LOW" {
  const upper = raw.trim().toUpperCase();
  if (upper === "URGENT" || upper === "HIGH" || upper === "LOW") return upper;
  return "NORMAL";
}

function priorityAccent(priority: string): {
  border: string;
  badge: string;
} {
  switch (normalizePriority(priority)) {
    case "URGENT":
      return {
        border: "border-l-rose-600",
        badge: "border-rose-200 bg-rose-50 text-rose-700",
      };
    case "HIGH":
      return {
        border: "border-l-amber-500",
        badge: "border-amber-200 bg-amber-50 text-amber-800",
      };
    case "LOW":
      return {
        border: "border-l-slate-300",
        badge: "border-slate-200 bg-slate-100 text-slate-600",
      };
    default:
      return {
        border: "border-l-[#075b9f]",
        badge: "border-sky-200 bg-sky-50 text-[#075b9f]",
      };
  }
}

function formatPostedDate(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const startOfItem = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate(),
  ).getTime();
  const diffDays = Math.round((startOfToday - startOfItem) / 86_400_000);

  const exact = parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  if (diffDays === 0) return `Today · ${exact}`;
  if (diffDays === 1) return `Yesterday · ${exact}`;
  return exact;
}

function wasEdited(createdAt: string, updatedAt?: string): boolean {
  if (!updatedAt) return false;
  const created = new Date(createdAt).getTime();
  const updated = new Date(updatedAt).getTime();
  if (Number.isNaN(created) || Number.isNaN(updated)) return false;
  return updated - created > 60_000;
}

export default function StudentAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<PriorityFilter>("ALL");
  const [query, setQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const loadAnnouncements = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/student/announcements", {
        credentials: "same-origin",
        cache: "no-store",
        signal,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        throw new Error(
          data.error || data.message || "Unable to load announcements.",
        );
      }

      setAnnouncements(
        Array.isArray(data.announcements) ? data.announcements : [],
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadAnnouncements(controller.signal);
    return () => controller.abort();
  }, [loadAnnouncements]);

  const urgentCount = useMemo(
    () =>
      announcements.filter((item) => {
        const p = normalizePriority(item.priority);
        return p === "URGENT" || p === "HIGH";
      }).length,
    [announcements],
  );

  const visibleAnnouncements = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return [...announcements]
      .filter((item) => {
        if (filter !== "ALL" && normalizePriority(item.priority) !== filter) {
          return false;
        }
        if (!needle) return true;
        return (
          item.title.toLowerCase().includes(needle) ||
          item.message.toLowerCase().includes(needle)
        );
      })
      .sort((a, b) => {
        const rankA = PRIORITY_RANK[normalizePriority(a.priority)] ?? 2;
        const rankB = PRIORITY_RANK[normalizePriority(b.priority)] ?? 2;
        if (rankA !== rankB) return rankA - rankB;
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
  }, [announcements, filter, query]);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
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
              Announcements
            </span>
          </nav>

          <button
            type="button"
            onClick={() => void loadAnnouncements()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-sm border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-[#075b9f] hover:text-[#075b9f] disabled:opacity-50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              className="h-3.5 w-3.5"
            >
              <path d="M20 12a8 8 0 1 1-2.34-5.66L20 8.7" />
              <path d="M20 4v4.7h-4.7" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
        <section className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#075b9f]">
              Campus
            </p>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-[#0b1b36]">
              Announcements
            </h1>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Batch updates, test notices, and institute circulars.
            </p>
          </div>

          <div className="flex items-center gap-3 border border-slate-200 bg-white px-4 py-2.5 rounded-md">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Total
              </p>
              <p className="text-base font-black tabular-nums text-[#0b1b36]">
                {announcements.length}
              </p>
            </div>
            <div className="h-7 w-px bg-slate-200" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Priority
              </p>
              <p className="text-base font-black tabular-nums text-rose-700">
                {urgentCount}
              </p>
            </div>
          </div>
        </section>

        {!loading && !error && announcements.length > 0 && (
          <section className="rounded-md border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
              <div className="flex gap-1 overflow-x-auto">
                {(["ALL", "URGENT", "HIGH", "NORMAL", "LOW"] as const).map(
                  (option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFilter(option)}
                      className={`shrink-0 rounded-sm px-2.5 py-1 text-xs font-bold transition ${
                        filter === option
                          ? "bg-[#0b1b36] text-white"
                          : "text-slate-600 hover:bg-slate-100 hover:text-[#0b1b36]"
                      }`}
                    >
                      {option === "ALL"
                        ? "All"
                        : option.charAt(0) + option.slice(1).toLowerCase()}
                    </button>
                  ),
                )}
              </div>

              <div className="relative sm:w-64">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search notices..."
                  aria-label="Search announcements"
                  className="w-full rounded-sm border border-slate-200 bg-[#f8fafd] py-1.5 pl-8 pr-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#075b9f] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </section>
        )}

        {loading ? (
          <div
            className="overflow-hidden rounded-md border border-slate-200 bg-white divide-y divide-slate-100"
            aria-busy="true"
          >
            {[0, 1, 2].map((n) => (
              <div key={n} className="animate-pulse p-5">
                <div className="h-4 w-56 rounded-sm bg-slate-200" />
                <div className="mt-2 h-3 w-32 rounded-sm bg-slate-100" />
                <div className="mt-4 h-3 w-full rounded-sm bg-slate-100" />
                <div className="mt-2 h-3 w-4/5 rounded-sm bg-slate-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadAnnouncements()}
              className="rounded-sm bg-rose-700 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-rose-800"
            >
              Retry
            </button>
          </div>
        ) : announcements.length === 0 ? (
          <div className="rounded-md border border-slate-200 bg-white p-10 text-center">
            <h2 className="text-sm font-black text-[#0b1b36]">
              No announcements yet
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              New notices from your institute will appear here.
            </p>
          </div>
        ) : visibleAnnouncements.length === 0 ? (
          <div className="rounded-md border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm font-bold text-[#0b1b36]">
              No notices match your filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter("ALL");
                setQuery("");
              }}
              className="mt-3 rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0b1b36] hover:border-[#075b9f] hover:text-[#075b9f]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <section className="overflow-hidden rounded-md border border-slate-200 bg-white divide-y divide-slate-200">
            {visibleAnnouncements.map((item) => {
              const priority = normalizePriority(item.priority);
              const accent = priorityAccent(priority);
              const isLong = item.message.length > COLLAPSE_AT;
              const expanded = Boolean(expandedIds[item.id]) || !isLong;
              const body = expanded
                ? item.message
                : `${item.message.slice(0, COLLAPSE_AT).trimEnd()}…`;

              return (
                <article
                  key={item.id}
                  className={`border-l-2 p-5 transition hover:bg-[#fafbfd] ${accent.border}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h2 className="break-words text-base font-black tracking-tight text-[#0b1b36]">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-xs font-medium tabular-nums text-slate-500">
                        {formatPostedDate(item.createdAt)}
                        {wasEdited(item.createdAt, item.updatedAt)
                          ? " · Updated"
                          : ""}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-sm border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${accent.badge}`}
                    >
                      {priority}
                    </span>
                  </div>

                  <div className="mt-3.5 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                    {body}
                  </div>

                  {isLong && (
                    <button
                      type="button"
                      onClick={() => toggleExpanded(item.id)}
                      className="mt-3 text-xs font-bold text-[#075b9f] hover:underline"
                    >
                      {expanded ? "Show less" : "Read more"}
                    </button>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}