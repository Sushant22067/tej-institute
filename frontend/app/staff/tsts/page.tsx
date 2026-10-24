"use client";

import { useCallback, useEffect, useState } from "react";

type Registration = {
  id: string;
  registrationNo: string;
  rollNumber: string | null;
  studentName: string;
  dateOfBirth: string;
  gender: string;
  currentClass: string;
  schoolName: string;
  schoolBoard: string | null;
  previousPercentage: number | null;
  studentEmail: string;
  studentPhone: string;
  parentName: string;
  parentPhone: string;
  address: string;
  city: string;
  emailSent: boolean;
  emailSentAt: string | null;
  status: string;
  createdAt: string;
};

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100";

export default function TSTSAdminPage() {
  const [rows, setRows] = useState<Registration[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<Registration | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        q: search,
        status: statusFilter,
        page: String(page),
      });

      const response = await fetch(`/api/staff/tsts?${params}`, {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        setNotice(data.message || "Unable to load registrations.");
        return;
      }

      setRows(data.registrations);
      setTotal(data.total);
      setNotice("");
    } catch {
      setNotice("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 250);
    return () => clearTimeout(timer);
  }, [load]);

  async function downloadCard(row: Registration) {
    setBusyId(row.id);
    setNotice("");

    try {
      const response = await fetch(
        `/api/staff/tsts/${row.id}/admit-card`,
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "PDF download failed.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = `TSTS-Admit-Card-${row.rollNumber || row.registrationNo}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Download failed.");
    } finally {
      setBusyId("");
    }
  }

  async function resendCard(row: Registration) {
    setBusyId(row.id);
    setNotice("");

    try {
      const response = await fetch(
        `/api/staff/tsts/${row.id}/admit-card`,
        { method: "POST" },
      );
      const data = await response.json();

      setNotice(data.message || "Request completed.");
      if (response.ok) await load();
    } catch {
      setNotice("Unable to resend the admit card.");
    } finally {
      setBusyId("");
    }
  }

  async function saveChanges(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;

    setBusyId(editing.id);
    setNotice("");

    try {
      const response = await fetch(`/api/staff/tsts/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editing,
          dateOfBirth: editing.dateOfBirth.slice(0, 10),
          previousPercentage: editing.previousPercentage,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not save changes.");
      }

      setEditing(null);
      setNotice("Registration updated successfully.");
      await load();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Update failed.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-2xl bg-gradient-to-r from-blue-950 to-blue-800 p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center gap-4">
            <img
              src="/images/logo.png"
              alt="TEJ Institute"
              className="h-16 w-16 rounded-xl bg-white object-contain p-1"
            />
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-blue-200">
                TEJ Institute
              </p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                TSTS Registrations
              </h1>
              <p className="mt-2 text-sm text-blue-100">
                Manage scholarship examination applications and admit cards.
              </p>
            </div>
          </div>
        </header>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-slate-500">Total registrations</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{total}</p>
          </div>
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-slate-500">Loaded on this page</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{rows.length}</p>
          </div>
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-slate-500">Email failures on this page</p>
            <p className="mt-2 text-3xl font-bold text-amber-700">
              {rows.filter((row) => !row.emailSent).length}
            </p>
          </div>
        </section>

        {notice && (
          <div role="status" className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950">
            {notice}
          </div>
        )}

        <section className="mt-6 rounded-2xl border bg-white p-4 sm:p-6">
          <div className="flex flex-col gap-3 md:flex-row">
            <input
              className={`${inputClass} flex-1`}
              value={search}
              onChange={(event) => {
                setPage(1);
                setSearch(event.target.value);
              }}
              placeholder="Search name, roll number, registration number, email, phone or school"
            />

            <select
              className={`${inputClass} md:max-w-56`}
              value={statusFilter}
              onChange={(event) => {
                setPage(1);
                setStatusFilter(event.target.value);
              }}
            >
              <option value="">All registrations</option>
              <option value="REGISTERED">Registered</option>
              <option value="EMAIL_FAILED">Email not sent</option>
            </select>

            <button
              onClick={() => void load()}
              className="rounded-lg bg-blue-950 px-5 py-2 font-semibold text-white hover:bg-blue-800"
            >
              Refresh
            </button>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-3">Registration</th>
                  <th className="p-3">Student</th>
                  <th className="p-3">Class / School</th>
                  <th className="p-3">Email status</th>
                  <th className="p-3">Registered on</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-500">Loading registrations...</td></tr>
                ) : rows.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-500">No registrations found.</td></tr>
                ) : rows.map((row) => (
                  <tr key={row.id} className="align-top hover:bg-slate-50">
                    <td className="p-3">
                      <p className="font-semibold">{row.registrationNo}</p>
                      <p className="mt-1 text-xs font-semibold text-blue-800">Roll No: {row.rollNumber || "Assign on PDF"}</p>
                    </td>
                    <td className="p-3">
                      <p className="font-semibold">{row.studentName}</p>
                      <p className="mt-1 text-xs text-slate-500">{row.studentEmail}</p>
                      <p className="text-xs text-slate-500">{row.studentPhone}</p>
                    </td>
                    <td className="p-3">
                      <p>Standard {row.currentClass}</p>
                      <p className="mt-1 text-xs text-slate-500">{row.schoolName}</p>
                    </td>
                    <td className="p-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                        row.emailSent
                          ? "bg-green-100 text-green-800"
                          : "bg-amber-100 text-amber-800"
                      }`}>
                        {row.emailSent ? "Sent" : "Not sent"}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600">
                      {new Date(row.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setEditing({
                            ...row,
                            dateOfBirth: row.dateOfBirth.slice(0, 10),
                          })}
                          className="rounded-lg border px-3 py-2 font-medium hover:bg-slate-100"
                        >
                          Edit
                        </button>
                        <button
                          disabled={busyId === row.id}
                          onClick={() => void downloadCard(row)}
                          className="rounded-lg border border-blue-200 px-3 py-2 font-medium text-blue-800 hover:bg-blue-50 disabled:opacity-50"
                        >
                          PDF
                        </button>
                        <button
                          disabled={busyId === row.id}
                          onClick={() => void resendCard(row)}
                          className="rounded-lg bg-blue-950 px-3 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                        >
                          {busyId === row.id ? "Working..." : "Resend"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t pt-4">
            <p className="text-sm text-slate-500">
              Page {page} · {total} registrations
            </p>
            <div className="flex gap-2">
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page * 25 >= total || loading}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>

        {editing && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-3 sm:p-8">
            <div className="mx-auto my-4 max-w-3xl rounded-2xl bg-white p-5 shadow-2xl sm:p-8">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">Edit registration</h2>
                  <p className="mt-1 text-sm text-slate-500">{editing.registrationNo} · Roll No: {editing.rollNumber || "Assign on PDF"}</p>
                </div>
                <button
                  onClick={() => setEditing(null)}
                  className="rounded-lg border px-3 py-2"
                >
                  Close
                </button>
              </div>

              <form onSubmit={saveChanges} className="mt-6 grid gap-4 sm:grid-cols-2">
                {([
                  ["studentName", "Student name"],
                  ["dateOfBirth", "Date of birth"],
                  ["studentEmail", "Student email"],
                  ["studentPhone", "Student phone"],
                  ["parentName", "Parent / guardian"],
                  ["parentPhone", "Parent phone"],
                  ["schoolName", "School name"],
                  ["city", "City"],
                  ["address", "Address"],
                  ["schoolBoard", "School board"],
                  ["previousPercentage", "Previous percentage"],
                ] as const).map(([key, label]) => (
                  <label key={key} className="text-sm font-medium text-slate-700">
                    {label}
                    <input
                      className={`${inputClass} mt-1`}
                      type={key === "dateOfBirth" ? "date" : key === "previousPercentage" ? "number" : "text"}
                      min={key === "previousPercentage" ? 0 : undefined}
                      max={key === "previousPercentage" ? 100 : undefined}
                      step={key === "previousPercentage" ? "0.01" : undefined}
                      value={String(editing[key] ?? "")}
                      onChange={(event) => setEditing({
                        ...editing,
                        [key]: key === "previousPercentage"
                          ? (event.target.value === "" ? null : Number(event.target.value))
                          : event.target.value,
                      })}
                    />
                  </label>
                ))}

                <label className="text-sm font-medium text-slate-700">
                  Class
                  <select
                    className={`${inputClass} mt-1`}
                    value={editing.currentClass}
                    onChange={(event) => setEditing({ ...editing, currentClass: event.target.value })}
                  >
                    {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((grade) => (
                      <option key={grade} value={grade}>Standard {grade}</option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Gender
                  <select
                    className={`${inputClass} mt-1`}
                    value={editing.gender}
                    onChange={(event) => setEditing({ ...editing, gender: event.target.value })}
                  >
                    {["Male", "Female", "Other", "Prefer not to say"].map((gender) => (
                      <option key={gender}>{gender}</option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Registration status
                  <select
                    className={`${inputClass} mt-1`}
                    value={editing.status}
                    onChange={(event) => setEditing({ ...editing, status: event.target.value })}
                  >
                    {["REGISTERED", "APPROVED", "CANCELLED"].map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>

                <div className="flex flex-wrap gap-3 pt-2 sm:col-span-2">
                  <button
                    disabled={busyId === editing.id}
                    type="submit"
                    className="rounded-xl bg-blue-950 px-6 py-3 font-semibold text-white disabled:opacity-50"
                  >
                    {busyId === editing.id ? "Saving..." : "Save changes"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="rounded-xl border px-6 py-3 font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}