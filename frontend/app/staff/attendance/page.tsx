"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Student = {
  id: string;
  user: {
    name: string | null;
    mobile: string;
  };
  centre: {
    name: string;
  } | null;
  enrollments: {
    batch: {
      name: string;
      course: {
        name: string;
      };
    };
  }[];
  attendance: {
    present: boolean;
    remarks: string | null;
  }[];
};

type StatusFilter = "ALL" | "PRESENT" | "ABSENT";

function shiftIsoDate(isoDate: string, days: number) {
  const parsed = new Date(`${isoDate}T00:00:00.000Z`);
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

export default function AttendancePage() {
  const today = new Date().toISOString().slice(0, 10);

  const [date, setDate] = useState(today);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Record<string, boolean>>({});
  const [savedAttendance, setSavedAttendance] = useState<
    Record<string, boolean>
  >({});
  const [remarks, setRemarks] = useState<Record<string, string>>({});
  const [savedRemarks, setSavedRemarks] = useState<Record<string, string>>({});

  const [search, setSearch] = useState("");
  const [batchFilter, setBatchFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadAttendance = useCallback(async (selectedDate: string) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/staff/attendance?date=${encodeURIComponent(selectedDate)}`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load attendance.");
      }

      const rows: Student[] = data.students || [];
      setStudents(rows);

      const nextAttendance: Record<string, boolean> = {};
      const nextRemarks: Record<string, string> = {};

      for (const student of rows) {
        nextAttendance[student.id] = student.attendance[0]?.present ?? false;
        nextRemarks[student.id] = student.attendance[0]?.remarks ?? "";
      }

      setAttendance(nextAttendance);
      setSavedAttendance(nextAttendance);
      setRemarks(nextRemarks);
      setSavedRemarks(nextRemarks);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load attendance."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAttendance(date);
  }, [date, loadAttendance]);

  const batchOptions = useMemo(() => {
    const set = new Set<string>();
    for (const student of students) {
      const batchName = student.enrollments[0]?.batch.name;
      if (batchName) set.add(batchName);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [students]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return students.filter((student) => {
      const present = attendance[student.id] ?? false;
      const enrollment = student.enrollments[0];

      if (statusFilter === "PRESENT" && !present) return false;
      if (statusFilter === "ABSENT" && present) return false;
      if (batchFilter && enrollment?.batch.name !== batchFilter) return false;

      if (!query) return true;

      const values = [
        student.user.name,
        student.user.mobile,
        enrollment?.batch.course.name,
        enrollment?.batch.name,
        remarks[student.id],
      ];

      return values.some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(query)
      );
    });
  }, [students, attendance, remarks, search, batchFilter, statusFilter]);

  const stats = useMemo(() => {
    let present = 0;
    for (const student of students) {
      if (attendance[student.id]) present += 1;
    }
    const absent = Math.max(students.length - present, 0);
    const rate =
      students.length > 0 ? Math.round((present / students.length) * 100) : 0;

    return { total: students.length, present, absent, rate };
  }, [students, attendance]);

  const unsavedCount = useMemo(() => {
    let count = 0;
    for (const student of students) {
      const presentChanged =
        (attendance[student.id] ?? false) !==
        (savedAttendance[student.id] ?? false);
      const remarkChanged =
        (remarks[student.id] ?? "").trim() !==
        (savedRemarks[student.id] ?? "").trim();

      if (presentChanged || remarkChanged) count += 1;
    }
    return count;
  }, [students, attendance, savedAttendance, remarks, savedRemarks]);

  function changeDate(nextDate: string) {
    if (!nextDate || nextDate === date) return;
    if (
      unsavedCount > 0 &&
      !window.confirm(
        `Discard ${unsavedCount} unsaved change${unsavedCount === 1 ? "" : "s"}?`
      )
    ) {
      return;
    }
    setNotice("");
    setDate(nextDate);
  }

  function setStatusFor(targetStudents: Student[], present: boolean) {
    setAttendance((current) => {
      const next = { ...current };
      for (const student of targetStudents) {
        next[student.id] = present;
      }
      return next;
    });
  }

  function invertVisible() {
    setAttendance((current) => {
      const next = { ...current };
      for (const student of filteredStudents) {
        next[student.id] = !(next[student.id] ?? false);
      }
      return next;
    });
  }

  function resetChanges() {
    setAttendance({ ...savedAttendance });
    setRemarks({ ...savedRemarks });
    setNotice("Reverted to last saved attendance.");
  }

  function exportCsv() {
    const header = ["Student", "Mobile", "Course", "Batch", "Status", "Remarks"];
    const lines = [
      header.map(csvCell).join(","),
      ...filteredStudents.map((student) => {
        const enrollment = student.enrollments[0];
        const present = attendance[student.id] ?? false;

        return [
          student.user.name || "Unnamed Student",
          student.user.mobile,
          enrollment?.batch.course.name || "",
          enrollment?.batch.name || "",
          present ? "Present" : "Absent",
          (remarks[student.id] || "").trim(),
        ]
          .map(csvCell)
          .join(",");
      }),
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendance-${date}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function copyAbsentMobiles() {
    const mobiles = filteredStudents
      .filter((student) => !(attendance[student.id] ?? false))
      .map((student) => student.user.mobile)
      .filter(Boolean);

    if (mobiles.length === 0) {
      setNotice("No absent students in the current view.");
      return;
    }

    navigator.clipboard
      .writeText(mobiles.join(", "))
      .then(() =>
        setNotice(
          `Copied ${mobiles.length} absent mobile number${mobiles.length === 1 ? "" : "s"}.`
        )
      )
      .catch(() => setError("Unable to copy mobile numbers."));
  }

  async function saveAttendance() {
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const records = students.map((student) => ({
        studentId: student.id,
        present: attendance[student.id] ?? false,
        remarks: (remarks[student.id] || "").trim() || null,
      }));

      const response = await fetch("/api/staff/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, records }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save attendance.");
      }

      setNotice("Attendance saved successfully.");
      await loadAttendance(date);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save attendance."
      );
    } finally {
      setSaving(false);
    }
  }

  const hasFilters =
    Boolean(search.trim()) || Boolean(batchFilter) || statusFilter !== "ALL";

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
            Daily Operations
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Attendance
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Mark daily presence, add remarks, and export absentee lists.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copyAbsentMobiles}
            disabled={loading || filteredStudents.length === 0}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Copy Absent Mobiles
          </button>

          <button
            type="button"
            onClick={exportCsv}
            disabled={loading || filteredStudents.length === 0}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Export CSV
          </button>

          <button
            type="button"
            onClick={() => loadAttendance(date)}
            disabled={loading || saving}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <MetricCard label="Total Roster" value={String(stats.total)} />
        <MetricCard
          label="Present"
          value={String(stats.present)}
          tone="emerald"
        />
        <MetricCard label="Absent" value={String(stats.absent)} tone="rose" />
        <MetricCard
          label="Attendance Rate"
          value={`${stats.rate}%`}
          tone="blue"
        />
      </div>

      {/* Date & bulk actions */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <label
              htmlFor="attendance-date"
              className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400"
            >
              Attendance Date
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => changeDate(shiftIsoDate(date, -1))}
                aria-label="Previous day"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                ← Prev
              </button>

              <input
                id="attendance-date"
                type="date"
                value={date}
                max={today}
                onChange={(event) => changeDate(event.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />

              <button
                type="button"
                onClick={() => changeDate(shiftIsoDate(date, 1))}
                disabled={date >= today}
                aria-label="Next day"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Next →
              </button>

              {date !== today && (
                <button
                  type="button"
                  onClick={() => changeDate(today)}
                  className="h-10 rounded-xl bg-blue-50 px-3 text-xs font-bold text-blue-700 transition hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
                >
                  Today
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStatusFor(filteredStudents, true)}
              disabled={filteredStudents.length === 0}
              className="h-10 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {hasFilters ? "Mark Filtered Present" : "Mark All Present"}
            </button>

            <button
              type="button"
              onClick={() => setStatusFor(filteredStudents, false)}
              disabled={filteredStudents.length === 0}
              className="h-10 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              {hasFilters ? "Mark Filtered Absent" : "Mark All Absent"}
            </button>

            <button
              type="button"
              onClick={invertVisible}
              disabled={filteredStudents.length === 0}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Invert View
            </button>

            {unsavedCount > 0 && (
              <button
                type="button"
                onClick={resetChanges}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                Reset Changes
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Alerts */}
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="text-xs font-bold opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-xs font-bold opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Roster */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {/* Filter bar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
          <div className="flex-1 lg:max-w-md">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search student, mobile, batch, or remark..."
              aria-label="Search attendance roster"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div
              role="group"
              aria-label="Filter by attendance status"
              className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/70"
            >
              {(["ALL", "PRESENT", "ABSENT"] as StatusFilter[]).map((item) => {
                const active = statusFilter === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setStatusFilter(item)}
                    className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-bold transition sm:flex-initial ${
                      active
                        ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                  >
                    {item === "ALL"
                      ? "All"
                      : item === "PRESENT"
                        ? "Present"
                        : "Absent"}
                  </button>
                );
              })}
            </div>

            {batchOptions.length > 0 && (
              <select
                value={batchFilter}
                onChange={(event) => setBatchFilter(event.target.value)}
                aria-label="Filter by batch"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 outline-none focus:border-blue-500 sm:w-48 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="">All batches</option>
                {batchOptions.map((batchName) => (
                  <option key={batchName} value={batchName}>
                    {batchName}
                  </option>
                ))}
              </select>
            )}

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setBatchFilter("");
                  setStatusFilter("ALL");
                }}
                className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="border-b border-slate-100 bg-slate-50/60 px-5 py-2.5 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
          Showing {filteredStudents.length} of {students.length} students
        </div>

        {loading ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[0, 1, 2, 3].map((row) => (
              <div
                key={row}
                className="flex animate-pulse items-center justify-between gap-4 px-5 py-4"
              >
                <div className="space-y-2">
                  <div className="h-3.5 w-40 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-28 rounded bg-slate-100 dark:bg-slate-800/60" />
                </div>
                <div className="h-9 w-36 rounded-xl bg-slate-200 dark:bg-slate-800" />
              </div>
            ))}
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {hasFilters
                ? "No students match these filters"
                : "No students found"}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {hasFilters
                ? "Clear search or filter options to view the full roster."
                : "Add students and active enrollments before marking attendance."}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile cards */}
            <div className="divide-y divide-slate-100 lg:hidden dark:divide-slate-800">
              {filteredStudents.map((student) => {
                const present = attendance[student.id] ?? false;
                const enrollment = student.enrollments[0];

                return (
                  <article key={student.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {student.user.name || "Unnamed Student"}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {student.user.mobile}
                        </p>
                        {enrollment && (
                          <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                            {enrollment.batch.course.name} ·{" "}
                            {enrollment.batch.name}
                          </p>
                        )}
                      </div>

                      <a
                        href={`tel:${student.user.mobile}`}
                        className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                      >
                        Call
                      </a>
                    </div>

                    <StatusToggle
                      present={present}
                      onChange={(next) =>
                        setAttendance((current) => ({
                          ...current,
                          [student.id]: next,
                        }))
                      }
                    />

                    <input
                      value={remarks[student.id] ?? ""}
                      onChange={(event) =>
                        setRemarks((current) => ({
                          ...current,
                          [student.id]: event.target.value,
                        }))
                      }
                      placeholder="Remark (e.g. Late 15m, parent informed)"
                      aria-label={`Remark for ${student.user.name || "student"}`}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </article>
                );
              })}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                    <th className="py-3 pl-5 pr-3">Student</th>
                    <th className="px-3 py-3">Course &amp; Batch</th>
                    <th className="px-3 py-3">Remarks</th>
                    <th className="py-3 pl-3 pr-5 text-right">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredStudents.map((student) => {
                    const present = attendance[student.id] ?? false;
                    const enrollment = student.enrollments[0];

                    return (
                      <tr
                        key={student.id}
                        className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="py-3.5 pl-5 pr-3">
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {student.user.name || "Unnamed Student"}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {student.user.mobile}
                          </p>
                        </td>

                        <td className="px-3 py-3.5 text-xs">
                          <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {enrollment?.batch.course.name || "—"}
                          </p>
                          <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                            {enrollment?.batch.name || "—"}
                          </p>
                        </td>

                        <td className="px-3 py-3.5">
                          <input
                            value={remarks[student.id] ?? ""}
                            onChange={(event) =>
                              setRemarks((current) => ({
                                ...current,
                                [student.id]: event.target.value,
                              }))
                            }
                            placeholder="Optional note"
                            aria-label={`Remark for ${student.user.name || "student"}`}
                            className="h-9 w-full max-w-xs rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                          />
                        </td>

                        <td className="py-3.5 pl-3 pr-5 text-right">
                          <div className="inline-flex">
                            <StatusToggle
                              present={present}
                              onChange={(next) =>
                                setAttendance((current) => ({
                                  ...current,
                                  [student.id]: next,
                                }))
                              }
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Sticky save bar */}
      {students.length > 0 && (
        <div className="sticky bottom-4 z-20 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-lg backdrop-blur-md sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-900/95">
          <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
            {unsavedCount > 0
              ? `${unsavedCount} unsaved change${unsavedCount === 1 ? "" : "s"} for ${date}`
              : `All changes saved for ${date}`}
          </p>

          <div className="flex gap-2">
            {unsavedCount > 0 && (
              <button
                type="button"
                onClick={resetChanges}
                disabled={saving}
                className="h-10 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Discard
              </button>
            )}

            <button
              type="button"
              onClick={saveAttendance}
              disabled={saving}
              className="h-10 flex-1 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50 sm:flex-initial"
            >
              {saving ? "Saving..." : "Save Attendance"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({
  label,
  value,
  tone = "slate",
}: {
  label: string;
  value: string;
  tone?: "slate" | "emerald" | "rose" | "blue";
}) {
  const color = {
    slate: "text-slate-900 dark:text-white",
    emerald: "text-emerald-700 dark:text-emerald-400",
    rose: "text-rose-700 dark:text-rose-400",
    blue: "text-blue-700 dark:text-blue-400",
  }[tone];

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className={`mt-1.5 text-2xl font-black tabular-nums ${color}`}>
        {value}
      </p>
    </div>
  );
}

function StatusToggle({
  present,
  onChange,
}: {
  present: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Attendance status"
      className="inline-grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800"
    >
      <button
        type="button"
        aria-pressed={present}
        onClick={() => onChange(true)}
        className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
          present
            ? "bg-emerald-600 text-white shadow-xs"
            : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
        }`}
      >
        Present
      </button>

      <button
        type="button"
        aria-pressed={!present}
        onClick={() => onChange(false)}
        className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
          !present
            ? "bg-rose-600 text-white shadow-xs"
            : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
        }`}
      >
        Absent
      </button>
    </div>
  );
}