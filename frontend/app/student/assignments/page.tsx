"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type AssignmentDetails = {
  id?: string;
  title?: string | null;
  description?: string | null;
  dueDate?: string | null;
  subject?: {
    name?: string | null;
  } | null;
} | null;

type Assignment = {
  id: string;
  status?: string | null;
  submittedAt?: string | null;
  marks?: number | null;
  remarks?: string | null;
  assignment?: AssignmentDetails;
};

type Filter = "ALL" | "PENDING" | "SUBMITTED" | "GRADED";

const FILTERS: { label: string; value: Filter }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Submitted", value: "SUBMITTED" },
  { label: "Graded", value: "GRADED" },
];

function statusOf(item: Assignment) {
  return (item.status ?? "PENDING").toUpperCase();
}

function statusAccent(status: string, overdue: boolean) {
  if (overdue) {
    return {
      border: "border-l-rose-600",
      badge: "border-rose-200 bg-rose-50 text-rose-700",
    };
  }

  switch (status) {
    case "SUBMITTED":
      return {
        border: "border-l-[#075b9f]",
        badge: "border-sky-200 bg-sky-50 text-[#075b9f]",
      };
    case "GRADED":
    case "EVALUATED":
      return {
        border: "border-l-emerald-600",
        badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
      };
    default:
      return {
        border: "border-l-amber-500",
        badge: "border-amber-200 bg-amber-50 text-amber-800",
      };
  }
}

function statusLabel(status: string) {
  if (status === "EVALUATED" || status === "GRADED") return "Graded";
  if (status === "SUBMITTED") return "Submitted";
  return "Pending";
}

function formatDate(value?: string | null) {
  if (!value) return "Not specified";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function isOverdue(item: Assignment) {
  const dueDate = item.assignment?.dueDate;
  if (!dueDate) return false;

  const due = new Date(dueDate);
  if (Number.isNaN(due.getTime())) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);

  return (
    due < today &&
    !["SUBMITTED", "EVALUATED", "GRADED"].includes(statusOf(item))
  );
}

