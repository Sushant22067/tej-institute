"use client";

import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

type Course = {
  id: string;
  name: string;
};

type Subject = {
  id: string;
  name: string;
  courseId: string;
  course: Course;
  _count: {
    chapters: number;
  };
};

type Chapter = {
  id: string;
  number: number;
  title: string;
  slug: string;
  subjectId: string;

  subject: {
    id: string;
    name: string;
    course: Course;
  };

  _count: {
    resources: number;
  };
};

export default function ChaptersPage() {
  const [chapters, setChapters] =
    useState<Chapter[]>([]);

  const [subjects, setSubjects] =
    useState<Subject[]>([]);

  const [courses, setCourses] =
    useState<Course[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [courseFilter, setCourseFilter] =
    useState("ALL");

  const [subjectFilter, setSubjectFilter] =
    useState("ALL");

  const [showForm, setShowForm] =
    useState(false);

  const [editing, setEditing] =
    useState<Chapter | null>(null);

  const [number, setNumber] =
    useState("");

  const [title, setTitle] =
    useState("");

  const [subjectId, setSubjectId] =
    useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [
        chaptersResponse,
        subjectsResponse,
        coursesResponse,
      ] = await Promise.all([
        fetch(
          "/api/staff/academic/chapters",
          {
            cache: "no-store",
          }
        ),

        fetch(
          "/api/staff/academic/subjects",
          {
            cache: "no-store",
          }
        ),

        fetch(
          "/api/staff/academic/courses",
          {
            cache: "no-store",
          }
        ),
      ]);

      const chaptersData =
        await chaptersResponse.json();

      const subjectsData =
        await subjectsResponse.json();

      const coursesData =
        await coursesResponse.json();

      if (
        !chaptersResponse.ok ||
        !chaptersData.success
      ) {
        throw new Error(
          chaptersData.message ||
            "Unable to load chapters."
        );
      }

      if (
        !subjectsResponse.ok ||
        !subjectsData.success
      ) {
        throw new Error(
          subjectsData.message ||
            "Unable to load subjects."
        );
      }

      if (
        !coursesResponse.ok ||
        !coursesData.success
      ) {
        throw new Error(
          coursesData.message ||
            "Unable to load courses."
        );
      }

      setChapters(
        chaptersData.chapters
      );

      setSubjects(
        subjectsData.subjects
      );

      setCourses(
        coursesData.courses
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load data."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetForm() {
    setEditing(null);
    setNumber("");
    setTitle("");
    setSubjectId("");
  }

  function openCreate() {
    resetForm();
    setShowForm(true);
  }

  function openEdit(
    chapter: Chapter
  ) {
    setEditing(chapter);
    setNumber(
      String(chapter.number)
    );
    setTitle(chapter.title);
    setSubjectId(
      chapter.subjectId
    );
    setShowForm(true);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setError("");

    try {
      if (!subjectId) {
        throw new Error(
          "Please select a subject."
        );
      }

      if (!title.trim()) {
        throw new Error(
          "Chapter title is required."
        );
      }

      const chapterNumber =
        Number(number);

      if (
        !Number.isInteger(
          chapterNumber
        ) ||
        chapterNumber < 1
      ) {
        throw new Error(
          "Enter a valid chapter number."
        );
      }

      const response =
        await fetch(
          editing
            ? `/api/staff/academic/chapters/${editing.id}`
            : "/api/staff/academic/chapters",
          {
            method: editing
              ? "PATCH"
              : "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              number:
                chapterNumber,
              title:
                title.trim(),
              subjectId,
            }),
          }
        );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Unable to save chapter."
        );
      }

      setShowForm(false);
      resetForm();

      await loadData();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save chapter."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteChapter(
    chapter: Chapter
  ) {
    const confirmed =
      window.confirm(
        `Delete Chapter ${chapter.number}: ${chapter.title}?`
      );

    if (!confirmed) {
      return;
    }

    try {
      const response =
        await fetch(
          `/api/staff/academic/chapters/${chapter.id}`,
          {
            method: "DELETE",
          }
        );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Unable to delete chapter."
        );
      }

      await loadData();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to delete chapter."
      );
    }
  }

  const filteredSubjects =
    useMemo(() => {
      if (
        courseFilter === "ALL"
      ) {
        return subjects;
      }

      return subjects.filter(
        (subject) =>
          subject.courseId ===
          courseFilter
      );
    }, [
      subjects,
      courseFilter,
    ]);

  const filteredChapters =
    useMemo(() => {
      const query =
        search.trim().toLowerCase();

      return chapters.filter(
        (chapter) => {
          const matchesSearch =
            !query ||
            chapter.title
              .toLowerCase()
              .includes(query) ||
            chapter.subject.name
              .toLowerCase()
              .includes(query) ||
            chapter.subject.course.name
              .toLowerCase()
              .includes(query);

          const matchesCourse =
            courseFilter ===
              "ALL" ||
            chapter.subject.course.id ===
              courseFilter;

          const matchesSubject =
            subjectFilter ===
              "ALL" ||
            chapter.subjectId ===
              subjectFilter;

          return (
            matchesSearch &&
            matchesCourse &&
            matchesSubject
          );
        }
      );
    }, [
      chapters,
      search,
      courseFilter,
      subjectFilter,
    ]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">

        <div>
          <p className="text-sm font-bold text-[#075b9f]">
            Academic Management
          </p>

          <h1 className="mt-1 text-3xl font-black tracking-tight">
            Chapters
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Organize chapters under subjects and courses.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#075b9f] px-5 text-sm font-black text-white"
        >
          <span className="mr-2 text-lg">
            +
          </span>

          Add Chapter
        </button>

      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Total Chapters
          </p>

          <p className="mt-2 text-3xl font-black">
            {chapters.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Subjects
          </p>

          <p className="mt-2 text-3xl font-black">
            {subjects.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Resources
          </p>

          <p className="mt-2 text-3xl font-black">
            {chapters.reduce(
              (total, chapter) =>
                total +
                chapter._count.resources,
              0
            )}
          </p>
        </div>

      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_220px_220px]">

        <input
          type="search"
          value={search}
          onChange={(event) =>
            setSearch(
              event.target.value
            )
          }
          placeholder="Search chapters..."
          className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-[#075b9f]"
        />

        <select
          value={courseFilter}
          onChange={(event) => {
            setCourseFilter(
              event.target.value
            );
            setSubjectFilter("ALL");
          }}
          className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold outline-none"
        >
          <option value="ALL">
            All Courses
          </option>

          {courses.map(
            (course) => (
              <option
                key={course.id}
                value={course.id}
              >
                {course.name}
              </option>
            )
          )}
        </select>

        <select
          value={subjectFilter}
          onChange={(event) =>
            setSubjectFilter(
              event.target.value
            )
          }
          className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold outline-none"
        >
          <option value="ALL">
            All Subjects
          </option>

          {filteredSubjects.map(
            (subject) => (
              <option
                key={subject.id}
                value={subject.id}
              >
                {subject.name}
              </option>
            )
          )}
        </select>

      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {loading ? (
          <div className="px-5 py-16 text-center text-sm text-slate-400">
            Loading chapters...
          </div>
        ) : filteredChapters.length ===
          0 ? (
          <div className="px-5 py-16 text-center">

            <p className="text-sm font-black text-slate-700">
              No chapters found
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Add chapters under your subjects.
            </p>

          </div>
        ) : (
          <div className="divide-y divide-slate-100">

            {filteredChapters.map(
              (chapter) => (
                <div
                  key={chapter.id}
                  className="flex flex-col justify-between gap-4 p-5 transition hover:bg-slate-50 md:flex-row md:items-center"
                >

                  <div className="flex items-center gap-4">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-black text-[#075b9f]">
                      {chapter.number}
                    </div>

                    <div>

                      <h2 className="font-black text-slate-950">
                        {chapter.title}
                      </h2>

                      <p className="mt-1 text-xs font-semibold text-slate-500">
                        {chapter.subject.name}
                        {" • "}
                        {chapter.subject.course.name}
                      </p>

                      <span className="mt-2 inline-flex rounded-lg bg-slate-100 px-3 py-1 text-[10px] font-black text-slate-600">
                        {chapter._count.resources}{" "}
                        {chapter._count.resources ===
                        1
                          ? "Resource"
                          : "Resources"}
                      </span>

                    </div>

                  </div>

                  <div className="flex gap-2">

                    <button
                      type="button"
                      onClick={() =>
                        openEdit(
                          chapter
                        )
                      }
                      className="min-h-10 rounded-xl bg-slate-100 px-4 text-xs font-black text-slate-700"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        deleteChapter(
                          chapter
                        )
                      }
                      className="min-h-10 rounded-xl bg-red-50 px-4 text-xs font-black text-red-700"
                    >
                      Delete
                    </button>

                  </div>

                </div>
              )
            )}

          </div>
        )}

      </section>

      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4">

          <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">

              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-[#075b9f]">
                  Academic Management
                </p>

                <h2 className="mt-1 text-xl font-black">
                  {editing
                    ? "Edit Chapter"
                    : "Add Chapter"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-xl font-black text-slate-500"
              >
                ×
              </button>

            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-6"
            >

              <div>
                <label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Subject
                </label>

                <select
                  value={subjectId}
                  onChange={(event) =>
                    setSubjectId(
                      event.target.value
                    )
                  }
                  disabled={!!editing}
                  className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold outline-none focus:border-[#075b9f] disabled:bg-slate-50"
                >
                  <option value="">
                    Select Subject
                  </option>

                  {subjects.map(
                    (subject) => (
                      <option
                        key={subject.id}
                        value={subject.id}
                      >
                        {subject.course.name}
                        {" — "}
                        {subject.name}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Chapter Number
                </label>

                <input
                  type="number"
                  min="1"
                  value={number}
                  onChange={(event) =>
                    setNumber(
                      event.target.value
                    )
                  }
                  placeholder="1"
                  className="min-h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-semibold outline-none focus:border-[#075b9f]"
                />
              </div>

              <div>
                <label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Chapter Title
                </label>

                <input
                  value={title}
                  onChange={(event) =>
                    setTitle(
                      event.target.value
                    )
                  }
                  placeholder="e.g. Kinematics"
                  className="min-h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-semibold outline-none focus:border-[#075b9f]"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="min-h-11 rounded-xl border border-slate-200 px-5 text-sm font-black text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-11 rounded-xl bg-[#075b9f] px-6 text-sm font-black text-white disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editing
                      ? "Save Changes"
                      : "Create Chapter"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}