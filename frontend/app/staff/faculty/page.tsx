
"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type Course = {
  id: string;
  name: string;
  slug: string;
  active: boolean;
};

type FacultyCourse = {
  id: string;
  course: Course;
};

type Faculty = {
  id: string;
  employeeCode: string | null;
  designation: string | null;
  bio: string | null;
  photoUrl: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    mobile: string;
    email: string | null;
    role: string;
    status: "ACTIVE" | "INACTIVE" | "BLOCKED";
    createdAt: string;
  };
  courses: FacultyCourse[];
};

type FacultyForm = {
  name: string;
  mobile: string;
  email: string;
  employeeCode: string;
  designation: string;
  bio: string;
  photoUrl: string;
  status: "ACTIVE" | "INACTIVE" | "BLOCKED";
  courseIds: string[];
};

const emptyForm: FacultyForm = {
  name: "",
  mobile: "",
  email: "",
  employeeCode: "",
  designation: "",
  bio: "",
  photoUrl: "",
  status: "ACTIVE",
  courseIds: [],
};

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const buttonClass =
  "inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

export default function FacultyPage() {
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [form, setForm] = useState<FacultyForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [facultyResponse, coursesResponse] = await Promise.all([
        fetch("/api/staff/faculty", { cache: "no-store" }),
        fetch("/api/staff/academic/courses", { cache: "no-store" }),
      ]);

      const facultyData = await facultyResponse.json();
      const coursesData = await coursesResponse.json();

      if (!facultyResponse.ok) {
        throw new Error(facultyData.error || "Unable to load faculty.");
      }

      if (!coursesResponse.ok) {
        throw new Error(coursesData.error || "Unable to load courses.");
      }

      setFaculty(facultyData.faculty ?? []);
      setCourses(coursesData.courses ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const visibleFaculty = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return faculty;

    return faculty.filter((person) => {
      const searchable = [
        person.user.name,
        person.user.mobile,
        person.user.email,
        person.employeeCode,
        person.designation,
        ...person.courses.map((item) => item.course.name),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [faculty, search]);

  const activeCount = faculty.filter(
    (person) => person.user.status === "ACTIVE",
  ).length;

  const assignedCount = faculty.filter(
    (person) => person.courses.length > 0,
  ).length;

  function updateForm<K extends keyof FacultyForm>(
    key: K,
    value: FacultyForm[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function startCreate() {
    setError("");
    setSuccess("");
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function startEdit(person: Faculty) {
    setError("");
    setSuccess("");
    setEditingId(person.id);
    setForm({
      name: person.user.name ?? "",
      mobile: person.user.mobile,
      email: person.user.email ?? "",
      employeeCode: person.employeeCode ?? "",
      designation: person.designation ?? "",
      bio: person.bio ?? "",
      photoUrl: person.photoUrl ?? "",
      status: person.user.status,
      courseIds: person.courses.map((item) => item.course.id),
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleCourse(courseId: string) {
    setForm((previous) => ({
      ...previous,
      courseIds: previous.courseIds.includes(courseId)
        ? previous.courseIds.filter((id) => id !== courseId)
        : [...previous.courseIds, courseId],
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        editingId
          ? `/api/staff/faculty/${editingId}`
          : "/api/staff/faculty",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save faculty record.");
      }

      setSuccess(
        editingId
          ? "Faculty record updated successfully."
          : "Faculty member created successfully.",
      );

      resetForm();
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save faculty record.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deactivateFaculty(person: Faculty) {
    const name = person.user.name || person.user.mobile;

    if (
      !window.confirm(
        `Deactivate ${name}? Their record will be retained in the database.`,
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/staff/faculty/${person.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to deactivate faculty.");
      }

      setSuccess(data.message || "Faculty account deactivated.");
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to deactivate faculty.",
      );
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 text-gray-900 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              TEJ Institute · Administration
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              Faculty Management
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Manage faculty profiles, account status, and course assignments.
            </p>
          </div>

          <button
            type="button"
            onClick={startCreate}
            className={`${buttonClass} bg-blue-600 text-white hover:bg-blue-700`}
          >
            + Add Faculty
          </button>
        </header>

        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="font-bold"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            <span>{success}</span>
            <button
              type="button"
              onClick={() => setSuccess("")}
              className="font-bold"
              aria-label="Dismiss success"
            >
              ×
            </button>
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Total Faculty" value={faculty.length} />
          <StatCard label="Active Accounts" value={activeCount} />
          <StatCard label="Faculty With Courses" value={assignedCount} />
        </section>

        {showForm && (
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  {editingId ? "Edit Faculty Member" : "Add Faculty Member"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter the details and select the courses they teach.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Full Name *">
                  <input
                    className={inputClass}
                    value={form.name}
                    onChange={(e) => updateForm("name", e.target.value)}
                    placeholder="Faculty full name"
                    required
                  />
                </Field>

                <Field label="Mobile Number *">
                  <input
                    className={inputClass}
                    value={form.mobile}
                    onChange={(e) => updateForm("mobile", e.target.value)}
                    placeholder="Mobile number"
                    autoComplete="tel"
                    required
                  />
                </Field>

                <Field label="Email Address">
                  <input
                    className={inputClass}
                    type="email"
                    value={form.email}
                    onChange={(e) => updateForm("email", e.target.value)}
                    placeholder="faculty@example.com"
                    autoComplete="email"
                  />
                </Field>

                <Field label="Employee Code">
                  <input
                    className={inputClass}
                    value={form.employeeCode}
                    onChange={(e) =>
                      updateForm("employeeCode", e.target.value)
                    }
                    placeholder="e.g. TEJ-FAC-001"
                  />
                </Field>

                <Field label="Designation">
                  <input
                    className={inputClass}
                    value={form.designation}
                    onChange={(e) =>
                      updateForm("designation", e.target.value)
                    }
                    placeholder="e.g. Physics Faculty"
                  />
                </Field>

                <Field label="Account Status">
                  <select
                    className={inputClass}
                    value={form.status}
                    onChange={(e) =>
                      updateForm(
                        "status",
                        e.target.value as FacultyForm["status"],
                      )
                    }
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="BLOCKED">Blocked</option>
                  </select>
                </Field>

                <div className="sm:col-span-2 lg:col-span-3">
                  <Field label="Photo URL (optional)">
                    <input
                      className={inputClass}
                      type="url"
                      value={form.photoUrl}
                      onChange={(e) =>
                        updateForm("photoUrl", e.target.value)
                      }
                      placeholder="https://example.com/photo.jpg"
                    />
                  </Field>
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <Field label="Bio / Notes">
                    <textarea
                      className={inputClass}
                      rows={3}
                      value={form.bio}
                      onChange={(e) => updateForm("bio", e.target.value)}
                      placeholder="Faculty background, subjects taught, or notes"
                    />
                  </Field>
                </div>
              </div>

              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">Assign Courses</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Select all courses this faculty member will teach.
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {form.courseIds.length} selected
                  </span>
                </div>

                {courses.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-300 p-5 text-sm text-gray-500">
                    No courses found. Create a course first in the Courses
                    section.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {courses.map((course) => (
                      <label
                        key={course.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                          form.courseIds.includes(course.id)
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        } ${!course.active ? "opacity-60" : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={form.courseIds.includes(course.id)}
                          onChange={() => toggleCourse(course.id)}
                          className="mt-1 h-4 w-4 accent-blue-600"
                        />
                        <span className="min-w-0">
                          <span className="block font-semibold">
                            {course.name}
                          </span>
                          <span className="mt-1 block text-xs text-gray-500">
                            {course.active ? "Active course" : "Inactive course"}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                <button
                  type="submit"
                  disabled={saving}
                  className={`${buttonClass} bg-blue-600 text-white hover:bg-blue-700`}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Faculty"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className={`${buttonClass} border border-gray-300 bg-white text-gray-700 hover:bg-gray-50`}
                >
                  Cancel
                </button>
              </div>

              {!editingId && (
                <p className="text-xs leading-5 text-gray-500">
                  Creating this record does not set a login password. Faculty
                  account activation and password setup must follow your
                  institute&apos;s existing authentication process.
                </p>
              )}
            </form>
          </section>
        )}

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold">Faculty Records</h2>
              <p className="mt-1 text-sm text-gray-500">
                {visibleFaculty.length} of {faculty.length} faculty members
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                className={`${inputClass} sm:w-72`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, mobile, code, course..."
                aria-label="Search faculty"
              />

              <button
                type="button"
                onClick={() => void loadData()}
                disabled={loading}
                className={`${buttonClass} border border-gray-300 bg-white text-gray-700 hover:bg-gray-50`}
              >
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-gray-500">
              Loading faculty records...
            </div>
          ) : visibleFaculty.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-xl">
                👥
              </div>
              <h3 className="font-semibold">No faculty records found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {search
                  ? "Try another search term."
                  : "Add your first faculty member to get started."}
              </p>
              {!search && (
                <button
                  type="button"
                  onClick={startCreate}
                  className={`${buttonClass} mt-4 bg-blue-600 text-white hover:bg-blue-700`}
                >
                  + Add Faculty
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Faculty</th>
                      <th className="px-5 py-4 font-semibold">Employee Code</th>
                      <th className="px-5 py-4 font-semibold">Courses</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {visibleFaculty.map((person) => (
                      <tr key={person.id} className="hover:bg-gray-50/70">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar person={person} />
                            <div className="min-w-0">
                              <p className="font-semibold">
                                {person.user.name || "Unnamed Faculty"}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {person.designation || "No designation"}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {person.user.mobile}
                              </p>
                              {person.user.email && (
                                <p className="mt-1 max-w-56 truncate text-xs text-gray-500">
                                  {person.user.email}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          {person.employeeCode || (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex max-w-xs flex-wrap gap-1.5">
                            {person.courses.length ? (
                              person.courses.map((item) => (
                                <span
                                  key={item.id}
                                  className="rounded-lg bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700"
                                >
                                  {item.course.name}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-gray-400">
                                No courses assigned
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={person.user.status} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(person)}
                              className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold hover:bg-gray-100"
                            >
                              Edit
                            </button>

                            {person.user.status !== "INACTIVE" && (
                              <button
                                type="button"
                                onClick={() => void deactivateFaculty(person)}
                                className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                              >
                                Deactivate
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid gap-4 p-4 md:hidden">
                {visibleFaculty.map((person) => (
                  <article
                    key={person.id}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <Avatar person={person} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">
                            {person.user.name || "Unnamed Faculty"}
                          </h3>
                          <StatusBadge status={person.user.status} />
                        </div>
                        <p className="mt-1 text-sm text-gray-500">
                          {person.designation || "No designation"}
                        </p>
                        <p className="mt-2 break-words text-sm">
                          {person.user.mobile}
                        </p>
                        {person.user.email && (
                          <p className="mt-1 break-all text-xs text-gray-500">
                            {person.user.email}
                          </p>
                        )}
                        <p className="mt-2 text-xs text-gray-500">
                          Employee code: {person.employeeCode || "—"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
                        Assigned Courses
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {person.courses.length ? (
                          person.courses.map((item) => (
                            <span
                              key={item.id}
                              className="rounded-lg bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700"
                            >
                              {item.course.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-gray-400">
                            No courses assigned
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                      <button
                        type="button"
                        onClick={() => startEdit(person)}
                        className={`${buttonClass} border border-gray-300 bg-white text-gray-700`}
                      >
                        Edit Faculty
                      </button>

                      {person.user.status !== "INACTIVE" && (
                        <button
                          type="button"
                          onClick={() => void deactivateFaculty(person)}
                          className={`${buttonClass} border border-red-200 bg-white text-red-600`}
                        >
                          Deactivate
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="block text-sm font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

function Avatar({ person }: { person: Faculty }) {
  const name = person.user.name?.trim() || "Faculty";
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return person.photoUrl ? (
    <img
      src={person.photoUrl}
      alt={name}
      className="h-11 w-11 shrink-0 rounded-xl border border-gray-200 object-cover"
    />
  ) : (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-700">
      {initials || "F"}
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: Faculty["user"]["status"];
}) {
  const styles: Record<Faculty["user"]["status"], string> = {
    ACTIVE: "bg-green-50 text-green-700 ring-green-600/20",
    INACTIVE: "bg-gray-100 text-gray-600 ring-gray-500/20",
    BLOCKED: "bg-red-50 text-red-700 ring-red-600/20",
  };

  const labels: Record<Faculty["user"]["status"], string> = {
    ACTIVE: "Active",
    INACTIVE: "Inactive",
    BLOCKED: "Blocked",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
