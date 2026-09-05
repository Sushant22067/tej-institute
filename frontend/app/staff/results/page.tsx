"use client";

import { useEffect, useMemo, useState } from "react";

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

  marks: number | null;
  totalMarks: number | null;
  percentage: number | null;
  rank: number | null;
  remarks: string | null;

  student: {
    user: {
      name: string | null;
      mobile: string;
    };
  };

  test: {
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

function getGrade(percentage: number | null) {
  if (percentage === null) {
    return "—";
  }

  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= 40) return "D";

  return "F";
}

function formatDate(value: string | null) {
  if (!value) {
    return "—";
  }

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ResultsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [results, setResults] = useState<Result[]>([]);

  const [form, setForm] =
    useState<FormState>(emptyForm);

  const [testForm, setTestForm] =
    useState<TestFormState>(emptyTestForm);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [showCreateTest, setShowCreateTest] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [creatingTest, setCreatingTest] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [testError, setTestError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [filterTest, setFilterTest] =
    useState("");

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/staff/results",
        {
          cache: "no-store",
        }
      );

      const data =
        await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to load results."
        );
      }

      setStudents(data.students || []);
      setSubjects(data.subjects || []);
      setTests(data.tests || []);
      setResults(data.results || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load results."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const calculatedPercentage =
    useMemo(() => {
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

      return (
        Math.round(
          (marks / total) * 10000
        ) / 100
      );
    }, [
      form.marks,
      form.totalMarks,
    ]);

  const filteredResults =
    useMemo(() => {
      const query =
        search.trim().toLowerCase();

      return results.filter((result) => {
        const name =
          result.student.user.name || "";

        const mobile =
          result.student.user.mobile || "";

        const test =
          result.test.title || "";

        const matchesSearch =
          !query ||
          name
            .toLowerCase()
            .includes(query) ||
          mobile
            .toLowerCase()
            .includes(query) ||
          test
            .toLowerCase()
            .includes(query);

        const matchesTest =
          !filterTest ||
          test === filterTest;

        return (
          matchesSearch &&
          matchesTest
        );
      });
    }, [
      results,
      search,
      filterTest,
    ]);

  function updateForm(
    key: keyof FormState,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function updateTestForm(
    key: keyof TestFormState,
    value: string
  ) {
    setTestForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setSuccess("");
  }

  function resetTestForm() {
    setTestForm(emptyTestForm);
    setTestError("");
  }

  function startEdit(result: Result) {
    const student = students.find(
      (item) =>
        item.user.mobile ===
        result.student.user.mobile
    );

    const test = tests.find(
      (item) =>
        item.title ===
        result.test.title
    );

    setEditingId(result.id);

    setForm({
      studentId:
        student?.id || "",
      testId:
        test?.id || "",
      marks:
        result.marks !== null
          ? String(result.marks)
          : "",
      totalMarks:
        result.totalMarks !== null
          ? String(result.totalMarks)
          : "",
      rank:
        result.rank !== null
          ? String(result.rank)
          : "",
      remarks:
        result.remarks || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function saveResult(
    event: React.FormEvent
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.studentId) {
      setError(
        "Please select a student."
      );
      return;
    }

    if (!form.testId) {
      setError(
        "Please select a test."
      );
      return;
    }

    const marks = Number(form.marks);
    const totalMarks =
      Number(form.totalMarks);

    if (
      !Number.isFinite(marks) ||
      !Number.isFinite(totalMarks)
    ) {
      setError(
        "Enter valid marks and total marks."
      );
      return;
    }

    if (marks < 0) {
      setError(
        "Marks cannot be negative."
      );
      return;
    }

    if (totalMarks <= 0) {
      setError(
        "Total marks must be greater than zero."
      );
      return;
    }

    if (marks > totalMarks) {
      setError(
        "Marks cannot be greater than total marks."
      );
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        "/api/staff/results",
        {
          method: editingId
            ? "PATCH"
            : "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify(
            editingId
              ? {
                  resultId: editingId,
                  marks,
                  totalMarks,
                  rank:
                    form.rank || null,
                  remarks:
                    form.remarks,
                }
              : {
                  studentId:
                    form.studentId,
                  testId:
                    form.testId,
                  marks,
                  totalMarks,
                  rank:
                    form.rank || null,
                  remarks:
                    form.remarks,
                }
          ),
        }
      );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Unable to save result."
        );
      }

      setSuccess(
        editingId
          ? "Result updated successfully."
          : "Result saved successfully."
      );

      resetForm();

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save result."
      );
    } finally {
      setSaving(false);
    }
  }

  async function createTest(
    event: React.FormEvent
  ) {
    event.preventDefault();

    setTestError("");

    if (!testForm.title.trim()) {
      setTestError(
        "Test title is required."
      );
      return;
    }

    try {
      setCreatingTest(true);

      const response = await fetch(
        "/api/staff/results",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            action: "CREATE_TEST",

            title: testForm.title,
            description:
              testForm.description ||
              null,

            subjectId:
              testForm.subjectId ||
              null,

            scheduledAt:
              testForm.scheduledAt ||
              null,

            durationMin:
              testForm.durationMin ||
              null,

            status:
              testForm.status,
          }),
        }
      );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Unable to create test."
        );
      }

      const newTest: Test =
        data.test;

      setTests((current) => [
        newTest,
        ...current.filter(
          (test) =>
            test.id !== newTest.id
        ),
      ]);

      setForm((current) => ({
        ...current,
        testId: newTest.id,
      }));

      setSuccess(
        "Test created successfully. It is now selected in the Test field."
      );

      setShowCreateTest(false);
      resetTestForm();

      await loadData();
    } catch (err) {
      setTestError(
        err instanceof Error
          ? err.message
          : "Unable to create test."
      );
    } finally {
      setCreatingTest(false);
    }
  }

  const selectedStudent =
    students.find(
      (student) =>
        student.id ===
        form.studentId
    );

  return (
    <>
      <div className="mx-auto max-w-7xl space-y-8">

        {/* HEADER */}

        <section>
          <p className="text-sm font-bold text-[#075b9f]">
            Academic Performance
          </p>

          <div className="mt-1 flex flex-col justify-between gap-4 md:flex-row md:items-end">

            <div>
              <h1 className="text-3xl font-black tracking-tight text-slate-950">
                Result Management
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Create tests and enter or update
                student results from one place.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

              <button
                type="button"
                onClick={() => {
                  resetTestForm();
                  setShowCreateTest(true);
                }}
                className="h-11 rounded-xl bg-[#075b9f] px-5 text-sm font-black text-white shadow-sm transition hover:bg-[#064d87]"
              >
                + Create Test
              </button>

              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
                  Recorded Results
                </p>

                <p className="mt-1 text-2xl font-black text-slate-950">
                  {results.length}
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* RESULT FORM */}

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">

          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">

            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-[#075b9f]">
                {editingId
                  ? "Edit Result"
                  : "Enter Result"}
              </p>

              <h2 className="mt-1 text-xl font-black text-slate-950">
                {editingId
                  ? "Update student performance"
                  : "Record student performance"}
              </h2>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
              {success}
            </div>
          )}

          <form
            onSubmit={saveResult}
            className="space-y-6"
          >

            <div className="grid gap-5 lg:grid-cols-2">

              {/* STUDENT */}

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Student
                </label>

                <select
                  value={form.studentId}
                  disabled={!!editingId}
                  onChange={(event) =>
                    updateForm(
                      "studentId",
                      event.target.value
                    )
                  }
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-[#075b9f] disabled:bg-slate-50"
                >
                  <option value="">
                    Select student
                  </option>

                  {students.map(
                    (student) => (
                      <option
                        key={student.id}
                        value={student.id}
                      >
                        {student.user.name ||
                          "Unnamed Student"}{" "}
                        •{" "}
                        {student.user.mobile}
                      </option>
                    )
                  )}
                </select>

                {selectedStudent && (
                  <p className="mt-2 text-xs font-medium text-slate-400">
                    {selectedStudent
                      .enrollments[0]
                      ?.batch.course.name ||
                      "No active course"}{" "}
                    •{" "}
                    {selectedStudent
                      .enrollments[0]
                      ?.batch.name ||
                      "No active batch"}
                  </p>
                )}
              </div>

              {/* TEST */}

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Test
                </label>

                <select
                  value={form.testId}
                  disabled={!!editingId}
                  onChange={(event) =>
                    updateForm(
                      "testId",
                      event.target.value
                    )
                  }
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-[#075b9f] disabled:bg-slate-50"
                >
                  <option value="">
                    Select test
                  </option>

                  {tests.map(
                    (test) => (
                      <option
                        key={test.id}
                        value={test.id}
                      >
                        {test.title}
                        {test.subject
                          ? ` • ${test.subject.name}`
                          : ""}
                      </option>
                    )
                  )}
                </select>

                {tests.length === 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      resetTestForm();
                      setShowCreateTest(true);
                    }}
                    className="mt-2 text-xs font-black text-[#075b9f] hover:underline"
                  >
                    + Create your first test
                  </button>
                )}
              </div>

              {/* MARKS */}

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Marks Obtained
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.marks}
                  onChange={(event) =>
                    updateForm(
                      "marks",
                      event.target.value
                    )
                  }
                  placeholder="e.g. 172"
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-semibold outline-none transition focus:border-[#075b9f]"
                />
              </div>

              {/* TOTAL */}

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Total Marks
                </label>

                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={form.totalMarks}
                  onChange={(event) =>
                    updateForm(
                      "totalMarks",
                      event.target.value
                    )
                  }
                  placeholder="e.g. 200"
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-semibold outline-none transition focus:border-[#075b9f]"
                />
              </div>

              {/* RANK */}

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Rank
                  <span className="ml-1 font-medium normal-case tracking-normal">
                    optional
                  </span>
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.rank}
                  onChange={(event) =>
                    updateForm(
                      "rank",
                      event.target.value
                    )
                  }
                  placeholder="e.g. 42"
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-semibold outline-none transition focus:border-[#075b9f]"
                />
              </div>

              {/* PREVIEW */}

              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
                  Calculated Score
                </p>

                <div className="mt-2 flex items-end gap-4">
                  <p className="text-3xl font-black text-slate-950">
                    {calculatedPercentage !==
                    null
                      ? `${calculatedPercentage}%`
                      : "—"}
                  </p>

                  <p className="pb-1 text-sm font-black text-[#075b9f]">
                    {getGrade(
                      calculatedPercentage
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* REMARKS */}

            <div>
              <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                Remarks
                <span className="ml-1 font-medium normal-case tracking-normal">
                  optional
                </span>
              </label>

              <textarea
                value={form.remarks}
                onChange={(event) =>
                  updateForm(
                    "remarks",
                    event.target.value
                  )
                }
                rows={3}
                placeholder="Add teacher remarks, strengths, areas for improvement, etc."
                className="mt-2 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium outline-none transition focus:border-[#075b9f]"
              />
            </div>

            {/* BUTTONS */}

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={resetForm}
                className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
              >
                Clear
              </button>

              <button
                type="submit"
                disabled={saving}
                className="h-11 rounded-xl bg-[#075b9f] px-6 text-sm font-black text-white shadow-sm transition hover:bg-[#064d87] disabled:cursor-not-allowed disabled:opacity-60"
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

        {/* RESULTS TABLE */}

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5 md:p-6">

            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">

              <div>
                <h2 className="text-xl font-black text-slate-950">
                  Recorded Results
                </h2>

                <p className="mt-1 text-xs font-medium text-slate-400">
                  Edit an existing result to change
                  marks or remarks.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value
                    )
                  }
                  placeholder="Search student or test..."
                  className="h-10 rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-[#075b9f]"
                />

                <select
                  value={filterTest}
                  onChange={(event) =>
                    setFilterTest(
                      event.target.value
                    )
                  }
                  className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold outline-none focus:border-[#075b9f]"
                >
                  <option value="">
                    All Tests
                  </option>

                  {tests.map(
                    (test) => (
                      <option
                        key={test.id}
                        value={test.title}
                      >
                        {test.title}
                      </option>
                    )
                  )}
                </select>

              </div>
            </div>
          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[1050px]">

              <thead className="bg-slate-50">

                <tr className="border-b border-slate-100">

                  <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Student
                  </th>

                  <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Test
                  </th>

                  <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Marks
                  </th>

                  <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Score
                  </th>

                  <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Grade
                  </th>

                  <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Rank
                  </th>

                  <th className="px-5 py-4 text-right text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Action
                  </th>

                </tr>

              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-14 text-center text-sm font-medium text-slate-400"
                    >
                      Loading results...
                    </td>
                  </tr>
                ) : filteredResults.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-14 text-center"
                    >
                      <p className="text-sm font-black text-slate-700">
                        No results found
                      </p>

                      <p className="mt-1 text-xs font-medium text-slate-400">
                        Record a result above to
                        see it here.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredResults.map(
                    (result) => (
                      <tr
                        key={result.id}
                        className="border-b border-slate-100 last:border-0"
                      >

                        <td className="px-5 py-4">
                          <p className="text-sm font-black text-slate-900">
                            {result.student.user.name ||
                              "Unnamed Student"}
                          </p>

                          <p className="mt-1 text-xs font-medium text-slate-400">
                            {result.student.user.mobile}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-slate-900">
                            {result.test.title}
                          </p>

                          <p className="mt-1 text-xs font-medium text-slate-400">
                            {result.test.subject?.name ||
                              "General Test"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm font-black text-slate-900">
                          {result.marks ??
                            "—"}{" "}
                          /{" "}
                          {result.totalMarks ??
                            "—"}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-black text-blue-700">
                            {result.percentage !==
                            null
                              ? `${result.percentage}%`
                              : "—"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm font-black text-slate-900">
                          {getGrade(
                            result.percentage
                          )}
                        </td>

                        <td className="px-5 py-4 text-sm font-black text-slate-900">
                          {result.rank
                            ? `#${result.rank}`
                            : "—"}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              startEdit(
                                result
                              )
                            }
                            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-black text-[#075b9f] transition hover:bg-slate-50"
                          >
                            Edit
                          </button>
                        </td>

                      </tr>
                    )
                  )
                )}

              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* CREATE TEST MODAL */}

      {showCreateTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">

          <div
            className="absolute inset-0"
            onClick={() => {
              if (!creatingTest) {
                setShowCreateTest(false);
              }
            }}
          />

          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">

            {/* MODAL HEADER */}

            <div className="sticky top-0 flex items-start justify-between border-b border-slate-100 bg-white p-6">

              <div>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-[#075b9f]">
                  Test Management
                </p>

                <h2 className="mt-1 text-2xl font-black text-slate-950">
                  Create New Test
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Create a test that can immediately
                  be used for result entry.
                </p>
              </div>

              <button
                type="button"
                disabled={creatingTest}
                onClick={() =>
                  setShowCreateTest(false)
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-lg font-bold text-slate-500 transition hover:bg-slate-50"
              >
                ×
              </button>

            </div>

            {/* MODAL FORM */}

            <form
              onSubmit={createTest}
              className="space-y-5 p-6"
            >

              {testError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                  {testError}
                </div>
              )}

              {/* TITLE */}

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Test Title
                </label>

                <input
                  type="text"
                  value={testForm.title}
                  onChange={(event) =>
                    updateTestForm(
                      "title",
                      event.target.value
                    )
                  }
                  placeholder="e.g. Unit Test 1"
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-semibold outline-none transition focus:border-[#075b9f]"
                />
              </div>

              {/* SUBJECT + DURATION */}

              <div className="grid gap-5 md:grid-cols-2">

                <div>
                  <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                    Subject
                  </label>

                  <select
                    value={testForm.subjectId}
                    onChange={(event) =>
                      updateTestForm(
                        "subjectId",
                        event.target.value
                      )
                    }
                    className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold outline-none transition focus:border-[#075b9f]"
                  >
                    <option value="">
                      General Test
                    </option>

                    {subjects.map(
                      (subject) => (
                        <option
                          key={subject.id}
                          value={subject.id}
                        >
                          {subject.name}
                          {subject.course?.name
                            ? ` • ${subject.course.name}`
                            : ""}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                    Duration
                    <span className="ml-1 font-medium normal-case tracking-normal">
                      minutes
                    </span>
                  </label>

                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={
                      testForm.durationMin
                    }
                    onChange={(event) =>
                      updateTestForm(
                        "durationMin",
                        event.target.value
                      )
                    }
                    placeholder="e.g. 60"
                    className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-semibold outline-none transition focus:border-[#075b9f]"
                  />
                </div>

              </div>

              {/* DATE */}

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Scheduled Date & Time
                </label>

                <input
                  type="datetime-local"
                  value={
                    testForm.scheduledAt
                  }
                  onChange={(event) =>
                    updateTestForm(
                      "scheduledAt",
                      event.target.value
                    )
                  }
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-semibold outline-none transition focus:border-[#075b9f]"
                />
              </div>

              {/* STATUS */}

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Status
                </label>

                <select
                  value={testForm.status}
                  onChange={(event) =>
                    updateTestForm(
                      "status",
                      event.target.value
                    )
                  }
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold outline-none transition focus:border-[#075b9f]"
                >
                  <option value="UPCOMING">
                    Upcoming
                  </option>

                  <option value="ACTIVE">
                    Active
                  </option>

                  <option value="COMPLETED">
                    Completed
                  </option>
                </select>
              </div>

              {/* DESCRIPTION */}

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Description
                  <span className="ml-1 font-medium normal-case tracking-normal">
                    optional
                  </span>
                </label>

                <textarea
                  value={
                    testForm.description
                  }
                  onChange={(event) =>
                    updateTestForm(
                      "description",
                      event.target.value
                    )
                  }
                  rows={3}
                  placeholder="Add chapters, syllabus, instructions, etc."
                  className="mt-2 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium outline-none transition focus:border-[#075b9f]"
                />
              </div>

              {/* ACTIONS */}

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  disabled={creatingTest}
                  onClick={() =>
                    setShowCreateTest(false)
                  }
                  className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creatingTest}
                  className="h-11 rounded-xl bg-[#075b9f] px-6 text-sm font-black text-white shadow-sm transition hover:bg-[#064d87] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creatingTest
                    ? "Creating..."
                    : "Create Test"}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}