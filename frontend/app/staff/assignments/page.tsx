
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Subject = { id: string; name: string };

type Item = {
  id: string;
  status: string;
  submittedAt: string | null;
  marks: number | null;
  remarks: string | null;
  student: {
    user: { name: string | null; mobile: string };
  };
  assignment: {
    id: string;
    title: string;
    description: string | null;
    dueDate: string | null;
    subject: { name: string } | null;
  };
};

const emptyForm = {
  id: "",
  title: "",
  description: "",
  subjectId: "",
  dueDate: "",
};

export default function AssignmentsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [evaluation, setEvaluation] = useState<{
    id: string;
    assignmentId: string;
    marks: string;
    remarks: string;
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [assignmentResponse, subjectResponse] = await Promise.all([
        fetch("/api/staff/assignments", { cache: "no-store" }),
        fetch("/api/staff/subjects", { cache: "no-store" }),
      ]);

      const assignmentData = await assignmentResponse.json();

      if (!assignmentResponse.ok || !assignmentData.success) {
        throw new Error(assignmentData.message || "Unable to load assignments.");
      }

      setItems(assignmentData.assignments ?? []);

      if (subjectResponse.ok) {
        const subjectData = await subjectResponse.json();
        if (subjectData.success) {
          setSubjects(subjectData.subjects ?? []);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return items.filter((item) => {
      const status = item.status === "EVALUATED" ? "EVALUATED" : item.status;

      const matchesFilter = filter === "ALL" || status === filter;
      const matchesSearch =
        !q ||
        item.assignment.title.toLowerCase().includes(q) ||
        (item.assignment.subject?.name ?? "").toLowerCase().includes(q) ||
        (item.student.user.name ?? "").toLowerCase().includes(q) ||
        item.student.user.mobile.includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [items, filter, search]);

  const assignmentCount = new Set(items.map((item) => item.assignment.id)).size;
  const pendingCount = items.filter((item) => item.status === "PENDING").length;
  const submittedCount = items.filter((item) => item.status === "SUBMITTED").length;
  const evaluatedCount = items.filter((item) => item.status === "EVALUATED").length;

  function openCreate() {
    setForm(emptyForm);
    setEditing(false);
    setShowForm(true);
    setError("");
    setNotice("");
  }

  function openEdit(item: Item) {
    setForm({
      id: item.assignment.id,
      title: item.assignment.title,
      description: item.assignment.description ?? "",
      subjectId: subjects.find(
        (subject) => subject.name === item.assignment.subject?.name
      )?.id ?? "",
      dueDate: item.assignment.dueDate
        ? new Date(item.assignment.dueDate).toISOString().slice(0, 16)
        : "",
    });
    setEditing(true);
    setShowForm(true);
    setError("");
    setNotice("");
  }

  async function saveAssignment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        editing
          ? `/api/staff/assignments/${form.id}`
          : "/api/staff/assignments",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...(editing ? { action: "edit-assignment" } : {}),
            title: form.title,
            description: form.description,
            subjectId: form.subjectId || null,
            dueDate: form.dueDate
              ? new Date(form.dueDate).toISOString()
              : null,
          }),
        }
      );

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save assignment.");
      }

      setShowForm(false);
      setNotice(
        editing
          ? "Assignment updated successfully."
          : `Assignment created. Assigned to ${data.assignedStudents ?? 0} students.`
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save assignment.");
    } finally {
      setSaving(false);
    }
  }

  async function saveEvaluation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!evaluation) return;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/staff/assignments/${evaluation.assignmentId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "evaluate",
            submissionId: evaluation.id,
            marks: evaluation.marks === "" ? null : Number(evaluation.marks),
            remarks: evaluation.remarks,
          }),
        }
      );

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to evaluate submission.");
      }

      setEvaluation(null);
      setNotice("Student submission evaluated.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to evaluate submission.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-blue-600">Academic Operations</p>
          <h1 className="mt-1 text-3xl font-black">Assignments</h1>
          <p className="mt-2 text-sm text-slate-500">
            Create assignments, track submissions and evaluate student work.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
        >
          + Create assignment
        </button>
      </header>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          {notice}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat title="Assignments" value={assignmentCount} />
        <Stat title="Pending" value={pendingCount} />
        <Stat title="Submitted" value={submittedCount} />
        <Stat title="Evaluated" value={evaluatedCount} />
      </section>

      {showForm && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-black">
              {editing ? "Edit assignment" : "Create assignment"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={saveAssignment} className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold sm:col-span-2">
              Assignment title *
              <input
                required
                maxLength={180}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                placeholder="e.g. Laws of Motion — Worksheet 1"
              />
            </label>

            <label className="grid gap-2 text-sm font-semibold sm:col-span-2">
              Instructions
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                placeholder="Explain what students need to complete..."
              />
            </label>

            <label className="grid gap-2 text-sm font-semibold">
              Subject
              <select
                value={form.subjectId}
                onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3"
              >
                <option value="">General — all active enrolled students</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
              <span className="text-xs font-normal text-slate-500">
                The API must return subjects in {"/api/staff/subjects"}.
              </span>
            </label>

            <label className="grid gap-2 text-sm font-semibold">
              Due date and time
              <input
                type="datetime-local"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="rounded-xl border border-slate-200 px-4 py-3"
              />
            </label>

            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button
                disabled={saving}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
              >
                {saving ? "Saving..." : editing ? "Save changes" : "Create assignment"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border px-5 py-3 text-sm font-bold text-slate-600"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="flex flex-col gap-3 sm:flex-row">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, subject, student or mobile..."
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
        />

        <div className="flex gap-2 overflow-x-auto">
          {["ALL", "PENDING", "SUBMITTED", "EVALUATED"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`shrink-0 rounded-xl px-4 py-3 text-xs font-black ${
                filter === status
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <div className="rounded-2xl border bg-white p-12 text-center text-slate-400">
          Loading assignments...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border bg-white p-12 text-center">
          <p className="font-bold text-slate-700">No assignments found</p>
          <p className="mt-1 text-xs text-slate-400">
            Create an assignment or change your filters.
          </p>
        </div>
      ) : (
        <section className="grid gap-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-blue-600">
                    {item.assignment.subject?.name ?? "General assignment"}
                  </p>
                  <h2 className="mt-1 text-lg font-black">
                    {item.assignment.title}
                  </h2>
                  <p className="mt-2 text-sm font-semibold">
                    {item.student.user.name || "Unnamed student"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {item.student.user.mobile}
                  </p>
                </div>

                <div className="flex flex-wrap items-start gap-2">
                  <span className={`h-fit rounded-full px-3 py-1.5 text-xs font-black ${
                    item.status === "EVALUATED"
                      ? "bg-emerald-50 text-emerald-700"
                      : item.status === "SUBMITTED"
                        ? "bg-blue-50 text-blue-700"
                        : "bg-amber-50 text-amber-700"
                  }`}>
                    {item.status}
                  </span>
                  <button
                    onClick={() => openEdit(item)}
                    className="rounded-lg border px-3 py-2 text-xs font-bold hover:bg-slate-50"
                  >
                    Edit assignment
                  </button>
                  <button
                    onClick={() => setEvaluation({
                      id: item.id,
                      assignmentId: item.assignment.id,
                      marks: item.marks == null ? "" : String(item.marks),
                      remarks: item.remarks ?? "",
                    })}
                    className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-700"
                  >
                    Evaluate
                  </button>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <Info
                  label="Due date"
                  value={item.assignment.dueDate
                    ? new Date(item.assignment.dueDate).toLocaleString("en-IN")
                    : "—"}
                />
                <Info
                  label="Submitted"
                  value={item.submittedAt
                    ? new Date(item.submittedAt).toLocaleString("en-IN")
                    : "Not submitted"}
                />
                <Info
                  label="Marks"
                  value={item.marks == null ? "Not evaluated" : String(item.marks)}
                />
              </div>

              {item.remarks && (
                <p className="mt-3 text-sm text-slate-600">
                  <strong>Remarks:</strong> {item.remarks}
                </p>
              )}

              {evaluation?.id === item.id && (
                <form
                  onSubmit={saveEvaluation}
                  className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2"
                >
                  <label className="grid gap-1 text-sm font-semibold">
                    Marks
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={evaluation.marks}
                      onChange={(e) =>
                        setEvaluation({ ...evaluation, marks: e.target.value })
                      }
                      className="rounded-lg border bg-white px-3 py-2"
                      placeholder="Enter marks"
                    />
                  </label>
                  <label className="grid gap-1 text-sm font-semibold">
                    Teacher remarks
                    <input
                      value={evaluation.remarks}
                      onChange={(e) =>
                        setEvaluation({ ...evaluation, remarks: e.target.value })
                      }
                      className="rounded-lg border bg-white px-3 py-2"
                      placeholder="Feedback for the student"
                    />
                  </label>
                  <div className="flex gap-2 sm:col-span-2">
                    <button
                      disabled={saving}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save evaluation"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEvaluation(null)}
                      className="rounded-lg border bg-white px-4 py-2 text-sm font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-black">{value}</p>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-bold">{value}</p>
    </div>
  );
}
