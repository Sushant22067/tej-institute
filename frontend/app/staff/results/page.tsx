"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Student = {
  id: string;
  user: {
    name: string | null;
    mobile: string;
    email: string | null;
    status: string;
  };
  enrollments: {
    batch: {
      name: string;
      course: {
        name: string;
      };
    };
  }[];
};

type Subject = {
  id: string;
  name: string;
  course?: {
    id: string;
    name: string;
  };
};

type Test = {
  id: string;
  title: string;
  description: string | null;
  scheduledAt: string | null;
  durationMin?: number | null;
  status: string;
  subject: {
    id: string;
    name: string;
  } | null;
};

type Result = {
  id: string;
  studentId?: string;
  testId?: string;
  marks: number | null;
  totalMarks: number | null;
  percentage: number | null;
  rank: number | null;
  remarks: string | null;
  student: {
    id?: string;
    user: {
      name: string | null;
      mobile: string;
    };
  };
  test: {
    id?: string;
    title: string;
    subject: {
      name: string;
    } | null;
  };
};

type FormState = {
  studentId: string;
  testId: string;
  marks: string;
  totalMarks: string;
  rank: string;
  remarks: string;
};

type TestFormState = {
  title: string;
  description: string;
  subjectId: string;
  scheduledAt: string;
  durationMin: string;
  status: string;
};

type SortMode = "RECENT" | "SCORE_DESC" | "SCORE_ASC" | "RANK_ASC";

const emptyForm: FormState = {
  studentId: "",
  testId: "",
  marks: "",
  totalMarks: "",
  rank: "",
  remarks: "",
};

const emptyTestForm: TestFormState = {
  title: "",
  description: "",
  subjectId: "",
  scheduledAt: "",
  durationMin: "",
  status: "UPCOMING",
};

const controlClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:disabled:bg-slate-800";

function getGrade(percentage: number | null) {
  if (percentage === null) return "—";
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= 40) return "D";
  return "F";
}

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

