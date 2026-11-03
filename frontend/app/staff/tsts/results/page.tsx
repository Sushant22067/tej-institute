"use client";

import { useCallback, useEffect, useState } from "react";

const subjects = [
  { key: "physics", label: "Physics" },
  { key: "chemistry", label: "Chemistry" },
  { key: "biology", label: "Biology" },
  { key: "mathematics", label: "Mathematics" },
  { key: "english", label: "English" },
  { key: "mentalAbility", label: "Mental Ability" },
] as const;


const exportGroups = [
  { title: "Registration & Identity", fields: [
    ["registrationNo", "Registration Number"], ["rollNumber", "Roll Number"],
    ["studentName", "Student Name"], ["dateOfBirth", "Date of Birth"],
    ["examDate", "Date of Examination"], ["gender", "Gender"],
    ["interestedStream", "Interested Stream"],
    ["interestedStreamOther", "Interested Stream (Other — Custom Answer)"],
    ["currentClass", "Standard / Class"], ["status", "Registration Status"],
    ["createdAt", "Registration Date"], ["updatedAt", "Last Updated"],
  ] },
  { title: "School Details", fields: [
    ["schoolName", "School Name"], ["schoolBoard", "School Board"],
    ["previousPercentage", "Previous Exam Percentage"],
  ] },
  { title: "Contact Details", fields: [
    ["studentEmail", "Student Email"], ["studentPhone", "Student Phone"],
    ["parentName", "Parent / Guardian Name"], ["parentPhone", "Parent / Guardian Phone"],
    ["address", "Address"], ["city", "City"],
  ] },
  { title: "Overall Result", fields: [
    ["resultMarks", "Total Marks Obtained"], ["overallGrade", "Overall Grade"],
    ["resultStatus", "Result Status"], ["resultPublished", "Result Published"],
  ] },
  { title: "Subject-wise Results", fields: [
    ["physicsMarks", "Physics Marks"], ["physicsMaxMarks", "Physics Maximum Marks"], ["physicsGrade", "Physics Grade"],
    ["chemistryMarks", "Chemistry Marks"], ["chemistryMaxMarks", "Chemistry Maximum Marks"], ["chemistryGrade", "Chemistry Grade"],
    ["biologyMarks", "Biology Marks"], ["biologyMaxMarks", "Biology Maximum Marks"], ["biologyGrade", "Biology Grade"],
    ["mathematicsMarks", "Mathematics Marks"], ["mathematicsMaxMarks", "Mathematics Maximum Marks"], ["mathematicsGrade", "Mathematics Grade"],
    ["englishMarks", "English Marks"], ["englishMaxMarks", "English Maximum Marks"], ["englishGrade", "English Grade"],
    ["mentalAbilityMarks", "Mental Ability Marks"], ["mentalAbilityMaxMarks", "Mental Ability Maximum Marks"], ["mentalAbilityGrade", "Mental Ability Grade"],
  ] },
  { title: "Administration", fields: [
    ["guardianConsent", "Guardian Consent"], ["emailSent", "Admit Card Email Sent"],
    ["emailSentAt", "Admit Card Email Sent At"], ["id", "Database Record ID"],
  ] },
] as const;

type Row = {
  id: string;
  studentName: string;
  rollNumber: string | null;
  registrationNo: string;
  studentEmail: string;
  resultMarks: number | null;
  resultStatus: string | null;
  resultPublished: boolean;
  overallGrade: string | null;
  createdAt?: string;
  [key: string]: any;
};

type FormData = {
  subjectMarks: Record<string, string>;
  subjectMaxMarks: Record<string, string>;
  subjectGrades: Record<string, string>;
  overallGrade: string;
  status: string;
};

const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100";

const selectClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100";

