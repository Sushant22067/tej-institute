"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type Category =
  | "NEWS"
  | "EVENT"
  | "ANNOUNCEMENT"
  | "ACHIEVEMENT"
  | "WORKSHOP"
  | "GALLERY";

type VisibilityFilter = "ALL" | "PUBLISHED" | "HIDDEN";

type NewsEvent = {
  id: string;
  title: string;
  description: string | null;
  category: Category;
  imageUrl: string;
  eventDate: string | null;
  published: boolean;
  displayOrder: number;
  createdAt: string;
};

const categories: { value: Category; label: string }[] = [
  { value: "NEWS", label: "News" },
  { value: "EVENT", label: "Event" },
  { value: "ANNOUNCEMENT", label: "Announcement" },
  { value: "ACHIEVEMENT", label: "Achievement" },
  { value: "WORKSHOP", label: "Workshop" },
  { value: "GALLERY", label: "Gallery" },
];

const CATEGORY_LABELS: Record<Category, string> = {
  NEWS: "News",
  EVENT: "Event",
  ANNOUNCEMENT: "Announcement",
  ACHIEVEMENT: "Achievement",
  WORKSHOP: "Workshop",
  GALLERY: "Gallery",
};

const controlClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base font-semibold text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:disabled:bg-slate-800";

