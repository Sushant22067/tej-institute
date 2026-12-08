"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type StudentResourceItem = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  fileName: string | null;
  courseId: string;
  courseName: string;
  subjectName: string;
  chapterNumber: number;
  chapterTitle: string;
};

type TypeFilter = "ALL" | "NOTES" | "VIDEO" | "DPP" | "PYQ";

const TYPE_FILTERS: { value: TypeFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "NOTES", label: "PDF Notes" },
  { value: "VIDEO", label: "Videos" },
  { value: "DPP", label: "DPP" },
  { value: "PYQ", label: "PYQ" },
];

function resourceAccent(type: string): {
  code: string;
  label: string;
  border: string;
  badge: string;
} {
  switch (type.toUpperCase()) {
    case "VIDEO":
      return {
        code: "VID",
        label: "Video",
        border: "border-l-[#075b9f]",
        badge: "border-sky-200 bg-sky-50 text-[#075b9f]",
      };
    case "NOTES":
      return {
        code: "PDF",
        label: "Notes",
        border: "border-l-[#0b1b36]",
        badge: "border-slate-300 bg-slate-100 text-[#0b1b36]",
      };
    case "DPP":
      return {
        code: "DPP",
        label: "DPP",
        border: "border-l-amber-500",
        badge: "border-amber-200 bg-amber-50 text-amber-800",
      };
    case "PYQ":
      return {
        code: "PYQ",
        label: "PYQ",
        border: "border-l-emerald-600",
        badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
      };
    default:
      return {
        code: "FILE",
        label: type,
        border: "border-l-slate-300",
        badge: "border-slate-200 bg-slate-100 text-slate-600",
      };
  }
}

