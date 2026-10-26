"use client";

import { ChangeEvent, useEffect, useState } from "react";

type Row = {
  id: string;
  studentName: string;
  rollNumber: string | null;
  registrationNo: string;
  studentEmail: string;
  dateOfBirth: string;
  currentClass: string;
  resultMarks: number | null;
  resultStatus: string | null;
  resultPublished: boolean;
};

const field = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100";

export default function TSTSResultsAdminPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [page, setPage] = useState(1);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch(`/api/staff/tsts/results?q=${encodeURIComponent(q)}&page=${page}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Unable to load results. Check staff permissions.");
      setRows(data.registrations);
      setNotice("");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Unable to load results.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, [q, page]);

  async function save(row: Row, published: boolean) {
    setBusy(row.id);
    setNotice("");
    const marksInput = document.getElementById(`marks-${row.id}`) as HTMLInputElement | null;
    const statusInput = document.getElementById(`status-${row.id}`) as HTMLInputElement | null;
    try {
      const response = await fetch("/api/staff/tsts/results", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, marks: marksInput?.value ?? "", status: statusInput?.value ?? "", published }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Unable to save result.");
      setNotice(data.message);
      await load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Unable to save result.");
    } finally {
      setBusy("");
    }
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy("import");
    setNotice("");
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/staff/tsts/results/import", { method: "POST", body: form });
      const data = await response.json();
      const errors = Array.isArray(data.errors) ? data.errors.slice(0, 8).join("\n") : "";
      setNotice([data.message || "Import complete.", errors].filter(Boolean).join("\n"));
      await load();
    } catch {
      setNotice("Unable to import file.");
    } finally {
      setBusy("");
      event.target.value = "";
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-2xl bg-gradient-to-r from-blue-950 to-blue-800 p-6 text-white">
          <div className="flex items-center gap-4">
            <img src="/images/logo.png" alt="TEJ Institute" className="h-14 w-14 rounded-xl bg-white object-contain p-1" />
            <div>
              <p className="text-sm uppercase tracking-widest text-blue-200">TEJ Institute</p>
              <h1 className="text-2xl font-bold">TSTS Result Management</h1>
              <p className="mt-1 text-sm text-blue-100">Enter results, import a spreadsheet and publish when ready.</p>
            </div>
          </div>
        </header>

        <section className="mt-6 rounded-2xl border bg-white p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <label className="flex-1 text-sm font-semibold">Search candidates
              <input className={`${field} mt-1`} value={q} onChange={(e) => { setPage(1); setQ(e.target.value); }} placeholder="Name, roll number, registration number or email" />
            </label>
            <label className="text-sm font-semibold">Import CSV / Excel
              <input className={`${field} mt-1`} type="file" accept=".csv,.xlsx,.xls" onChange={importFile} disabled={busy === "import"} />
            </label>
            <button onClick={() => void load()} className="rounded-lg border px-4 py-2 text-sm font-semibold">Refresh</button>
          </div>
          <p className="mt-3 text-xs text-slate-500">Spreadsheet headers: rollNumber (or registrationNo), marks, status. Imported rows remain unpublished. Maximum file size: 5 MB.</p>
          {notice && <pre role="status" className="mt-4 whitespace-pre-wrap rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950">{notice}</pre>}
        </section>

        <section className="mt-6 overflow-hidden rounded-2xl border bg-white">
          {loading ? <p className="p-8 text-center text-slate-500">Loading candidates...</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="p-3">Candidate</th><th className="p-3">Roll / Registration</th><th className="p-3">Marks</th><th className="p-3">Result status</th><th className="p-3">Publication</th><th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row) => (
                    <tr key={row.id} className="align-top">
                      <td className="p-3"><p className="font-semibold">{row.studentName}</p><p className="text-xs text-slate-500">{row.studentEmail}</p></td>
                      <td className="p-3"><p>{row.rollNumber || "No roll number"}</p><p className="text-xs text-slate-500">{row.registrationNo}</p></td>
                      <td className="p-3"><input id={`marks-${row.id}`} type="number" min="0" max="100000" step="0.01" defaultValue={row.resultMarks ?? ""} className={`${field} max-w-32`} /></td>
                      <td className="p-3"><input id={`status-${row.id}`} maxLength={80} defaultValue={row.resultStatus ?? ""} placeholder="e.g. Qualified" className={`${field} max-w-48`} /></td>
                      <td className="p-3"><span className={`rounded-full px-2 py-1 text-xs font-bold ${row.resultPublished ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>{row.resultPublished ? "Published" : "Unpublished"}</span></td>
                      <td className="p-3"><div className="flex flex-wrap gap-2">
                        <button disabled={!!busy} onClick={() => void save(row, false)} className="rounded-lg border px-3 py-2 font-semibold disabled:opacity-50">{busy === row.id ? "Saving..." : "Save draft"}</button>
                        <button disabled={!!busy} onClick={() => void save(row, true)} className="rounded-lg bg-blue-950 px-3 py-2 font-semibold text-white disabled:opacity-50">{busy === row.id ? "Saving..." : "Publish"}</button>
                        {row.resultPublished && <button disabled={!!busy} onClick={() => void save(row, false)} className="rounded-lg border border-amber-300 px-3 py-2 font-semibold text-amber-800 disabled:opacity-50">Unpublish</button>}
                      </div></td>
                    </tr>
                  ))}
                  {!rows.length && <tr><td colSpan={6} className="p-8 text-center text-slate-500">No candidates found.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
          <div className="flex items-center justify-between border-t p-4">
            <span className="text-sm text-slate-500">Page {page}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">Previous</button>
              <button disabled={rows.length < 50 || loading} onClick={() => setPage((p) => p + 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">Next</button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
