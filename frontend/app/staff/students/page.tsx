"use client";

import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type Course = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

type Batch = {
  id: string;
  name: string;
  courseId: string;
  startDate: string | null;
  endDate: string | null;
  course: {
    id: string;
    name: string;
  };
};

type Student = {
  id: string;
  user: {
    id: string;
    name: string | null;
    mobile: string;
    email: string | null;
    status: string;
    city: string | null;
    className: string | null;
    examGoal: string | null;
    createdAt: string;
  };
  studentCode: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  centreId: string | null;

  alternateMobile?: string | null;
  address?: string | null;
  state?: string | null;
  pincode?: string | null;
  bloodGroup?: string | null;

  schoolName?: string | null;
  board?: string | null;
  stream?: string | null;
  medium?: string | null;
  previousScore?: string | null;

  fatherName?: string | null;
  fatherMobile?: string | null;
  fatherOccupation?: string | null;
  motherName?: string | null;
  motherMobile?: string | null;
  guardianName?: string | null;
  guardianRelation?: string | null;
  guardianMobile?: string | null;
  parentEmail?: string | null;

  centre: {
    id: string;
    name: string;
    city: string;
  } | null;

  enrollments: {
    id: string;
    status: string;
    batch: {
      id: string;
      name: string;
      course: {
        id: string;
        name: string;
        slug: string;
      };
    };
  }[];
};

type FormState = {
  name: string;
  mobile: string;
  email: string;
  password: string;
  centreId: string;
  courseId: string;
  batchId: string;

  gender: string;
  dateOfBirth: string;
  bloodGroup: string;
  alternateMobile: string;
  address: string;
  city: string;
  state: string;
  pincode: string;

  className: string;
  examGoal: string;
  board: string;
  stream: string;
  schoolName: string;
  medium: string;
  previousScore: string;

  fatherName: string;
  fatherMobile: string;
  fatherOccupation: string;
  motherName: string;
  motherMobile: string;
  guardianName: string;
  guardianRelation: string;
  guardianMobile: string;
  parentEmail: string;
};

type CreatedCredentials = {
  name: string;
  email: string | null;
  mobile: string;
  password: string;
  studentCode: string | null;
  course: string;
  batch: string;
};

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

const initialForm: FormState = {
  name: "",
  mobile: "",
  email: "",
  password: "",
  centreId: "",
  courseId: "",
  batchId: "",

  gender: "",
  dateOfBirth: "",
  bloodGroup: "",
  alternateMobile: "",
  address: "",
  city: "",
  state: "Maharashtra",
  pincode: "",

  className: "",
  examGoal: "",
  board: "",
  stream: "",
  schoolName: "",
  medium: "",
  previousScore: "",

  fatherName: "",
  fatherMobile: "",
  fatherOccupation: "",
  motherName: "",
  motherMobile: "",
  guardianName: "",
  guardianRelation: "",
  guardianMobile: "",
  parentEmail: "",
};

const fieldControlClass =
  "min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-800";

function cleanPhone(value: string) {
  return value.replace(/\D/g, "").slice(0, 15);
}

function isValidOptionalPhone(value: string) {
  return !value || /^[0-9]{10,15}$/.test(value);
}

