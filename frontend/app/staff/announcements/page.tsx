"use client";

import { useCallback, useEffect, useState } from "react";

type Announcement = {
  id: string;
  title: string;
  message: string;
  priority: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

const priorities = ["LOW", "NORMAL", "HIGH", "URGENT"];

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

export default function StaffAnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("NORMAL");
  const [published, setPublished] = useState(true);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/staff/announcements", {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load announcements.");
      }

      setItems(data.announcements ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  function resetForm() {
    setTitle("");
    setMessage("");
    setPriority("NORMAL");
    setPublished(true);
    setEditingId("");
  }

  function startEditing(item: Announcement) {
    setEditingId(item.id);
    setTitle(item.title);
    setMessage(item.message);
    setPriority(item.priority);
    setPublished(item.published);
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveAnnouncement(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setNotice("");
    setError("");

    try {
      const response = await fetch("/api/staff/announcements", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : {}),
          title,
          message,
          priority,
          published,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save announcement.");
      }

      setNotice(data.message || "Announcement saved successfully.");
      resetForm();
      await loadAnnouncements();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(item: Announcement) {
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/staff/announcements", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item.id,
          published: !item.published,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update announcement.");
      }

      setNotice(
        !item.published ? "Announcement published." : "Announcement unpublished."
      );
      await loadAnnouncements();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  async function deleteAnnouncement(item: Announcement) {
    if (!window.confirm(`Delete "${item.title}" permanently?`)) return;

    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/staff/announcements?id=${encodeURIComponent(item.id)}`,
        { method: "DELETE" }
      );
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete announcement.");
      }

      if (editingId === item.id) resetForm();

      setNotice("Announcement deleted.");
      await loadAnnouncements();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <header>
        <p className="text-sm font-medium text-blue-600">STAFF PORTAL</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
          Announcements
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Share important updates with students across the institute.
        </p>
      </header>

      {notice && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          {notice}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={saveAnnouncement}
        className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm"
      >
        <h2 className="text-lg font-bold">
          {editingId ? "Edit announcement" : "Create announcement"}
        </h2>

        <div>
          <label className="mb-1 block text-sm font-medium">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={180}
            placeholder="e.g. Upcoming test schedule"
            className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Message</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            maxLength={20000}
            rows={5}
            placeholder="Write the announcement details..."
            className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-500"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full rounded-xl border px-4 py-3"
            >
              {priorities.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-3 self-end rounded-xl border p-3">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4"
            />
            <span className="text-sm font-medium">
              Publish for students immediately
            </span>
          </label>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Save changes"
                : "Create announcement"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border px-5 py-3 font-semibold"
            >
              Cancel editing
            </button>
          )}
        </div>
      </form>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">All announcements</h2>
          <button
            type="button"
            onClick={() => void loadAnnouncements()}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl border p-8 text-center text-gray-500">
            Loading announcements...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-8 text-center text-gray-500">
            No announcements created yet.
          </div>
        ) : (
          items.map((item) => (
            <article
              key={item.id}
              className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-lg font-bold">{item.title}</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {new Date(item.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyle(item.priority)}`}>
                    {item.priority}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.published ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>
                    {item.published ? "Published" : "Draft"}
                  </span>
                </div>
              </div>

              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                {item.message}
              </p>

              <div className="flex flex-wrap gap-2 border-t pt-4">
                <button
                  type="button"
                  onClick={() => startEditing(item)}
                  className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-gray-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void togglePublished(item)}
                  className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-gray-50"
                >
                  {item.published ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => void deleteAnnouncement(item)}
                  className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}