"use client";

import { useEffect, useMemo, useState } from "react";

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

export default function AttendancePage() {
  const today = new Date()
    .toISOString()
    .slice(0, 10);

  const [date, setDate] = useState(today);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] =
    useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadAttendance(selectedDate: string) {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/staff/attendance?date=${selectedDate}`,
        {
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message);
      }

      setStudents(data.students);

      const current: Record<string, boolean> = {};

      data.students.forEach((student: Student) => {
        current[student.id] =
          student.attendance[0]?.present ?? false;
      });

      setAttendance(current);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load attendance."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAttendance(date);
  }, [date]);

  const presentCount = useMemo(
    () =>
      Object.values(attendance).filter(Boolean).length,
    [attendance]
  );

  function markAll(value: boolean) {
    const next: Record<string, boolean> = {};

    students.forEach((student) => {
      next[student.id] = value;
    });

    setAttendance(next);
  }

  async function saveAttendance() {
    setSaving(true);
    setMessage("");

    try {
      const records = students.map((student) => ({
        studentId: student.id,
        present: attendance[student.id] ?? false,
      }));

      const response = await fetch(
        "/api/staff/attendance",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            date,
            records,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to save attendance."
        );
      }

      setMessage("Attendance saved successfully.");

      await loadAttendance(date);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save attendance."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl">

      <div className="mb-8">
        <p className="text-sm font-bold text-blue-600">
          Daily Operations
        </p>

        <h2 className="mt-1 text-3xl font-black">
          Attendance
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Mark and update student attendance.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">

          <div>
            <label className="mb-2 block text-xs font-black uppercase tracking-wider text-slate-400">
              Attendance Date
            </label>

            <input
              type="date"
              value={date}
              onChange={(event) =>
                setDate(event.target.value)
              }
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">

            <button
              type="button"
              onClick={() => markAll(true)}
              className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white"
            >
              Mark All Present
            </button>

            <button
              type="button"
              onClick={() => markAll(false)}
              className="rounded-xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-700"
            >
              Mark All Absent
            </button>

          </div>

        </div>

        <div className="mt-5 flex flex-wrap gap-3">

          <span className="rounded-xl bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700">
            {presentCount} Present
          </span>

          <span className="rounded-xl bg-red-50 px-4 py-2 text-sm font-black text-red-700">
            {Math.max(
              students.length - presentCount,
              0
            )}{" "}
            Absent
          </span>

        </div>

      </div>

      {message && (
        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
          {message}
        </div>
      )}

      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="overflow-x-auto">

          <table className="w-full min-w-[800px]">

            <thead className="bg-slate-50">
              <tr className="border-b border-slate-100">

                <th className="px-5 py-4 text-left text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Student
                </th>

                <th className="px-5 py-4 text-left text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Course
                </th>

                <th className="px-5 py-4 text-left text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Batch
                </th>

                <th className="px-5 py-4 text-center text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Attendance
                </th>

              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    Loading attendance...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-12 text-center"
                  >
                    <p className="font-bold text-slate-700">
                      No students found
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Add students and active enrollments
                      before marking attendance.
                    </p>
                  </td>
                </tr>
              ) : (
                students.map((student) => {
                  const present =
                    attendance[student.id] ?? false;

                  const enrollment =
                    student.enrollments[0];

                  return (
                    <tr
                      key={student.id}
                      className="border-b border-slate-100 last:border-0"
                    >

                      <td className="px-5 py-4">

                        <p className="font-bold text-slate-900">
                          {student.user.name ||
                            "Unnamed Student"}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {student.user.mobile}
                        </p>

                      </td>

                      <td className="px-5 py-4 text-sm font-semibold">
                        {enrollment?.batch.course.name ||
                          "—"}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {enrollment?.batch.name || "—"}
                      </td>

                      <td className="px-5 py-4 text-center">

                        <button
                          type="button"
                          onClick={() =>
                            setAttendance((current) => ({
                              ...current,
                              [student.id]: !present,
                            }))
                          }
                          className={`min-w-[120px] rounded-xl px-4 py-3 text-sm font-black transition ${
                            present
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-red-50 text-red-700 hover:bg-red-100"
                          }`}
                        >
                          {present
                            ? "✓ Present"
                            : "× Absent"}
                        </button>

                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>

          </table>

        </div>

      </div>

      {students.length > 0 && (
        <div className="sticky bottom-4 mt-5 flex justify-end">

          <button
            type="button"
            onClick={saveAttendance}
            disabled={saving}
            className="rounded-xl bg-blue-600 px-7 py-4 text-sm font-black text-white shadow-xl shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : "Save Attendance →"}
          </button>

        </div>
      )}

    </div>
  );
}