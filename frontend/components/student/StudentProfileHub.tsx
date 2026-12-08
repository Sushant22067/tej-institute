"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import SkyWeatherBanner from "@/components/student/SkyWeatherBanner";

export type HubCourse = {
  id: string;
  name: string;
  batchName: string;
  description: string | null;
};

export type HubResult = {
  id: string;
  name: string;
  date: string;
  score: string;
};

export type HubPulseItem = {
  id: string;
  kind: "LECTURE" | "ASSIGNMENT" | "TEST";
  title: string;
  meta: string;
  href: string;
};

export type HubTimelineItem = {
  id: string;
  year: string;
  day: string;
  month: string;
  tone: "amber" | "emerald" | "blue";
  kind: "RESULT" | "COURSE";
  primaryLabel: string;
  primaryValue: string;
  secondaryLabel: string;
  secondaryValue: string;
  href?: string;
};

type Props = {
  studentName: string;
  studentCode: string | null;
  avatarUrl: string | null;
  batchName: string | null;
  status: string;
  averagePercentage: number | null;
  enrollmentCount: number;
  resultCount: number;
  pulseItems: HubPulseItem[];
  courses: HubCourse[];
  results: HubResult[];
  timeline: HubTimelineItem[];
  weatherLabel?: string | null;
};

type TabKey = "timeline" | "courses" | "results" | "tools";
type FeedFilter = "ALL" | "RESULT" | "COURSE";

const PULSE_ACCENT: Record<
  HubPulseItem["kind"],
  { label: string; border: string; tag: string }
> = {
  LECTURE: {
    label: "Lecture",
    border: "border-l-[#075b9f]",
    tag: "text-[#075b9f]",
  },
  ASSIGNMENT: {
    label: "Assignment",
    border: "border-l-amber-500",
    tag: "text-amber-700",
  },
  TEST: {
    label: "Test",
    border: "border-l-[#0b1b36]",
    tag: "text-[#0b1b36]",
  },
};

const ENTRY_ACCENT: Record<
  HubTimelineItem["tone"],
  { border: string; badge: string }
> = {
  amber: {
    border: "border-l-amber-500",
    badge: "border-amber-200 bg-amber-50 text-amber-800",
  },
  emerald: {
    border: "border-l-emerald-600",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  blue: {
    border: "border-l-[#075b9f]",
    badge: "border-sky-200 bg-sky-50 text-[#075b9f]",
  },
};

const QUICK_TOOLS = [
  {
    code: "01",
    title: "PDF Notes",
    meta: "Chapter sheets and formula summaries",
    href: "/student/pdf-notes",
  },
  {
    code: "02",
    title: "Video Notes",
    meta: "Recorded lectures and topic recaps",
    href: "/student/video-notes",
  },
  {
    code: "03",
    title: "Assignments",
    meta: "Homework tasks and due dates",
    href: "/student/assignments",
  },
  {
    code: "04",
    title: "Exams & Tests",
    meta: "Upcoming and active CBT papers",
    href: "/student/exams",
  },
  {
    code: "05",
    title: "Attendance",
    meta: "Daily presence log",
    href: "/student/attendance",
  },
  {
    code: "06",
    title: "Fees",
    meta: "Installments and receipts",
    href: "/student/fees",
  },
] as const;

function EntrySymbol({ kind }: { kind: HubTimelineItem["kind"] }) {
  if (kind === "RESULT") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-3.5 w-3.5"
      >
        <path d="m5 12.5 4.2 4.2L19 7" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-3.5 w-3.5"
    >
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z" />
      <path d="M4 5.5V21" />
    </svg>
  );
}

