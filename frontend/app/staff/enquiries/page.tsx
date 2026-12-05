"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type StaffMember = {
  id: string;
  name: string | null;
  role: string;
};

type Enquiry = {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  dob?: string | null;
  dateOfBirth?: string | null;
  currentClass: string | null;
  schoolBoard?: string | null;
  board?: string | null;
  schoolName?: string | null;
  course: string | null;
  target: string | null;
  parentName?: string | null;
  parentPhone?: string | null;
  preferredStream?: string | null;
  city?: string | null;
  area?: string | null;
  address?: string | null;
  source?: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
  assignedToId?: string | null;
  assignedTo: {
    id?: string;
    name: string | null;
    email?: string | null;
    role?: string | null;
    mobile?: string | null;
  } | null;
};

const statuses = [
  "NEW",
  "CONTACTED",
  "FOLLOW_UP",
  "CONVERTED",
  "NOT_INTERESTED",
] as const;

const STATUS_STYLE: Record<string, string> = {
  NEW: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  CONTACTED:
    "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
  FOLLOW_UP:
    "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  CONVERTED:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  NOT_INTERESTED:
    "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

const controlClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base font-semibold text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500";

function getDetail(notes: string | null, labels: string[]) {
  if (!notes) return null;

  for (const label of labels) {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = notes.match(
      new RegExp(`(?:^|\\n|\\|\\s*)${escaped}\\s*:\\s*([^|\\n]+)`, "i")
    );
    const value = match?.[1]?.trim();
    if (value && value !== "—") return value;
  }

  return null;
}

function parseParentFromNotes(notes: string | null) {
  const raw = getDetail(notes, ["Parent/Guardian", "Parent / guardian"]);
  if (!raw) return { name: null, phone: null };

  const match = raw.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (!match) return { name: raw, phone: null };

  const name = match[1].trim();
  const phone = match[2].trim();
  return {
    name: name && name !== "—" ? name : null,
    phone: phone && phone !== "—" ? phone : null,
  };
}

function parseLocationFromNotes(notes: string | null) {
  const raw = getDetail(notes, ["Location"]);
  if (!raw) return { area: null, city: null };

  const [areaPart, cityPart] = raw.split(",").map((part) => part.trim());
  return {
    area: areaPart && areaPart !== "—" ? areaPart : null,
    city: cityPart && cityPart !== "—" ? cityPart : null,
  };
}

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/staff/enquiries", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load enquiries.");
      }

      const rows: Enquiry[] = data.enquiries || [];
      setEnquiries(rows);
      setStaffMembers(data.staffMembers || []);

      const nextDrafts: Record<string, string> = {};
      for (const item of rows) {
        nextDrafts[item.id] = item.notes || "";
      }
      setNoteDrafts(nextDrafts);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load enquiries."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: enquiries.length };
    for (const status of statuses) map[status] = 0;
    for (const item of enquiries) {
      map[item.status] = (map[item.status] || 0) + 1;
    }
    return map;
  }, [enquiries]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return enquiries.filter((item) => {
      if (filter !== "ALL" && item.status !== filter) return false;
      if (!query) return true;

      return [
        item.name,
        item.phone,
        item.email,
        item.course,
        item.target,
        item.currentClass,
        item.notes,
        item.assignedTo?.name,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(query)
      );
    });
  }, [enquiries, filter, search]);

  async function patchEnquiry(
    id: string,
    payload: { status?: string; assignedToId?: string | null; notes?: string },
    doneMessage: string
  ) {
    setBusyId(id);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/staff/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update enquiry.");
      }

      setEnquiries((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                ...data.enquiry,
                assignedTo:
                  data.enquiry?.assignedTo !== undefined
                    ? data.enquiry.assignedTo
                    : item.assignedTo,
              }
            : item
        )
      );

      setNotice(doneMessage);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update enquiry."
      );
    } finally {
      setBusyId("");
    }
  }

  async function deleteEnquiry(enquiry: Enquiry) {
    if (!window.confirm(`Delete enquiry from "${enquiry.name}"?`)) return;

    setBusyId(enquiry.id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/staff/enquiries?id=${encodeURIComponent(enquiry.id)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete enquiry.");
      }

      setEnquiries((current) =>
        current.filter((item) => item.id !== enquiry.id)
      );
      setNotice(`Deleted enquiry for ${enquiry.name}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete enquiry."
      );
    } finally {
      setBusyId("");
    }
  }

  function exportCsv() {
    const header = [
      "Name",
      "Phone",
      "Class",
      "Course",
      "Target",
      "Status",
      "Assigned To",
      "Created At",
    ];

    const lines = [
      header.map(csvCell).join(","),
      ...filtered.map((item) =>
        [
          item.name,
          item.phone,
          item.currentClass || "",
          item.course || "",
          item.target || "",
          item.status,
          item.assignedTo?.name || "",
          new Date(item.createdAt).toLocaleDateString("en-IN"),
        ]
          .map(csvCell)
          .join(",")
      ),
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function whatsappHref(enquiry: Enquiry) {
    const digits = enquiry.phone.replace(/\D/g, "");
    const normalized = digits.length === 10 ? `91${digits}` : digits;
    const text = encodeURIComponent(
      `Hello ${enquiry.name}, following up from TEJ Institute regarding ${enquiry.course || "admissions"}.`
    );
    return `https://wa.me/${normalized}?text=${text}`;
  }

  const hasFilters = filter !== "ALL" || Boolean(search.trim());

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
            Admissions
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Enquiries
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review TEJ Disha and admission leads, assign staff, and log
            follow-ups.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            disabled={loading || filtered.length === 0}
            className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 sm:h-10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Export CSV
          </button>

          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 sm:h-10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <MetricCard label="Total Leads" value={counts.ALL || 0} />
        <MetricCard label="New" value={counts.NEW || 0} tone="blue" />
        <MetricCard
          label="Follow Up"
          value={counts.FOLLOW_UP || 0}
          tone="amber"
        />
        <MetricCard
          label="Converted"
          value={counts.CONVERTED || 0}
          tone="emerald"
        />
      </div>

      {/* Search & status filters */}
      <section className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 sm:max-w-md">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, phone, course, school, or notes..."
              aria-label="Search enquiries"
              className={controlClass}
            />
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setFilter("ALL");
                setSearch("");
              }}
              className="self-start text-xs font-bold text-blue-600 hover:underline sm:self-auto dark:text-blue-400"
            >
              Reset filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {["ALL", ...statuses].map((status) => {
            const active = filter === status;
            return (
              <button
                type="button"
                key={status}
                onClick={() => setFilter(status)}
                className={`h-10 rounded-xl px-3.5 text-xs font-bold transition sm:h-9 ${
                  active
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {status.replaceAll("_", " ")} ({counts[status] || 0})
              </button>
            );
          })}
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
            onClick={() => void load()}
            className="text-xs font-bold underline"
          >
            Retry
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

      {/* List */}
      <div className="space-y-4">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400 dark:border-slate-800 dark:bg-slate-900">
            Loading enquiries...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="font-bold text-slate-800 dark:text-slate-200">
              {hasFilters
                ? "No enquiries match these filters"
                : "No enquiries yet"}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {hasFilters
                ? "Clear search or status filters to view all leads."
                : "New registrations will appear here."}
            </p>
          </div>
        ) : (
          filtered.map((enquiry) => {
            const notes = enquiry.notes;
            const busy = busyId === enquiry.id;
            const expanded = expandedId === enquiry.id;

            const parsedParent = parseParentFromNotes(notes);
            const parsedLocation = parseLocationFromNotes(notes);

            const email = enquiry.email || getDetail(notes, ["Email"]);
            const dob =
              enquiry.dob ||
              enquiry.dateOfBirth ||
              getDetail(notes, ["Date of birth", "DOB"]);
            const board =
              enquiry.schoolBoard ||
              enquiry.board ||
              getDetail(notes, ["Board"]);
            const school =
              enquiry.schoolName || getDetail(notes, ["School"]);
            const guardian =
              enquiry.parentName ||
              parsedParent.name ||
              getDetail(notes, ["Parent / guardian"]);
            const parentMobile =
              enquiry.parentPhone ||
              parsedParent.phone ||
              getDetail(notes, [
                "Parent / guardian mobile",
                "Parent mobile",
                "Guardian mobile",
              ]);
            const preferredStream =
              enquiry.preferredStream ||
              getDetail(notes, ["Preferred stream", "Stream"]);
            const city =
              enquiry.city || parsedLocation.city || getDetail(notes, ["City"]);
            const area =
              enquiry.area || parsedLocation.area || getDetail(notes, ["Area"]);
            const address =
              enquiry.address ||
              getDetail(notes, [
                "Residential address",
                "Full residential address",
                "Address",
              ]);

            const currentAssignedId =
              enquiry.assignedToId ?? enquiry.assignedTo?.id ?? "";
            const draftNotes = noteDrafts[enquiry.id] ?? "";
            const notesDirty = draftNotes.trim() !== (notes || "").trim();

            return (
              <article
                key={enquiry.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                {/* Top row */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-black text-white">
                      {enquiry.name.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="break-words text-base font-black text-slate-900 dark:text-white">
                          {enquiry.name}
                        </h3>

                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            STATUS_STYLE[enquiry.status] ||
                            STATUS_STYLE.NOT_INTERESTED
                          }`}
                        >
                          {enquiry.status.replaceAll("_", " ")}
                        </span>

                        {enquiry.source && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {enquiry.source.replaceAll("_", " ")}
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {enquiry.phone}
                        {enquiry.currentClass
                          ? ` · ${enquiry.currentClass}`
                          : ""}
                        {enquiry.course ? ` · ${enquiry.course}` : ""}
                      </p>

                      <p className="mt-1 text-[11px] text-slate-400">
                        {new Date(enquiry.createdAt).toLocaleString("en-IN")} ·
                        ID {enquiry.id}
                      </p>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:items-center">
                    <select
                      value={enquiry.status}
                      disabled={busy}
                      onChange={(event) =>
                        void patchEnquiry(
                          enquiry.id,
                          { status: event.target.value },
                          `Status updated for ${enquiry.name}.`
                        )
                      }
                      aria-label={`Status for ${enquiry.name}`}
                      className={`${controlClass} lg:w-44`}
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status.replaceAll("_", " ")}
                        </option>
                      ))}
                    </select>

                    {staffMembers.length > 0 && (
                      <select
                        value={currentAssignedId}
                        disabled={busy}
                        onChange={(event) =>
                          void patchEnquiry(
                            enquiry.id,
                            { assignedToId: event.target.value || null },
                            `Assignment updated for ${enquiry.name}.`
                          )
                        }
                        aria-label={`Assign staff for ${enquiry.name}`}
                        className={`${controlClass} lg:w-44`}
                      >
                        <option value="">Unassigned</option>
                        {staffMembers.map((member) => (
                          <option key={member.id} value={member.id}>
                            {member.name || member.role}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Quick actions */}
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={`tel:${enquiry.phone}`}
                    className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-800 hover:bg-slate-50 sm:h-9 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    Call Student
                  </a>

                  {parentMobile && (
                    <a
                      href={`tel:${parentMobile}`}
                      className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-800 hover:bg-slate-50 sm:h-9 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      Call Parent
                    </a>
                  )}

                  <a
                    href={whatsappHref(enquiry)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 sm:h-9 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                  >
                    WhatsApp
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId((current) =>
                        current === enquiry.id ? null : enquiry.id
                      )
                    }
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:h-9 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {expanded ? "Hide Details" : "Full Details & Notes"}
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void deleteEnquiry(enquiry)}
                    className="h-10 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50 sm:ml-auto sm:h-9 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    Delete
                  </button>
                </div>

                {/* Compact summary */}
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  <Detail label="Parent / Guardian" value={guardian} />
                  <Detail label="Parent Mobile" value={parentMobile} />
                  <Detail label="Stream / Target" value={preferredStream || enquiry.target} />
                  <Detail
                    label="Location"
                    value={[area, city].filter(Boolean).join(", ") || null}
                  />
                </div>

                {/* Expanded profile & editable follow-up notes */}
                {expanded && (
                  <div className="mt-5 space-y-5 border-t border-slate-100 pt-5 dark:border-slate-800">
                    <div>
                      <h4 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        Student &amp; Academic Profile
                      </h4>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        <Detail label="Email" value={email} />
                        <Detail label="Date of Birth" value={dob} />
                        <Detail label="Board" value={board} />
                        <Detail label="School" value={school} />
                        <Detail label="Target" value={enquiry.target} />
                        <Detail label="Full Address" value={address} />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`notes-${enquiry.id}`}
                        className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                      >
                        Counsellor Notes
                      </label>
                      <textarea
                        id={`notes-${enquiry.id}`}
                        rows={4}
                        value={draftNotes}
                        onChange={(event) =>
                          setNoteDrafts((current) => ({
                            ...current,
                            [enquiry.id]: event.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base font-medium text-slate-900 outline-none focus:border-blue-500 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />

                      <div className="mt-2.5 flex flex-wrap justify-end gap-2">
                        {notesDirty && (
                          <button
                            type="button"
                            onClick={() =>
                              setNoteDrafts((current) => ({
                                ...current,
                                [enquiry.id]: notes || "",
                              }))
                            }
                            className="h-10 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:h-9 dark:border-slate-700 dark:text-slate-200"
                          >
                            Revert
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={busy || !notesDirty}
                          onClick={() =>
                            void patchEnquiry(
                              enquiry.id,
                              { notes: draftNotes },
                              `Saved notes for ${enquiry.name}.`
                            )
                          }
                          className="h-10 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50 sm:h-9"
                        >
                          {busy ? "Saving..." : "Save Notes"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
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
  tone?: "slate" | "blue" | "amber" | "emerald";
}) {
  const color = {
    slate: "text-slate-900 dark:text-white",
    blue: "text-blue-700 dark:text-blue-400",
    amber: "text-amber-700 dark:text-amber-400",
    emerald: "text-emerald-700 dark:text-emerald-400",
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

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="min-w-0 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-0.5 whitespace-pre-wrap break-words text-xs font-semibold text-slate-800 dark:text-slate-100">
        {value?.trim() || "—"}
      </p>
    </div>
  );
}