function makeForm(row: Row): FormData {
  const subjectMarks: Record<string, string> = {};
  const subjectMaxMarks: Record<string, string> = {};
  const subjectGrades: Record<string, string> = {};

  for (const { key } of subjects) {
    subjectMarks[`${key}Marks`] =
      row[`${key}Marks`] == null ? "" : String(row[`${key}Marks`]);

    subjectMaxMarks[`${key}MaxMarks`] =
      row[`${key}MaxMarks`] == null ? "" : String(row[`${key}MaxMarks`]);

    subjectGrades[`${key}Grade`] = row[`${key}Grade`] ?? "";
  }

  return {
    subjectMarks,
    subjectMaxMarks,
    subjectGrades,
    overallGrade: row.overallGrade ?? "",
    status: row.resultStatus ?? "",
  };
}

function formatDate(value?: string) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function TSTSResultsAdminPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [forms, setForms] = useState<Record<string, FormData>>({});

  const [q, setQ] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sort, setSort] = useState("date");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [publishingAll, setPublishingAll] = useState(false);
  const [notice, setNotice] = useState("");
  const [showExport, setShowExport] = useState(false);
  const [exportFields, setExportFields] = useState<string[]>([
    "registrationNo", "rollNumber", "studentName", "currentClass",
    "resultMarks", "overallGrade", "resultStatus",
  ]);
  const [exporting, setExporting] = useState(false);

  const pageSize = 50;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        q,
        page: String(page),
        fromDate,
        toDate,
        sort,
      });

      const response = await fetch(
        `/api/staff/tsts/results?${params.toString()}`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load candidates.");
      }

      setRows(data.registrations || []);
      setTotal(data.total || 0);

      setForms((previous) => {
        const next = { ...previous };

        for (const row of data.registrations as Row[]) {
          // Preserve any unsaved edits already made on the current page.
          if (!next[row.id]) {
            next[row.id] = makeForm(row);
          }
        }

        return next;
      });

      setNotice("");
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Unable to load candidates."
      );
    } finally {
      setLoading(false);
    }
  }, [q, page, fromDate, toDate, sort]);

  useEffect(() => {
    void load();
  }, [load]);

  function updateForm(id: string, update: Partial<FormData>) {
    setForms((previous) => ({
      ...previous,
      [id]: { ...previous[id], ...update },
    }));
  }

  function updateSubject(
    id: string,
    group: "subjectMarks" | "subjectMaxMarks" | "subjectGrades",
    field: string,
    value: string
  ) {
    setForms((previous) => ({
      ...previous,
      [id]: {
        ...previous[id],
        [group]: {
          ...previous[id][group],
          [field]: value,
        },
      },
    }));
  }

  async function save(row: Row, published: boolean) {
    const form = forms[row.id];
    if (!form) return;

    setBusy(row.id);
    setNotice("");

    try {
      const response = await fetch("/api/staff/tsts/results", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: row.id,
          ...form,
          published,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save result.");
      }

      setNotice(data.message || "Result saved.");

      // Refresh the records while preserving the current filters.
      await load();
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Unable to save result."
      );
    } finally {
      setBusy("");
    }
  }

  async function publishAll() {
    const candidateCount = total;

    if (candidateCount === 0) {
      setNotice("There are no candidates matching the current filters.");
      return;
    }

    const confirmed = window.confirm(
      `You are about to publish results for all ${candidateCount} matching candidates.\n\n` +
        "Only saved result details will be published. If even one candidate has incomplete marks, maximum marks, subject grades, overall grade or result status, the entire operation will be stopped.\n\n" +
        "Continue?"
    );

    if (!confirmed) return;

    setPublishingAll(true);
    setNotice("");

    try {
      const response = await fetch("/api/staff/tsts/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "publish-all",
          q,
          fromDate,
          toDate,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        const incompleteNames = Array.isArray(data.incompleteCandidates)
          ? data.incompleteCandidates
              .map((candidate: { studentName?: string; registrationNo?: string }) =>
                `${candidate.studentName || "Unknown"} (${candidate.registrationNo || "No registration number"})`
              )
              .join("\n")
          : "";

        throw new Error(
          `${data.message || "Unable to publish all results."}` +
            (incompleteNames ? `\n\nIncomplete candidates:\n${incompleteNames}` : "")
        );
      }

      setNotice(
        data.message ||
          `Successfully published ${data.publishedCount || 0} results.`
      );

      await load();
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Unable to publish all results."
      );
    } finally {
      setPublishingAll(false);
    }
  }

  function toggleExportField(field: string) {
    setExportFields((current) =>
      current.includes(field)
        ? current.filter((item) => item !== field)
        : [...current, field]
    );
  }

  async function downloadExcel() {
    if (exportFields.length === 0) {
      setNotice("Select at least one field to download.");
      return;
    }

    setExporting(true);
    setNotice("");

    try {
      const params = new URLSearchParams({
        export: "csv",
        fields: exportFields.join(","),
        q,
        fromDate,
        toDate,
        sort,
      });
      const response = await fetch(`/api/staff/tsts/results?${params.toString()}`, {
        cache: "no-store",
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Unable to download Excel file.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `TSTS_Results_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setShowExport(false);
      setNotice("Excel-compatible file downloaded successfully.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Download failed.");
    } finally {
      setExporting(false);
    }
  }

  function totalFor(row: Row) {
    const form = forms[row.id];

    if (!form) return { obtained: 0, maximum: 0 };

    let obtained = 0;
    let maximum = 0;

    for (const { key } of subjects) {
      const marks = Number(form.subjectMarks[`${key}Marks`]);
      const max = Number(form.subjectMaxMarks[`${key}MaxMarks`]);

      if (
        form.subjectMarks[`${key}Marks`] !== "" &&
        Number.isFinite(marks)
      ) {
        obtained += marks;
      }

      if (
        form.subjectMaxMarks[`${key}MaxMarks`] !== "" &&
        Number.isFinite(max)
      ) {
        maximum += max;
      }
    }

    return { obtained, maximum };
  }

  function clearFilters() {
    setQ("");
    setFromDate("");
    setToDate("");
    setSort("date");
    setPage(1);
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-2xl bg-gradient-to-r from-blue-950 to-blue-800 p-6 text-white">
          <div className="flex items-center gap-4">
            <img
              src="/images/logo.png"
              alt="TEJ Institute"
              className="h-14 w-14 rounded-xl bg-white object-contain p-1"
            />

            <div>
              <p className="text-sm uppercase tracking-widest text-blue-200">
                TEJ Institute
              </p>

              <h1 className="text-2xl font-bold">
                TSTS Result Management
              </h1>

              <p className="mt-1 text-sm text-blue-100">
                Enter subject marks, assign grades and publish results.
              </p>
            </div>
          </div>
        </header>

        {/* Filters and bulk publishing */}
        <section className="mt-6 rounded-2xl border bg-white p-5">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-blue-950">
                Candidate filters
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {total} matching candidate{total === 1 ? "" : "s"} found.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowExport(true)}
                disabled={total === 0}
                className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Download Excel
              </button>
              <button
              type="button"
              onClick={() => void publishAll()}
              disabled={publishingAll || loading || total === 0}
              className="rounded-lg bg-green-700 px-5 py-3 text-sm font-bold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {publishingAll ? "Publishing all results..." : "Publish All Results"}
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block text-sm font-semibold">
              Search candidates
              <input
                className={`${input} mt-1`}
                value={q}
                onChange={(event) => {
                  setPage(1);
                  setQ(event.target.value);
                }}
                placeholder="Name, roll number, registration number or email"
              />
            </label>

            <label className="block text-sm font-semibold">
              From date
              <input
                type="date"
                className={`${input} mt-1`}
                value={fromDate}
                max={toDate || undefined}
                onChange={(event) => {
                  setPage(1);
                  setFromDate(event.target.value);
                }}
              />
            </label>

            <label className="block text-sm font-semibold">
              To date
              <input
                type="date"
                className={`${input} mt-1`}
                value={toDate}
                min={fromDate || undefined}
                onChange={(event) => {
                  setPage(1);
                  setToDate(event.target.value);
                }}
              />
            </label>

            <label className="block text-sm font-semibold">
              Sort candidates
              <select
                className={`${selectClass} mt-1`}
                value={sort}
                onChange={(event) => {
                  setPage(1);
                  setSort(event.target.value);
                }}
              >
                <option value="date">By Date</option>
                <option value="name">By Name (A–Z)</option>
                <option value="oldest">Oldest First</option>
                <option value="newest">Newest First</option>
              </select>
            </label>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>

            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Clear filters
            </button>
          </div>


          {notice && (
            <pre
              role="status"
              className="mt-4 whitespace-pre-wrap break-words rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950"
            >
              {notice}
            </pre>
          )}
        </section>

        {showExport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6">
            <section className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-start justify-between border-b p-5 sm:p-6">
                <div>
                  <h2 className="text-xl font-bold text-blue-950">Customize Excel Download</h2>
                  <p className="mt-1 text-sm text-slate-500">Choose exactly which registration and result fields should appear in the file.</p>
                  <p className="mt-1 text-xs font-semibold text-blue-700">Current filters apply · {total} matching candidates</p>
                </div>
                <button type="button" onClick={() => setShowExport(false)} className="rounded-lg border px-3 py-2 text-sm">Close</button>
              </div>
              <div className="flex flex-wrap gap-2 border-b bg-slate-50 p-4">
                <button type="button" onClick={() => setExportFields(exportGroups.flatMap(g => g.fields.map(f => f[0])))} className="rounded-lg border bg-white px-3 py-2 text-sm font-semibold">Select all fields</button>
                <button type="button" onClick={() => setExportFields([])} className="rounded-lg border bg-white px-3 py-2 text-sm font-semibold">Clear selection</button>
                <span className="self-center text-sm text-slate-500">{exportFields.length} fields selected</span>
              </div>
              <div className="overflow-y-auto p-5 sm:p-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  {exportGroups.map((group) => (
                    <div key={group.title} className="rounded-xl border p-4">
                      <h3 className="mb-3 font-bold text-blue-950">{group.title}</h3>
                      <div className="space-y-2">
                        {group.fields.map(([field, label]) => (
                          <label key={field} className="flex cursor-pointer items-start gap-2 text-sm text-slate-700">
                            <input type="checkbox" checked={exportFields.includes(field)} onChange={() => toggleExportField(field)} className="mt-0.5 h-4 w-4 accent-blue-800" />
                            <span>{label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-col-reverse gap-2 border-t bg-slate-50 p-4 sm:flex-row sm:justify-end sm:p-5">
                <button type="button" onClick={() => setShowExport(false)} className="rounded-lg border bg-white px-5 py-3 text-sm font-semibold">Cancel</button>
                <button type="button" onClick={() => void downloadExcel()} disabled={exporting || exportFields.length === 0} className="rounded-lg bg-blue-950 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50">{exporting ? "Preparing download..." : `Download ${exportFields.length} selected fields`}</button>
              </div>
            </section>
          </div>
        )}

        {loading ? (
          <p className="p-8 text-center text-slate-500">
            Loading candidates...
          </p>
        ) : (
          <div className="mt-6 space-y-6">
            {rows.map((row) => {
              const form = forms[row.id];
              const totals = totalFor(row);

              if (!form) return null;

              return (
                <section
                  key={row.id}
                  className="overflow-hidden rounded-2xl border bg-white shadow-sm"
                >
                  <div className="flex flex-col gap-3 border-b bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-lg font-bold text-blue-950">
                        {row.studentName}
                      </h2>

                      <p className="mt-1 text-sm text-slate-600">
                        Roll: {row.rollNumber || "Not assigned"} · Reg:{" "}
                        {row.registrationNo}
                      </p>

                      <p className="text-xs text-slate-500">
                        {row.studentEmail}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Registration date: {formatDate(row.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${
                        row.resultPublished
                          ? "bg-green-100 text-green-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {row.resultPublished ? "Published" : "Unpublished"}
                    </span>
                  </div>

                  <div className="overflow-x-auto p-4 sm:p-5">
                    <table className="w-full min-w-[680px] text-left text-sm">
                      <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                        <tr>
                          <th className="p-3">Subject</th>
                          <th className="p-3">Obtained marks</th>
                          <th className="p-3">Maximum marks</th>
                          <th className="p-3">Grade</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y">
                        {subjects.map(({ key, label }) => (
                          <tr key={key}>
                            <td className="p-3 font-semibold">{label}</td>

                            <td className="p-3">
                              <input
                                className={input}
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.subjectMarks[`${key}Marks`]}
                                onChange={(event) =>
                                  updateSubject(
                                    row.id,
                                    "subjectMarks",
                                    `${key}Marks`,
                                    event.target.value
                                  )
                                }
                                placeholder="Obtained"
                              />
                            </td>

                            <td className="p-3">
                              <input
                                className={input}
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={form.subjectMaxMarks[`${key}MaxMarks`]}
                                onChange={(event) =>
                                  updateSubject(
                                    row.id,
                                    "subjectMaxMarks",
                                    `${key}MaxMarks`,
                                    event.target.value
                                  )
                                }
                                placeholder="Maximum"
                              />
                            </td>

                            <td className="p-3">
                              <input
                                className={input}
                                maxLength={20}
                                value={form.subjectGrades[`${key}Grade`]}
                                onChange={(event) =>
                                  updateSubject(
                                    row.id,
                                    "subjectGrades",
                                    `${key}Grade`,
                                    event.target.value
                                  )
                                }
                                placeholder="e.g. A"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="grid gap-4 border-t bg-slate-50 p-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border bg-white p-4">
                      <p className="text-xs font-semibold uppercase text-slate-500">
                        Total obtained
                      </p>

                      <p className="mt-2 text-2xl font-extrabold text-blue-950">
                        {totals.obtained}
                      </p>
                    </div>

                    <div className="rounded-xl border bg-white p-4">
                      <p className="text-xs font-semibold uppercase text-slate-500">
                        Maximum total
                      </p>

                      <p className="mt-2 text-2xl font-extrabold text-blue-950">
                        {totals.maximum}
                      </p>
                    </div>

                    <label className="text-sm font-semibold">
                      Overall grade
                      <input
                        className={`${input} mt-1`}
                        maxLength={20}
                        value={form.overallGrade}
                        onChange={(event) =>
                          updateForm(row.id, {
                            overallGrade: event.target.value,
                          })
                        }
                        placeholder="e.g. A+"
                      />
                    </label>

                    <label className="text-sm font-semibold">
                      Result status
                      <input
                        className={`${input} mt-1`}
                        maxLength={80}
                        value={form.status}
                        onChange={(event) =>
                          updateForm(row.id, { status: event.target.value })
                        }
                        placeholder="e.g. Qualified"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-3 border-t p-5">
                    <button
                      disabled={!!busy || publishingAll}
                      onClick={() => void save(row, false)}
                      className="rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-50"
                    >
                      {busy === row.id ? "Saving..." : "Save draft"}
                    </button>

                    <button
                      disabled={!!busy || publishingAll}
                      onClick={() => void save(row, true)}
                      className="rounded-lg bg-blue-950 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {busy === row.id ? "Saving..." : "Publish result"}
                    </button>

                    {row.resultPublished && (
                      <button
                        disabled={!!busy || publishingAll}
                        onClick={() => void save(row, false)}
                        className="rounded-lg border border-amber-300 px-4 py-2 text-sm font-semibold text-amber-800 disabled:opacity-50"
                      >
                        Unpublish
                      </button>
                    )}
                  </div>
                </section>
              );
            })}

            {!rows.length && (
              <div className="rounded-xl border bg-white p-8 text-center text-slate-500">
                No candidates found.
              </div>
            )}

            <div className="flex items-center justify-between rounded-xl border bg-white p-4">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>

              <span className="self-center text-sm text-slate-500">
                Page {page} of {totalPages}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}