export default function StudentAssignmentsPage() {
  const [items, setItems] = useState<Assignment[]>([]);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const loadAssignments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/student/assignments", {
        credentials: "same-origin",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load your assignments.",
        );
      }

      setItems(Array.isArray(data.assignments) ? data.assignments : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading assignments.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAssignments();
  }, [loadAssignments]);

  const counts = useMemo(() => {
    const pending = items.filter(
      (item) =>
        !["SUBMITTED", "EVALUATED", "GRADED"].includes(statusOf(item)),
    ).length;

    const submitted = items.filter(
      (item) => statusOf(item) === "SUBMITTED",
    ).length;

    const graded = items.filter((item) =>
      ["EVALUATED", "GRADED"].includes(statusOf(item)),
    ).length;

    return {
      all: items.length,
      pending,
      submitted,
      graded,
    };
  }, [items]);

  const filteredAssignments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items
      .filter((item) => {
        const status = statusOf(item);

        if (
          filter === "PENDING" &&
          ["SUBMITTED", "EVALUATED", "GRADED"].includes(status)
        ) {
          return false;
        }

        if (filter === "SUBMITTED" && status !== "SUBMITTED") {
          return false;
        }

        if (
          filter === "GRADED" &&
          !["EVALUATED", "GRADED"].includes(status)
        ) {
          return false;
        }

        const title = item.assignment?.title ?? "Assignment";
        const subject = item.assignment?.subject?.name ?? "";

        return (
          !query ||
          title.toLowerCase().includes(query) ||
          subject.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const aDue = a.assignment?.dueDate
          ? new Date(a.assignment.dueDate).getTime()
          : Number.MAX_SAFE_INTEGER;

        const bDue = b.assignment?.dueDate
          ? new Date(b.assignment.dueDate).getTime()
          : Number.MAX_SAFE_INTEGER;

        return aDue - bDue;
      });
  }, [items, filter, search]);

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
              Assignments
            </span>
            <Link
              href="/student/exams"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Exams
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => void loadAssignments()}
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
        <section className="border-b border-slate-200 pb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#075b9f]">
            Practice
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-[#0b1b36]">
            Assignments
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Deadlines, remarks, and marks ordered by due date.
          </p>
        </section>

        <section className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <LedgerCell label="Total" value={counts.all} />
          <LedgerCell label="Pending" value={counts.pending} tone="text-amber-700" />
          <LedgerCell label="Submitted" value={counts.submitted} tone="text-[#075b9f]" />
          <LedgerCell label="Graded" value={counts.graded} tone="text-emerald-700" />
        </section>

        <section className="rounded-md border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
            <div className="flex gap-1 overflow-x-auto">
              {FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  className={`shrink-0 rounded-sm px-2.5 py-1 text-xs font-bold transition ${
                    filter === item.value
                      ? "bg-[#0b1b36] text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-[#0b1b36]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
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
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search title or subject..."
                aria-label="Search assignments"
                className="w-full rounded-sm border border-slate-200 bg-[#f8fafd] py-1.5 pl-8 pr-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#075b9f] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </section>

        {loading ? (
          <section className="rounded-md border border-slate-200 bg-white p-10 text-center">
            <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-[#075b9f]" />
            <p className="mt-3 text-xs font-semibold text-slate-500">
              Loading assignments...
            </p>
          </section>
        ) : error ? (
          <section className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <div>
              <p className="font-bold">Could not load assignments</p>
              <p className="mt-0.5 text-xs text-rose-700">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => void loadAssignments()}
              className="rounded-sm bg-rose-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-800"
            >
              Try again
            </button>
          </section>
        ) : filteredAssignments.length === 0 ? (
          <section className="rounded-md border border-slate-200 bg-white px-6 py-12 text-center">
            <h2 className="text-sm font-black text-[#0b1b36]">
              {search || filter !== "ALL"
                ? "No matching assignments"
                : "No assignments yet"}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-500">
              {search || filter !== "ALL"
                ? "Try another search term or switch status filters."
                : "Your assignments will appear here when assigned."}
            </p>
            {(search || filter !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilter("ALL");
                }}
                className="mt-3 rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0b1b36] hover:border-[#075b9f] hover:text-[#075b9f]"
              >
                Clear filters
              </button>
            )}
          </section>
        ) : (
          <section className="overflow-hidden rounded-md border border-slate-200 bg-white divide-y divide-slate-200">
            {filteredAssignments.map((item, index) => {
              const assignment = item.assignment;
              const status = statusOf(item);
              const overdue = isOverdue(item);
              const accent = statusAccent(status, overdue);
              const isExpanded = expanded === item.id;

              return (
                <article
                  key={item.id || `${assignment?.id ?? "missing"}-${index}`}
                  className={`border-l-2 ${accent.border}`}
                >
                  <div className="grid items-center gap-3 p-4 transition hover:bg-[#fafbfd] lg:grid-cols-[1fr_140px_96px_auto]">
                    <button
                      type="button"
                      onClick={() => setExpanded(isExpanded ? null : item.id)}
                      aria-expanded={isExpanded}
                      className="min-w-0 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="break-words text-sm font-black text-[#0b1b36]">
                          {assignment?.title || "Assignment details unavailable"}
                        </h2>

                        <span
                          className={`rounded-sm border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${accent.badge}`}
                        >
                          {statusLabel(status)}
                        </span>

                        {overdue && (
                          <span className="rounded-sm border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-700">
                            Overdue
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs font-medium text-slate-500">
                        {assignment?.subject?.name ?? "General"}
                      </p>
                    </button>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Due
                      </p>
                      <p className="mt-0.5 text-xs font-bold tabular-nums text-[#0b1b36]">
                        {formatDate(assignment?.dueDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Marks
                      </p>
                      <p className="mt-0.5 text-xs font-black tabular-nums text-[#0b1b36]">
                        {item.marks ?? "—"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpanded(isExpanded ? null : item.id)}
                      className="inline-flex items-center justify-between gap-1.5 rounded-sm border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0b1b36] transition hover:border-[#075b9f] hover:text-[#075b9f] lg:justify-center"
                    >
                      <span>{isExpanded ? "Hide" : "Details"}</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className={`h-3.5 w-3.5 transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-slate-200 bg-[#fafbfd] p-4 sm:px-5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Instructions
                      </p>

                      <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                        {assignment?.description ||
                          "No additional instructions have been provided."}
                      </p>

                      {!assignment && (
                        <p className="mt-3 rounded-sm border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
                          Assignment details could not be loaded. Please contact
                          your institute.
                        </p>
                      )}

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-sm border border-slate-200 bg-white p-3.5">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Submission date
                          </p>
                          <p className="mt-1 text-xs font-bold tabular-nums text-[#0b1b36]">
                            {item.submittedAt
                              ? formatDate(item.submittedAt)
                              : "Not submitted"}
                          </p>
                        </div>

                        <div className="rounded-sm border border-slate-200 bg-white p-3.5">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Teacher remarks
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-xs font-medium text-slate-700">
                            {item.remarks || "No remarks yet"}
                          </p>
                        </div>
                      </div>

                      {!["SUBMITTED", "EVALUATED", "GRADED"].includes(
                        status,
                      ) && (
                        <div className="mt-3 rounded-sm border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
                          File upload and submission are not enabled on this
                          page yet.
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}

        {!loading && !error && items.length > 0 && (
          <p className="text-right font-mono text-[11px] tabular-nums text-slate-500">
            {filteredAssignments.length} / {items.length}
          </p>
        )}
      </main>
    </div>
  );
}

function LedgerCell({
  label,
  value,
  tone = "text-[#0b1b36]",
}: {
  label: string;
  value: number;
  tone?: string;
}) {
  return (
    <div className="px-4 py-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className={`mt-1 text-xl font-black tabular-nums ${tone}`}>{value}</p>
    </div>
  );
}