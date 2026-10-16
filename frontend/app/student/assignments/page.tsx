
"use client";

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

const filters: { label: string; value: Filter }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Submitted", value: "SUBMITTED" },
  { label: "Graded", value: "GRADED" },
];

function statusOf(item: Assignment) {
  return (item.status ?? "PENDING").toUpperCase();
}

function statusStyle(status: string) {
  switch (status) {
    case "SUBMITTED":
      return "bg-blue-50 text-blue-700 ring-blue-200";
    case "GRADED":
    case "EVALUATED":
      return "bg-green-50 text-green-700 ring-green-200";
    default:
      return "bg-amber-50 text-amber-700 ring-amber-200";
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
    day: "numeric",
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
          data.message || "Unable to load your assignments."
        );
      }

      setItems(
        Array.isArray(data.assignments) ? data.assignments : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading assignments."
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
        !["SUBMITTED", "EVALUATED", "GRADED"].includes(statusOf(item))
    ).length;

    const submitted = items.filter(
      (item) => statusOf(item) === "SUBMITTED"
    ).length;

    const graded = items.filter((item) =>
      ["EVALUATED", "GRADED"].includes(statusOf(item))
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

        if (filter === "PENDING" &&
          ["SUBMITTED", "EVALUATED", "GRADED"].includes(status)) {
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
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              TEJ Institute · Student Portal
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              My Assignments
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Stay on top of your work, deadlines and results.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadAssignments()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
          >
            <span aria-hidden="true">↻</span>
            Refresh
          </button>
        </header>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Total assignments" value={counts.all} icon="📚" />
          <StatCard label="Pending" value={counts.pending} icon="⏳" />
          <StatCard label="Submitted" value={counts.submitted} icon="📤" />
          <StatCard label="Graded" value={counts.graded} icon="✓" />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {filters.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    filter === item.value
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search assignments or subjects..."
              aria-label="Search assignments"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 lg:max-w-sm"
            />
          </div>
        </section>

        {loading ? (
          <section className="rounded-2xl border bg-white p-12 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
            <p className="mt-4 text-sm text-slate-500">
              Loading your assignments...
            </p>
          </section>
        ) : error ? (
          <section className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="font-semibold text-red-800">
              Could not load assignments
            </p>
            <p className="mt-2 text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => void loadAssignments()}
              className="mt-4 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try again
            </button>
          </section>
        ) : filteredAssignments.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="text-4xl">📝</div>

            <h2 className="mt-4 text-lg font-bold">
              {search || filter !== "ALL"
                ? "No matching assignments"
                : "No assignments yet"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {search || filter !== "ALL"
                ? "Try another search term or select a different filter."
                : "Your assignments will appear here when they are assigned to you."}
            </p>

            {(search || filter !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilter("ALL");
                }}
                className="mt-4 font-semibold text-blue-600 hover:underline"
              >
                Clear filters
              </button>
            )}
          </section>
        ) : (
          <section className="space-y-3">
            {filteredAssignments.map((item, index) => {
              const assignment = item.assignment;
              const status = statusOf(item);
              const overdue = isOverdue(item);
              const isExpanded = expanded === item.id;

              return (
                <article
                  key={item.id || `${assignment?.id ?? "missing"}-${index}`}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-slate-300"
                >
                  <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        setExpanded(isExpanded ? null : item.id)
                      }
                      aria-expanded={isExpanded}
                      className="flex min-w-0 flex-1 gap-3 text-left"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl">
                        📄
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="break-words font-bold text-slate-900">
                            {assignment?.title || "Assignment details unavailable"}
                          </h2>

                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyle(status)}`}
                          >
                            {statusLabel(status)}
                          </span>

                          {overdue && (
                            <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-200">
                              Overdue
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                          {assignment?.subject?.name ?? "General"}
                        </p>

                        <p className="mt-2 text-xs text-slate-500">
                          Due: {formatDate(assignment?.dueDate)}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:justify-end lg:border-0 lg:pt-0">
                      <div className="text-left sm:text-right">
                        <p className="text-xs text-slate-500">Marks</p>
                        <p className="mt-1 font-bold">
                          {item.marks ?? "—"}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setExpanded(isExpanded ? null : item.id)
                        }
                        className="text-sm font-semibold text-blue-600"
                      >
                        {isExpanded ? "Hide details ↑" : "View details ↓"}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50 p-4 sm:p-5">
                      <h3 className="font-semibold">Assignment details</h3>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                        {assignment?.description ||
                          "No additional instructions have been provided."}
                      </p>

                      {!assignment && (
                        <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                          Assignment details could not be loaded. Please contact your institute.
                        </p>
                      )}

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border bg-white p-4">
                          <p className="text-xs text-slate-500">
                            Submission date
                          </p>
                          <p className="mt-1 text-sm font-semibold">
                            {item.submittedAt
                              ? formatDate(item.submittedAt)
                              : "Not submitted"}
                          </p>
                        </div>

                        <div className="rounded-xl border bg-white p-4">
                          <p className="text-xs text-slate-500">
                            Teacher remarks
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-sm font-medium">
                            {item.remarks || "No remarks yet"}
                          </p>
                        </div>
                      </div>

                      {!["SUBMITTED", "EVALUATED", "GRADED"].includes(status) && (
                        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                          You can view the assignment details here. File upload and submission are not enabled on this page yet.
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
          <p className="text-center text-xs text-slate-400">
            Showing {filteredAssignments.length} of {items.length} assignments
          </p>
        )}
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-500 sm:text-sm">
          {label}
        </p>
        <span className="text-lg" aria-hidden="true">
          {icon}
        </span>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
        {value}
      </p>
    </div>
  );
}
