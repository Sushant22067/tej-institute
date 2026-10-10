
"use client";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

type Course = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  active?: boolean;
  _count?: { batches: number; resources: number };
};

type Batch = {
  id: string;
  name: string;
  courseId: string;
  course?: Course;
  startDate?: string | null;
  endDate?: string | null;
  active?: boolean;
};

type Subject = {
  id: string;
  name: string;
  slug: string;
  courseId: string;
  course?: { id: string; name: string };
  _count?: { chapters: number };
};

type Chapter = {
  id: string;
  title: string;
  number: number;
  subjectId: string;
  subject?: {
    id: string;
    name: string;
    course?: { id: string; name: string };
  };
  _count?: { resources: number };
};

type Tab = "courses" | "batches" | "subjects" | "chapters";

type ApiResult = {
  success?: boolean;
  message?: string;
  courses?: Course[];
  batches?: Batch[];
  subjects?: Subject[];
  chapters?: Chapter[];
};

const API: Record<Tab, string> = {
  courses: "/api/staff/academic/courses",
  batches: "/api/staff/academic/batches",
  subjects: "/api/staff/academic/subjects",
  chapters: "/api/staff/academic/chapters",
};

const TAB_INFO: { id: Tab; label: string; singular: string }[] = [
  { id: "courses", label: "Courses", singular: "Course" },
  { id: "batches", label: "Batches", singular: "Batch" },
  { id: "subjects", label: "Subjects", singular: "Subject" },
  { id: "chapters", label: "Chapters", singular: "Chapter" },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function dateInput(value?: string | null) {
  return value ? value.slice(0, 10) : "";
}

function getMessage(data: ApiResult, fallback: string) {
  return data.message || fallback;
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      <span className="mb-1.5 block">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 px-4 py-12 text-center">
      <div className="text-3xl text-slate-300">⌕</div>
      <p className="mt-3 font-semibold text-slate-700">
        No {label} found
      </p>
      <p className="mt-1 text-sm text-slate-500">
        Try another search or create a new record.
      </p>
    </div>
  );
}