export default function ResultsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [results, setResults] = useState<Result[]>([]);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [testForm, setTestForm] = useState<TestFormState>(emptyTestForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCreateTest, setShowCreateTest] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creatingTest, setCreatingTest] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [testError, setTestError] = useState("");

  const [search, setSearch] = useState("");
  const [filterTest, setFilterTest] = useState("");
  const [filterBatch, setFilterBatch] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("RECENT");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/staff/results", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load results.");
      }

      setStudents(data.students || []);
      setSubjects(data.subjects || []);
      setTests(data.tests || []);
      setResults(data.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load results.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!showCreateTest) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !creatingTest) {
        setShowCreateTest(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showCreateTest, creatingTest]);

  const studentByMobile = useMemo(() => {
    const map = new Map<string, Student>();
    for (const student of students) {
      map.set(student.user.mobile, student);
    }
    return map;
  }, [students]);

  const batchOptions = useMemo(() => {
    const set = new Set<string>();
    for (const student of students) {
      const batchName = student.enrollments[0]?.batch.name;
      if (batchName) set.add(batchName);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [students]);

  const calculatedPercentage = useMemo(() => {
    const marks = Number(form.marks);
    const total = Number(form.totalMarks);

    if (
      !form.marks ||
      !form.totalMarks ||
      !Number.isFinite(marks) ||
      !Number.isFinite(total) ||
      total <= 0 ||
      marks < 0
    ) {
      return null;
    }

    return Math.round((marks / total) * 10000) / 100;
  }, [form.marks, form.totalMarks]);

  const filteredResults = useMemo(() => {
    const query = search.trim().toLowerCase();

    const matched = results.filter((result) => {
      const name = result.student.user.name || "";
      const mobile = result.student.user.mobile || "";
      const test = result.test.title || "";
      const batchName =
        studentByMobile.get(mobile)?.enrollments[0]?.batch.name || "";

      if (filterTest && test !== filterTest) return false;
      if (filterBatch && batchName !== filterBatch) return false;

      if (!query) return true;

      return [name, mobile, test, result.test.subject?.name, result.remarks].some(
        (value) =>
          String(value || "")
            .toLowerCase()
            .includes(query)
      );
    });

    if (sortMode === "RECENT") return matched;

    return [...matched].sort((a, b) => {
      if (sortMode === "SCORE_DESC") {
        return (b.percentage ?? -1) - (a.percentage ?? -1);
      }
      if (sortMode === "SCORE_ASC") {
        return (a.percentage ?? 999) - (b.percentage ?? 999);
      }
      return (a.rank ?? 999999) - (b.rank ?? 999999);
    });
  }, [results, search, filterTest, filterBatch, sortMode, studentByMobile]);

  const stats = useMemo(() => {
    let pctSum = 0;
    let pctCount = 0;
    let topScore: number | null = null;
    let passCount = 0;

    for (const row of filteredResults) {
      if (row.percentage !== null) {
        pctSum += row.percentage;
        pctCount += 1;
        if (topScore === null || row.percentage > topScore) {
          topScore = row.percentage;
        }
        if (row.percentage >= 40) passCount += 1;
      }
    }

    return {
      count: filteredResults.length,
      average:
        pctCount > 0 ? `${Math.round((pctSum / pctCount) * 10) / 10}%` : "—",
      top: topScore !== null ? `${topScore}%` : "—",
      passRate:
        pctCount > 0 ? `${Math.round((passCount / pctCount) * 100)}%` : "—",
    };
  }, [filteredResults]);

  const hasFilters =
    Boolean(search.trim()) ||
    Boolean(filterTest) ||
    Boolean(filterBatch) ||
    sortMode !== "RECENT";

  function updateForm(key: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateTestForm(key: keyof TestFormState, value: string) {
    setTestForm((current) => ({ ...current, [key]: value }));
  }

  function resetForm(keepTotalMarks = false) {
    setForm((current) => ({
      ...emptyForm,
      testId: keepTotalMarks ? current.testId : "",
      totalMarks: keepTotalMarks ? current.totalMarks : "",
    }));
    setEditingId(null);
    setError("");
  }

  function resetTestForm() {
    setTestForm(emptyTestForm);
    setTestError("");
  }

  function startEdit(result: Result) {
    const matchedStudent =
      result.studentId ||
      result.student.id ||
      studentByMobile.get(result.student.user.mobile)?.id ||
      "";

    const matchedTest =
      result.testId ||
      result.test.id ||
      tests.find((item) => item.title === result.test.title)?.id ||
      "";

    setEditingId(result.id);
    setForm({
      studentId: matchedStudent,
      testId: matchedTest,
      marks: result.marks !== null ? String(result.marks) : "",
      totalMarks: result.totalMarks !== null ? String(result.totalMarks) : "",
      rank: result.rank !== null ? String(result.rank) : "",
      remarks: result.remarks || "",
    });

    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function exportCsv() {
    const header = [
      "Student",
      "Mobile",
      "Test",
      "Subject",
      "Marks",
      "Total Marks",
      "Percentage",
      "Grade",
      "Rank",
      "Remarks",
    ];

    const lines = [
      header.map(csvCell).join(","),
      ...filteredResults.map((row) =>
        [
          row.student.user.name || "Unnamed Student",
          row.student.user.mobile,
          row.test.title,
          row.test.subject?.name || "General Test",
          row.marks !== null ? String(row.marks) : "",
          row.totalMarks !== null ? String(row.totalMarks) : "",
          row.percentage !== null ? `${row.percentage}%` : "",
          getGrade(row.percentage),
          row.rank !== null ? String(row.rank) : "",
          row.remarks || "",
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
    link.download = `results-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function saveResult(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!editingId && !form.studentId) {
      setError("Please select a student.");
      return;
    }

    if (!editingId && !form.testId) {
      setError("Please select a test.");
      return;
    }

    const marks = Number(form.marks);
    const totalMarks = Number(form.totalMarks);

    if (
      !form.marks ||
      !form.totalMarks ||
      !Number.isFinite(marks) ||
      !Number.isFinite(totalMarks)
    ) {
      setError("Enter valid marks and total marks.");
      return;
    }

    if (marks < 0) {
      setError("Marks cannot be negative.");
      return;
    }

    if (totalMarks <= 0) {
      setError("Total marks must be greater than zero.");
      return;
    }

    if (marks > totalMarks) {
      setError("Marks cannot be greater than total marks.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch("/api/staff/results", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingId
            ? {
                resultId: editingId,
                marks,
                totalMarks,
                rank: form.rank || null,
                remarks: form.remarks,
              }
            : {
                studentId: form.studentId,
                testId: form.testId,
                marks,
                totalMarks,
                rank: form.rank || null,
                remarks: form.remarks,
              }
        ),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save result.");
      }

      const wasEditing = Boolean(editingId);
      setSuccess(
        wasEditing
          ? "Result updated successfully."
          : "Result saved. Test and total marks kept for the next student."
      );

      resetForm(!wasEditing);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save result.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteResult(result: Result) {
    const confirmed = window.confirm(
      `Delete ${result.student.user.name || "this student"}'s result for ${result.test.title}?`
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingId(result.id);

    try {
      const response = await fetch(
        `/api/staff/results?resultId=${encodeURIComponent(result.id)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete result.");
      }

      if (editingId === result.id) {
        resetForm(false);
      }

      setSuccess("Result deleted.");
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete result."
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function createTest(event: React.FormEvent) {
    event.preventDefault();
    setTestError("");

    if (!testForm.title.trim()) {
      setTestError("Test title is required.");
      return;
    }

    try {
      setCreatingTest(true);

      const response = await fetch("/api/staff/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_TEST",
          title: testForm.title.trim(),
          description: testForm.description.trim() || null,
          subjectId: testForm.subjectId || null,
          scheduledAt: testForm.scheduledAt || null,
          durationMin: testForm.durationMin || null,
          status: testForm.status,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to create test.");
      }

      const newTest: Test = data.test;

      setTests((current) => [
        newTest,
        ...current.filter((test) => test.id !== newTest.id),
      ]);

      setForm((current) => ({ ...current, testId: newTest.id }));
      setSuccess("Test created and selected.");
      setShowCreateTest(false);
      resetTestForm();
      await loadData();
    } catch (err) {
      setTestError(
        err instanceof Error ? err.message : "Unable to create test."
      );
    } finally {
      setCreatingTest(false);
    }
  }

  const selectedStudent = students.find(
    (student) => student.id === form.studentId
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
            Academic Performance
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Results
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create tests, enter marks quickly, and export score sheets.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            disabled={loading || filteredResults.length === 0}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Export CSV
          </button>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Refresh
          </button>

          <button
            type="button"
            onClick={() => {
              resetTestForm();
              setShowCreateTest(true);
            }}
            className="h-10 flex-1 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700 sm:flex-initial"
          >
            + Create Test
          </button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <MetricCard label="Results Shown" value={String(stats.count)} />
        <MetricCard label="Average Score" value={stats.average} tone="blue" />
        <MetricCard label="Highest Score" value={stats.top} tone="emerald" />
        <MetricCard
          label="Pass Rate (≥40%)"
          value={stats.passRate}
          tone="amber"
        />
      </div>

      {/* Entry form */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
              {editingId ? "Edit Result" : "Score Entry"}
            </p>
            <h3 className="mt-0.5 text-lg font-black text-slate-900 dark:text-white">
              {editingId
                ? "Update student performance"
                : "Record student performance"}
            </h3>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={() => resetForm(false)}
              className="self-start rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 sm:self-auto dark:border-slate-700 dark:text-slate-300"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="text-xs font-bold opacity-75 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200"
          >
            <span>{success}</span>
            <button
              type="button"
              onClick={() => setSuccess("")}
              className="text-xs font-bold opacity-75 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        <form onSubmit={saveResult} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Student *
              </label>
              <select
                value={form.studentId}
                disabled={Boolean(editingId)}
                onChange={(event) => updateForm("studentId", event.target.value)}
                className={controlClass}
              >
                <option value="">Select student</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.user.name || "Unnamed Student"} •{" "}
                    {student.user.mobile}
                  </option>
                ))}
              </select>
              {selectedStudent && (
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {selectedStudent.enrollments[0]?.batch.course.name ||
                    "No active course"}{" "}
                  ·{" "}
                  {selectedStudent.enrollments[0]?.batch.name ||
                    "No active batch"}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Test *
              </label>
              <select
                value={form.testId}
                disabled={Boolean(editingId)}
                onChange={(event) => updateForm("testId", event.target.value)}
                className={controlClass}
              >
                <option value="">Select test</option>
                {tests.map((test) => (
                  <option key={test.id} value={test.id}>
                    {test.title}
                    {test.subject ? ` • ${test.subject.name}` : ""}
                  </option>
                ))}
              </select>
              {tests.length === 0 && (
                <button
                  type="button"
                  onClick={() => {
                    resetTestForm();
                    setShowCreateTest(true);
                  }}
                  className="mt-1.5 text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
                >
                  + Create your first test
                </button>
              )}
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-2.5 sm:col-span-2 lg:col-span-1 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                Live Score
              </p>
              <div className="mt-1 flex items-baseline gap-3">
                <p className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                  {calculatedPercentage !== null
                    ? `${calculatedPercentage}%`
                    : "—"}
                </p>
                <span className="text-xs font-black text-blue-600 dark:text-blue-400">
                  Grade {getGrade(calculatedPercentage)}
                </span>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Marks Obtained *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.marks}
                onChange={(event) => updateForm("marks", event.target.value)}
                placeholder="e.g. 172"
                className={controlClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Total Marks *
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.totalMarks}
                onChange={(event) =>
                  updateForm("totalMarks", event.target.value)
                }
                placeholder="e.g. 200"
                className={controlClass}
              />
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {[50, 100, 180, 200, 300, 720].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => updateForm("totalMarks", String(preset))}
                    className={`rounded-lg border px-2 py-0.5 text-[11px] font-bold transition ${
                      form.totalMarks === String(preset)
                        ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                        : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400"
                    }`}
                  >
                    /{preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Rank (optional)
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={form.rank}
                onChange={(event) => updateForm("rank", event.target.value)}
                placeholder="e.g. 12"
                className={controlClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Remarks (optional)
            </label>
            <textarea
              value={form.remarks}
              onChange={(event) => updateForm("remarks", event.target.value)}
              rows={2}
              placeholder="Strengths, silly-mistake notes, or topic follow-up"
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                resetForm(false);
                setSuccess("");
              }}
              className="h-10 rounded-xl border border-slate-200 px-5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Clear
            </button>

            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Result"
                  : "Save Result"}
            </button>
          </div>
        </form>
      </section>

      {/* Recorded results */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
          <div className="flex-1 lg:max-w-sm">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search student, mobile, test, remark..."
              aria-label="Search results"
              className={controlClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex lg:items-center">
            <select
              value={filterTest}
              onChange={(event) => setFilterTest(event.target.value)}
              aria-label="Filter by test"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 outline-none focus:border-blue-500 lg:w-44 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="">All tests</option>
              {tests.map((test) => (
                <option key={test.id} value={test.title}>
                  {test.title}
                </option>
              ))}
            </select>

            {batchOptions.length > 0 && (
              <select
                value={filterBatch}
                onChange={(event) => setFilterBatch(event.target.value)}
                aria-label="Filter by batch"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 outline-none focus:border-blue-500 lg:w-40 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="">All batches</option>
                {batchOptions.map((batch) => (
                  <option key={batch} value={batch}>
                    {batch}
                  </option>
                ))}
              </select>
            )}

            <select
              value={sortMode}
              onChange={(event) => setSortMode(event.target.value as SortMode)}
              aria-label="Sort results"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 outline-none focus:border-blue-500 lg:w-40 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="RECENT">Sort: Latest</option>
              <option value="SCORE_DESC">Score: High → Low</option>
              <option value="SCORE_ASC">Score: Low → High</option>
              <option value="RANK_ASC">Rank: Best first</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilterTest("");
                  setFilterBatch("");
                  setSortMode("RECENT");
                }}
                className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="border-b border-slate-100 bg-slate-50/60 px-5 py-2.5 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
          Showing {filteredResults.length} of {results.length} results
        </div>

        {loading ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[0, 1, 2, 3].map((row) => (
              <div
                key={row}
                className="flex animate-pulse items-center justify-between gap-4 px-5 py-4"
              >
                <div className="space-y-2">
                  <div className="h-3.5 w-40 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-28 rounded bg-slate-100 dark:bg-slate-800/60" />
                </div>
                <div className="h-7 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
              </div>
            ))}
          </div>
        ) : filteredResults.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {hasFilters ? "No matching results" : "No results recorded yet"}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {hasFilters
                ? "Clear search or filters to view all scores."
                : "Enter a score above to populate this list."}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile cards */}
            <div className="divide-y divide-slate-100 lg:hidden dark:divide-slate-800">
              {filteredResults.map((result) => (
                <article key={result.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {result.student.user.name || "Unnamed Student"}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {result.student.user.mobile}
                      </p>
                    </div>

                    <ScoreBadge percentage={result.percentage} />
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400">
                        Marks
                      </p>
                      <p className="mt-0.5 font-bold tabular-nums text-slate-900 dark:text-white">
                        {result.marks ?? "—"} / {result.totalMarks ?? "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400">
                        Grade
                      </p>
                      <p className="mt-0.5 font-bold text-slate-900 dark:text-white">
                        {getGrade(result.percentage)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400">
                        Rank
                      </p>
                      <p className="mt-0.5 font-bold tabular-nums text-slate-900 dark:text-white">
                        {result.rank ? `#${result.rank}` : "—"}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {result.test.title} ·{" "}
                    <span className="font-normal text-slate-500">
                      {result.test.subject?.name || "General Test"}
                    </span>
                  </p>

                  {result.remarks && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {result.remarks}
                    </p>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => startEdit(result)}
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteResult(result)}
                      disabled={deletingId === result.id}
                      className="flex-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                    >
                      {deletingId === result.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                    <th className="py-3 pl-5 pr-3">Student</th>
                    <th className="px-3 py-3">Test</th>
                    <th className="px-3 py-3">Marks</th>
                    <th className="px-3 py-3">Score</th>
                    <th className="px-3 py-3">Grade</th>
                    <th className="px-3 py-3">Rank</th>
                    <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredResults.map((result) => (
                    <tr
                      key={result.id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {result.student.user.name || "Unnamed Student"}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {result.student.user.mobile}
                        </p>
                      </td>

                      <td className="px-3 py-3.5">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {result.test.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {result.test.subject?.name || "General Test"}
                        </p>
                        {result.remarks && (
                          <p className="mt-0.5 max-w-xs truncate text-xs text-slate-400">
                            {result.remarks}
                          </p>
                        )}
                      </td>

                      <td className="px-3 py-3.5 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                        {result.marks ?? "—"} / {result.totalMarks ?? "—"}
                      </td>

                      <td className="px-3 py-3.5">
                        <ScoreBadge percentage={result.percentage} />
                      </td>

                      <td className="px-3 py-3.5 text-sm font-bold text-slate-900 dark:text-white">
                        {getGrade(result.percentage)}
                      </td>

                      <td className="px-3 py-3.5 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                        {result.rank ? `#${result.rank}` : "—"}
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(result)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteResult(result)}
                            disabled={deletingId === result.id}
                            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                          >
                            {deletingId === result.id ? "..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Create test modal */}
      {showCreateTest && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create New Test"
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <button
            type="button"
            aria-label="Close modal"
            className="absolute inset-0 cursor-default"
            onClick={() => {
              if (!creatingTest) setShowCreateTest(false);
            }}
          />

          <div className="relative z-10 flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl dark:bg-slate-900">
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                  Test Management
                </p>
                <h3 className="mt-0.5 text-lg font-black text-slate-900 dark:text-white">
                  Create New Test
                </h3>
              </div>

              <button
                type="button"
                disabled={creatingTest}
                onClick={() => setShowCreateTest(false)}
                aria-label="Close create test modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={createTest}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
                {testError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200">
                    {testError}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Test Title *
                  </label>
                  <input
                    type="text"
                    value={testForm.title}
                    onChange={(event) =>
                      updateTestForm("title", event.target.value)
                    }
                    placeholder="e.g. MHT-CET Mock 04"
                    className={controlClass}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Subject
                    </label>
                    <select
                      value={testForm.subjectId}
                      onChange={(event) =>
                        updateTestForm("subjectId", event.target.value)
                      }
                      className={controlClass}
                    >
                      <option value="">General Test</option>
                      {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                          {subject.name}
                          {subject.course?.name
                            ? ` • ${subject.course.name}`
                            : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Duration (minutes)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={testForm.durationMin}
                      onChange={(event) =>
                        updateTestForm("durationMin", event.target.value)
                      }
                      placeholder="e.g. 90"
                      className={controlClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Scheduled Date &amp; Time
                    </label>
                    <input
                      type="datetime-local"
                      value={testForm.scheduledAt}
                      onChange={(event) =>
                        updateTestForm("scheduledAt", event.target.value)
                      }
                      className={controlClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Status
                    </label>
                    <select
                      value={testForm.status}
                      onChange={(event) =>
                        updateTestForm("status", event.target.value)
                      }
                      className={controlClass}
                    >
                      <option value="UPCOMING">Upcoming</option>
                      <option value="ACTIVE">Active</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Description (optional)
                  </label>
                  <textarea
                    value={testForm.description}
                    onChange={(event) =>
                      updateTestForm("description", event.target.value)
                    }
                    rows={3}
                    placeholder="Chapters, syllabus, marking scheme"
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex shrink-0 flex-col-reverse gap-2.5 border-t border-slate-100 px-5 py-3.5 sm:flex-row sm:justify-end dark:border-slate-800">
                <button
                  type="button"
                  disabled={creatingTest}
                  onClick={() => setShowCreateTest(false)}
                  className="h-10 rounded-xl border border-slate-200 px-5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creatingTest}
                  className="h-10 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {creatingTest ? "Creating..." : "Create Test"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({
  label,
  value,
  tone = "slate",
}: {
  label: string;
  value: string;
  tone?: "slate" | "blue" | "emerald" | "amber";
}) {
  const color = {
    slate: "text-slate-900 dark:text-white",
    blue: "text-blue-700 dark:text-blue-400",
    emerald: "text-emerald-700 dark:text-emerald-400",
    amber: "text-amber-700 dark:text-amber-400",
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

function ScoreBadge({ percentage }: { percentage: number | null }) {
  if (percentage === null) {
    return <span className="text-xs font-bold text-slate-400">—</span>;
  }

  const tone =
    percentage >= 75
      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
      : percentage >= 40
        ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
        : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${tone}`}
    >
      {percentage}%
    </span>
  );
}