export default function StaffStudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [courseFilter, setCourseFilter] = useState("");

  const [showAdd, setShowAdd] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudentId, setDeletingStudentId] = useState<string | null>(
    null
  );

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState<FormState>(initialForm);
  const [createdCredentials, setCreatedCredentials] =
    useState<CreatedCredentials | null>(null);

  const todayIso = new Date().toISOString().slice(0, 10);
  const modalOpen = showAdd || Boolean(editingStudent);

  async function loadStudents() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/staff/students", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load students.");
      }

      setStudents(data.students || []);
      setCourses(data.courses || []);
      setBatches(data.batches || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load students.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (!modalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) {
        setShowAdd(false);
        setEditingStudent(null);
        setForm(initialForm);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modalOpen, saving]);

  const stats = useMemo(() => {
    let active = 0;
    let enrolled = 0;

    for (const student of students) {
      if (student.user.status === "ACTIVE") active += 1;
      if (student.enrollments.length > 0) enrolled += 1;
    }

    return {
      total: students.length,
      active,
      inactive: students.length - active,
      enrolled,
    };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return students.filter((student) => {
      if (statusFilter !== "ALL" && student.user.status !== statusFilter) {
        return false;
      }

      if (
        courseFilter &&
        !student.enrollments.some(
          (enrollment) => enrollment.batch.course.id === courseFilter
        )
      ) {
        return false;
      }

      if (!query) return true;

      const values = [
        student.user.name,
        student.user.mobile,
        student.user.email,
        student.studentCode,
        student.user.className,
        student.user.examGoal,
        student.schoolName,
        student.board,
        student.fatherName,
        student.fatherMobile,
        student.motherName,
        student.centre?.name,
        ...student.enrollments.map((enrollment) => enrollment.batch.name),
        ...student.enrollments.map(
          (enrollment) => enrollment.batch.course.name
        ),
      ];

      return values.some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(query)
      );
    });
  }, [students, search, statusFilter, courseFilter]);

  const availableBatches = useMemo(() => {
    if (!form.courseId) return [];
    return batches.filter((batch) => batch.courseId === form.courseId);
  }, [batches, form.courseId]);

  const hasActiveFilters =
    Boolean(search.trim()) || statusFilter !== "ALL" || Boolean(courseFilter);

  function updateField(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setForm(initialForm);
  }

  function closeAddForm() {
    if (saving) return;
    setShowAdd(false);
    resetForm();
    setError("");
  }

  function closeEditForm() {
    if (saving) return;
    setEditingStudent(null);
    resetForm();
    setError("");
  }

  function validateSharedDetails() {
    const optionalPhones: [string, string][] = [
      ["Alternate mobile", form.alternateMobile.trim()],
      ["Father mobile", form.fatherMobile.trim()],
      ["Mother mobile", form.motherMobile.trim()],
      ["Guardian mobile", form.guardianMobile.trim()],
    ];

    for (const [label, value] of optionalPhones) {
      if (!isValidOptionalPhone(value)) {
        return `Enter a valid ${label.toLowerCase()} number.`;
      }
    }

    const pincode = form.pincode.trim();
    if (pincode && !/^[0-9]{6}$/.test(pincode)) {
      return "Enter a valid 6-digit PIN code.";
    }

    return null;
  }

  function buildProfilePayload() {
    return {
      name: form.name.trim(),
      mobile: form.mobile.trim(),
      email: form.email.trim().toLowerCase(),
      centreId: form.centreId.trim(),

      gender: form.gender,
      dateOfBirth: form.dateOfBirth,
      bloodGroup: form.bloodGroup,
      alternateMobile: form.alternateMobile.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),

      className: form.className.trim(),
      examGoal: form.examGoal.trim(),
      board: form.board,
      stream: form.stream,
      schoolName: form.schoolName.trim(),
      medium: form.medium,
      previousScore: form.previousScore.trim(),

      fatherName: form.fatherName.trim(),
      fatherMobile: form.fatherMobile.trim(),
      fatherOccupation: form.fatherOccupation.trim(),
      motherName: form.motherName.trim(),
      motherMobile: form.motherMobile.trim(),
      guardianName: form.guardianName.trim(),
      guardianRelation: form.guardianRelation.trim(),
      guardianMobile: form.guardianMobile.trim(),
      parentEmail: form.parentEmail.trim().toLowerCase(),
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setCreatedCredentials(null);

    const name = form.name.trim();
    const mobile = form.mobile.trim();
    const email = form.email.trim().toLowerCase();

    if (!name) {
      setError("Student name is required.");
      return;
    }

    if (!mobile || !/^[0-9]{10,15}$/.test(mobile)) {
      setError("Enter a valid mobile number.");
      return;
    }

    if (!email) {
      setError("Student email is required for login.");
      return;
    }

    if (
      !form.password ||
      form.password.length < 8 ||
      form.password.length > 128
    ) {
      setError("Password must be between 8 and 128 characters.");
      return;
    }

    if (!form.courseId || !form.batchId) {
      setError("Please select a course and batch.");
      return;
    }

    const selectedBatch = batches.find((batch) => batch.id === form.batchId);
    if (!selectedBatch || selectedBatch.courseId !== form.courseId) {
      setError("The selected batch does not belong to the selected course.");
      return;
    }

    const sharedError = validateSharedDetails();
    if (sharedError) {
      setError(sharedError);
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/staff/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...buildProfilePayload(),
          password: form.password,
          courseId: form.courseId,
          batchId: form.batchId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to create student.");
      }

      if (data.existingStudent) {
        setSuccess(
          "Student already exists. The selected batch enrollment has been added."
        );
        setCreatedCredentials(null);
      } else {
        setSuccess("Student enrolled successfully.");

        if (data.student) {
          setCreatedCredentials({
            name: data.student.name || name,
            email: data.student.email || email,
            mobile: data.student.mobile || mobile,
            password: data.student.initialPassword || form.password,
            studentCode: data.student.studentCode || null,
            course: data.student.course || selectedBatch.course.name,
            batch: data.student.batch || selectedBatch.name,
          });
        }
      }

      resetForm();
      setShowAdd(false);
      await loadStudents();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create student."
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditing(student: Student) {
    setError("");
    setSuccess("");
    setCreatedCredentials(null);

    setForm({
      name: student.user.name || "",
      mobile: student.user.mobile || "",
      email: student.user.email || "",
      password: "",
      centreId: student.centreId || "",
      courseId: "",
      batchId: "",

      gender: student.gender || "",
      dateOfBirth: student.dateOfBirth
        ? student.dateOfBirth.slice(0, 10)
        : "",
      bloodGroup: student.bloodGroup || "",
      alternateMobile: student.alternateMobile || "",
      address: student.address || "",
      city: student.user.city || "",
      state: student.state || "",
      pincode: student.pincode || "",

      className: student.user.className || "",
      examGoal: student.user.examGoal || "",
      board: student.board || "",
      stream: student.stream || "",
      schoolName: student.schoolName || "",
      medium: student.medium || "",
      previousScore: student.previousScore || "",

      fatherName: student.fatherName || "",
      fatherMobile: student.fatherMobile || "",
      fatherOccupation: student.fatherOccupation || "",
      motherName: student.motherName || "",
      motherMobile: student.motherMobile || "",
      guardianName: student.guardianName || "",
      guardianRelation: student.guardianRelation || "",
      guardianMobile: student.guardianMobile || "",
      parentEmail: student.parentEmail || "",
    });

    setEditingStudent(student);
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingStudent) return;

    setError("");
    setSuccess("");

    const sharedError = validateSharedDetails();
    if (sharedError) {
      setError(sharedError);
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/staff/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: editingStudent.id,
          ...buildProfilePayload(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update student.");
      }

      setEditingStudent(null);
      resetForm();
      setSuccess("Student updated successfully.");
      await loadStudents();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update student."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteStudent(student: Student) {
    const confirmed = window.confirm(
      `Deactivate ${student.user.name || "this student"}? Their login will be disabled and academic records will be preserved.`
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingStudentId(student.id);

    try {
      const response = await fetch(
        `/api/staff/students?studentId=${encodeURIComponent(student.id)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to deactivate student.");
      }

      setSuccess(`${student.user.name || "Student"} has been deactivated.`);
      await loadStudents();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to deactivate student."
      );
    } finally {
      setDeletingStudentId(null);
    }
  }

  function copyCredentials() {
    if (!createdCredentials) return;

    const text = [
      "TEJ Institute Student Login",
      "",
      `Name: ${createdCredentials.name}`,
      `Student ID: ${createdCredentials.studentCode || "-"}`,
      `Email: ${createdCredentials.email || "-"}`,
      `Mobile: ${createdCredentials.mobile}`,
      `Password: ${createdCredentials.password}`,
      `Course: ${createdCredentials.course}`,
      `Batch: ${createdCredentials.batch}`,
      "",
      "Login: /login/student",
    ].join("\n");

    navigator.clipboard
      .writeText(text)
      .then(() => setSuccess("Student login credentials copied."))
      .catch(() =>
        setError("Unable to copy credentials. Please copy them manually.")
      );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
            Admissions &amp; Roster
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Students
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Enroll students with personal, academic, and parent contact records.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowAdd(true);
            setError("");
            setSuccess("");
            setCreatedCredentials(null);
          }}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 sm:w-auto"
        >
          <span aria-hidden="true">+</span>
          Enroll Student
        </button>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <MetricCard label="Total Students" value={stats.total} />
        <MetricCard label="Active Accounts" value={stats.active} tone="emerald" />
        <MetricCard label="Batch Enrolled" value={stats.enrolled} tone="blue" />
        <MetricCard label="Inactive" value={stats.inactive} tone="amber" />
      </div>

      {/* Alerts */}
      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="text-xs font-bold opacity-70 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200"
        >
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss notice"
            className="text-xs font-bold opacity-70 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Created credentials */}
      {createdCredentials && (
        <section className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm dark:border-blue-900/60 dark:bg-slate-900">
          <div className="flex flex-col gap-2 border-b border-blue-100 bg-blue-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-blue-900/60 dark:bg-blue-950/40">
            <div>
              <h3 className="text-sm font-black text-blue-950 dark:text-blue-100">
                Student Login Credentials
              </h3>
              <p className="mt-0.5 text-xs text-blue-700 dark:text-blue-300">
                Share now — the initial password is not stored in plain text.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCreatedCredentials(null)}
              className="self-start text-xs font-bold text-blue-700 hover:underline sm:self-auto dark:text-blue-300"
            >
              Hide
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
            <Credential label="Student" value={createdCredentials.name} />
            <Credential
              label="Student ID"
              value={createdCredentials.studentCode || "-"}
            />
            <Credential label="Email" value={createdCredentials.email || "-"} />
            <Credential label="Mobile" value={createdCredentials.mobile} />
            <Credential
              label="Password"
              value={createdCredentials.password}
              secret
            />
            <Credential label="Course" value={createdCredentials.course} />
            <Credential label="Batch" value={createdCredentials.batch} />
          </div>

          <div className="flex flex-wrap gap-2.5 border-t border-slate-100 px-5 py-3.5 dark:border-slate-800">
            <button
              type="button"
              onClick={copyCredentials}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              Copy Credentials
            </button>

            <a
              href="/login/student"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Open Student Login
            </a>
          </div>
        </section>
      )}

      {/* Directory card */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
          <div className="relative flex-1 lg:max-w-md">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, ID, mobile, parent, school, batch..."
              aria-label="Search students"
              className={fieldControlClass}
            />
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div
              role="group"
              aria-label="Filter by status"
              className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/70"
            >
              {(["ALL", "ACTIVE", "INACTIVE"] as StatusFilter[]).map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-bold transition sm:flex-initial ${
                      active
                        ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                  >
                    {status === "ALL"
                      ? "All"
                      : status === "ACTIVE"
                        ? "Active"
                        : "Inactive"}
                  </button>
                );
              })}
            </div>

            <select
              value={courseFilter}
              onChange={(event) => setCourseFilter(event.target.value)}
              aria-label="Filter by course"
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 outline-none focus:border-blue-500 sm:w-48 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="">All courses</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setCourseFilter("");
                }}
                className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-5 py-2.5 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
          <span>
            Showing {filteredStudents.length} of {students.length} students
          </span>
        </div>

        {loading ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[0, 1, 2, 3].map((row) => (
              <div
                key={row}
                className="flex animate-pulse items-center gap-4 px-5 py-4"
              >
                <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-40 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-64 rounded bg-slate-100 dark:bg-slate-800/60" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {hasActiveFilters
                ? "No students match these filters"
                : "No students enrolled yet"}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {hasActiveFilters
                ? "Clear search or filter options to view the full roster."
                : "Use Enroll Student to create the first record."}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile & tablet cards */}
            <div className="divide-y divide-slate-100 lg:hidden dark:divide-slate-800">
              {filteredStudents.map((student) => (
                <article key={student.id} className="space-y-3.5 p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-black text-white dark:bg-blue-600">
                        {(student.user.name || "S").charAt(0).toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {student.user.name || "Unnamed Student"}
                        </h3>
                        <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                          {student.studentCode || "No ID"}
                        </p>
                      </div>
                    </div>

                    <StatusBadge status={student.user.status} />
                  </div>

                  <dl className="grid grid-cols-1 gap-2 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-2 dark:bg-slate-800/50">
                    <div>
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Contact
                      </dt>
                      <dd className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                        {student.user.mobile}
                      </dd>
                      {student.user.email && (
                        <dd className="truncate text-slate-500 dark:text-slate-400">
                          {student.user.email}
                        </dd>
                      )}
                    </div>

                    <div>
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Academics
                      </dt>
                      <dd className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                        {[student.user.className, student.board, student.stream]
                          .filter(Boolean)
                          .join(" • ") || "-"}
                      </dd>
                      {student.user.examGoal && (
                        <dd className="text-slate-500 dark:text-slate-400">
                          {student.user.examGoal}
                        </dd>
                      )}
                    </div>

                    {student.fatherName && (
                      <div className="sm:col-span-2">
                        <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Parent
                        </dt>
                        <dd className="mt-0.5 text-slate-700 dark:text-slate-300">
                          {student.fatherName}
                          {student.fatherMobile
                            ? ` • ${student.fatherMobile}`
                            : ""}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {student.enrollments.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {student.enrollments.map((enrollment) => (
                        <span
                          key={enrollment.id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <span>{enrollment.batch.course.name}</span>
                          <span className="text-slate-400">/</span>
                          <span className="text-slate-500 dark:text-slate-400">
                            {enrollment.batch.name}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => startEditing(student)}
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                    >
                      Edit
                    </button>

                    {student.user.status === "ACTIVE" && (
                      <button
                        type="button"
                        onClick={() => handleDeleteStudent(student)}
                        disabled={deletingStudentId === student.id}
                        className="flex-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                      >
                        {deletingStudentId === student.id
                          ? "Deactivating..."
                          : "Deactivate"}
                      </button>
                    )}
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
                    <th className="px-3 py-3">Contact &amp; Parent</th>
                    <th className="px-3 py-3">Academics</th>
                    <th className="px-3 py-3">Enrollments</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
                  {filteredStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="align-top transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-4 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-black text-white dark:bg-blue-600">
                            {(student.user.name || "S")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white">
                              {student.user.name || "Unnamed Student"}
                            </p>
                            <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                              {student.studentCode || "-"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4 text-xs">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          {student.user.mobile}
                        </p>
                        {student.user.email && (
                          <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                            {student.user.email}
                          </p>
                        )}
                        {student.fatherName && (
                          <p className="mt-1.5 text-slate-500 dark:text-slate-400">
                            Parent: {student.fatherName}
                            {student.fatherMobile
                              ? ` (${student.fatherMobile})`
                              : ""}
                          </p>
                        )}
                      </td>

                      <td className="px-3 py-4 text-xs">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          {[
                            student.user.className,
                            student.board,
                            student.stream,
                          ]
                            .filter(Boolean)
                            .join(" • ") || "-"}
                        </p>
                        {student.user.examGoal && (
                          <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                            {student.user.examGoal}
                          </p>
                        )}
                        {student.schoolName && (
                          <p className="mt-0.5 max-w-[220px] truncate text-slate-400">
                            {student.schoolName}
                          </p>
                        )}
                      </td>

                      <td className="px-3 py-4">
                        {student.enrollments.length === 0 ? (
                          <span className="text-xs text-slate-400">
                            Unassigned
                          </span>
                        ) : (
                          <div className="space-y-1.5">
                            {student.enrollments.map((enrollment) => (
                              <div
                                key={enrollment.id}
                                className="rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-800/60"
                              >
                                <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                  {enrollment.batch.course.name}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {enrollment.batch.name}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-4">
                        <StatusBadge status={student.user.status} />
                      </td>

                      <td className="py-4 pl-3 pr-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditing(student)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            Edit
                          </button>

                          {student.user.status === "ACTIVE" && (
                            <button
                              type="button"
                              onClick={() => handleDeleteStudent(student)}
                              disabled={deletingStudentId === student.id}
                              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                            >
                              {deletingStudentId === student.id
                                ? "..."
                                : "Deactivate"}
                            </button>
                          )}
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

      {/* Edit modal */}
      {editingStudent && (
        <StudentModal
          title="Edit Student"
          subtitle="Update personal, academic, and parent records. Login password and batch enrollments stay unchanged."
          onClose={closeEditForm}
          saving={saving}
        >
          <form
            onSubmit={handleEditSubmit}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
              <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 dark:border-blue-900/60 dark:bg-blue-950/40">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  Student ID
                </span>
                <span className="font-mono text-sm font-black text-blue-950 dark:text-blue-100">
                  {editingStudent.studentCode || editingStudent.id}
                </span>
              </div>

              <EnrollmentSections
                mode="edit"
                form={form}
                courses={courses}
                availableBatches={availableBatches}
                todayIso={todayIso}
                updateField={updateField}
              />
            </div>

            <ModalFooter
              saving={saving}
              onCancel={closeEditForm}
              submitLabel={saving ? "Saving..." : "Save Changes"}
            />
          </form>
        </StudentModal>
      )}

      {/* Add modal */}
      {showAdd && (
        <StudentModal
          title="Enroll Student"
          subtitle="Create login credentials and record personal, education, and parent details."
          onClose={closeAddForm}
          saving={saving}
        >
          <form
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
              <EnrollmentSections
                mode="add"
                form={form}
                courses={courses}
                availableBatches={availableBatches}
                todayIso={todayIso}
                updateField={updateField}
              />

              {form.courseId && form.batchId && (
                <div className="rounded-xl border border-blue-100 bg-blue-50/80 p-4 dark:border-blue-900/60 dark:bg-blue-950/40">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                    Enrollment Summary
                  </p>
                  <p className="mt-1 text-sm font-bold text-blue-950 dark:text-blue-100">
                    {courses.find((course) => course.id === form.courseId)
                      ?.name}
                  </p>
                  <p className="mt-0.5 text-xs text-blue-700 dark:text-blue-300">
                    {
                      availableBatches.find(
                        (batch) => batch.id === form.batchId
                      )?.name
                    }
                  </p>
                </div>
              )}
            </div>

            <ModalFooter
              saving={saving}
              onCancel={closeAddForm}
              submitLabel={saving ? "Enrolling..." : "Enroll Student"}
            />
          </form>
        </StudentModal>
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
  value: number;
  tone?: "slate" | "emerald" | "blue" | "amber";
}) {
  const accent = {
    slate: "text-slate-900 dark:text-white",
    emerald: "text-emerald-700 dark:text-emerald-400",
    blue: "text-blue-700 dark:text-blue-400",
    amber: "text-amber-700 dark:text-amber-400",
  }[tone];

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className={`mt-1.5 text-2xl font-black tabular-nums ${accent}`}>
        {value}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const active = status === "ACTIVE";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
        active
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
          : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-amber-500"
        }`}
      />
      {status}
    </span>
  );
}

function StudentModal({
  title,
  subtitle,
  onClose,
  saving,
  children,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  saving: boolean;
  children: ReactNode;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="flex h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-2xl dark:bg-slate-900">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-4 py-4 sm:px-6 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            ×
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

function ModalFooter({
  saving,
  onCancel,
  submitLabel,
}: {
  saving: boolean;
  onCancel: () => void;
  submitLabel: string;
}) {
  return (
    <div className="flex shrink-0 flex-col-reverse gap-2.5 border-t border-slate-100 bg-white px-4 py-3.5 sm:flex-row sm:justify-end sm:px-6 dark:border-slate-800 dark:bg-slate-900">
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="h-10 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
      >
        Cancel
      </button>

      <button
        type="submit"
        disabled={saving}
        className="h-10 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitLabel}
      </button>
    </div>
  );
}

function EnrollmentSections({
  mode,
  form,
  courses,
  availableBatches,
  todayIso,
  updateField,
}: {
  mode: "add" | "edit";
  form: FormState;
  courses: Course[];
  availableBatches: Batch[];
  todayIso: string;
  updateField: (field: keyof FormState, value: string) => void;
}) {
  return (
    <>
      <FormSection
        title="Account & Enrollment"
        subtitle="Primary login identity and centre assignment."
      >
        <Field label="Student Name *">
          <input
            required
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="Full name"
            className={fieldControlClass}
            autoComplete="name"
          />
        </Field>

        <Field label="Student Mobile *">
          <input
            required
            value={form.mobile}
            onChange={(event) =>
              updateField("mobile", cleanPhone(event.target.value))
            }
            placeholder="10 digit mobile"
            className={fieldControlClass}
            inputMode="numeric"
            autoComplete="tel"
          />
        </Field>

        <Field label="Student Email *">
          <input
            required
            type="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            placeholder="student@email.com"
            className={fieldControlClass}
            autoComplete="email"
          />
        </Field>

        {mode === "add" && (
          <Field label="Student Password *">
            <input
              type="password"
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              placeholder="Minimum 8 characters"
              className={fieldControlClass}
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
            />
            <p className="mt-1.5 text-[11px] text-slate-400">
              Give this password to the student for their first login.
            </p>
          </Field>
        )}

        {mode === "add" && (
          <>
            <Field label="Course *">
              <select
                value={form.courseId}
                onChange={(event) => {
                  updateField("courseId", event.target.value);
                  updateField("batchId", "");
                }}
                className={fieldControlClass}
              >
                <option value="">Select Course</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Batch *">
              <select
                value={form.batchId}
                onChange={(event) => updateField("batchId", event.target.value)}
                disabled={!form.courseId}
                className={fieldControlClass}
              >
                <option value="">
                  {!form.courseId
                    ? "Select course first"
                    : availableBatches.length === 0
                      ? "No active batches"
                      : "Select Batch"}
                </option>
                {availableBatches.map((batch) => (
                  <option key={batch.id} value={batch.id}>
                    {batch.name}
                  </option>
                ))}
              </select>
            </Field>
          </>
        )}

        <Field label="Centre ID">
          <input
            value={form.centreId}
            onChange={(event) => updateField("centreId", event.target.value)}
            placeholder="Optional centre ID"
            className={fieldControlClass}
          />
        </Field>
      </FormSection>

      <FormSection
        title="Personal Details"
        subtitle="Demographics, backup contact, and residential address."
      >
        <Field label="Gender">
          <select
            value={form.gender}
            onChange={(event) => updateField("gender", event.target.value)}
            className={fieldControlClass}
          >
            <option value="">Select</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>
        </Field>

        <Field label="Date of Birth">
          <input
            type="date"
            value={form.dateOfBirth}
            max={todayIso}
            onChange={(event) => updateField("dateOfBirth", event.target.value)}
            className={fieldControlClass}
          />
        </Field>

        <Field label="Blood Group">
          <select
            value={form.bloodGroup}
            onChange={(event) => updateField("bloodGroup", event.target.value)}
            className={fieldControlClass}
          >
            <option value="">Select</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
          </select>
        </Field>

        <Field label="Alternate Mobile">
          <input
            value={form.alternateMobile}
            onChange={(event) =>
              updateField("alternateMobile", cleanPhone(event.target.value))
            }
            placeholder="Backup contact number"
            className={fieldControlClass}
            inputMode="numeric"
          />
        </Field>

        <div className="sm:col-span-2">
          <Field label="Residential Address">
            <textarea
              rows={2}
              value={form.address}
              onChange={(event) => updateField("address", event.target.value)}
              placeholder="Flat/building, street, landmark"
              className={fieldControlClass}
            />
          </Field>
        </div>

        <Field label="City">
          <input
            value={form.city}
            onChange={(event) => updateField("city", event.target.value)}
            placeholder="City"
            className={fieldControlClass}
          />
        </Field>

        <Field label="State">
          <input
            value={form.state}
            onChange={(event) => updateField("state", event.target.value)}
            placeholder="Maharashtra"
            className={fieldControlClass}
          />
        </Field>

        <Field label="PIN Code">
          <input
            value={form.pincode}
            onChange={(event) =>
              updateField(
                "pincode",
                event.target.value.replace(/\D/g, "").slice(0, 6)
              )
            }
            placeholder="6-digit PIN"
            className={fieldControlClass}
            inputMode="numeric"
          />
        </Field>
      </FormSection>

      <FormSection
        title="Education Details"
        subtitle="Current class, board, school or junior college, and target exam."
      >
        <Field label="Class">
          <input
            value={form.className}
            onChange={(event) => updateField("className", event.target.value)}
            placeholder="Class 11"
            className={fieldControlClass}
          />
        </Field>

        <Field label="Exam Goal">
          <input
            value={form.examGoal}
            onChange={(event) => updateField("examGoal", event.target.value)}
            placeholder="JEE / NEET / MHT-CET 2028"
            className={fieldControlClass}
          />
        </Field>

        <Field label="Board">
          <select
            value={form.board}
            onChange={(event) => updateField("board", event.target.value)}
            className={fieldControlClass}
          >
            <option value="">Select</option>
            <option value="CBSE">CBSE</option>
            <option value="HSC">Maharashtra HSC</option>
            <option value="SSC">Maharashtra SSC</option>
            <option value="ICSE">ICSE / ISC</option>
            <option value="OTHER">Other</option>
          </select>
        </Field>

        <Field label="Stream">
          <select
            value={form.stream}
            onChange={(event) => updateField("stream", event.target.value)}
            className={fieldControlClass}
          >
            <option value="">Select</option>
            <option value="PCM">PCM</option>
            <option value="PCB">PCB</option>
            <option value="PCMB">PCMB</option>
            <option value="FOUNDATION">Foundation</option>
            <option value="OTHER">Other</option>
          </select>
        </Field>

        <Field label="School / Junior College">
          <input
            value={form.schoolName}
            onChange={(event) => updateField("schoolName", event.target.value)}
            placeholder="School or college name"
            className={fieldControlClass}
          />
        </Field>

        <Field label="Medium">
          <select
            value={form.medium}
            onChange={(event) => updateField("medium", event.target.value)}
            className={fieldControlClass}
          >
            <option value="">Select</option>
            <option value="ENGLISH">English</option>
            <option value="SEMI_ENGLISH">Semi-English</option>
            <option value="MARATHI">Marathi</option>
            <option value="HINDI">Hindi</option>
          </select>
        </Field>

        <Field label="Last Exam Score / %">
          <input
            value={form.previousScore}
            onChange={(event) =>
              updateField("previousScore", event.target.value)
            }
            placeholder="e.g. 91.4% in Class 10"
            className={fieldControlClass}
          />
        </Field>
      </FormSection>

      <FormSection
        title="Parental / Guardian Details"
        subtitle="Contacts for attendance alerts, test reports, and fee updates."
      >
        <Field label="Father's Name">
          <input
            value={form.fatherName}
            onChange={(event) => updateField("fatherName", event.target.value)}
            placeholder="Full name"
            className={fieldControlClass}
          />
        </Field>

        <Field label="Father's Mobile">
          <input
            value={form.fatherMobile}
            onChange={(event) =>
              updateField("fatherMobile", cleanPhone(event.target.value))
            }
            placeholder="10 digit mobile"
            className={fieldControlClass}
            inputMode="numeric"
          />
        </Field>

        <Field label="Father's Occupation">
          <input
            value={form.fatherOccupation}
            onChange={(event) =>
              updateField("fatherOccupation", event.target.value)
            }
            placeholder="Optional"
            className={fieldControlClass}
          />
        </Field>

        <Field label="Parent Email">
          <input
            type="email"
            value={form.parentEmail}
            onChange={(event) => updateField("parentEmail", event.target.value)}
            placeholder="parent@email.com"
            className={fieldControlClass}
          />
        </Field>

        <Field label="Mother's Name">
          <input
            value={form.motherName}
            onChange={(event) => updateField("motherName", event.target.value)}
            placeholder="Full name"
            className={fieldControlClass}
          />
        </Field>

        <Field label="Mother's Mobile">
          <input
            value={form.motherMobile}
            onChange={(event) =>
              updateField("motherMobile", cleanPhone(event.target.value))
            }
            placeholder="10 digit mobile"
            className={fieldControlClass}
            inputMode="numeric"
          />
        </Field>

        <Field label="Guardian Name">
          <input
            value={form.guardianName}
            onChange={(event) =>
              updateField("guardianName", event.target.value)
            }
            placeholder="If not living with parents"
            className={fieldControlClass}
          />
        </Field>

        <Field label="Guardian Relation">
          <input
            value={form.guardianRelation}
            onChange={(event) =>
              updateField("guardianRelation", event.target.value)
            }
            placeholder="e.g. Uncle, Elder Sister"
            className={fieldControlClass}
          />
        </Field>

        <Field label="Guardian Mobile">
          <input
            value={form.guardianMobile}
            onChange={(event) =>
              updateField("guardianMobile", cleanPhone(event.target.value))
            }
            placeholder="10 digit mobile"
            className={fieldControlClass}
            inputMode="numeric"
          />
        </Field>
      </FormSection>
    </>
  );
}

function FormSection({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-800/40">
      <div className="mb-4 border-b border-slate-200/80 pb-3 dark:border-slate-700/70">
        <h3 className="text-sm font-black text-slate-900 dark:text-white">
          {title}
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
        {label}
      </label>
      {children}
    </div>
  );
}

function Credential({
  label,
  value,
  secret = false,
}: {
  label: string;
  value: string;
  secret?: boolean;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p
        className={`mt-1 break-all text-sm font-bold text-slate-900 dark:text-white ${
          secret ? "font-mono" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}