"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Resource = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  url: string | null;
  driveFileId: string | null;
  driveFolderId: string | null;
  fileName: string | null;
  fileSize: number | null;
  mimeType: string | null;
  thumbnailUrl: string | null;
  displayOrder?: number | null;
  createdAt?: string | null;
  course?: {
    id: string;
    name: string;
  } | null;
  chapter?: {
    id: string;
    number?: number | null;
    title?: string | null;
    name?: string | null;
  } | null;
};

type ViewMode = "chapters" | "grid";
type SortMode = "order" | "newest" | "title";

const TYPE_META: Record<
  string,
  { label: string; icon: string; pill: string }
> = {
  NOTES: {
    label: "Notes",
    icon: "📄",
    pill: "bg-blue-50 text-blue-700 border-blue-200/80",
  },
  VIDEO: {
    label: "Video",
    icon: "▶",
    pill: "bg-violet-50 text-violet-700 border-violet-200/80",
  },
  DPP: {
    label: "DPP",
    icon: "📝",
    pill: "bg-amber-50 text-amber-800 border-amber-200/80",
  },
  PYQ: {
    label: "PYQ",
    icon: "📚",
    pill: "bg-cyan-50 text-cyan-800 border-cyan-200/80",
  },
};

const TYPE_FILTERS = ["ALL", "NOTES", "VIDEO", "DPP", "PYQ"] as const;

function getChapterTitle(chapter: Resource["chapter"]) {
  return chapter?.title || chapter?.name || "General";
}

function getChapterDisplay(chapter: Resource["chapter"]) {
  const title = getChapterTitle(chapter);
  if (typeof chapter?.number === "number") {
    return `Ch ${String(chapter.number).padStart(2, "0")} • ${title}`;
  }
  return title;
}

