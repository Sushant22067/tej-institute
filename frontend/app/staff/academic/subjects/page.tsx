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
  slug: string;
  courseId: string;

  course: Course;

  _count: {
    chapters: number;
  };

  createdAt: string;
};

export default function SubjectsPage() {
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

  const [showForm, setShowForm] =
    useState(false);

  const [editing, setEditing] =
    useState<Subject | null>(null);

  const [name, setName] =
    useState("");

  const [courseId, setCourseId] =
    useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [
        subjectsResponse,
        coursesResponse,
      ] = await Promise.all([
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

      const subjectsData =
        await subjectsResponse.json();

      const coursesData =
        await coursesResponse.json();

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

      setSubjects(
        subjectsData.subjects
      );

      setCourses(
        coursesData.courses.filter(
          (course: Course & {
            active?: boolean;
          }) =>
            course.active !== false
        )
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
    setName("");
    setCourseId("");
  }

  function openCreate() {
    resetForm();
    setShowForm(true);
  }

  function openEdit(
    subject: Subject
  ) {
    setEditing(subject);
    setName(subject.name);
    setCourseId(subject.courseId);
    setShowForm(true);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setError("");

    try {
      if (!name.trim()) {
        throw new Error(
          "Subject name is required."
        );
      }

      if (!courseId) {
        throw new Error(
          "Please select a course."
        );
      }

      const response =
        await fetch(
          editing
            ? `/api/staff/academic/subjects/${editing.id}`
            : "/api/staff/academic/subjects",
          {
            method: editing
              ? "PATCH"
              : "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              name: name.trim(),
              courseId,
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
            "Unable to save subject."
        );
      }

      setShowForm(false);
      resetForm();

      await loadData();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save subject."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteSubject(
    subject: Subject
  ) {
    const confirmed =
      window.confirm(
        `Delete "${subject.name}"?`
      );

    if (!confirmed) {
      return;
    }

    try {
      const response =
        await fetch(
          `/api/staff/academic/subjects/${subject.id}`,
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
            "Unable to delete subject."
        );
      }

      await loadData();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to delete subject."
      );
    }
  }

  const filteredSubjects =
    useMemo(() => {
      const query =
        search.trim().toLowerCase();

      return subjects.filter(
        (subject) => {
          const matchesSearch =
            !query ||
            subject.name
              .toLowerCase()
              .includes(query) ||
            subject.course.name
              .toLowerCase()
              .includes(query);

          const matchesCourse =
            courseFilter === "ALL" ||
            subject.courseId ===
              courseFilter;

          return (
            matchesSearch &&
            matchesCourse
          );
        }
      );
    }, [
      subjects,
      search,
      courseFilter,
    ]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">

        <div>
          <p className="text-sm font-bold text-[#075b9f]">
            Academic Management
          </p>

          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">
            Subjects
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Manage subjects under each TEJ course.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#075b9f] px-5 text-sm font-black text-white shadow-sm transition hover:bg-[#06477d]"
        >
          <span className="mr-2 text-lg">
            +
          </span>
          Add Subject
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
            Total Subjects
          </p>
          <p className="mt-2 text-3xl font-black">
            {subjects.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Courses
          </p>
          <p className="mt-2 text-3xl font-black">
            {courses.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Chapters
          </p>
          <p className="mt-2 text-3xl font-black">
            {subjects.reduce(
              (total, subject) =>
                total +
                subject._count.chapters,
              0
            )}
          </p>
        </div>

      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_240px]">

        <input
          type="search"
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          placeholder="Search subjects..."
          className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-[#075b9f] focus:ring-4 focus:ring-[#075b9f]/10"
        />

        <select
          value={courseFilter}
          onChange={(event) =>
            setCourseFilter(
              event.target.value
            )
          }
          className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold outline-none focus:border-[#075b9f]"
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

      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {loading ? (
          <div className="px-5 py-16 text-center text-sm text-slate-400">
            Loading subjects...
          </div>
        ) : filteredSubjects.length ===
          0 ? (
          <div className="px-5 py-16 text-center">

            <p className="text-sm font-black text-slate-700">
              No subjects found
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Add a subject to a course to get started.
            </p>

          </div>
        ) : (
          <div className="divide-y divide-slate-100">

            {filteredSubjects.map(
              (subject) => (
                <div
                  key={subject.id}
                  className="flex flex-col justify-between gap-4 p-5 transition hover:bg-slate-50 md:flex-row md:items-center"
                >

                  <div className="flex items-center gap-4">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 font-black text-[#075b9f]">
                      S
                    </div>

                    <div>

                      <h2 className="font-black text-slate-950">
                        {subject.name}
                      </h2>

                      <p className="mt-1 text-xs font-semibold text-slate-400">
                        {subject.course.name}
                      </p>

                      <div className="mt-2 inline-flex rounded-lg bg-slate-100 px-3 py-1 text-[10px] font-black text-slate-600">
                        {subject._count.chapters}{" "}
                        {subject._count.chapters ===
                        1
                          ? "Chapter"
                          : "Chapters"}
                      </div>

                    </div>

                  </div>

                  <div className="flex gap-2">

                    <button
                      type="button"
                      onClick={() =>
                        openEdit(
                          subject
                        )
                      }
                      className="min-h-10 rounded-xl bg-slate-100 px-4 text-xs font-black text-slate-700"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        deleteSubject(
                          subject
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
                    ? "Edit Subject"
                    : "Add Subject"}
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
                  Course
                </label>

                <select
                  value={courseId}
                  onChange={(event) =>
                    setCourseId(
                      event.target.value
                    )
                  }
                  className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold outline-none focus:border-[#075b9f]"
                >
                  <option value="">
                    Select Course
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
              </div>

              <div>
                <label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Subject Name
                </label>

                <input
                  value={name}
                  onChange={(event) =>
                    setName(
                      event.target.value
                    )
                  }
                  placeholder="e.g. Physics"
                  className="min-h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-semibold outline-none focus:border-[#075b9f] focus:ring-4 focus:ring-[#075b9f]/10"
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
                      : "Create Subject"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}