export function StudentResourcesClient({
  resources,
}: {
  resources: StudentResourceItem[];
}) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");
  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const subjects = useMemo(() => {
    const names = new Set<string>();
    for (const item of resources) {
      names.add(item.subjectName);
    }
    return ["ALL", ...Array.from(names).sort((a, b) => a.localeCompare(b))];
  }, [resources]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: resources.length };
    for (const item of resources) {
      const key = item.type.toUpperCase();
      map[key] = (map[key] ?? 0) + 1;
    }
    return map;
  }, [resources]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return resources.filter((item) => {
      if (typeFilter !== "ALL" && item.type.toUpperCase() !== typeFilter) {
        return false;
      }
      if (subjectFilter !== "ALL" && item.subjectName !== subjectFilter) {
        return false;
      }
      if (!q) return true;

      return (
        item.title.toLowerCase().includes(q) ||
        item.subjectName.toLowerCase().includes(q) ||
        item.chapterTitle.toLowerCase().includes(q) ||
        item.courseName.toLowerCase().includes(q) ||
        (item.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [resources, typeFilter, subjectFilter, search]);

  const chapterGroups = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        courseName: string;
        subjectName: string;
        chapterNumber: number;
        chapterTitle: string;
        items: StudentResourceItem[];
      }
    >();

    for (const item of filtered) {
      const key = `${item.courseId}::${item.subjectName}::${item.chapterNumber}::${item.chapterTitle}`;
      const existing = map.get(key);

      if (existing) {
        existing.items.push(item);
      } else {
        map.set(key, {
          key,
          courseName: item.courseName,
          subjectName: item.subjectName,
          chapterNumber: item.chapterNumber,
          chapterTitle: item.chapterTitle,
          items: [item],
        });
      }
    }

    return Array.from(map.values());
  }, [filtered]);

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
            <Link
              href="/student/courses"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Courses
            </Link>
            <span className="flex h-full items-center border-b-2 border-[#075b9f] text-[#0b1b36]">
              Resources
            </span>
          </nav>

          <span className="font-mono text-xs font-bold tabular-nums text-slate-500">
            {resources.length} total
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
        <section className="border-b border-slate-200 pb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#075b9f]">
            Study
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-[#0b1b36]">
            Resources
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            PDF notes, video lectures, DPPs, and PYQs grouped by chapter.
          </p>
        </section>

        <section className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <LedgerCell label="PDF Notes" value={counts.NOTES ?? 0} />
          <LedgerCell
            label="Videos"
            value={counts.VIDEO ?? 0}
            tone="text-[#075b9f]"
          />
          <LedgerCell
            label="DPP"
            value={counts.DPP ?? 0}
            tone="text-amber-700"
          />
          <LedgerCell
            label="PYQ"
            value={counts.PYQ ?? 0}
            tone="text-emerald-700"
          />
        </section>

        {resources.length > 0 && (
          <section className="rounded-md border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
              <div className="flex gap-1 overflow-x-auto">
                {TYPE_FILTERS.map((item) => {
                  const active = typeFilter === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setTypeFilter(item.value)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-bold transition ${
                        active
                          ? "bg-[#0b1b36] text-white"
                          : "text-slate-600 hover:bg-slate-100 hover:text-[#0b1b36]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          active ? "text-slate-300" : "text-slate-400"
                        }`}
                      >
                        {counts[item.value] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                {subjects.length > 2 && (
                  <select
                    value={subjectFilter}
                    onChange={(event) => setSubjectFilter(event.target.value)}
                    aria-label="Filter by subject"
                    className="rounded-sm border border-slate-200 bg-[#f8fafd] px-2.5 py-1.5 text-xs font-bold text-[#0b1b36] focus:border-[#075b9f] focus:bg-white focus:outline-none"
                  >
                    {subjects.map((subject) => (
                      <option key={subject} value={subject}>
                        {subject === "ALL" ? "All subjects" : subject}
                      </option>
                    ))}
                  </select>
                )}

                <div className="relative sm:w-56">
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
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search chapter or title..."
                    aria-label="Search resources"
                    className="w-full rounded-sm border border-slate-200 bg-[#f8fafd] py-1.5 pl-8 pr-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#075b9f] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {resources.length === 0 ? (
          <section className="rounded-md border border-slate-200 bg-white p-10 text-center">
            <h2 className="text-sm font-black text-[#0b1b36]">
              No resources published yet
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Notes, videos, DPPs, and PYQs for your batch will appear here.
            </p>
          </section>
        ) : chapterGroups.length === 0 ? (
          <section className="rounded-md border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm font-bold text-[#0b1b36]">
              No resources match your filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setTypeFilter("ALL");
                setSubjectFilter("ALL");
                setSearch("");
              }}
              className="mt-3 rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0b1b36] hover:border-[#075b9f] hover:text-[#075b9f]"
            >
              Reset filters
            </button>
          </section>
        ) : (
          <div className="space-y-4">
            {chapterGroups.map((group) => (
              <section
                key={group.key}
                className="overflow-hidden rounded-md border border-slate-200 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#fafbfd] px-4 py-3 sm:px-5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#075b9f]">
                      {group.courseName} · {group.subjectName} · Chapter{" "}
                      {String(group.chapterNumber).padStart(2, "0")}
                    </p>
                    <h2 className="mt-0.5 text-base font-black text-[#0b1b36]">
                      {group.chapterTitle}
                    </h2>
                  </div>

                  <span className="font-mono text-[11px] font-bold tabular-nums text-slate-500">
                    {group.items.length}
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {group.items.map((resource) => {
                    const accent = resourceAccent(resource.type);

                    return (
                      <Link
                        key={resource.id}
                        href={`/api/student/resources/${resource.id}/view`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group flex items-center gap-3.5 border-l-2 px-4 py-3.5 transition hover:bg-[#fafbfd] sm:px-5 ${accent.border}`}
                      >
                        <span
                          className={`grid h-9 w-11 shrink-0 place-items-center rounded-sm border font-mono text-[10px] font-black ${accent.badge}`}
                        >
                          {accent.code}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-[#0b1b36] group-hover:text-[#075b9f]">
                            {resource.title}
                          </span>

                          <span className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
                            <span className="font-semibold">{accent.label}</span>
                            {resource.fileName && (
                              <span className="max-w-[240px] truncate font-mono text-[10px] text-slate-400">
                                {resource.fileName}
                              </span>
                            )}
                          </span>

                          {resource.description && (
                            <span className="mt-1 block line-clamp-1 text-xs text-slate-500">
                              {resource.description}
                            </span>
                          )}
                        </span>

                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="h-3.5 w-3.5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#075b9f]"
                        >
                          <path d="M7 17 17 7M9 7h8v8" />
                        </svg>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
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