function formatFileSize(bytes: number | null) {
  if (!bytes || bytes <= 0) return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FreeResourceLibrary() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("ALL");
  const [selectedChapter, setSelectedChapter] = useState("ALL");
  const [selectedType, setSelectedType] = useState("ALL");
  const [viewMode, setViewMode] = useState<ViewMode>("chapters");
  const [sortMode, setSortMode] = useState<SortMode>("order");

  async function loadResources() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/free-resources/library");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load resources.");
      }

      setResources(data.resources ?? []);
    } catch (err) {
      console.error(err);
      setError("Unable to load free resources. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResources();
  }, []);

  const courses = useMemo(() => {
    const names = new Set<string>();
    for (const item of resources) {
      if (item.course?.name) names.add(item.course.name);
    }
    return ["ALL", ...Array.from(names)];
  }, [resources]);

  const chapterOptions = useMemo(() => {
    const map = new Map<string, { label: string; number: number }>();

    for (const item of resources) {
      if (selectedCourse !== "ALL" && item.course?.name !== selectedCourse) {
        continue;
      }
      const key = getChapterTitle(item.chapter);
      if (!map.has(key)) {
        map.set(key, {
          label: getChapterDisplay(item.chapter),
          number: item.chapter?.number ?? 9999,
        });
      }
    }

    return Array.from(map.entries()).sort((a, b) => {
      if (a[1].number !== b[1].number) return a[1].number - b[1].number;
      return a[0].localeCompare(b[0]);
    });
  }, [resources, selectedCourse]);

  const countsByType = useMemo(() => {
    const counts: Record<string, number> = { ALL: 0 };

    for (const item of resources) {
      if (selectedCourse !== "ALL" && item.course?.name !== selectedCourse) {
        continue;
      }
      if (
        selectedChapter !== "ALL" &&
        getChapterTitle(item.chapter) !== selectedChapter
      ) {
        continue;
      }
      counts.ALL += 1;
      counts[item.type] = (counts[item.type] ?? 0) + 1;
    }

    return counts;
  }, [resources, selectedCourse, selectedChapter]);

  const filteredResources = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matched = resources.filter((item) => {
      if (selectedCourse !== "ALL" && item.course?.name !== selectedCourse) {
        return false;
      }
      if (
        selectedChapter !== "ALL" &&
        getChapterTitle(item.chapter) !== selectedChapter
      ) {
        return false;
      }
      if (selectedType !== "ALL" && item.type !== selectedType) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        item.title,
        item.description ?? "",
        item.course?.name ?? "",
        getChapterDisplay(item.chapter),
        item.type,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });

    if (sortMode === "title") {
      return [...matched].sort((a, b) => a.title.localeCompare(b.title));
    }

    if (sortMode === "newest") {
      return [...matched].sort((a, b) => {
        const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tB - tA;
      });
    }

    return matched;
  }, [
    resources,
    query,
    selectedCourse,
    selectedChapter,
    selectedType,
    sortMode,
  ]);

  const chapterGroups = useMemo(() => {
    const groups = new Map<
      string,
      {
        key: string;
        courseName: string;
        chapterLabel: string;
        chapterNumber: number;
        items: Resource[];
      }
    >();

    for (const item of filteredResources) {
      const courseName = item.course?.name || "TEJ Digital";
      const chapterTitle = getChapterTitle(item.chapter);
      const groupKey = `${courseName}::${chapterTitle}`;

      if (!groups.has(groupKey)) {
        groups.set(groupKey, {
          key: groupKey,
          courseName,
          chapterLabel: getChapterDisplay(item.chapter),
          chapterNumber: item.chapter?.number ?? 9999,
          items: [],
        });
      }

      groups.get(groupKey)!.items.push(item);
    }

    return Array.from(groups.values()).sort((a, b) => {
      if (a.courseName !== b.courseName) {
        return a.courseName.localeCompare(b.courseName);
      }
      if (a.chapterNumber !== b.chapterNumber) {
        return a.chapterNumber - b.chapterNumber;
      }
      return a.chapterLabel.localeCompare(b.chapterLabel);
    });
  }, [filteredResources]);

  const hasActiveFilters =
    Boolean(query.trim()) ||
    selectedCourse !== "ALL" ||
    selectedChapter !== "ALL" ||
    selectedType !== "ALL";

  function handleCourseChange(course: string) {
    setSelectedCourse(course);
    setSelectedChapter("ALL");
  }

  function resetFilters() {
    setQuery("");
    setSelectedCourse("ALL");
    setSelectedChapter("ALL");
    setSelectedType("ALL");
  }

  return (
    <main className="min-h-screen bg-[#f4f6fa] pb-16">
      <section className="relative overflow-hidden bg-[#07111f] text-white">
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="text-xs font-black text-slate-400 transition hover:text-white sm:text-sm"
            >
              ← TEJ Institute Home
            </Link>

            <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-emerald-300">
              Free Access Unlocked
            </span>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5">
                <img
                  src="/icons/icon-192.png"
                  alt="TEJ Institute"
                  className="h-8 w-8 rounded-lg object-cover ring-1 ring-white/15"
                />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">
                  TEJ Digital Library
                </span>
              </div>

              <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">
                Find your chapter in seconds.
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-300 sm:text-base">
                Grouped by chapter so notes, lectures, DPPs, and PYQs stay
                together when you revise.
              </p>
            </div>

            {!loading && !error && (
              <div className="grid grid-cols-3 gap-2.5 sm:w-auto">
                <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Items
                  </p>
                  <p className="mt-0.5 text-xl font-black text-white">
                    {resources.length}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Chapters
                  </p>
                  <p className="mt-0.5 text-xl font-black text-cyan-400">
                    {chapterGroups.length}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Courses
                  </p>
                  <p className="mt-0.5 text-xl font-black text-white">
                    {Math.max(0, courses.length - 1)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {!loading && !error && resources.length > 0 && (
          <div className="sticky top-3 z-20 mb-7 rounded-3xl border border-slate-200/90 bg-white/95 p-4 shadow-sm backdrop-blur sm:p-5">
            <div className="grid gap-3 lg:grid-cols-[1fr_220px_150px_auto]">
              <div className="relative">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search topic, chapter, or keyword..."
                  aria-label="Search free resources"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-9 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-black text-slate-500 hover:bg-slate-200/70"
                  >
                    ✕
                  </button>
                )}
              </div>

              <select
                value={selectedChapter}
                onChange={(e) => setSelectedChapter(e.target.value)}
                aria-label="Filter by chapter"
                className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
              >
                <option value="ALL">All Chapters</option>
                {chapterOptions.map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                  </option>
                ))}
              </select>

              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sort resources"
                className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
              >
                <option value="order">Syllabus Order</option>
                <option value="newest">Newest First</option>
                <option value="title">A → Z</option>
              </select>

              <div
                role="group"
                aria-label="Layout view"
                className="inline-flex rounded-2xl bg-slate-100 p-1"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("chapters")}
                  className={`flex-1 rounded-xl px-3 py-1.5 text-xs font-black transition ${
                    viewMode === "chapters"
                      ? "bg-white text-slate-950 shadow-xs"
                      : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  By Chapter
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`flex-1 rounded-xl px-3 py-1.5 text-xs font-black transition ${
                    viewMode === "grid"
                      ? "bg-white text-slate-950 shadow-xs"
                      : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  Grid
                </button>
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
              <div className="flex flex-wrap gap-1.5">
                {TYPE_FILTERS.map((type) => {
                  const active = selectedType === type;
                  const label =
                    type === "ALL" ? "All" : TYPE_META[type]?.label ?? type;
                  const count = countsByType[type] ?? 0;

                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black transition ${
                        active
                          ? "bg-slate-950 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-950"
                      }`}
                    >
                      <span>{label}</span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                          active
                            ? "bg-white/15 text-white"
                            : "bg-white text-slate-500"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {courses.length > 2 && (
                <div className="flex flex-wrap gap-1.5">
                  {courses.map((course) => {
                    const active = selectedCourse === course;
                    return (
                      <button
                        key={course}
                        type="button"
                        onClick={() => handleCourseChange(course)}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                          active
                            ? "bg-blue-600 text-white"
                            : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                        }`}
                      >
                        {course === "ALL" ? "All Courses" : course}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {hasActiveFilters && (
              <div className="mt-3 flex items-center justify-between text-xs font-bold text-slate-500">
                <span>
                  Showing {filteredResources.length} of {resources.length}{" "}
                  resources
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-black text-blue-600 hover:text-blue-700"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        )}

        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((group) => (
              <div
                key={group}
                className="animate-pulse rounded-3xl border border-slate-200 bg-white p-6"
              >
                <div className="h-5 w-48 rounded-lg bg-slate-200" />
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="h-24 rounded-2xl bg-slate-100" />
                  <div className="h-24 rounded-2xl bg-slate-100" />
                  <div className="h-24 rounded-2xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="font-bold text-red-700">{error}</p>
            <button
              type="button"
              onClick={loadResources}
              className="mt-4 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-black text-white transition hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && resources.length === 0 && (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
            <div className="text-4xl">📚</div>
            <h2 className="mt-4 text-2xl font-black text-slate-950">
              Free resources coming soon.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">
              Our faculty is preparing learning resources for students. Please
              check back soon.
            </p>
          </div>
        )}

        {!loading &&
          !error &&
          resources.length > 0 &&
          filteredResources.length === 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-lg font-black text-slate-950">
                Nothing matched those filters
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Try switching back to All Chapters or clearing your search.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-black text-white transition hover:bg-slate-800"
              >
                Reset Filters
              </button>
            </div>
          )}

        {!loading &&
          !error &&
          filteredResources.length > 0 &&
          viewMode === "chapters" && (
            <div className="space-y-5">
              {chapterGroups.map((group) => (
                <section
                  key={group.key}
                  className="overflow-hidden rounded-[26px] border border-slate-200/90 bg-white shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-5 py-4 sm:px-6">
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-wider text-blue-600">
                        {group.courseName}
                      </p>
                      <h2 className="mt-0.5 text-lg font-black text-slate-950">
                        {group.chapterLabel}
                      </h2>
                    </div>

                    <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                      {group.items.length}{" "}
                      {group.items.length === 1 ? "item" : "items"}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {group.items.map((resource) => {
                      const meta = TYPE_META[resource.type] ?? {
                        label: resource.type,
                        icon: "📘",
                        pill: "bg-slate-100 text-slate-700 border-slate-200",
                      };
                      const sizeLabel = formatFileSize(resource.fileSize);

                      return (
                        <Link
                          key={resource.id}
                          href={`/free-resources/${resource.id}`}
                          className="group flex flex-col justify-between gap-3 px-5 py-4 transition hover:bg-blue-50/40 sm:flex-row sm:items-center sm:px-6"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider ${meta.pill}`}
                              >
                                <span>{meta.icon}</span>
                                <span>{meta.label}</span>
                              </span>

                              {sizeLabel && (
                                <span className="text-[11px] font-bold text-slate-400">
                                  {sizeLabel}
                                </span>
                              )}
                            </div>

                            <h3 className="mt-1.5 text-base font-black text-slate-950 transition group-hover:text-blue-700">
                              {resource.title}
                            </h3>

                            {resource.description && (
                              <p className="mt-1 line-clamp-1 text-sm text-slate-500">
                                {resource.description}
                              </p>
                            )}
                          </div>

                          <span className="inline-flex shrink-0 items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-black text-white transition group-hover:bg-blue-700">
                            Open →
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}

        {!loading &&
          !error &&
          filteredResources.length > 0 &&
          viewMode === "grid" && (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredResources.map((resource) => {
                const meta = TYPE_META[resource.type] ?? {
                  label: resource.type,
                  icon: "📘",
                  pill: "bg-slate-100 text-slate-700 border-slate-200",
                };
                const sizeLabel = formatFileSize(resource.fileSize);

                return (
                  <article
                    key={resource.id}
                    className="group flex flex-col overflow-hidden rounded-[24px] border border-slate-200/90 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-black uppercase tracking-wider ${meta.pill}`}
                      >
                        <span>{meta.icon}</span>
                        <span>{meta.label}</span>
                      </span>

                      {sizeLabel && (
                        <span className="text-[11px] font-bold text-slate-400">
                          {sizeLabel}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {resource.course?.name && (
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                          {resource.course.name}
                        </span>
                      )}
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                        {getChapterDisplay(resource.chapter)}
                      </span>
                    </div>

                    <h2 className="mt-3.5 text-lg font-black text-slate-950 transition group-hover:text-blue-700">
                      {resource.title}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                      {resource.description ||
                        "Structured study material prepared by TEJ Institute."}
                    </p>

                    <div className="mt-auto pt-5">
                      <Link
                        href={`/free-resources/${resource.id}`}
                        className="flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-black text-white transition hover:bg-blue-700"
                      >
                        Open {meta.label} →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
      </section>
    </main>
  );
}