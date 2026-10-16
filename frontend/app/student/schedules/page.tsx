
"use client";

import { useEffect, useMemo, useState } from "react";

type ScheduleItem = {
  id: string;
  title: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room?: string | null;
  teacher?: string | null;
  batch?: { name: string } | null;
  subject?: { name: string } | null;
};

const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function SchedulePage() {
  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDay, setSelectedDay] = useState(
    String(new Date().getDay())
  );

  useEffect(() => {
    let cancelled = false;

    async function loadSchedule() {
      try {
        const response = await fetch("/api/student/schedules", {
          credentials: "same-origin",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load schedule.");
        }

        if (!cancelled) setItems(data.schedules ?? []);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadSchedule();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () =>
      items
        .filter((item) => item.dayOfWeek === Number(selectedDay))
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [items, selectedDay]
  );

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div>
        <p className="text-sm font-medium text-blue-600">
          STUDENT PORTAL
        </p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
          Class Schedule
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Check your classes, teachers and classroom details.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {days.map((day, index) => (
          <button
            key={day}
            onClick={() => setSelectedDay(String(index))}
            className={`shrink-0 rounded-xl px-4 py-3 text-sm font-medium ${
              selectedDay === String(index)
                ? "bg-blue-600 text-white"
                : "border bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {day.slice(0, 3)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-2xl border p-8 text-center text-gray-500">
          Loading your schedule...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
          {error}
          <button
            onClick={() => window.location.reload()}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <h2 className="font-semibold">No classes scheduled</h2>
          <p className="mt-2 text-sm text-gray-500">
            There are no classes listed for {days[Number(selectedDay)]}.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div>
                  <p className="text-sm font-medium text-blue-600">
                    {item.subject?.name ?? "Class"}
                  </p>
                  <h2 className="mt-1 text-lg font-bold">{item.title}</h2>
                  {item.batch?.name && (
                    <p className="mt-1 text-sm text-gray-500">
                      Batch: {item.batch.name}
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-blue-50 px-4 py-3 sm:min-w-40">
                  <p className="font-semibold text-blue-800">
                    {item.startTime} – {item.endTime}
                  </p>
                  <p className="mt-1 text-xs text-blue-700">
                    {days[item.dayOfWeek]}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t pt-4 text-sm text-gray-600">
                {item.teacher && <span>Teacher: {item.teacher}</span>}
                {item.room && <span>Room: {item.room}</span>}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
