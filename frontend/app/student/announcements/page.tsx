"use client";

import { useCallback, useEffect, useState } from "react";

type Announcement = {
  id: string;
  title: string;
  message: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
};

function priorityStyle(priority: string) {
  switch (priority) {
    case "URGENT":
      return "bg-red-100 text-red-700";
    case "HIGH":
      return "bg-orange-100 text-orange-700";
    case "LOW":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-blue-100 text-blue-700";
  }
}

export default function StudentAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/student/announcements", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load announcements.");
      }

      setAnnouncements(data.announcements ?? []);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <header>
        <p className="text-sm font-medium text-blue-600">
          STUDENT PORTAL
        </p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
          Announcements
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Important notices, institute updates, and academic announcements.
        </p>
      </header>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void loadAnnouncements()}
            className="mt-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border p-8 text-center text-gray-500">
          Loading announcements...
        </div>
      ) : !error && announcements.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <span className="text-2xl">📢</span>
          </div>
          <h2 className="mt-4 font-semibold">No announcements yet</h2>
          <p className="mt-2 text-sm text-gray-500">
            New notices from your institute will appear here.
          </p>
        </div>
      ) : (
        <section className="space-y-4">
          {announcements.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="min-w-0 flex-1 break-words text-lg font-bold">
                  {item.title}
                </h2>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyle(
                    item.priority
                  )}`}
                >
                  {item.priority}
                </span>
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Posted{" "}
                {new Date(item.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>

              <div className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
                {item.message}
              </div>
            </article>
          ))}
        </section>
      )}

      {!loading && !error && announcements.length > 0 && (
        <p className="text-center text-xs text-gray-500">
          You are viewing all currently published announcements.
        </p>
      )}
    </main>
  );
}