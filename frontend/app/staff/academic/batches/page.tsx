"use client";

import {
  FormEvent,
  useEffect,
  useState,
} from "react";

type Course = {
  id: string;
  name: string;
};

type Batch = {
  id: string;
  name: string;
  active: boolean;
  courseId: string;
  createdAt: string;
  updatedAt: string;
  startDate: string | null;
  endDate: string | null;
  course: Course;
};

type ApiResponse = {
  success: boolean;
  message?: string;
  batches?: Batch[];
  courses?: Course[];
};

export default function StaffBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>(
    []
  );

  const [courses, setCourses] = useState<Course[]>(
    []
  );

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [showForm, setShowForm] =
    useState(false);

  const [name, setName] =
    useState("");

  const [courseId, setCourseId] =
    useState("");

  const [startDate, setStartDate] =
    useState("");

  const [endDate, setEndDate] =
    useState("");

  async function loadBatches() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/staff/academic/batches",
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const data =
        (await response.json()) as ApiResponse;

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Unable to load batches."
        );
      }

      setBatches(data.batches || []);
      setCourses(data.courses || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load batches."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBatches();
  }, []);

  function resetForm() {
    setName("");
    setCourseId("");
    setStartDate("");
    setEndDate("");
    setError("");
  }

  function openCreateForm() {
    resetForm();
    setSuccess("");
    setShowForm(true);
  }

  function closeCreateForm() {
    if (saving) return;

    resetForm();
    setShowForm(false);
  }

  async function createBatch(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanName =
      name.trim();

    if (!cleanName) {
      setError(
        "Please enter a batch name."
      );
      return;
    }

    if (!courseId) {
      setError(
        "Please select a course."
      );
      return;
    }

    if (
      startDate &&
      endDate &&
      startDate > endDate
    ) {
      setError(
        "End date cannot be before start date."
      );
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        "/api/staff/academic/batches",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            name: cleanName,
            courseId,
            startDate:
              startDate || null,
            endDate:
              endDate || null,
          }),
        }
      );

      const data =
        (await response.json()) as ApiResponse;

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Unable to create batch."
        );
      }

      setSuccess(
        "Batch created successfully."
      );

      setShowForm(false);
      resetForm();

      await loadBatches();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create batch."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleBatch(
    batch: Batch
  ) {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/staff/academic/batches/${batch.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            active: !batch.active,
          }),
        }
      );

      const data =
        (await response.json()) as ApiResponse;

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Unable to update batch."
        );
      }

      setSuccess(
        `Batch ${
          !batch.active
            ? "activated"
            : "deactivated"
        } successfully.`
      );

      await loadBatches();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update batch."
      );
    }
  }

  async function deleteBatch(
    batch: Batch
  ) {
    const confirmed =
      window.confirm(
        `Delete "${batch.name}"?\n\nThis cannot be undone.`
      );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/staff/academic/batches/${batch.id}`,
        {
          method: "DELETE",
        }
      );

      const data =
        (await response.json()) as ApiResponse;

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Unable to delete batch."
        );
      }

      setSuccess(
        "Batch deleted successfully."
      );

      await loadBatches();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete batch."
      );
    }
  }

  function formatDate(
    value: string | null
  ) {
    if (!value) {
      return "—";
    }

    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return "—";
    }

    return date.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-600">
              Academic Management
            </p>

            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Batches
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Create and manage student batches
              for your courses.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
          >
            + Create Batch
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {success}
          </div>
        )}

        {/* Create form */}
        {showForm && (
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Create New Batch
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Assign the batch to an existing
                  course.
                </p>
              </div>

              <button
                type="button"
                onClick={
                  closeCreateForm
                }
                disabled={saving}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100"
              >
                Cancel
              </button>
            </div>

            <form
              onSubmit={createBatch}
              className="grid gap-5 md:grid-cols-2"
            >
              {/* Batch name */}
              <div>
                <label
                  htmlFor="batch-name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Batch Name
                </label>

                <input
                  id="batch-name"
                  type="text"
                  value={name}
                  onChange={(event) =>
                    setName(
                      event.target.value
                    )
                  }
                  placeholder="e.g. NEET 2026"
                  disabled={saving}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  required
                />
              </div>

              {/* Course */}
              <div>
                <label
                  htmlFor="course"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Course
                </label>

                <select
                  id="course"
                  value={courseId}
                  onChange={(event) =>
                    setCourseId(
                      event.target.value
                    )
                  }
                  disabled={
                    saving ||
                    courses.length === 0
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  required
                >
                  <option value="">
                    {courses.length === 0
                      ? "No courses available"
                      : "Select course"}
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

                {courses.length === 0 && (
                  <p className="mt-2 text-xs text-amber-600">
                    Create a course first before
                    creating a batch.
                  </p>
                )}
              </div>

              {/* Start date */}
              <div>
                <label
                  htmlFor="start-date"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Start Date
                </label>

                <input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(event) =>
                    setStartDate(
                      event.target.value
                    )
                  }
                  disabled={saving}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                />
              </div>

              {/* End date */}
              <div>
                <label
                  htmlFor="end-date"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  End Date
                </label>

                <input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(event) =>
                    setEndDate(
                      event.target.value
                    )
                  }
                  disabled={saving}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                />
              </div>

              <div className="md:col-span-2 flex justify-end border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={
                    saving ||
                    courses.length === 0
                  }
                  className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Creating..."
                    : "Create Batch"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

            <p className="mt-4 text-sm text-slate-500">
              Loading batches...
            </p>
          </div>
        ) : batches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl">
              🎓
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              No batches yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Create your first batch and then
              assign students to it.
            </p>

            <button
              type="button"
              onClick={
                openCreateForm
              }
              className="mt-6 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Create First Batch
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Batch
                    </th>

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Course
                    </th>

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Duration
                    </th>

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Status
                    </th>

                    <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wide text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {batches.map(
                    (batch) => (
                      <tr
                        key={batch.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-5">
                          <div className="font-bold text-slate-900">
                            {batch.name}
                          </div>

                          <div className="mt-1 font-mono text-xs text-slate-400">
                            {batch.id}
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <span className="font-medium text-slate-700">
                            {batch.course?.name ||
                              "Unknown Course"}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-sm text-slate-600">
                          <div>
                            {formatDate(
                              batch.startDate
                            )}
                          </div>

                          <div className="text-xs text-slate-400">
                            to{" "}
                            {formatDate(
                              batch.endDate
                            )}
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                              batch.active
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {batch.active
                              ? "ACTIVE"
                              : "INACTIVE"}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                toggleBatch(
                                  batch
                                )
                              }
                              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              {batch.active
                                ? "Deactivate"
                                : "Activate"}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                deleteBatch(
                                  batch
                                )
                              }
                              className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-slate-100 md:hidden">
              {batches.map(
                (batch) => (
                  <div
                    key={batch.id}
                    className="p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-bold text-slate-900">
                          {batch.name}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                          {batch.course?.name ||
                            "Unknown Course"}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                          batch.active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {batch.active
                          ? "ACTIVE"
                          : "INACTIVE"}
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                      <div className="flex justify-between">
                        <span>
                          Start
                        </span>

                        <span className="font-medium">
                          {formatDate(
                            batch.startDate
                          )}
                        </span>
                      </div>

                      <div className="mt-2 flex justify-between">
                        <span>
                          End
                        </span>

                        <span className="font-medium">
                          {formatDate(
                            batch.endDate
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          toggleBatch(
                            batch
                          )
                        }
                        className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        {batch.active
                          ? "Deactivate"
                          : "Activate"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          deleteBatch(
                            batch
                          )
                        }
                        className="flex-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}