export default function AcademicManagementPage() {
  const [tab, setTab] = useState<Tab>("courses");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);

  const [courseName, setCourseName] = useState("");
  const [courseSlug, setCourseSlug] = useState("");
  const [courseDescription, setCourseDescription] = useState("");

  const [batchName, setBatchName] = useState("");
  const [batchCourseId, setBatchCourseId] = useState("");
  const [batchStart, setBatchStart] = useState("");
  const [batchEnd, setBatchEnd] = useState("");

  const [subjectName, setSubjectName] = useState("");
  const [subjectSlug, setSubjectSlug] = useState("");
  const [subjectCourseId, setSubjectCourseId] = useState("");

  const [chapterTitle, setChapterTitle] = useState("");
  const [chapterNumber, setChapterNumber] = useState("1");
  const [chapterSubjectId, setChapterSubjectId] = useState("");

  const resetForm = useCallback(() => {
    setEditingId(null);

    setCourseName("");
    setCourseSlug("");
    setCourseDescription("");

    setBatchName("");
    setBatchCourseId("");
    setBatchStart("");
    setBatchEnd("");

    setSubjectName("");
    setSubjectSlug("");
    setSubjectCourseId("");

    setChapterTitle("");
    setChapterNumber("1");
    setChapterSubjectId("");
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const responses = await Promise.all(
        TAB_INFO.map((item) =>
          fetch(API[item.id], { cache: "no-store" })
        )
      );

      const results = await Promise.all(
        responses.map(async (response) => {
          let data: ApiResult;

          try {
            data = await response.json();
          } catch {
            throw new Error(
              `An academic API returned an invalid response (${response.status}).`
            );
          }

          if (!response.ok || !data.success) {
            throw new Error(
              getMessage(data, `Unable to load data (${response.status}).`)
            );
          }

          return data;
        })
      );

      setCourses(results[0].courses || []);
      setBatches(results[1].batches || []);
      setSubjects(results[2].subjects || []);
      setChapters(results[3].chapters || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load academic records."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredCourses = useMemo(
    () =>
      courses.filter((item) =>
        `${item.name} ${item.slug} ${item.description || ""}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [courses, search]
  );

  const filteredBatches = useMemo(
    () =>
      batches.filter((item) =>
        `${item.name} ${item.course?.name || ""}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [batches, search]
  );

  const filteredSubjects = useMemo(
    () =>
      subjects.filter((item) =>
        `${item.name} ${item.slug} ${item.course?.name || ""}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [subjects, search]
  );

  const filteredChapters = useMemo(
    () =>
      chapters.filter((item) =>
        `${item.title} ${item.subject?.name || ""} ${
          item.subject?.course?.name || ""
        }`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [chapters, search]
  );

  function startEditCourse(item: Course) {
    resetForm();
    setTab("courses");
    setEditingId(item.id);
    setCourseName(item.name);
    setCourseSlug(item.slug);
    setCourseDescription(item.description || "");
    setSearch("");
    setError("");
    setNotice("");
  }

  function startEditBatch(item: Batch) {
    resetForm();
    setTab("batches");
    setEditingId(item.id);
    setBatchName(item.name);
    setBatchCourseId(item.courseId);
    setBatchStart(dateInput(item.startDate));
    setBatchEnd(dateInput(item.endDate));
    setSearch("");
    setError("");
    setNotice("");
  }

  function startEditSubject(item: Subject) {
    resetForm();
    setTab("subjects");
    setEditingId(item.id);
    setSubjectName(item.name);
    setSubjectSlug(item.slug);
    setSubjectCourseId(item.courseId);
    setSearch("");
    setError("");
    setNotice("");
  }

  function startEditChapter(item: Chapter) {
    resetForm();
    setTab("chapters");
    setEditingId(item.id);
    setChapterTitle(item.title);
    setChapterNumber(String(item.number));
    setChapterSubjectId(item.subjectId);
    setSearch("");
    setError("");
    setNotice("");
  }

  async function saveRecord(
    event: FormEvent<HTMLFormElement>,
    endpoint: string,
    payload: Record<string, unknown>,
    fallback: string
  ) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch(endpoint, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingId ? { ...payload, id: editingId } : payload
        ),
      });

      let data: ApiResult;

      try {
        data = await response.json();
      } catch {
        throw new Error("The server returned an invalid response.");
      }

      if (!response.ok || !data.success) {
        throw new Error(getMessage(data, fallback));
      }

      const wasEditing = Boolean(editingId);

      resetForm();
      setNotice(
        data.message ||
          (wasEditing ? "Changes saved successfully." : "Created successfully.")
      );

      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : fallback);
    } finally {
      setSaving(false);
    }
  }

  const currentTab = TAB_INFO.find((item) => item.id === tab)!;

  return (
    <main className="min-h-screen bg-slate-50 p-4 text-slate-900 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
              Academic administration
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              Academic Management
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage courses, batches, subjects and chapters.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
          >
            ↻ Refresh data
          </button>
        </header>

        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <p>{error}</p>
            <button type="button" onClick={() => setError("")}>
              Dismiss
            </button>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            <p>{notice}</p>
            <button type="button" onClick={() => setNotice("")}>
              Dismiss
            </button>
          </div>
        )}

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Courses", value: courses.length, icon: "▤" },
            { label: "Batches", value: batches.length, icon: "♙" },
            { label: "Subjects", value: subjects.length, icon: "▥" },
            { label: "Chapters", value: chapters.length, icon: "☷" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-slate-500">{stat.label}</span>
                <span className="text-xl text-indigo-500">{stat.icon}</span>
              </div>
              <p className="mt-3 text-3xl font-bold">
                {loading ? "—" : stat.value}
              </p>
            </div>
          ))}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-3 sm:px-5">
            <div className="flex flex-wrap gap-2">
              {TAB_INFO.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    resetForm();
                    setTab(item.id);
                    setSearch("");
                    setError("");
                    setNotice("");
                  }}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    tab === item.id
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:p-6">
            <div className="min-w-0 space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold">{currentTab.label}</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Browse and edit your existing records.
                  </p>
                </div>

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={`Search ${tab}...`}
                  aria-label={`Search ${tab}`}
                  className={`${inputClass} sm:max-w-64`}
                />
              </div>

              {loading ? (
                <div className="space-y-3 py-8">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-16 animate-pulse rounded-xl bg-slate-100"
                    />
                  ))}
                  <p className="text-center text-sm text-slate-500">
                    Loading academic records...
                  </p>
                </div>
              ) : (
                <>
                  {tab === "courses" && (
                    <div className="space-y-3">
                      {filteredCourses.map((item) => (
                        <article
                          key={item.id}
                          className="rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200"
                        >
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-semibold">{item.name}</h3>
                                {item.active !== undefined && (
                                  <span className={`rounded-full px-2.5 py-1 text-xs ${
                                    item.active
                                      ? "bg-emerald-50 text-emerald-700"
                                      : "bg-slate-100 text-slate-500"
                                  }`}>
                                    {item.active ? "Active" : "Inactive"}
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 break-all text-xs text-slate-500">
                                /{item.slug}
                              </p>
                              {item.description && (
                                <p className="mt-2 text-sm text-slate-600">
                                  {item.description}
                                </p>
                              )}
                              <p className="mt-2 text-xs text-slate-500">
                                {item._count?.batches ?? 0} batches ·{" "}
                                {item._count?.resources ?? 0} resources
                              </p>
                            </div>
                            <EditButton onClick={() => startEditCourse(item)} />
                          </div>
                        </article>
                      ))}
                      {filteredCourses.length === 0 && <EmptyState label="courses" />}
                    </div>
                  )}

                  {tab === "batches" && (
                    <div className="space-y-3">
                      {filteredBatches.map((item) => (
                        <article
                          key={item.id}
                          className="rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                              <h3 className="font-semibold">{item.name}</h3>
                              <p className="mt-1 text-sm text-indigo-600">
                                {item.course?.name || "Course unavailable"}
                              </p>
                              <p className="mt-2 text-xs text-slate-500">
                                Starts: {formatDate(item.startDate)} · Ends:{" "}
                                {formatDate(item.endDate)}
                              </p>
                            </div>
                            <EditButton onClick={() => startEditBatch(item)} />
                          </div>
                        </article>
                      ))}
                      {filteredBatches.length === 0 && <EmptyState label="batches" />}
                    </div>
                  )}

                  {tab === "subjects" && (
                    <div className="space-y-3">
                      {filteredSubjects.map((item) => (
                        <article
                          key={item.id}
                          className="rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                              <h3 className="font-semibold">{item.name}</h3>
                              <p className="mt-1 text-sm text-indigo-600">
                                {item.course?.name || "Course unavailable"}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                {item.slug} · {item._count?.chapters ?? 0} chapters
                              </p>
                            </div>
                            <EditButton onClick={() => startEditSubject(item)} />
                          </div>
                        </article>
                      ))}
                      {filteredSubjects.length === 0 && <EmptyState label="subjects" />}
                    </div>
                  )}

                  {tab === "chapters" && (
                    <div className="space-y-3">
                      {filteredChapters.map((item) => (
                        <article
                          key={item.id}
                          className="flex items-start gap-3 rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-700">
                            {item.number}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold">{item.title}</h3>
                            <p className="mt-1 text-sm text-slate-500">
                              {item.subject?.name || "Subject unavailable"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {item.subject?.course?.name || "Course unavailable"} ·{" "}
                              {item._count?.resources ?? 0} resources
                            </p>
                          </div>
                          <EditButton onClick={() => startEditChapter(item)} />
                        </article>
                      ))}
                      {filteredChapters.length === 0 && <EmptyState label="chapters" />}
                    </div>
                  )}
                </>
              )}
            </div>

            <aside className="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  {editingId ? "Editing existing record" : "Academic records"}
                </p>
                <h2 className="mt-1 text-xl font-bold">
                  {editingId ? "Edit " : "Create "}
                  {currentTab.singular}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {editingId
                    ? "Update the fields and save your changes."
                    : "Enter the details to add a new record."}
                </p>
              </div>

              {tab === "courses" && (
                <form
                  className="space-y-4"
                  onSubmit={(event) =>
                    void saveRecord(
                      event,
                      API.courses,
                      {
                        name: courseName,
                        slug: courseSlug || slugify(courseName),
                        description: courseDescription,
                      },
                      "Unable to save course."
                    )
                  }
                >
                  <Field label="Course name" required>
                    <input
                      required
                      value={courseName}
                      onChange={(event) => {
                        const value = event.target.value;
                        setCourseName(value);
                        if (!courseSlug || courseSlug === slugify(courseName)) {
                          setCourseSlug(slugify(value));
                        }
                      }}
                      placeholder="e.g. JEE Main 2027"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Slug" required>
                    <input
                      required
                      value={courseSlug}
                      onChange={(event) => setCourseSlug(slugify(event.target.value))}
                      placeholder="jee-main-2027"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Description">
                    <textarea
                      value={courseDescription}
                      onChange={(event) => setCourseDescription(event.target.value)}
                      rows={3}
                      placeholder="Course description"
                      className={inputClass}
                    />
                  </Field>

                  <FormActions
                    editing={Boolean(editingId)}
                    saving={saving}
                    onCancel={resetForm}
                  />
                </form>
              )}

              {tab === "batches" && (
                <form
                  className="space-y-4"
                  onSubmit={(event) =>
                    void saveRecord(
                      event,
                      API.batches,
                      {
                        name: batchName,
                        courseId: batchCourseId,
                        startDate: batchStart || null,
                        endDate: batchEnd || null,
                      },
                      "Unable to save batch."
                    )
                  }
                >
                  <Field label="Batch name" required>
                    <input
                      required
                      value={batchName}
                      onChange={(event) => setBatchName(event.target.value)}
                      placeholder="e.g. Morning Batch"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Course" required>
                    <select
                      required
                      value={batchCourseId}
                      onChange={(event) => setBatchCourseId(event.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select course</option>
                      {courses.map((item) => (
                        <option key={item.id} value={item.id}>{item.name}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Start date">
                    <input
                      type="date"
                      value={batchStart}
                      onChange={(event) => setBatchStart(event.target.value)}
                      className={inputClass}
                    />
                  </Field>

                  <Field label="End date">
                    <input
                      type="date"
                      min={batchStart || undefined}
                      value={batchEnd}
                      onChange={(event) => setBatchEnd(event.target.value)}
                      className={inputClass}
                    />
                  </Field>

                  <FormActions
                    editing={Boolean(editingId)}
                    saving={saving}
                    disabled={!courses.length}
                    onCancel={resetForm}
                  />
                  {!courses.length && (
                    <p className="text-xs text-amber-700">
                      Create a course before adding a batch.
                    </p>
                  )}
                </form>
              )}

              {tab === "subjects" && (
                <form
                  className="space-y-4"
                  onSubmit={(event) =>
                    void saveRecord(
                      event,
                      API.subjects,
                      {
                        name: subjectName,
                        slug: subjectSlug || slugify(subjectName),
                        courseId: subjectCourseId,
                      },
                      "Unable to save subject."
                    )
                  }
                >
                  <Field label="Subject name" required>
                    <input
                      required
                      value={subjectName}
                      onChange={(event) => {
                        const value = event.target.value;
                        setSubjectName(value);
                        if (!subjectSlug || subjectSlug === slugify(subjectName)) {
                          setSubjectSlug(slugify(value));
                        }
                      }}
                      placeholder="e.g. Physics"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Course" required>
                    <select
                      required
                      value={subjectCourseId}
                      onChange={(event) => setSubjectCourseId(event.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select course</option>
                      {courses.map((item) => (
                        <option key={item.id} value={item.id}>{item.name}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Slug" required>
                    <input
                      required
                      value={subjectSlug}
                      onChange={(event) => setSubjectSlug(slugify(event.target.value))}
                      placeholder="physics"
                      className={inputClass}
                    />
                  </Field>

                  <FormActions
                    editing={Boolean(editingId)}
                    saving={saving}
                    disabled={!courses.length}
                    onCancel={resetForm}
                  />
                  {!courses.length && (
                    <p className="text-xs text-amber-700">
                      Create a course before adding a subject.
                    </p>
                  )}
                </form>
              )}

              {tab === "chapters" && (
                <form
                  className="space-y-4"
                  onSubmit={(event) =>
                    void saveRecord(
                      event,
                      API.chapters,
                      {
                        title: chapterTitle,
                        number: Number(chapterNumber),
                        subjectId: chapterSubjectId,
                      },
                      "Unable to save chapter."
                    )
                  }
                >
                  <Field label="Chapter title" required>
                    <input
                      required
                      value={chapterTitle}
                      onChange={(event) => setChapterTitle(event.target.value)}
                      placeholder="e.g. Laws of Motion"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Chapter number" required>
                    <input
                      required
                      type="number"
                      min="1"
                      step="1"
                      value={chapterNumber}
                      onChange={(event) => setChapterNumber(event.target.value)}
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Subject" required>
                    <select
                      required
                      value={chapterSubjectId}
                      onChange={(event) => setChapterSubjectId(event.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select subject</option>
                      {subjects.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.course?.name ? `${item.course.name} — ` : ""}
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <FormActions
                    editing={Boolean(editingId)}
                    saving={saving}
                    disabled={!subjects.length}
                    onCancel={resetForm}
                  />
                  {!subjects.length && (
                    <p className="text-xs text-amber-700">
                      Create a subject before adding a chapter.
                    </p>
                  )}
                </form>
              )}
            </aside>
          </div>
        </section>

        <p className="text-center text-xs text-slate-400">
          Academic Management · TEJ Institute
        </p>
      </div>
    </main>
  );
}

function EditButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 rounded-lg border border-indigo-200 px-3 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
    >
      Edit
    </button>
  );
}

function FormActions({
  editing,
  saving,
  disabled = false,
  onCancel,
}: {
  editing: boolean;
  saving: boolean;
  disabled?: boolean;
  onCancel: () => void;
}) {
  return (
    <div className="space-y-2 pt-1">
      <button
        type="submit"
        disabled={saving || disabled}
        className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving
          ? "Saving..."
          : editing
            ? "Save changes"
            : "Create record"}
      </button>

      {editing && (
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
        >
          Cancel editing
        </button>
      )}
    </div>
  );
}