export default function NewsEventsManagementPage() {
  const [items, setItems] = useState<NewsEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<Category | "ALL">("ALL");
  const [visibilityFilter, setVisibilityFilter] =
    useState<VisibilityFilter>("ALL");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<NewsEvent | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("EVENT");
  const [imageUrl, setImageUrl] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [published, setPublished] = useState(true);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/staff/news-events", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load news and events.");
      }

      setItems(data.newsEvents ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load news and events."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  useEffect(() => {
    if (!showForm) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving && !uploading) {
        setShowForm(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showForm, saving, uploading]);

  function resetForm() {
    setEditing(null);
    setTitle("");
    setDescription("");
    setCategory("EVENT");
    setImageUrl("");
    setEventDate("");
    setDisplayOrder("0");
    setPublished(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function openCreate(presetCategory: Category = "EVENT") {
    resetForm();
    setCategory(presetCategory);
    setError("");
    setShowForm(true);
  }

  function openEdit(item: NewsEvent) {
    setEditing(item);
    setTitle(item.title);
    setDescription(item.description ?? "");
    setCategory(item.category);
    setImageUrl(item.imageUrl);
    setEventDate(item.eventDate ? item.eventDate.slice(0, 10) : "");
    setDisplayOrder(String(item.displayOrder));
    setPublished(item.published);
    setError("");
    setShowForm(true);
  }

  function openDuplicate(item: NewsEvent) {
    setEditing(null);
    setTitle(`${item.title} (Copy)`);
    setDescription(item.description ?? "");
    setCategory(item.category);
    setImageUrl(item.imageUrl);
    setEventDate(item.eventDate ? item.eventDate.slice(0, 10) : "");
    setDisplayOrder(String(item.displayOrder + 1));
    setPublished(false);
    setError("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving || uploading) return;
    setShowForm(false);
    resetForm();
  }

  const stats = useMemo(() => {
    let publishedCount = 0;
    let galleryCount = 0;

    for (const item of items) {
      if (item.published) publishedCount += 1;
      if (item.category === "GALLERY") galleryCount += 1;
    }

    return {
      total: items.length,
      published: publishedCount,
      hidden: items.length - publishedCount,
      gallery: galleryCount,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...items]
      .filter((item) => {
        if (categoryFilter !== "ALL" && item.category !== categoryFilter) {
          return false;
        }
        if (visibilityFilter === "PUBLISHED" && !item.published) return false;
        if (visibilityFilter === "HIDDEN" && item.published) return false;
        if (!query) return true;

        return [
          item.title,
          item.description,
          CATEGORY_LABELS[item.category],
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(query)
        );
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [items, search, categoryFilter, visibilityFilter]);

  const hasFilters =
    Boolean(search.trim()) ||
    categoryFilter !== "ALL" ||
    visibilityFilter !== "ALL";

  async function handleImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be smaller than 10 MB.");
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/staff/news-events/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to upload image.");
      }

      setImageUrl(data.imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to upload image.");
    } finally {
      setUploading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      if (!title.trim()) throw new Error("Enter a title.");
      if (!imageUrl.trim()) throw new Error("Please upload an image.");

      const payload = {
        title: title.trim(),
        description: description.trim(),
        category,
        imageUrl: imageUrl.trim(),
        eventDate,
        displayOrder: Number(displayOrder) || 0,
        published,
      };

      const response = await fetch(
        editing
          ? `/api/staff/news-events/${editing.id}`
          : "/api/staff/news-events",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save news event.");
      }

      setNotice(
        editing ? "Update saved." : "News / event added to the site list."
      );
      await loadItems();
      closeForm();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save news event."
      );
    } finally {
      setSaving(false);
    }
  }

  async function patchItem(
    item: NewsEvent,
    patch: Partial<Pick<NewsEvent, "published" | "displayOrder">>,
    doneMessage: string
  ) {
    setBusyId(item.id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/staff/news-events/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update item.");
      }

      setNotice(doneMessage);
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update item.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteItem(item: NewsEvent) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;

    setBusyId(item.id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/staff/news-events/${item.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete update.");
      }

      setNotice(`Deleted "${item.title}".`);
      await loadItems();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete update."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
            Public Website
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            News &amp; Events
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Publish photos, achievements, workshops, and campus highlights.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openCreate("GALLERY")}
            className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 sm:h-10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            + Gallery Photo
          </button>

          <button
            type="button"
            onClick={loadItems}
            disabled={loading}
            className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 sm:h-10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Refresh
          </button>

          <button
            type="button"
            onClick={() => openCreate("EVENT")}
            className="h-11 flex-1 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700 sm:h-10 sm:flex-initial"
          >
            + Add Update
          </button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <MetricCard label="Total Updates" value={stats.total} />
        <MetricCard label="Published" value={stats.published} tone="emerald" />
        <MetricCard label="Hidden" value={stats.hidden} tone="amber" />
        <MetricCard label="Gallery Photos" value={stats.gallery} tone="blue" />
      </div>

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

      {/* Filter bar */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1 lg:max-w-md">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, description, or category..."
              aria-label="Search news and events"
              className={controlClass}
            />
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div
              role="group"
              aria-label="Filter by visibility"
              className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/70"
            >
              {(["ALL", "PUBLISHED", "HIDDEN"] as VisibilityFilter[]).map(
                (status) => {
                  const active = visibilityFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setVisibilityFilter(status)}
                      className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-bold transition sm:flex-initial ${
                        active
                          ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white"
                          : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                      }`}
                    >
                      {status === "ALL"
                        ? "All"
                        : status === "PUBLISHED"
                          ? "Published"
                          : "Hidden"}
                    </button>
                  );
                }
              )}
            </div>

            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value as Category | "ALL")
              }
              aria-label="Filter by category"
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-base font-bold text-slate-700 outline-none focus:border-blue-500 sm:h-10 sm:w-44 sm:text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="ALL">All categories</option>
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("ALL");
                  setVisibilityFilter("ALL");
                }}
                className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <p className="mt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
          Showing {filteredItems.length} of {items.length} updates (sorted by
          display order)
        </p>
      </section>

      {/* Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((card) => (
            <div
              key={card}
              className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="aspect-[16/10] bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {hasFilters
              ? "No updates match these filters"
              : "No news or events yet"}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {hasFilters
              ? "Clear search or filters to see all updates."
              : "Add your first photo, workshop, or achievement."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => {
            const busy = busyId === item.id;

            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div className="relative aspect-[16/10] bg-slate-100 dark:bg-slate-800">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />

                  <span className="absolute left-3 top-3 rounded-lg bg-white/95 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-900 shadow-xs backdrop-blur-xs">
                    {CATEGORY_LABELS[item.category]}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                        item.published
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          item.published ? "bg-emerald-500" : "bg-amber-500"
                        }`}
                      />
                      {item.published ? "Published" : "Hidden"}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={busy || item.displayOrder <= 0}
                        onClick={() =>
                          patchItem(
                            item,
                            {
                              displayOrder: Math.max(0, item.displayOrder - 1),
                            },
                            `Moved "${item.title}" up.`
                          )
                        }
                        aria-label={`Move ${item.title} earlier`}
                        title="Move earlier"
                        className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                      >
                        ↑
                      </button>

                      <span className="min-w-[44px] text-center text-[11px] font-bold tabular-nums text-slate-500 dark:text-slate-400">
                        #{item.displayOrder}
                      </span>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          patchItem(
                            item,
                            { displayOrder: item.displayOrder + 1 },
                            `Moved "${item.title}" down.`
                          )
                        }
                        aria-label={`Move ${item.title} later`}
                        title="Move later"
                        className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                      >
                        ↓
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-3.5 text-base font-black text-slate-900 dark:text-white">
                    {item.title}
                  </h3>

                  {item.description && (
                    <p className="mt-1.5 line-clamp-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>
                  )}

                  {item.eventDate && (
                    <p className="mt-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {new Date(item.eventDate).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  )}

                  <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => openEdit(item)}
                      className="h-11 rounded-xl bg-slate-900 px-3 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-50 sm:h-9 dark:bg-blue-600 dark:hover:bg-blue-500"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        patchItem(
                          item,
                          { published: !item.published },
                          item.published
                            ? `Hidden "${item.title}".`
                            : `Published "${item.title}".`
                        )
                      }
                      className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 sm:h-9 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {item.published ? "Hide" : "Publish"}
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => openDuplicate(item)}
                      className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 sm:h-9 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      Duplicate
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => deleteItem(item)}
                      className="h-11 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 sm:h-9 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / edit bottom sheet & modal */}
      {showForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editing ? "Edit Update" : "Add Update"}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <button
            type="button"
            aria-label="Close modal"
            className="absolute inset-0 cursor-default"
            onClick={closeForm}
          />

          <div className="relative z-10 flex h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-2xl dark:bg-slate-900">
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white">
                  {editing ? "Edit Update" : "Add Update"}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Upload a photo and choose whether it goes live immediately.
                </p>
              </div>

              <button
                type="button"
                disabled={saving || uploading}
                onClick={closeForm}
                aria-label="Close update form"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                ×
              </button>
            </div>

            <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Title *
                  </label>
                  <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="TEJ Institute Orientation Programme"
                    className={controlClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    rows={3}
                    placeholder="Event highlights, dates, or achievement summary..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(event) =>
                        setCategory(event.target.value as Category)
                      }
                      className={controlClass}
                    >
                      {categories.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Event Date
                    </label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(event) => setEventDate(event.target.value)}
                      className={controlClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Photo *
                  </label>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="news-event-image"
                  />

                  {!imageUrl ? (
                    <label
                      htmlFor="news-event-image"
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 px-5 py-8 text-center transition dark:border-slate-700 ${
                        uploading
                          ? "cursor-wait bg-slate-50 dark:bg-slate-800/40"
                          : "hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {uploading ? "Uploading image..." : "Choose image"}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        JPG, PNG, WEBP · up to 10 MB
                      </p>
                    </label>
                  ) : (
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/40">
                      <img
                        src={imageUrl}
                        alt="Uploaded preview"
                        className="aspect-[16/10] w-full object-cover"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
                        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          Image ready
                        </p>

                        <div className="flex items-center gap-3">
                          <label
                            htmlFor="news-event-image"
                            className="cursor-pointer text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
                          >
                            {uploading ? "Uploading..." : "Replace"}
                          </label>

                          <button
                            type="button"
                            onClick={() => {
                              setImageUrl("");
                              if (fileInputRef.current) {
                                fileInputRef.current.value = "";
                              }
                            }}
                            className="text-xs font-bold text-rose-600 hover:underline dark:text-rose-400"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Display Order
                    </label>
                    <input
                      type="number"
                      min="0"
                      inputMode="numeric"
                      value={displayOrder}
                      onChange={(event) => setDisplayOrder(event.target.value)}
                      className={controlClass}
                    />
                    <p className="mt-1 text-[11px] text-slate-400">
                      Lower numbers appear first.
                    </p>
                  </div>

                  <label className="flex cursor-pointer items-center gap-3 self-start rounded-xl border border-slate-200 px-4 py-3 sm:mt-6 dark:border-slate-700">
                    <input
                      type="checkbox"
                      checked={published}
                      onChange={(event) => setPublished(event.target.checked)}
                      className="h-5 w-5 rounded"
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        Publish now
                      </p>
                      <p className="text-xs text-slate-400">
                        Show on the public website.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="flex shrink-0 flex-col-reverse gap-2.5 border-t border-slate-100 px-5 py-3.5 sm:flex-row sm:justify-end dark:border-slate-800">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving || uploading}
                  className="h-11 rounded-xl border border-slate-200 px-5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:h-10 dark:border-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || uploading || !imageUrl}
                  className="h-11 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50 sm:h-10"
                >
                  {saving
                    ? "Saving..."
                    : editing
                      ? "Save Changes"
                      : "Publish Update"}
                </button>
              </div>
            </form>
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
  value: number;
  tone?: "slate" | "emerald" | "amber" | "blue";
}) {
  const color = {
    slate: "text-slate-900 dark:text-white",
    emerald: "text-emerald-700 dark:text-emerald-400",
    amber: "text-amber-700 dark:text-amber-400",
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