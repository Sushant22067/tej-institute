"use client";

import {
  FormEvent,
  useEffect,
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

const categories: {
  value: Category;
  label: string;
}[] = [
  { value: "NEWS", label: "News" },
  { value: "EVENT", label: "Event" },
  {
    value: "ANNOUNCEMENT",
    label: "Announcement",
  },
  {
    value: "ACHIEVEMENT",
    label: "Achievement",
  },
  {
    value: "WORKSHOP",
    label: "Workshop",
  },
  {
    value: "GALLERY",
    label: "Gallery",
  },
];

export default function NewsEventsManagementPage() {
  const [items, setItems] = useState<NewsEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] =
    useState<NewsEvent | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] =
    useState("");
  const [category, setCategory] =
    useState<Category>("EVENT");
  const [imageUrl, setImageUrl] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [displayOrder, setDisplayOrder] =
    useState("0");
  const [published, setPublished] =
    useState(true);

  const fileInputRef =
    useRef<HTMLInputElement | null>(null);

  async function loadItems() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/staff/news-events",
        {
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to load news and events."
        );
      }

      setItems(data.newsEvents ?? []);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load news and events."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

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

  function openCreate() {
    resetForm();
    setShowForm(true);
  }

  function openEdit(item: NewsEvent) {
    setEditing(item);
    setTitle(item.title);
    setDescription(item.description ?? "");
    setCategory(item.category);
    setImageUrl(item.imageUrl);

    setEventDate(
      item.eventDate
        ? item.eventDate.slice(0, 10)
        : ""
    );

    setDisplayOrder(
      String(item.displayOrder)
    );

    setPublished(item.published);
    setShowForm(true);
  }

  function closeForm() {
    if (saving || uploading) return;

    setShowForm(false);
    resetForm();
  }

  async function handleImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError(
        "Please select an image file."
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError(
        "Image must be smaller than 10 MB."
      );
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch(
        "/api/staff/news-events/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to upload image."
        );
      }

      setImageUrl(data.imageUrl);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to upload image."
      );
    } finally {
      setUploading(false);
    }
  }

  async function submit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setError("");

    try {
      if (!title.trim()) {
        throw new Error("Enter a title.");
      }

      if (!imageUrl.trim()) {
        throw new Error(
          "Please upload an image."
        );
      }

      const payload = {
        title: title.trim(),
        description: description.trim(),
        category,
        imageUrl: imageUrl.trim(),
        eventDate,
        displayOrder:
          Number(displayOrder) || 0,
        published,
      };

      const response = await fetch(
        editing
          ? `/api/staff/news-events/${editing.id}`
          : "/api/staff/news-events",
        {
          method: editing
            ? "PATCH"
            : "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to save news event."
        );
      }

      await loadItems();
      closeForm();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save news event."
      );
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(
    item: NewsEvent
  ) {
    try {
      const response = await fetch(
        `/api/staff/news-events/${item.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            published: !item.published,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to update status."
        );
      }

      await loadItems();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to update status."
      );
    }
  }

  async function deleteItem(id: string) {
    if (
      !window.confirm(
        "Delete this update?"
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `/api/staff/news-events/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to delete update."
        );
      }

      await loadItems();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to delete update."
      );
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold text-[#075b9f]">
            Staff
          </p>

          <h1 className="mt-1 text-3xl font-black">
            News & Events
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage the updates displayed on
            the public TEJ Institute website.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="rounded-xl bg-[#075b9f] px-5 py-3 text-sm font-black text-white"
        >
          + Add Update
        </button>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">
          Loading...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border bg-white p-10 text-center">
          <p className="font-black">
            No news or events yet.
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Add your first update.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-2xl border bg-white shadow-sm"
            >
              <div className="relative h-48 bg-slate-100">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />

                <div className="absolute left-4 top-4">
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-black uppercase tracking-wider text-slate-900 shadow">
                    {item.category}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${
                      item.published
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {item.published
                      ? "PUBLISHED"
                      : "HIDDEN"}
                  </span>

                  <span className="text-xs font-bold text-slate-400">
                    Order {item.displayOrder}
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-black text-slate-900">
                  {item.title}
                </h2>

                {item.description && (
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                    {item.description}
                  </p>
                )}

                {item.eventDate && (
                  <p className="mt-3 text-xs font-bold text-slate-400">
                    {new Date(
                      item.eventDate
                    ).toLocaleDateString(
                      "en-IN",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </p>
                )}

                <div className="mt-5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      openEdit(item)
                    }
                    className="rounded-xl border px-4 py-2.5 text-sm font-black hover:bg-slate-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      togglePublished(item)
                    }
                    className="rounded-xl border px-4 py-2.5 text-sm font-black hover:bg-slate-50"
                  >
                    {item.published
                      ? "Hide"
                      : "Publish"}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    deleteItem(item.id)
                  }
                  className="mt-2 w-full rounded-xl px-4 py-2.5 text-sm font-black text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4">
          <div className="mx-auto max-w-2xl rounded-3xl bg-white p-6 shadow-2xl md:p-8">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-black">
                  {editing
                    ? "Edit Update"
                    : "Add Update"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Upload a photo and publish it
                  to the website.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="text-2xl text-slate-400"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={submit}
              className="mt-6 space-y-5"
            >
              <div>
                <label className="text-sm font-black">
                  Title
                </label>

                <input
                  value={title}
                  onChange={(e) =>
                    setTitle(e.target.value)
                  }
                  placeholder="TEJ Institute Orientation Programme"
                  className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-[#075b9f]"
                />
              </div>

              <div>
                <label className="text-sm font-black">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) =>
                    setDescription(
                      e.target.value
                    )
                  }
                  rows={4}
                  placeholder="Write about this event or announcement..."
                  className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-[#075b9f]"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-black">
                    Category
                  </label>

                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(
                        e.target.value as Category
                      )
                    }
                    className="mt-2 w-full rounded-xl border px-4 py-3"
                  >
                    {categories.map(
                      (item) => (
                        <option
                          key={item.value}
                          value={item.value}
                        >
                          {item.label}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-black">
                    Event Date
                  </label>

                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) =>
                      setEventDate(
                        e.target.value
                      )
                    }
                    className="mt-2 w-full rounded-xl border px-4 py-3"
                  />
                </div>
              </div>

              {/* IMAGE UPLOAD */}

              <div>
                <label className="text-sm font-black">
                  Gallery Image
                </label>

                <div className="mt-2 rounded-2xl border-2 border-dashed border-slate-300 p-5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={
                      handleImageUpload
                    }
                    className="hidden"
                    id="news-event-image"
                  />

                  <label
                    htmlFor="news-event-image"
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl px-5 py-8 text-center transition ${
                      uploading
                        ? "cursor-wait bg-slate-50"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    {uploading ? (
                      <>
                        <div className="text-3xl">
                          ⏳
                        </div>

                        <p className="mt-3 text-sm font-black text-[#075b9f]">
                          Uploading image...
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Please wait
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="text-4xl">
                          🖼️
                        </div>

                        <p className="mt-3 text-sm font-black">
                          Choose Image
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Select a photo from your
                          gallery
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          JPG, PNG, WEBP • Maximum
                          10 MB
                        </p>
                      </>
                    )}
                  </label>
                </div>

                {imageUrl && (
                  <div className="mt-4 overflow-hidden rounded-2xl border bg-slate-50">
                    <img
                      src={imageUrl}
                      alt="Uploaded preview"
                      className="h-56 w-full object-cover"
                    />

                    <div className="flex items-center justify-between gap-3 border-t bg-white px-4 py-3">
                      <p className="truncate text-xs font-bold text-emerald-600">
                        ✓ Image uploaded
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          setImageUrl("");

                          if (
                            fileInputRef.current
                          ) {
                            fileInputRef.current.value =
                              "";
                          }
                        }}
                        className="text-xs font-black text-red-600"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-black">
                    Display Order
                  </label>

                  <input
                    type="number"
                    value={displayOrder}
                    onChange={(e) =>
                      setDisplayOrder(
                        e.target.value
                      )
                    }
                    className="mt-2 w-full rounded-xl border px-4 py-3"
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    Lower numbers appear first.
                  </p>
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) =>
                      setPublished(
                        e.target.checked
                      )
                    }
                    className="h-5 w-5"
                  />

                  <div>
                    <p className="text-sm font-black">
                      Publish
                    </p>

                    <p className="text-xs text-slate-400">
                      Show this update publicly.
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={
                    saving || uploading
                  }
                  className="rounded-xl border px-5 py-3 text-sm font-black"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    uploading ||
                    !imageUrl
                  }
                  className="rounded-xl bg-[#075b9f] px-6 py-3 text-sm font-black text-white disabled:opacity-50"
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