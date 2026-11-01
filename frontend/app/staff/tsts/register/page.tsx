
"use client";

import { useCallback, useEffect, useState } from "react";

type Registration = {
  id: string;
  registrationNo: string;
  rollNumber: string | null;
  studentName: string;
  dateOfBirth: string;
  examDate: string | null;
  gender: string;
  currentClass: string;
  interestedStream: string | null;
  interestedStreamOther: string | null;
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

const PAGE_SIZE = 25;

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100";

export default function TSTSAdminPage() {
  const [rows, setRows] = useState<Registration[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<Registration | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        q: search.trim(),
        status: statusFilter,
        page: String(page),
      });

      if (fromDate) params.set("fromDate", fromDate);
      if (toDate) params.set("toDate", toDate);

      const response = await fetch(`/api/staff/tsts?${params.toString()}`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setNotice(data.message || "Unable to load registrations.");
        return;
      }

      setRows(data.registrations ?? []);
      setTotal(data.total ?? 0);
      setNotice("");
    } catch {
      setNotice("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, fromDate, toDate, page]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 250);
    return () => clearTimeout(timer);
  }, [load]);

  function buildFilterParams() {
    const params = new URLSearchParams();

    if (search.trim()) params.set("q", search.trim());
    if (statusFilter) params.set("status", statusFilter);
    if (fromDate) params.set("fromDate", fromDate);
    if (toDate) params.set("toDate", toDate);

    return params;
  }

  function clearDateFilters() {
    setFromDate("");
    setToDate("");
    setPage(1);
  }

  function formatDate(value: string) {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  async function exportExcel() {
    setExporting(true);
    setNotice("");

    try {
      const params = buildFilterParams();

      const response = await fetch(
        `/api/staff/tsts/export?${params.toString()}`,
        { cache: "no-store" },
      );

      if (!response.ok) {
        let message = "Unable to export registrations.";

        try {
          const data = await response.json();
          message = data.message || message;
        } catch {
          // Keep the default message.
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = `TSTS-Registrations-${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx`;

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);

      setNotice("Excel sheet downloaded successfully.");
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Excel export failed.",
      );
    } finally {
      setExporting(false);
    }
  }

  async function deleteRegistration(row: Registration) {
    const confirmed = window.confirm(
      `Permanently delete this registration?\n\nStudent: ${row.studentName}\nRegistration No: ${row.registrationNo}\nRoll No: ${row.rollNumber || "Not assigned"}\n\nThis action cannot be undone.`,
    );

    if (!confirmed) return;

    setBusyId(row.id);
    setNotice("");

    try {
      const response = await fetch(
        `/api/staff/tsts/${encodeURIComponent(row.id)}/delete`,
        { method: "DELETE" },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete registration.");
      }

      setNotice(`Registration ${row.registrationNo} deleted successfully.`);

      // If the last row on this page was deleted, move back one page.
      if (rows.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await load();
      }
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Delete operation failed.",
      );
    } finally {
      setBusyId("");
    }
  }

  async function downloadCard(row: Registration) {
    setBusyId(row.id);
    setNotice("");

    try {
      const response = await fetch(
        `/api/staff/tsts/${encodeURIComponent(row.id)}/admit-card`,
      );

      if (!response.ok) {
        let message = "PDF download failed.";

        try {
          const data = await response.json();
          message = data.message || message;
        } catch {
          // Keep default error message.
        }

        throw new Error(message);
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
      setNotice(
        error instanceof Error ? error.message : "PDF download failed.",
      );
    } finally {
      setBusyId("");
    }
  }

  async function resendCard(row: Registration) {
    setBusyId(row.id);
    setNotice("");

    try {
      const response = await fetch(
        `/api/staff/tsts/${encodeURIComponent(row.id)}/admit-card`,
        { method: "POST" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to resend admit card.");
      }

      setNotice(data.message || "Admit card resend request completed.");
      await load();
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Unable to resend the admit card.",
      );
    } finally {
      setBusyId("");
    }
  }

  async function openEdit(row: Registration) {
    setBusyId(row.id);
    setNotice("");

    try {
      const response = await fetch(
        `/api/staff/tsts/${encodeURIComponent(row.id)}`,
        { cache: "no-store" },
      );
      const data = await response.json();

      if (!response.ok || !data.success || !data.registration) {
        throw new Error(data.message || "Unable to load registration details.");
      }

      const registration = data.registration;

      setEditing({
        ...registration,
        dateOfBirth: String(registration.dateOfBirth).slice(0, 10),
        examDate: registration.examDate
          ? String(registration.examDate).slice(0, 10)
          : "",
        interestedStream: registration.interestedStream ?? "",
        interestedStreamOther: registration.interestedStreamOther ?? "",
      });
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Unable to load registration.",
      );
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
      const response = await fetch(
        `/api/staff/tsts/${encodeURIComponent(editing.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...editing,
            dateOfBirth: editing.dateOfBirth.slice(0, 10),
            examDate: editing.examDate ? editing.examDate.slice(0, 10) : null,
            previousPercentage: editing.previousPercentage,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not save changes.");
      }

      setEditing(null);
      setNotice("Registration updated successfully.");
      await load();
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Update failed.",
      );
    } finally {
      setBusyId("");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-2xl bg-gradient-to-r from-blue-950 to-blue-800 p-6 text-white shadow-sm sm:p-8">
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
                Manage registrations, remove duplicates and export student lists.
              </p>
            </div>
          </div>
        </header>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Matching registrations</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{total}</p>
            <p className="mt-1 text-xs text-slate-400">Current filters</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Loaded on this page</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{rows.length}</p>
            <p className="mt-1 text-xs text-slate-400">Maximum {PAGE_SIZE} per page</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Email failures on this page</p>
            <p className="mt-2 text-3xl font-bold text-amber-700">
              {rows.filter((row) => !row.emailSent).length}
            </p>
            <p className="mt-1 text-xs text-slate-400">Email not sent</p>
          </div>
        </section>

        {notice && (
          <div
            role="status"
            className="mt-5 flex items-start justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950"
          >
            <p>{notice}</p>
            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Dismiss notification"
              className="rounded px-2 font-bold hover:bg-blue-100"
            >
              ×
            </button>
          </div>
        )}

        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-4 sm:p-6">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="flex-1">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Search registrations
                </label>
                <input
                  className={inputClass}
                  value={search}
                  onChange={(event) => {
                    setPage(1);
                    setSearch(event.target.value);
                  }}
                  placeholder="Name, roll number, registration no., email, phone or school"
                />
              </div>

              <div className="lg:w-56">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Status
                </label>
                <select
                  className={inputClass}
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
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => void load()}
                  disabled={loading}
                  className="w-full rounded-lg bg-blue-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-50 lg:w-auto"
                >
                  {loading ? "Loading..." : "Refresh"}
                </button>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-semibold text-slate-900">
                    Filter by registration date
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    The selected range applies to the table and Excel download.
                  </p>
                </div>

                {(fromDate || toDate) && (
                  <button
                    type="button"
                    onClick={clearDateFilters}
                    className="self-start rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 sm:self-auto"
                  >
                    Clear dates
                  </button>
                )}
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  From date
                  <input
                    type="date"
                    className={`${inputClass} mt-1`}
                    value={fromDate}
                    max={toDate || undefined}
                    onChange={(event) => {
                      setPage(1);
                      setFromDate(event.target.value);
                    }}
                  />
                </label>

                <label className="text-sm font-medium text-slate-700">
                  To date
                  <input
                    type="date"
                    className={`${inputClass} mt-1`}
                    value={toDate}
                    min={fromDate || undefined}
                    onChange={(event) => {
                      setPage(1);
                      setToDate(event.target.value);
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Excel export includes all {total} matching registrations, across all pages.
              </p>

              <button
                type="button"
                onClick={() => void exportExcel()}
                disabled={exporting || total === 0}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {exporting ? "Preparing Excel..." : "↓ Download Excel (.xlsx)"}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="p-4">Registration</th>
                  <th className="p-4">Student</th>
                  <th className="p-4">Class / School</th>
                  <th className="p-4">Email status</th>
                  <th className="p-4">Registered on</th>
                  <th className="p-4">Exam date</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-10 text-center text-slate-500">
                      Loading registrations...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-10 text-center text-slate-500">
                      No registrations found. Try changing the filters.
                    </td>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <tr key={row.id} className="align-top hover:bg-slate-50">
                      <td className="p-4">
                        <p className="font-semibold text-slate-900">{row.registrationNo}</p>
                        <p className="mt-1 text-xs font-semibold text-blue-800">
                          Roll No: {row.rollNumber || "Not assigned"}
                        </p>
                      </td>

                      <td className="p-4">
                        <p className="font-semibold text-slate-900">{row.studentName}</p>
                        <p className="mt-1 text-xs text-slate-500">{row.studentEmail}</p>
                        <p className="text-xs text-slate-500">{row.studentPhone}</p>
                      </td>

                      <td className="p-4">
                        <p>Standard {row.currentClass}</p>
                        <p className="mt-1 max-w-xs text-xs text-slate-500">{row.schoolName}</p>
                      </td>

                      <td className="p-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            row.emailSent
                              ? "bg-green-100 text-green-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {row.emailSent ? "Sent" : "Not sent"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap p-4 text-slate-600">
                        {formatDate(row.createdAt)}
                      </td>

                      <td className="whitespace-nowrap p-4 text-slate-600">
                        {row.examDate ? formatDate(row.examDate) : "Not set"}
                      </td>

                      <td className="p-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => void openEdit(row)}
                            className="rounded-lg border border-slate-300 px-3 py-2 font-medium hover:bg-slate-100"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            disabled={busyId === row.id}
                            onClick={() => void downloadCard(row)}
                            className="rounded-lg border border-blue-200 px-3 py-2 font-medium text-blue-800 hover:bg-blue-50 disabled:opacity-50"
                          >
                            PDF
                          </button>

                          <button
                            type="button"
                            disabled={busyId === row.id}
                            onClick={() => void resendCard(row)}
                            className="rounded-lg bg-blue-950 px-3 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                          >
                            {busyId === row.id ? "Working..." : "Resend"}
                          </button>

                          <button
                            type="button"
                            disabled={busyId === row.id}
                            onClick={() => void deleteRegistration(row)}
                            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                          >
                            {busyId === row.id ? "Working..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-4 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p className="text-sm font-medium text-slate-700">
                Page {page} of {Math.max(1, Math.ceil(total / PAGE_SIZE))}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {total === 0
                  ? "No matching registrations"
                  : `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} of ${total}`}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={page >= Math.ceil(total / PAGE_SIZE) || loading || total === 0}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>

        {editing && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-8">
            <div className="mx-auto my-4 max-w-3xl rounded-2xl bg-white p-5 shadow-2xl sm:p-8">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Edit registration</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {editing.registrationNo} · Roll No: {editing.rollNumber || "Not assigned"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-lg border border-slate-300 px-3 py-2 hover:bg-slate-100"
                >
                  Close
                </button>
              </div>

              <form onSubmit={saveChanges} className="mt-6 grid gap-4 sm:grid-cols-2">
                {([
                  ["studentName", "Student name"],
                  ["dateOfBirth", "Date of birth"],
                  ["examDate", "Date of examination"],
                  ["studentEmail", "Student email"],
                  ["studentPhone", "Student contact number"],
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
                      type={
                        key === "dateOfBirth" || key === "examDate"
                          ? "date"
                          : key === "previousPercentage"
                            ? "number"
                            : "text"
                      }
                      min={key === "previousPercentage" ? 0 : undefined}
                      max={key === "previousPercentage" ? 100 : undefined}
                      step={key === "previousPercentage" ? "0.01" : undefined}
                      value={String(editing[key] ?? "")}
                      onChange={(event) =>
                        setEditing({
                          ...editing,
                          [key]:
                            key === "previousPercentage"
                              ? event.target.value === ""
                                ? null
                                : Number(event.target.value)
                              : event.target.value,
                        })
                      }
                    />
                  </label>
                ))}

                <label className="text-sm font-medium text-slate-700">
                  Class
                  <select
                    className={`${inputClass} mt-1`}
                    value={editing.currentClass}
                    onChange={(event) =>
                      setEditing({ ...editing, currentClass: event.target.value })
                    }
                  >
                    {Array.from({ length: 10 }, (_, index) => String(index + 1)).map((grade) => (
                      <option key={grade} value={grade}>Standard {grade}</option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Interested stream
                  <select
                    className={`${inputClass} mt-1`}
                    value={editing.interestedStream ?? ""}
                    onChange={(event) =>
                      setEditing({
                        ...editing,
                        interestedStream: event.target.value,
                        interestedStreamOther:
                          event.target.value === "Other"
                            ? editing.interestedStreamOther ?? ""
                            : "",
                      })
                    }
                  >
                    <option value="">Not selected</option>
                    <option value="Science (PCM)">Science (PCM)</option>
                    <option value="Science (PCB)">Science (PCB)</option>
                    <option value="Commerce">Commerce</option>
                    <option value="Arts">Arts</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

                {editing.interestedStream === "Other" && (
                  <label className="text-sm font-medium text-slate-700">
                    Specify other stream
                    <input
                      className={`${inputClass} mt-1`}
                      type="text"
                      maxLength={100}
                      value={editing.interestedStreamOther ?? ""}
                      onChange={(event) =>
                        setEditing({
                          ...editing,
                          interestedStreamOther: event.target.value,
                        })
                      }
                      placeholder="Enter interested stream"
                    />
                  </label>
                )}

                <label className="text-sm font-medium text-slate-700">
                  Gender
                  <select
                    className={`${inputClass} mt-1`}
                    value={editing.gender}
                    onChange={(event) =>
                      setEditing({ ...editing, gender: event.target.value })
                    }
                  >
                    {["Male", "Female", "Other", "Prefer not to say"].map((gender) => (
                      <option key={gender} value={gender}>{gender}</option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Registration status
                  <select
                    className={`${inputClass} mt-1`}
                    value={editing.status}
                    onChange={(event) =>
                      setEditing({ ...editing, status: event.target.value })
                    }
                  >
                    {["REGISTERED", "APPROVED", "CANCELLED"].map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </label>

                <div className="flex flex-wrap gap-3 pt-2 sm:col-span-2">
                  <button
                    disabled={busyId === editing.id}
                    type="submit"
                    className="rounded-xl bg-blue-950 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    {busyId === editing.id ? "Saving..." : "Save changes"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="rounded-xl border border-slate-300 px-6 py-3 font-semibold hover:bg-slate-100"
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
