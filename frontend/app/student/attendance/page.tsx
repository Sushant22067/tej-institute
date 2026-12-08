"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type AttendanceRecord = {
  id: string;
  date: string;
  present: boolean;
  status: "PRESENT" | "ABSENT";
  remarks?: string | null;
};

type AttendanceSummary = {
  totalMarkedDays: number;
  present: number;
  absent: number;
  percentage: number | null;
};

type StatusFilter = "ALL" | "PRESENT" | "ABSENT";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function dateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function recordDateKey(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw.slice(0, 10);
  return dateKey(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

function formatDate(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function StudentAttendancePage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [filter, setFilter] = useState<StatusFilter>("ALL");

  const [summary, setSummary] = useState<AttendanceSummary>({
    totalMarkedDays: 0,
    present: 0,
    absent: 0,
    percentage: null,
  });
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAttendance = useCallback(
    async (m: number, y: number, signal?: AbortSignal) => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/student/attendance?month=${m}&year=${y}`,
          {
            credentials: "same-origin",
            cache: "no-store",
            signal,
          },
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok || data.success === false) {
          throw new Error(
            data.error || data.message || "Unable to load attendance.",
          );
        }

        setSummary(
          data.summary ?? {
            totalMarkedDays: 0,
            present: 0,
            absent: 0,
            percentage: null,
          },
        );
        setRecords(Array.isArray(data.records) ? data.records : []);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    loadAttendance(month, year, controller.signal);
    return () => controller.abort();
  }, [month, year, loadAttendance]);

  const stepMonth = (delta: number) => {
    const shifted = new Date(year, month - 1 + delta, 1);
    setMonth(shifted.getMonth() + 1);
    setYear(shifted.getFullYear());
  };

  const isCurrentMonth =
    month === now.getMonth() + 1 && year === now.getFullYear();

  const todayKey = dateKey(now.getFullYear(), now.getMonth(), now.getDate());

  const statusByDay = useMemo(() => {
    const map = new Map<string, AttendanceRecord>();
    for (const record of records) {
      map.set(recordDateKey(record.date), record);
    }
    return map;
  }, [records]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    const cells: Array<{
      day: number | null;
      key: string;
      record?: AttendanceRecord;
    }> = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, key: `pad-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const key = dateKey(year, month - 1, day);
      cells.push({ day, key, record: statusByDay.get(key) });
    }
    return cells;
  }, [month, year, statusByDay]);

  const filteredRecords = useMemo(() => {
    const newestFirst = [...records].reverse();
    if (filter === "ALL") return newestFirst;
    return newestFirst.filter((r) => r.status === filter);
  }, [records, filter]);

  const standingNote = useMemo(() => {
    if (summary.percentage === null) return "No marked days";
    if (summary.percentage >= 85) return "Consistent presence";
    if (summary.percentage >= 75) return "On track";
    return "Below 75% threshold";
  }, [summary.percentage]);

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
            <span className="flex h-full items-center border-b-2 border-[#075b9f] text-[#0b1b36]">
              Attendance
            </span>
            <Link
              href="/student/schedules"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Calendar
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {!isCurrentMonth && (
              <button
                type="button"
                onClick={() => {
                  setMonth(now.getMonth() + 1);
                  setYear(now.getFullYear());
                }}
                className="rounded-sm border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[#0b1b36] hover:border-[#075b9f] hover:text-[#075b9f]"
              >
                Today
              </button>
            )}

            <div className="inline-flex items-center rounded-sm border border-slate-200 bg-[#fafbfd] text-xs font-bold">
              <button
                type="button"
                onClick={() => stepMonth(-1)}
                aria-label="Previous month"
                className="grid h-7 w-7 place-items-center text-slate-600 hover:bg-slate-200/70 hover:text-[#0b1b36]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-3.5 w-3.5"
                >
                  <path d="M15 6l-6 6 6 6" />
                </svg>
              </button>
              <span className="min-w-[116px] px-2 text-center tabular-nums text-[#0b1b36]">
                {MONTHS[month - 1]} {year}
              </span>
              <button
                type="button"
                onClick={() => stepMonth(1)}
                aria-label="Next month"
                className="grid h-7 w-7 place-items-center text-slate-600 hover:bg-slate-200/70 hover:text-[#0b1b36]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-3.5 w-3.5"
                >
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
        <section className="border-b border-slate-200 pb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#075b9f]">
            Campus
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-[#0b1b36]">
            Attendance
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Monthly presence, absences, and faculty remarks.
          </p>
        </section>

        <section className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Rate
            </p>
            <p className="mt-1 text-xl font-black tabular-nums text-[#0b1b36]">
              {summary.percentage !== null ? `${summary.percentage}%` : "—"}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">{standingNote}</p>
          </div>

          <div className="px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Present
            </p>
            <p className="mt-1 text-xl font-black tabular-nums text-emerald-700">
              {summary.present}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">Days attended</p>
          </div>

          <div className="px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Absent
            </p>
            <p className="mt-1 text-xl font-black tabular-nums text-rose-700">
              {summary.absent}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">Days missed</p>
          </div>

          <div className="px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Marked
            </p>
            <p className="mt-1 text-xl font-black tabular-nums text-[#0b1b36]">
              {summary.totalMarkedDays}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {MONTHS[month - 1]} {year}
            </p>
          </div>
        </section>

        {loading ? (
          <div
            className="rounded-md border border-slate-200 bg-white p-6"
            aria-busy="true"
          >
            <div className="animate-pulse space-y-3">
              <div className="h-4 w-36 rounded-sm bg-slate-200" />
              <div className="h-32 w-full rounded-sm bg-slate-100" />
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => loadAttendance(month, year)}
              className="rounded-sm bg-rose-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-800"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-[0.95fr_1.05fr]">
            <section className="rounded-md border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-sm font-black text-[#0b1b36]">
                  {MONTHS[month - 1]} {year}
                </h2>
                <div className="flex items-center gap-3 text-[11px] font-bold text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 bg-emerald-600" />
                    Present
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 bg-rose-600" />
                    Absent
                  </span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="py-1">
                    {day}
                  </div>
                ))}
              </div>

              <div className="mt-1 grid grid-cols-7 gap-1">
                {calendarCells.map((cell) => {
                  if (cell.day === null) {
                    return <div key={cell.key} className="h-9" />;
                  }

                  const isToday = cell.key === todayKey;
                  const tone = cell.record
                    ? cell.record.present
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200 font-black"
                      : "bg-rose-50 text-rose-700 border-rose-200 font-black"
                    : "bg-[#f8fafd] text-slate-500 border-slate-200/70 font-semibold";

                  return (
                    <div
                      key={cell.key}
                      title={
                        cell.record
                          ? `${cell.record.status}${cell.record.remarks ? ` · ${cell.record.remarks}` : ""}`
                          : "Not marked"
                      }
                      className={`flex h-9 items-center justify-center rounded-sm border text-xs tabular-nums ${tone} ${
                        isToday ? "ring-1 ring-[#075b9f]" : ""
                      }`}
                    >
                      {cell.day}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#fafbfd] px-4 py-3">
                <h2 className="text-xs font-black uppercase tracking-[0.14em] text-[#0b1b36]">
                  Daily log
                </h2>

                <div className="flex items-center gap-1">
                  {(["ALL", "PRESENT", "ABSENT"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFilter(option)}
                      className={`rounded-sm px-2.5 py-1 text-[11px] font-bold transition ${
                        filter === option
                          ? "bg-[#0b1b36] text-white"
                          : "text-slate-600 hover:bg-slate-200/70 hover:text-[#0b1b36]"
                      }`}
                    >
                      {option === "ALL"
                        ? "All"
                        : option === "PRESENT"
                          ? "Present"
                          : "Absent"}
                    </button>
                  ))}
                </div>
              </div>

              {filteredRecords.length === 0 ? (
                <div className="p-6 text-xs text-slate-500">
                  {records.length === 0
                    ? `No attendance marked for ${MONTHS[month - 1]} ${year}.`
                    : `No ${filter.toLowerCase()} entries in ${MONTHS[month - 1]} ${year}.`}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredRecords.map((record) => (
                    <div
                      key={record.id}
                      className={`flex items-start justify-between gap-3 border-l-2 px-4 py-3 ${
                        record.present
                          ? "border-l-emerald-600"
                          : "border-l-rose-600"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold tabular-nums text-[#0b1b36]">
                          {formatDate(record.date)}
                        </p>
                        {record.remarks && (
                          <p className="mt-0.5 text-xs text-slate-500">
                            {record.remarks}
                          </p>
                        )}
                      </div>

                      <span
                        className={`shrink-0 rounded-sm border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          record.present
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : "border-rose-200 bg-rose-50 text-rose-700"
                        }`}
                      >
                        {record.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}