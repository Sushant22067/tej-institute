"use client";

import { useEffect, useMemo, useState } from "react";

type Enquiry = {
  id: string;
  name: string;
  phone: string;
  currentClass: string | null;
  course: string | null;
  target: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
  assignedTo: {
    name: string | null;
    mobile: string;
  } | null;
};

const statuses = [
  "NEW",
  "CONTACTED",
  "FOLLOW_UP",
  "CONVERTED",
  "NOT_INTERESTED",
];

function getDetail(notes: string | null, label: string) {
  if (!notes) return null;

  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = notes.match(
    new RegExp(`(?:^|\\n)${escaped}\\s*:\\s*(.*)`, "i")
  );

  return match?.[1]?.trim() || null;
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="min-w-0 rounded-xl bg-slate-50 p-4">
      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold text-slate-800">
        {value?.trim() || "—"}
      </p>
    </div>
  );
}

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/staff/enquiries", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load enquiries.");
      }

      setEnquiries(data.enquiries);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load enquiries."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function updateStatus(id: string, status: string) {
    setSaving(id);
    setMessage("");

    try {
      const response = await fetch("/api/staff/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update enquiry.");
      }

      setEnquiries((current) =>
        current.map((item) =>
          item.id === id ? { ...item, status } : item
        )
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to update enquiry."
      );
    } finally {
      setSaving("");
    }
  }

  const filtered = useMemo(() => {
    if (filter === "ALL") return enquiries;
    return enquiries.filter((item) => item.status === filter);
  }, [enquiries, filter]);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <p className="text-sm font-bold text-blue-600">Admissions</p>
        <h2 className="mt-1 text-3xl font-black">Enquiries</h2>
        <p className="mt-2 text-sm text-slate-500">
          View student registration details and manage admission follow-ups.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {["ALL", ...statuses].map((status) => (
          <button
            type="button"
            key={status}
            onClick={() => setFilter(status)}
            className={`rounded-xl px-4 py-2.5 text-xs font-black transition ${
              filter === status
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {status.replaceAll("_", " ")}
            {status === "ALL" ? ` (${enquiries.length})` : ""}
          </button>
        ))}
      </div>

      {message && (
        <div className="mb-5 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
          {message}
          <button
            type="button"
            onClick={() => void load()}
            className="ml-3 underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="space-y-4">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
            Loading enquiries...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="font-bold text-slate-700">No enquiries found</p>
            <p className="mt-1 text-sm text-slate-400">
              New registrations will appear here when returned by the API.
            </p>
          </div>
        ) : (
          filtered.map((enquiry) => {
            const notes = enquiry.notes;

            const email = getDetail(notes, "Email");
            const dob = getDetail(notes, "Date of birth");
            const board = getDetail(notes, "Board");
            const guardian = getDetail(notes, "Parent / guardian");
            const parentMobile =
              getDetail(notes, "Parent / guardian mobile") ||
              getDetail(notes, "Parent mobile") ||
              getDetail(notes, "Guardian mobile");
            const preferredStream =
              getDetail(notes, "Preferred stream") ||
              getDetail(notes, "Stream");
            const city = getDetail(notes, "City");
            const area = getDetail(notes, "Area");
            const address =
              getDetail(notes, "Residential address") ||
              getDetail(notes, "Full residential address") ||
              getDetail(notes, "Address");

            return (
              <div
                key={enquiry.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col justify-between gap-5 lg:flex-row">
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 font-black text-blue-600">
                      {enquiry.name.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <h3 className="break-words font-black text-slate-950">
                        {enquiry.name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Student mobile: {enquiry.phone}
                      </p>
                      <p className="mt-2 text-xs text-slate-400">
                        Registered:{" "}
                        {new Date(enquiry.createdAt).toLocaleString("en-IN")}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Registration ID: {enquiry.id}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                    <select
                      value={enquiry.status}
                      disabled={saving === enquiry.id}
                      onChange={(event) =>
                        void updateStatus(enquiry.id, event.target.value)
                      }
                      className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 outline-none focus:border-blue-500 disabled:opacity-50"
                      aria-label={`Status for ${enquiry.name}`}
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status.replaceAll("_", " ")}
                        </option>
                      ))}
                    </select>
                    {saving === enquiry.id && (
                      <span className="py-3 text-xs text-slate-400">
                        Saving...
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  <h4 className="mb-3 text-xs font-black uppercase tracking-wider text-blue-700">
                    Student details
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <Detail label="Student name" value={enquiry.name} />
                    <Detail label="Student mobile" value={enquiry.phone} />
                    <Detail label="Email address" value={email} />
                    <Detail label="Date of birth" value={dob} />
                    <Detail label="Current class" value={enquiry.currentClass} />
                    <Detail label="School board" value={board} />
                    <Detail label="School name" value={getDetail(notes, "School")} />
                    <Detail label="Course" value={enquiry.course} />
                    <Detail label="Assessment / target" value={enquiry.target} />
                  </div>
                </div>

                <div className="mt-6">
                  <h4 className="mb-3 text-xs font-black uppercase tracking-wider text-blue-700">
                    Parent / guardian details
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <Detail label="Parent / guardian name" value={guardian} />
                    <Detail label="Parent / guardian mobile" value={parentMobile} />
                  </div>
                </div>

                <div className="mt-6">
                  <h4 className="mb-3 text-xs font-black uppercase tracking-wider text-blue-700">
                    Stream and residential details
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <Detail label="Preferred stream" value={preferredStream} />
                    <Detail label="City / town / village" value={city} />
                    <Detail label="Area / locality" value={area} />
                    <div className="sm:col-span-2 lg:col-span-3">
                      <Detail label="Full residential address" value={address} />
                    </div>
                  </div>
                </div>

                {enquiry.assignedTo && (
                  <div className="mt-6">
                    <h4 className="mb-3 text-xs font-black uppercase tracking-wider text-blue-700">
                      Assigned staff
                    </h4>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Detail
                        label="Staff name"
                        value={enquiry.assignedTo.name}
                      />
                      <Detail
                        label="Staff mobile"
                        value={enquiry.assignedTo.mobile}
                      />
                    </div>
                  </div>
                )}

                {notes && (
                  <details className="mt-5 rounded-xl border border-slate-200">
                    <summary className="cursor-pointer px-4 py-3 text-sm font-bold text-slate-600">
                      View complete registration notes
                    </summary>
                    <pre className="whitespace-pre-wrap break-words border-t border-slate-200 px-4 py-3 text-sm leading-6 text-slate-700">
                      {notes}
                    </pre>
                  </details>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
