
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

type SubjectKey = (typeof subjects)[number]["key"];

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

function makeForm(row: Row): FormData {
  const subjectMarks: Record<string, string> = {};
  const subjectMaxMarks: Record<string, string> = {};
  const subjectGrades: Record<string, string> = {};

  for (const { key } of subjects) {
    const prefix = key === "mentalAbility" ? "mentalAbility" : key;

    subjectMarks[`${prefix}Marks`] =
      row[`${prefix}Marks`] == null ? "" : String(row[`${prefix}Marks`]);

    subjectMaxMarks[`${prefix}MaxMarks`] =
      row[`${prefix}MaxMarks`] == null ? "" : String(row[`${prefix}MaxMarks`]);

    subjectGrades[`${prefix}Grade`] = row[`${prefix}Grade`] ?? "";
  }

  return {
    subjectMarks,
    subjectMaxMarks,
    subjectGrades,
    overallGrade: row.overallGrade ?? "",
    status: row.resultStatus ?? "",
  };
}

export default function TSTSResultsAdminPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [forms, setForms] = useState<Record<string, FormData>>({});
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch(
        `/api/staff/tsts/results?q=${encodeURIComponent(q)}&page=${page}`,
        { cache: "no-store" }
      );
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load candidates.");
      }

      setRows(data.registrations);
      setForms((previous) => {
        const next = { ...previous };

        for (const row of data.registrations as Row[]) {
          next[row.id] = makeForm(row);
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
  }, [q, page]);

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
      await load();
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Unable to save result."
      );
    } finally {
      setBusy("");
    }
  }

  function totalFor(row: Row) {
    const form = forms[row.id];
    if (!form) return { obtained: 0, maximum: 0 };

    let obtained = 0;
    let maximum = 0;

    for (const { key } of subjects) {
      const prefix = key;
      const marks = Number(form.subjectMarks[`${prefix}Marks`]);
      const max = Number(form.subjectMaxMarks[`${prefix}MaxMarks`]);

      if (form.subjectMarks[`${prefix}Marks`] !== "" && Number.isFinite(marks)) {
        obtained += marks;
      }

      if (form.subjectMaxMarks[`${prefix}MaxMarks`] !== "" && Number.isFinite(max)) {
        maximum += max;
      }
    }

    return { obtained, maximum };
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
              <h1 className="text-2xl font-bold">TSTS Result Management</h1>
              <p className="mt-1 text-sm text-blue-100">
                Enter subject marks, assign grades and publish results.
              </p>
            </div>
          </div>
        </header>

        <section className="mt-6 rounded-2xl border bg-white p-5">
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

          <button
            onClick={() => void load()}
            className="mt-3 rounded-lg border px-4 py-2 text-sm font-semibold"
          >
            Refresh
          </button>

          {notice && (
            <pre
              role="status"
              className="mt-4 whitespace-pre-wrap rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950"
            >
              {notice}
            </pre>
          )}
        </section>

        {loading ? (
          <p className="p-8 text-center text-slate-500">Loading candidates...</p>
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
                      <p className="text-xs text-slate-500">{row.studentEmail}</p>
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
                      disabled={!!busy}
                      onClick={() => void save(row, false)}
                      className="rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-50"
                    >
                      {busy === row.id ? "Saving..." : "Save draft"}
                    </button>

                    <button
                      disabled={!!busy}
                      onClick={() => void save(row, true)}
                      className="rounded-lg bg-blue-950 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {busy === row.id ? "Saving..." : "Publish result"}
                    </button>

                    {row.resultPublished && (
                      <button
                        disabled={!!busy}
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

            <div className="flex justify-between">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="self-center text-sm text-slate-500">
                Page {page}
              </span>
              <button
                disabled={rows.length < 50}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40"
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