function ChevronRight({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

export default function StudentProfileHub({
  studentName,
  studentCode,
  avatarUrl,
  batchName,
  status,
  averagePercentage,
  enrollmentCount,
  resultCount,
  pulseItems,
  courses,
  results,
  timeline,
}: Props) {
  const [activeTab, setActiveTab] = useState<TabKey>("timeline");
  const [feedFilter, setFeedFilter] = useState<FeedFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const primaryCourse = courses[0] ?? null;

  const initials =
    studentName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "ST";

  const filteredTimeline = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return timeline.filter((entry) => {
      if (feedFilter !== "ALL" && entry.kind !== feedFilter) return false;
      if (!q) return true;

      return (
        entry.primaryValue.toLowerCase().includes(q) ||
        entry.secondaryValue.toLowerCase().includes(q) ||
        entry.month.toLowerCase().includes(q)
      );
    });
  }, [timeline, feedFilter, searchQuery]);

  const groupedTimeline = useMemo(() => {
    return filteredTimeline.reduce<Record<string, HubTimelineItem[]>>(
      (acc, item) => {
        if (!acc[item.year]) acc[item.year] = [];
        acc[item.year].push(item);
        return acc;
      },
      {}
    );
  }, [filteredTimeline]);

  const years = useMemo(
    () => Object.keys(groupedTimeline).sort((a, b) => b.localeCompare(a)),
    [groupedTimeline]
  );

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return courses;

    return courses.filter(
      (course) =>
        course.name.toLowerCase().includes(q) ||
        course.batchName.toLowerCase().includes(q) ||
        (course.description ?? "").toLowerCase().includes(q)
    );
  }, [courses, searchQuery]);

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return results;

    return results.filter(
      (result) =>
        result.name.toLowerCase().includes(q) ||
        result.date.toLowerCase().includes(q) ||
        result.score.toLowerCase().includes(q)
    );
  }, [results, searchQuery]);

  const statusIsActive = status.trim().toUpperCase() === "ACTIVE";

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-950">
      {/* Workspace header */}
      <div className="border-b border-slate-200 bg-white px-4 sm:px-6">
        <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between gap-4">
          <nav
            aria-label="Workspace views"
            className="flex h-full items-center gap-6 text-xs font-bold sm:text-sm"
          >
            <span className="flex h-full items-center border-b-2 border-[#075b9f] text-[#0b1b36]">
              Overview
            </span>
            <Link
              href="/student/exams"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Tests
            </Link>
            <Link
              href="/student/schedules"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Calendar
            </Link>
          </nav>

          <div className="flex items-center gap-4 text-xs font-bold">
            <Link
              href="/student/announcements"
              className="text-[#075b9f] hover:underline"
            >
              Announcements
            </Link>
            <Link
              href="/student/profile"
              className="hidden text-slate-500 hover:text-[#0b1b36] sm:inline"
            >
              Profile
            </Link>
          </div>
        </div>
      </div>

      {/* Time & weather sky banner */}
      <SkyWeatherBanner />

      {/* Two-column student workspace */}
      <div className="relative z-10 mx-auto -mt-9 max-w-[1440px] px-4 pb-10 sm:-mt-11 sm:px-6">
        <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
          {/* Left rail: identity dossier + today's agenda */}
          <aside className="space-y-4">
            <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
              <div className="p-4">
                <div className="flex items-start gap-3.5">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-sm border-2 border-white bg-[#0b1b36] ring-1 ring-slate-200">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={studentName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-lg font-black text-white">
                        {initials}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-[11px] font-semibold text-slate-500">
                        {studentCode || "STUDENT"}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${
                          statusIsActive ? "text-emerald-700" : "text-amber-700"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${
                            statusIsActive ? "bg-emerald-600" : "bg-amber-500"
                          }`}
                        />
                        {status}
                      </span>
                    </div>

                    <h1 className="mt-1 truncate text-base font-black tracking-tight text-[#0b1b36]">
                      {studentName}
                    </h1>

                    <p className="mt-0.5 truncate text-xs font-semibold text-slate-500">
                      {batchName || primaryCourse?.name || "TEJ Student"}
                    </p>
                  </div>
                </div>

                {/* Metrics ledger */}
                <div className="mt-4 grid grid-cols-3 divide-x divide-slate-200 border border-slate-200 bg-[#f8fafd]">
                  <div className="px-2 py-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Avg
                    </p>
                    <p className="mt-0.5 text-base font-black tabular-nums text-[#0b1b36]">
                      {averagePercentage !== null ? `${averagePercentage}%` : "—"}
                    </p>
                  </div>

                  <div className="px-2 py-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Courses
                    </p>
                    <p className="mt-0.5 text-base font-black tabular-nums text-[#0b1b36]">
                      {enrollmentCount}
                    </p>
                  </div>

                  <div className="px-2 py-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Tests
                    </p>
                    <p className="mt-0.5 text-base font-black tabular-nums text-[#0b1b36]">
                      {resultCount}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-3.5 grid grid-cols-[1fr_auto] gap-2">
                  <Link
                    href={
                      primaryCourse
                        ? `/student/courses/${primaryCourse.id}`
                        : "/student/courses"
                    }
                    className="flex items-center justify-between rounded-sm bg-[#0b1b36] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#075b9f]"
                  >
                    <span>Continue Study</span>
                    <ChevronRight />
                  </Link>

                  <Link
                    href="/student/attendance"
                    title="Attendance"
                    aria-label="Attendance"
                    className="grid h-8.5 w-9 place-items-center rounded-sm border border-slate-300 bg-white text-slate-700 transition hover:border-[#075b9f] hover:text-[#075b9f]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-4 w-4"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3.5 2" />
                    </svg>
                  </Link>
                </div>
              </div>
            </section>

            {/* Today's lectures, assignments & tests */}
            <section className="rounded-md border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                <h2 className="text-[11px] font-black uppercase tracking-[0.14em] text-[#0b1b36]">
                  Today
                </h2>
                <Link
                  href="/student/schedules"
                  className="text-[11px] font-bold text-[#075b9f] hover:underline"
                >
                  Schedule
                </Link>
              </div>

              {pulseItems.length ? (
                <div className="divide-y divide-slate-100">
                  {pulseItems.map((item) => {
                    const accent = PULSE_ACCENT[item.kind];

                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        className={`group flex items-center justify-between gap-3 border-l-2 px-4 py-3 transition hover:bg-slate-50 ${accent.border}`}
                      >
                        <div className="min-w-0">
                          <p
                            className={`text-[10px] font-extrabold uppercase tracking-wider ${accent.tag}`}
                          >
                            {accent.label}
                          </p>
                          <p className="mt-0.5 truncate text-sm font-bold text-[#0b1b36] group-hover:text-[#075b9f]">
                            {item.title}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {item.meta}
                          </p>
                        </div>

                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#075b9f]" />
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <p className="px-4 py-5 text-xs text-slate-500">
                  No classes, tasks, or tests scheduled for today.
                </p>
              )}
            </section>
          </aside>

          {/* Main column: tabs + filter bar + structured views */}
          <div className="min-w-0 space-y-4">
            <div className="rounded-md border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 px-3 sm:px-5">
                <div
                  role="tablist"
                  aria-label="Student workspace sections"
                  className="flex items-center gap-5 overflow-x-auto text-xs font-bold sm:text-sm"
                >
                  {(
                    [
                      ["timeline", "Study Feed", timeline.length],
                      ["courses", "Courses", courses.length],
                      ["results", "Results", results.length],
                      ["tools", "Tools", QUICK_TOOLS.length],
                    ] as const
                  ).map(([key, label, count]) => {
                    const active = activeTab === key;

                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTab(key)}
                        className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 py-3 transition ${
                          active
                            ? "border-[#075b9f] text-[#0b1b36]"
                            : "border-transparent text-slate-500 hover:text-[#0b1b36]"
                        }`}
                      >
                        <span>{label}</span>
                        <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-400">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {activeTab !== "tools" && (
                  <div className="flex w-full items-center gap-2 pb-3 sm:w-auto sm:pb-0">
                    <div className="relative flex-1 sm:w-52">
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
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={`Filter ${activeTab}...`}
                        aria-label="Filter items"
                        className="w-full rounded-sm border border-slate-200 bg-[#f8fafd] py-1.5 pl-8 pr-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#075b9f] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {activeTab === "timeline" && (
                <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-[#fafbfd] px-3 py-2 sm:px-5">
                  <div className="flex items-center gap-1">
                    {(
                      [
                        ["ALL", "All"],
                        ["RESULT", "Tests"],
                        ["COURSE", "Batches"],
                      ] as const
                    ).map(([value, label]) => {
                      const selected = feedFilter === value;

                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setFeedFilter(value)}
                          className={`rounded-sm px-2.5 py-1 text-[11px] font-bold transition ${
                            selected
                              ? "bg-[#0b1b36] text-white"
                              : "text-slate-600 hover:bg-slate-200/70 hover:text-[#0b1b36]"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <Link
                    href="/student/results"
                    className="text-[11px] font-bold text-[#075b9f] hover:underline"
                  >
                    Full report
                  </Link>
                </div>
              )}
            </div>

            {/* Study Feed */}
            {activeTab === "timeline" && (
              <div className="space-y-5">
                {years.length ? (
                  years.map((year) => (
                    <section
                      key={year}
                      className="overflow-hidden rounded-md border border-slate-200 bg-white"
                    >
                      <div className="flex items-center justify-between border-b border-slate-200 bg-[#fafbfd] px-4 py-2.5">
                        <h2 className="font-mono text-xs font-black tracking-wider text-[#0b1b36]">
                          {year}
                        </h2>
                        <span className="font-mono text-[11px] tabular-nums text-slate-500">
                          {groupedTimeline[year].length}
                        </span>
                      </div>

                      <div className="divide-y divide-slate-100">
                        {groupedTimeline[year].map((entry) => {
                          const accent = ENTRY_ACCENT[entry.tone];
                          const row = (
                            <div
                              className={`group grid items-center gap-3 border-l-2 px-4 py-3.5 transition hover:bg-slate-50 sm:grid-cols-[84px_1fr_auto] ${accent.border}`}
                            >
                              <div className="flex items-baseline gap-1.5 sm:block">
                                <p className="text-sm font-black tabular-nums text-[#0b1b36]">
                                  {entry.day}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {entry.month}
                                </p>
                              </div>

                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-sm border ${accent.badge}`}
                                >
                                  <EntrySymbol kind={entry.kind} />
                                </span>

                                <div className="min-w-0">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                    {entry.primaryLabel}
                                  </p>
                                  <p className="truncate text-sm font-bold text-[#0b1b36] group-hover:text-[#075b9f]">
                                    {entry.primaryValue}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2 sm:justify-end sm:border-t-0 sm:pt-0">
                                <div className="sm:text-right">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    {entry.secondaryLabel}
                                  </p>
                                  <p className="text-xs font-black tabular-nums text-[#0b1b36]">
                                    {entry.secondaryValue}
                                  </p>
                                </div>

                                {entry.href && (
                                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#075b9f]" />
                                )}
                              </div>
                            </div>
                          );

                          return entry.href ? (
                            <Link
                              key={entry.id}
                              href={entry.href}
                              className="block"
                            >
                              {row}
                            </Link>
                          ) : (
                            <div key={entry.id}>{row}</div>
                          );
                        })}
                      </div>
                    </section>
                  ))
                ) : (
                  <div className="rounded-md border border-slate-200 bg-white p-8 text-center">
                    <p className="text-sm font-black text-[#0b1b36]">
                      No matching entries
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Test scores and batch updates appear here in date order.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Courses */}
            {activeTab === "courses" && (
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredCourses.length ? (
                  filteredCourses.map((course) => (
                    <Link
                      key={course.id}
                      href={`/student/courses/${course.id}`}
                      className="group flex flex-col justify-between rounded-md border border-slate-200 bg-white p-4 transition hover:border-[#075b9f]"
                    >
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#075b9f]">
                          {course.batchName}
                        </p>
                        <h3 className="mt-1 text-base font-black text-[#0b1b36] group-hover:text-[#075b9f]">
                          {course.name}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-500">
                          {course.description ||
                            "Open chapters, notes, and practice sets."}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-[#0b1b36]">
                        <span>Open syllabus</span>
                        <ChevronRight className="h-3.5 w-3.5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#075b9f]" />
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="rounded-md border border-slate-200 bg-white p-6 text-sm text-slate-500 sm:col-span-2">
                    No matching courses found.
                  </div>
                )}
              </div>
            )}

            {/* Results */}
            {activeTab === "results" && (
              <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
                {filteredResults.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 bg-[#fafbfd] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-4 py-2.5">Test</th>
                          <th className="px-4 py-2.5">Date</th>
                          <th className="px-4 py-2.5 text-right">Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredResults.map((result) => (
                          <tr
                            key={result.id}
                            className="transition hover:bg-slate-50"
                          >
                            <td className="px-4 py-3 font-bold text-[#0b1b36]">
                              {result.name}
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-500">
                              {result.date}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <span className="inline-block rounded-sm border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-black tabular-nums text-[#0b1b36]">
                                {result.score}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="p-6 text-sm text-slate-500">
                    No matching test results found.
                  </p>
                )}
              </div>
            )}

            {/* Tools */}
            {activeTab === "tools" && (
              <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
                <div className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x lg:grid-cols-3">
                  {QUICK_TOOLS.map((tool) => (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      className="group flex flex-col justify-between p-4 transition hover:bg-slate-50"
                    >
                      <div>
                        <span className="font-mono text-[11px] font-bold text-[#075b9f]">
                          {tool.code}
                        </span>
                        <p className="mt-1 text-sm font-black text-[#0b1b36] group-hover:text-[#075b9f]">
                          {tool.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {tool.meta}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between text-[11px] font-bold text-slate-500 group-hover:text-[#075b9f]">
                        <span>Open</span>
                        <ChevronRight />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}