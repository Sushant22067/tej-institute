"use client";

import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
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
  // Account & Enrollment
  name: string;
  mobile: string;
  email: string;
  password: string;
  centreId: string;
  courseId: string;
  batchId: string;

  // Personal
  gender: string;
  dateOfBirth: string;
  bloodGroup: string;
  alternateMobile: string;
  address: string;
  city: string;
  state: string;
  pincode: string;

  // Education
  className: string;
  examGoal: string;
  board: string;
  stream: string;
  schoolName: string;
  medium: string;
  previousScore: string;

  // Parental / Guardian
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
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to load students."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return students;
    }

    return students.filter((student) => {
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
  }, [students, search]);

  const availableBatches = useMemo(() => {
    if (!form.courseId) {
      return [];
    }

    return batches.filter((batch) => batch.courseId === form.courseId);
  }, [batches, form.courseId]);

  function updateField(field: keyof FormState, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function resetForm() {
    setForm(initialForm);
  }

  function closeAddForm() {
    if (saving) {
      return;
    }

    setShowAdd(false);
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

    if (!mobile) {
      setError("Mobile number is required.");
      return;
    }

    if (!/^[0-9]{10,15}$/.test(mobile)) {
      setError("Enter a valid mobile number.");
      return;
    }

    if (!email) {
      setError("Student email is required for login.");
      return;
    }

    if (!form.password) {
      setError("Student password is required.");
      return;
    }

    if (form.password.length < 8 || form.password.length > 128) {
      setError("Password must be between 8 and 128 characters.");
      return;
    }

    if (!form.courseId) {
      setError("Please select a course.");
      return;
    }

    if (!form.batchId) {
      setError("Please select a batch.");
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
        headers: {
          "Content-Type": "application/json",
        },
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
        setSuccess("Student account created successfully.");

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
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to create student."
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
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to update student."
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
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to deactivate student."
      );
    } finally {
      setDeletingStudentId(null);
    }
  }

  function copyCredentials() {
    if (!createdCredentials) {
      return;
    }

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
      .then(() => {
        setSuccess("Student login credentials copied.");
      })
      .catch(() => {
        setError("Unable to copy credentials. Please copy them manually.");
      });
  }

  return (
    <div className="min-h-full bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Student Management
            </p>

            <h1 className="mt-1 text-3xl font-black text-slate-900">
              Students
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Enroll students with personal, education, and parent details.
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
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
          >
            + Add Student
          </button>
        </div>

        {/* ALERTS */}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {success}
          </div>
        )}

        {/* CREATED CREDENTIALS */}

        {createdCredentials && (
          <section className="mb-6 overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm">
            <div className="border-b border-blue-100 bg-blue-50 px-5 py-4">
              <h2 className="font-black text-blue-900">
                Student Login Credentials
              </h2>

              <p className="mt-1 text-xs text-blue-700">
                Give these credentials to the student. The password is shown
                here only because it was just created.
              </p>
            </div>

            <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
              <Credential label="Student" value={createdCredentials.name} />
              <Credential
                label="Student ID"
                value={createdCredentials.studentCode || "-"}
              />
              <Credential
                label="Email"
                value={createdCredentials.email || "-"}
              />
              <Credential label="Mobile" value={createdCredentials.mobile} />
              <Credential
                label="Password"
                value={createdCredentials.password}
                secret
              />
              <Credential label="Course" value={createdCredentials.course} />
              <Credential label="Batch" value={createdCredentials.batch} />
            </div>

            <div className="flex flex-wrap gap-3 border-t border-slate-100 px-5 py-4">
              <button
                type="button"
                onClick={copyCredentials}
                className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-black text-white hover:bg-slate-800"
              >
                Copy Login Credentials
              </button>

              <a
                href="/login/student"
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-black text-slate-700 hover:bg-slate-50"
              >
                Open Student Login
              </a>
            </div>
          </section>
        )}

        {/* SEARCH */}

        <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by student, parent, school, email, mobile, ID, course or batch..."
            className="min-h-11 w-full rounded-xl border border-slate-200 px-4 text-sm font-medium outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </section>

        {/* STUDENT LIST */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <p className="text-sm font-black text-slate-900">
              {filteredStudents.length} Students
            </p>
          </div>

          {loading ? (
            <div className="px-5 py-16 text-center text-sm font-medium text-slate-400">
              Loading students...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <p className="text-sm font-black text-slate-700">
                No students found
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Add your first student using the button above.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredStudents.map((student) => (
                <div
                  key={student.id}
                  className="p-5 transition hover:bg-slate-50"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-black text-white">
                      {(student.user.name || "S").charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-black text-slate-900">
                          {student.user.name || "Unnamed Student"}
                        </h3>

                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-emerald-700">
                          {student.user.status}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span>
                          ID:{" "}
                          <strong className="text-slate-700">
                            {student.studentCode || "-"}
                          </strong>
                        </span>

                        <span>{student.user.mobile}</span>

                        {student.user.email && <span>{student.user.email}</span>}

                        {(student.user.className || student.board) && (
                          <span>
                            {[student.user.className, student.board]
                              .filter(Boolean)
                              .join(" • ")}
                          </span>
                        )}

                        {student.fatherName && (
                          <span>
                            Parent: {student.fatherName}
                            {student.fatherMobile
                              ? ` (${student.fatherMobile})`
                              : ""}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="w-full lg:w-80">
                      {student.enrollments.length === 0 ? (
                        <span className="text-xs font-medium text-slate-400">
                          No active enrollment
                        </span>
                      ) : (
                        <div className="space-y-2">
                          {student.enrollments.map((enrollment) => (
                            <div
                              key={enrollment.id}
                              className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2"
                            >
                              <p className="text-xs font-black text-slate-800">
                                {enrollment.batch.course.name}
                              </p>

                              <p className="mt-0.5 text-[11px] text-slate-500">
                                {enrollment.batch.name}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2 lg:flex-col">
                      <button
                        type="button"
                        onClick={() => startEditing(student)}
                        className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                      >
                        Edit
                      </button>

                      {student.user.status === "ACTIVE" ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteStudent(student)}
                          disabled={deletingStudentId === student.id}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                        >
                          {deletingStudentId === student.id
                            ? "Deactivating..."
                            : "Deactivate"}
                        </button>
                      ) : (
                        <span className="rounded-lg bg-amber-50 px-3 py-2 text-center text-xs font-bold text-amber-700">
                          Account inactive
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* EDIT STUDENT MODAL */}

      {editingStudent && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-slate-950/60 p-4">
          <div className="flex min-h-full items-center justify-center">
            <div className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    Edit Student
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Update personal, education, and parent details. Password and
                    enrollment stay unchanged.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setEditingStudent(null);
                    resetForm();
                  }}
                  className="rounded-lg px-3 py-2 text-xl text-slate-400 hover:bg-slate-100 disabled:opacity-50"
                  aria-label="Close edit student form"
                >
                  ×
                </button>
              </div>

              <form
                onSubmit={handleEditSubmit}
                className="max-h-[82vh] space-y-6 overflow-y-auto p-5"
              >
                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-blue-600">
                    Student ID
                  </p>
                  <p className="mt-1 font-bold text-blue-950">
                    {editingStudent.studentCode || editingStudent.id}
                  </p>
                </div>

                <EnrollmentSections
                  mode="edit"
                  form={form}
                  courses={courses}
                  availableBatches={availableBatches}
                  todayIso={todayIso}
                  updateField={updateField}
                />

                <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setEditingStudent(null);
                      resetForm();
                    }}
                    className="rounded-xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-black text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {saving ? "Saving Changes..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ADD STUDENT MODAL */}

      {showAdd && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/50 p-4">
          <div className="flex min-h-full items-center justify-center">
            <div className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    Enroll Student
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Create login credentials and record personal, education, and
                    parent details.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeAddForm}
                  className="rounded-lg px-3 py-2 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close add student form"
                >
                  ×
                </button>
              </div>

              <form
                onSubmit={handleSubmit}
                className="max-h-[82vh] space-y-6 overflow-y-auto p-5"
              >
                <EnrollmentSections
                  mode="add"
                  form={form}
                  courses={courses}
                  availableBatches={availableBatches}
                  todayIso={todayIso}
                  updateField={updateField}
                />

                {form.courseId && form.batchId && (
                  <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                    <p className="text-[10px] font-black uppercase tracking-wider text-blue-600">
                      Enrollment Summary
                    </p>

                    <p className="mt-1 text-sm font-black text-blue-950">
                      {courses.find((course) => course.id === form.courseId)
                        ?.name}
                    </p>

                    <p className="mt-1 text-xs text-blue-700">
                      {
                        availableBatches.find(
                          (batch) => batch.id === form.batchId
                        )?.name
                      }
                    </p>
                  </div>
                )}

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={closeAddForm}
                    disabled={saving}
                    className="rounded-xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-black text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Enrolling Student..." : "Enroll Student"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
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
            className="input"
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
            className="input"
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
            className="input"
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
              className="input"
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
                className="input"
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
                className="input disabled:bg-slate-100 disabled:text-slate-400"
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
            className="input"
          />
        </Field>
      </FormSection>

      <FormSection
        title="Personal Details"
        subtitle="Demographics, emergency contact, and residential address."
      >
        <Field label="Gender">
          <select
            value={form.gender}
            onChange={(event) => updateField("gender", event.target.value)}
            className="input"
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
            className="input"
          />
        </Field>

        <Field label="Blood Group">
          <select
            value={form.bloodGroup}
            onChange={(event) => updateField("bloodGroup", event.target.value)}
            className="input"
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
            className="input"
            inputMode="numeric"
          />
        </Field>

        <div className="md:col-span-2">
          <Field label="Residential Address">
            <textarea
              rows={2}
              value={form.address}
              onChange={(event) => updateField("address", event.target.value)}
              placeholder="Flat/building, street, landmark"
              className="input"
            />
          </Field>
        </div>

        <Field label="City">
          <input
            value={form.city}
            onChange={(event) => updateField("city", event.target.value)}
            placeholder="City"
            className="input"
          />
        </Field>

        <Field label="State">
          <input
            value={form.state}
            onChange={(event) => updateField("state", event.target.value)}
            placeholder="Maharashtra"
            className="input"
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
            className="input"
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
            className="input"
          />
        </Field>

        <Field label="Exam Goal">
          <input
            value={form.examGoal}
            onChange={(event) => updateField("examGoal", event.target.value)}
            placeholder="JEE / NEET / MHT-CET 2028"
            className="input"
          />
        </Field>

        <Field label="Board">
          <select
            value={form.board}
            onChange={(event) => updateField("board", event.target.value)}
            className="input"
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
            className="input"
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
            className="input"
          />
        </Field>

        <Field label="Medium">
          <select
            value={form.medium}
            onChange={(event) => updateField("medium", event.target.value)}
            className="input"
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
            className="input"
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
            className="input"
          />
        </Field>

        <Field label="Father's Mobile">
          <input
            value={form.fatherMobile}
            onChange={(event) =>
              updateField("fatherMobile", cleanPhone(event.target.value))
            }
            placeholder="10 digit mobile"
            className="input"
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
            className="input"
          />
        </Field>

        <Field label="Parent Email">
          <input
            type="email"
            value={form.parentEmail}
            onChange={(event) => updateField("parentEmail", event.target.value)}
            placeholder="parent@email.com"
            className="input"
          />
        </Field>

        <Field label="Mother's Name">
          <input
            value={form.motherName}
            onChange={(event) => updateField("motherName", event.target.value)}
            placeholder="Full name"
            className="input"
          />
        </Field>

        <Field label="Mother's Mobile">
          <input
            value={form.motherMobile}
            onChange={(event) =>
              updateField("motherMobile", cleanPhone(event.target.value))
            }
            placeholder="10 digit mobile"
            className="input"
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
            className="input"
          />
        </Field>

        <Field label="Guardian Relation">
          <input
            value={form.guardianRelation}
            onChange={(event) =>
              updateField("guardianRelation", event.target.value)
            }
            placeholder="e.g. Uncle, Elder Sister"
            className="input"
          />
        </Field>

        <Field label="Guardian Mobile">
          <input
            value={form.guardianMobile}
            onChange={(event) =>
              updateField("guardianMobile", cleanPhone(event.target.value))
            }
            placeholder="10 digit mobile"
            className="input"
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
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
      <div className="mb-4 border-b border-slate-200/80 pb-3">
        <h3 className="text-sm font-black text-slate-900">{title}</h3>
        <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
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
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p
        className={`mt-1 break-all text-sm font-black text-slate-900 ${
          secret ? "font-mono" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}