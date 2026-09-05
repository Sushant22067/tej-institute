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
  slug: string;
  description: string | null;
  active: boolean;

  _count: {
    batches: number;
    resources: number;
  };

  createdAt: string;
};

export default function CoursesPage() {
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

  const [showForm, setShowForm] =
    useState(false);

  const [editing, setEditing] =
    useState<Course | null>(null);

  const [name, setName] =
    useState("");

  const [slug, setSlug] =
    useState("");

  const [description, setDescription] =
    useState("");

  async function loadCourses() {
    setLoading(true);
    setError("");

    try {
      const response =
        await fetch(
          "/api/staff/academic/courses",
          {
            cache: "no-store",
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
            "Unable to load courses."
        );
      }

      setCourses(
        data.courses
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  }, []);

  function resetForm() {
    setEditing(null);
    setName("");
    setSlug("");
    setDescription("");
  }

  function openCreate() {
    resetForm();
    setShowForm(true);
  }

  function openEdit(
    course: Course
  ) {
    setEditing(course);
    setName(course.name);
    setSlug(course.slug);
    setDescription(
      course.description || ""
    );
    setShowForm(true);
  }

  function closeForm() {
    if (saving) {
      return;
    }

    setShowForm(false);
    resetForm();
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
          "Course name is required."
        );
      }

      const response =
        await fetch(
          editing
            ? `/api/staff/academic/courses/${editing.id}`
            : "/api/staff/academic/courses",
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
              slug: slug.trim(),
              description:
                description.trim(),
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
            "Unable to save course."
        );
      }

      setShowForm(false);
      resetForm();

      await loadCourses();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save course."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleCourse(
    course: Course
  ) {
    try {
      const response =
        await fetch(
          `/api/staff/academic/courses/${course.id}`,
          {
            method: "PATCH",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              active:
                !course.active,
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
            "Unable to update course."
        );
      }

      await loadCourses();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to update course."
      );
    }
  }

  async function archiveCourse(
    course: Course
  ) {
    const confirmed =
      window.confirm(
        `Archive "${course.name}"?`
      );

    if (!confirmed) {
      return;
    }

    try {
      const response =
        await fetch(
          `/api/staff/academic/courses/${course.id}`,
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
            "Unable to archive course."
        );
      }

      await loadCourses();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to archive course."
      );
    }
  }

  const filteredCourses =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      if (!query) {
        return courses;
      }

      return courses.filter(
        (course) =>
          course.name
            .toLowerCase()
            .includes(query) ||
          course.slug
            .toLowerCase()
            .includes(query) ||
          course.description
            ?.toLowerCase()
            .includes(query)
      );
    }, [
      courses,
      search,
    ]);

  const activeCount =
    courses.filter(
      (course) =>
        course.active
    ).length;

  const totalBatches =
    courses.reduce(
      (total, course) =>
        total +
        course._count.batches,
      0
    );

  const totalResources =
    courses.reduce(
      (total, course) =>
        total +
        course._count.resources,
      0
    );

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">

        <div>
          <p className="text-sm font-bold text-[#075b9f]">
            Academic Management
          </p>

          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">
            Courses
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Create and manage the courses offered by
            TEJ Institute.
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

          Add Course
        </button>

      </div>

      {/* =====================================================
          ERROR
      ====================================================== */}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
          {error}
        </div>
      )}

      {/* =====================================================
          STATS
      ====================================================== */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
            Total Courses
          </p>

          <p className="mt-2 text-3xl font-black text-slate-950">
            {courses.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
            Active Courses
          </p>

          <p className="mt-2 text-3xl font-black text-emerald-600">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
            Batches
          </p>

          <p className="mt-2 text-3xl font-black text-slate-950">
            {totalBatches}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
            Resources
          </p>

          <p className="mt-2 text-3xl font-black text-slate-950">
            {totalResources}
          </p>
        </div>

      </div>

      {/* =====================================================
          SEARCH
      ====================================================== */}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

        <input
          type="search"
          value={search}
          onChange={(event) =>
            setSearch(
              event.target.value
            )
          }
          placeholder="Search courses..."
          className="min-h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-[#075b9f] focus:ring-4 focus:ring-[#075b9f]/10"
        />

      </div>

      {/* =====================================================
          COURSE LIST
      ====================================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 px-5 py-4">
          <p className="text-sm font-black text-slate-950">
            {filteredCourses.length}{" "}
            {filteredCourses.length ===
            1
              ? "Course"
              : "Courses"}
          </p>
        </div>

        {loading ? (
          <div className="px-5 py-16 text-center text-sm font-medium text-slate-400">
            Loading courses...
          </div>
        ) : filteredCourses.length ===
          0 ? (
          <div className="px-5 py-16 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-xl text-slate-400">
              ◫
            </div>

            <p className="mt-4 text-sm font-black text-slate-700">
              No courses found
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Create your first TEJ course to
              get started.
            </p>

            <button
              type="button"
              onClick={openCreate}
              className="mt-5 rounded-xl bg-[#075b9f] px-5 py-3 text-xs font-black text-white"
            >
              + Add Course
            </button>

          </div>
        ) : (
          <div className="divide-y divide-slate-100">

            {filteredCourses.map(
              (course) => (
                <div
                  key={course.id}
                  className="p-5 transition hover:bg-slate-50 md:p-6"
                >

                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                    <div className="flex min-w-0 items-start gap-4">

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg font-black text-[#075b9f]">
                        C
                      </div>

                      <div className="min-w-0">

                        <div className="flex flex-wrap items-center gap-2">

                          <h2 className="text-base font-black text-slate-950">
                            {course.name}
                          </h2>

                          <span
                            className={`rounded-full px-2.5 py-1 text-[9px] font-black ${
                              course.active
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {course.active
                              ? "ACTIVE"
                              : "INACTIVE"}
                          </span>

                        </div>

                        <p className="mt-1 text-xs font-semibold text-slate-400">
                          /{course.slug}
                        </p>

                        {course.description && (
                          <p className="mt-2 max-w-2xl text-sm leading-5 text-slate-500">
                            {
                              course.description
                            }
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap gap-2">

                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-[10px] font-black text-slate-600">
                            {course._count.batches}{" "}
                            {course._count.batches ===
                            1
                              ? "Batch"
                              : "Batches"}
                          </span>

                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-[10px] font-black text-slate-600">
                            {course._count.resources}{" "}
                            {course._count.resources ===
                            1
                              ? "Resource"
                              : "Resources"}
                          </span>

                        </div>

                      </div>

                    </div>

                    <div className="flex flex-wrap gap-2">

                      <button
                        type="button"
                        onClick={() =>
                          openEdit(
                            course
                          )
                        }
                        className="min-h-10 rounded-xl bg-slate-100 px-4 text-xs font-black text-slate-700 transition hover:bg-slate-200"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          toggleCourse(
                            course
                          )
                        }
                        className="min-h-10 rounded-xl border border-slate-200 px-4 text-xs font-black text-slate-600 transition hover:bg-slate-50"
                      >
                        {course.active
                          ? "Deactivate"
                          : "Activate"}
                      </button>

                      {course.active && (
                        <button
                          type="button"
                          onClick={() =>
                            archiveCourse(
                              course
                            )
                          }
                          className="min-h-10 rounded-xl bg-red-50 px-4 text-xs font-black text-red-700 transition hover:bg-red-100"
                        >
                          Archive
                        </button>
                      )}

                    </div>

                  </div>

                </div>
              )
            )}

          </div>
        )}

      </section>

      {/* =====================================================
          ADD / EDIT MODAL
      ====================================================== */}

      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4">

          <div className="w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">

              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#075b9f]">
                  Academic Management
                </p>

                <h2 className="mt-1 text-xl font-black text-slate-950">
                  {editing
                    ? "Edit Course"
                    : "Add Course"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-lg font-black text-slate-500 transition hover:bg-slate-200"
              >
                ×
              </button>

            </div>

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-6"
            >

              {/* NAME */}

              <div>

                <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
                  Course Name
                </label>

                <input
                  value={name}
                  onChange={(event) => {
                    const value =
                      event.target.value;

                    setName(value);

                    if (!editing) {
                      setSlug(
                        value
                          .toLowerCase()
                          .replace(
                            /[^a-z0-9]+/g,
                            "-"
                          )
                          .replace(
                            /^-+|-+$/g,
                            ""
                          )
                      );
                    }
                  }}
                  placeholder="e.g. NEET 2026"
                  autoFocus
                  className="min-h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-semibold outline-none transition focus:border-[#075b9f] focus:ring-4 focus:ring-[#075b9f]/10"
                />

              </div>

              {/* SLUG */}

              <div>

                <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
                  Course Slug
                </label>

                <input
                  value={slug}
                  onChange={(event) =>
                    setSlug(
                      event.target.value
                    )
                  }
                  placeholder="neet-2026"
                  className="min-h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-semibold outline-none transition focus:border-[#075b9f] focus:ring-4 focus:ring-[#075b9f]/10"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Used internally for the course
                  URL and identification.
                </p>

              </div>

              {/* DESCRIPTION */}

              <div>

                <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(event) =>
                    setDescription(
                      event.target.value
                    )
                  }
                  rows={4}
                  placeholder="Describe this course..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium outline-none transition focus:border-[#075b9f] focus:ring-4 focus:ring-[#075b9f]/10"
                />

              </div>

              {/* ACTIONS */}

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="min-h-11 rounded-xl border border-slate-200 px-5 text-sm font-black text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-11 rounded-xl bg-[#075b9f] px-6 text-sm font-black text-white transition hover:bg-[#06477d] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editing
                      ? "Save Changes"
                      : "Create Course"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}