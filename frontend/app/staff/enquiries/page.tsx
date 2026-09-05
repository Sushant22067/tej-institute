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

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);

    try {
      const response = await fetch(
        "/api/staff/enquiries",
        {
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message);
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
    load();
  }, []);

  async function updateStatus(
    id: string,
    status: string
  ) {
    setSaving(id);

    try {
      const response = await fetch(
        "/api/staff/enquiries",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id,
            status,
          }),
        }
      );

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message);
      }

      setEnquiries((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, status }
            : item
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
    if (filter === "ALL") {
      return enquiries;
    }

    return enquiries.filter(
      (item) => item.status === filter
    );
  }, [enquiries, filter]);

  return (
    <div className="mx-auto max-w-7xl">

      <div className="mb-8">
        <p className="text-sm font-bold text-blue-600">
          Admissions
        </p>

        <h2 className="mt-1 text-3xl font-black">
          Enquiries
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Manage prospective students and admission
          follow-ups.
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
            {status.replace("_", " ")}
          </button>
        ))}

      </div>

      {message && (
        <div className="mb-5 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
          {message}
        </div>
      )}

      <div className="space-y-4">

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
            Loading enquiries...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="font-bold text-slate-700">
              No enquiries found
            </p>

            <p className="mt-1 text-sm text-slate-400">
              New website enquiries will appear here.
            </p>
          </div>
        ) : (
          filtered.map((enquiry) => (
            <div
              key={enquiry.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >

              <div className="flex flex-col justify-between gap-5 lg:flex-row">

                <div className="flex gap-4">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 font-black text-blue-600">
                    {enquiry.name
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div>

                    <h3 className="font-black text-slate-950">
                      {enquiry.name}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {enquiry.phone}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {new Date(
                        enquiry.createdAt
                      ).toLocaleString()}
                    </p>

                  </div>

                </div>

                <select
                  value={enquiry.status}
                  disabled={saving === enquiry.id}
                  onChange={(event) =>
                    updateStatus(
                      enquiry.id,
                      event.target.value
                    )
                  }
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 outline-none focus:border-blue-500"
                >
                  {statuses.map((status) => (
                    <option
                      key={status}
                      value={status}
                    >
                      {status.replace("_", " ")}
                    </option>
                  ))}
                </select>

              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Class
                  </p>

                  <p className="mt-1 text-sm font-bold">
                    {enquiry.currentClass || "—"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Course
                  </p>

                  <p className="mt-1 text-sm font-bold">
                    {enquiry.course || "—"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Target
                  </p>

                  <p className="mt-1 text-sm font-bold">
                    {enquiry.target || "—"}
                  </p>
                </div>

              </div>

              {enquiry.notes && (
                <div className="mt-4 rounded-xl bg-yellow-50 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-yellow-700">
                    Staff Notes
                  </p>

                  <p className="mt-1 text-sm text-yellow-900">
                    {enquiry.notes}
                  </p>
                </div>
              )}

            </div>
          ))
        )}

      </div>

    </div>
  );
}