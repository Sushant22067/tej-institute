
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type StaffStatus = "ACTIVE" | "INACTIVE" | "BLOCKED";

type AdminStudent = {
  id: string;
  studentCode: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    mobile: string;
    email: string | null;
    status: StaffStatus;
    className: string | null;
    examGoal: string | null;
    city: string | null;
  };
  enrollments: {
    status: string;
    joinedAt: string;
    batch: { id: string; name: string; course: { id: string; name: string } };
  }[];
};

type AdminBatch = {
  id: string;
  name: string;
  active: boolean;
  startDate: string | null;
  endDate: string | null;
  course: { id: string; name: string };
  enrollments: {
    id: string;
    status: string;
    joinedAt: string;
    student: {
      studentCode: string | null;
      user: { id: string; name: string | null; mobile: string; email: string | null; status: string };
    };
  }[];
};

type AdminResource = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  accessLevel: string;
  active: boolean;
  createdAt: string;
  fileName: string | null;
  url: string | null;
  course: { id: string; name: string };
  chapter: { id: string; title: string; subject: { id: string; name: string } };
};

type Staff = {
  id: string;
  name: string | null;
  mobile: string;
  email: string | null;
  role: string;
  status: StaffStatus;
  createdAt: string;
  facultyProfile?: {
    employeeCode: string | null;
    designation: string | null;
    bio: string | null;
    courses?: { course: { id: string; name: string } }[];
  } | null;
};

type StaffForm = {
  name: string;
  mobile: string;
  email: string;
  password: string;
  employeeCode: string;
  designation: string;
  bio: string;
  status: StaffStatus;
};

const EMPTY_FORM: StaffForm = {
  name: "",
  mobile: "",
  email: "",
  password: "",
  employeeCode: "",
  designation: "",
  bio: "",
  status: "ACTIVE",
};

export default function AdminDashboardPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [students, setStudents] = useState<AdminStudent[]>([]);
  const [batches, setBatches] = useState<AdminBatch[]>([]);
  const [resources, setResources] = useState<AdminResource[]>([]);
  const [stats, setStats] = useState({
    totalStaff: 0,
    activeStaff: 0,
    inactiveStaff: 0,
    totalStudents: 0,
    totalBatches: 0,
    totalCourses: 0,
    totalResources: 0,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Staff | null>(null);
  const [form, setForm] = useState<StaffForm>(EMPTY_FORM);
  const [initialPassword, setInitialPassword] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/staff", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load admin dashboard."
        );
      }

      setStaff(data.staff ?? []);
      setStudents(data.students ?? []);
      setBatches(data.batches ?? []);
      setResources(data.resources ?? []);
      setStats({
        totalStaff: data.stats?.totalStaff ?? 0,
        activeStaff: data.stats?.activeStaff ?? 0,
        inactiveStaff: data.stats?.inactiveStaff ?? 0,
        totalStudents: data.stats?.totalStudents ?? 0,
        totalBatches: data.stats?.totalBatches ?? 0,
        totalCourses: data.stats?.totalCourses ?? 0,
        totalResources: data.stats?.totalResources ?? 0,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setInitialPassword("");
    setNotice("");
    setError("");
    setModalOpen(true);
  }

  function openEdit(person: Staff) {
    setEditing(person);
    setInitialPassword("");
    setNotice("");
    setError("");

    setForm({
      name: person.name ?? "",
      mobile: person.mobile,
      email: person.email ?? "",
      password: "",
      employeeCode: person.facultyProfile?.employeeCode ?? "",
      designation: person.facultyProfile?.designation ?? "",
      bio: person.facultyProfile?.bio ?? "",
      status: person.status,
    });

    setModalOpen(true);
  }

  function updateField<K extends keyof StaffForm>(
    key: K,
    value: StaffForm[K]
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function saveStaff(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    setInitialPassword("");

    try {
      const payload = {
        name: form.name.trim(),
        mobile: form.mobile.trim(),
        email: form.email.trim(),
        employeeCode: form.employeeCode.trim(),
        designation: form.designation.trim(),
        bio: form.bio.trim(),
        ...(form.password ? { password: form.password } : {}),
        ...(editing ? { userId: editing.id, status: form.status } : {}),
      };

      const response = await fetch("/api/admin/staff", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save staff account.");
      }

      setNotice(data.message || "Staff account saved.");

      if (!editing && data.initialPassword) {
        setInitialPassword(data.initialPassword);
      } else {
        setModalOpen(false);
      }

      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save staff account."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deactivateStaff(person: Staff) {
    const confirmed = window.confirm(
      `Deactivate ${person.name || person.mobile}? They will lose access if session checks enforce account status.`
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/admin/staff?userId=${encodeURIComponent(person.id)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to deactivate staff.");
      }

      setNotice(data.message || "Staff deactivated.");
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to deactivate staff."
      );
    }
  }

  const filteredStaff = staff.filter((person) => {
    const term = search.toLowerCase();

    const matchesSearch = [
      person.name ?? "",
      person.mobile,
      person.email ?? "",
      person.facultyProfile?.employeeCode ?? "",
      person.facultyProfile?.designation ?? "",
    ].some((value) => value.toLowerCase().includes(term));

    const matchesStatus =
      filter === "ALL" || person.status === filter;

    return matchesSearch && matchesStatus;
  });

  const cards = [
    {
      label: "Total Staff",
      value: stats.totalStaff,
      detail: "Registered faculty accounts",
      icon: "👥",
      color: "border-t-blue-500",
    },
    {
      label: "Active Staff",
      value: stats.activeStaff,
      detail: "Accounts marked active",
      icon: "✓",
      color: "border-t-emerald-500",
    },
    {
      label: "Inactive / Blocked",
      value: stats.inactiveStaff,
      detail: "Accounts without active status",
      icon: "⊘",
      color: "border-t-rose-500",
    },
    {
      label: "Total Students",
      value: stats.totalStudents,
      detail: "Student user accounts",
      icon: "🎓",
      color: "border-t-violet-500",
    },
    {
      label: "Batches",
      value: stats.totalBatches,
      detail: "All institute batches",
      icon: "▤",
      color: "border-t-amber-500",
    },
    {
      label: "Courses",
      value: stats.totalCourses,
      detail: "Courses in the catalogue",
      icon: "📚",
      color: "border-t-cyan-500",
    },
    {
      label: "Resources",
      value: stats.totalResources,
      detail: "Learning resources recorded",
      icon: "📁",
      color: "border-t-fuchsia-500",
    },
  ];

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 flex-col bg-slate-950 p-5 text-white lg:flex">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-xl font-black">
              T
            </span>
            <span>
              <span className="block text-lg font-black">TEJ Institute</span>
              <span className="text-xs text-slate-400">Administration</span>
            </span>
          </Link>

          <div className="mt-10">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
              Workspace
            </p>
            <div className="rounded-xl bg-blue-600/20 px-3 py-3 font-semibold text-blue-300">
              ▦ &nbsp; Overview
            </div>
            <button
              onClick={openCreate}
              className="mt-2 w-full rounded-xl px-3 py-3 text-left text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              ＋ &nbsp; Create Staff
            </button>
            <a href="#staff-list" className="mt-1 block rounded-xl px-3 py-3 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white">
              ♙ &nbsp; Staff Management
            </a>
            <a href="#students-list" className="mt-1 block rounded-xl px-3 py-3 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white">
              🎓 &nbsp; Students
            </a>
            <a href="#batches-list" className="mt-1 block rounded-xl px-3 py-3 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white">
              ▤ &nbsp; Batches
            </a>
            <a href="#resources-list" className="mt-1 block rounded-xl px-3 py-3 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white">
              📁 &nbsp; Resources
            </a>
          </div>

          <div className="mt-auto rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <div className="text-sm font-bold">Administrator</div>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Manage staff accounts and monitor institute operations.
            </p>
            <Link
              href="/"
              className="mt-4 block rounded-lg border border-slate-700 px-3 py-2 text-center text-xs font-semibold hover:bg-slate-800"
            >
              ← Back to Website
            </Link>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-7">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                  TEJ / Administration
                </p>
                <h1 className="mt-1 text-xl font-black sm:text-2xl">
                  Admin Dashboard
                </h1>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => void loadDashboard()}
                  disabled={loading}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold hover:bg-slate-50 disabled:opacity-50"
                >
                  ↻ Refresh
                </button>
                <button
                  onClick={openCreate}
                  className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
                >
                  + Create Staff
                </button>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-7 p-4 sm:p-7">
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-900 p-6 text-white shadow-lg sm:p-9">
              <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[30px] border-white/10" />
              <div className="relative max-w-2xl">
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold">
                  INSTITUTE CONTROL CENTER
                </span>
                <h2 className="mt-5 text-3xl font-black leading-tight sm:text-4xl">
                  Manage your team.
                  <span className="block text-blue-200">
                    Keep everything under control.
                  </span>
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-6 text-blue-100">
                  Create staff accounts, update faculty details, manage access,
                  and get a quick view of your institute.
                </p>
                <button
                  onClick={openCreate}
                  className="mt-6 rounded-xl bg-white px-5 py-3 text-sm font-black text-blue-800 hover:bg-blue-50"
                >
                  + Add New Staff Member
                </button>
              </div>
            </section>

            {error && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
              >
                <span>{error}</span>
                <button
                  onClick={() => setError("")}
                  className="font-bold"
                >
                  Dismiss
                </button>
              </div>
            )}

            {notice && !modalOpen && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
              >
                <span>{notice}</span>
                <button
                  onClick={() => setNotice("")}
                  className="font-bold"
                >
                  Dismiss
                </button>
              </div>
            )}

            <section>
              <div className="mb-4">
                <h2 className="text-lg font-black">Institute Overview</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Live counts from your existing database.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => (
                  <article
                    key={card.label}
                    className={`rounded-2xl border border-slate-200 border-t-4 ${card.color} bg-white p-5 shadow-sm`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          {card.label}
                        </p>
                        <p className="mt-3 text-3xl font-black tabular-nums">
                          {loading ? "—" : card.value.toLocaleString()}
                        </p>
                      </div>
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-xl">
                        {card.icon}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-slate-500">
                      {card.detail}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            <section id="students-list" className="scroll-mt-24">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black">All Students</h2>
                  <p className="mt-1 text-sm text-slate-500">Student profiles, contact information, status, and active batch enrolments.</p>
                </div>
                <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">{students.length} records loaded</span>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead><tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3">Student</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Class / Goal</th><th className="px-4 py-3">Batch enrolments</th><th className="px-4 py-3">Status</th>
                  </tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {!loading && students.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">No student profiles found.</td></tr>}
                    {students.map((student) => (
                      <tr key={student.id} className="hover:bg-slate-50">
                        <td className="px-4 py-4"><p className="font-bold">{student.user.name || "Unnamed student"}</p><p className="mt-1 text-xs text-slate-500">{student.studentCode || "No student code"}</p></td>
                        <td className="px-4 py-4"><p>{student.user.mobile}</p><p className="mt-1 text-xs text-slate-500">{student.user.email || "No email"}</p><p className="mt-1 text-xs text-slate-500">{student.user.city || ""}</p></td>
                        <td className="px-4 py-4"><p>{student.user.className || "—"}</p><p className="mt-1 text-xs text-slate-500">{student.user.examGoal || "No exam goal"}</p></td>
                        <td className="px-4 py-4">{student.enrollments.length ? <div className="space-y-1">{student.enrollments.map((enrollment) => <p key={enrollment.batch.id} className="text-xs"><span className="font-semibold">{enrollment.batch.name}</span><span className="text-slate-500"> · {enrollment.batch.course.name}</span></p>)}</div> : <span className="text-xs text-slate-400">No active batch</span>}</td>
                        <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${student.user.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : student.user.status === "BLOCKED" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>{student.user.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {loading && <p className="p-8 text-center text-sm text-slate-500">Loading students...</p>}
              </div>
            </section>

            <section id="batches-list" className="scroll-mt-24">
              <div className="mb-4">
                <h2 className="text-lg font-black">Batches & Enrolled Students</h2>
                <p className="mt-1 text-sm text-slate-500">Open each batch card to inspect the students enrolled in it.</p>
              </div>
              <div className="grid gap-4 xl:grid-cols-2">
                {batches.map((batch) => (
                  <details key={batch.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <summary className="cursor-pointer list-none">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div><h3 className="font-black">{batch.name}</h3><p className="mt-1 text-sm text-slate-500">{batch.course.name}</p><p className="mt-1 text-xs text-slate-400">{batch.startDate ? new Date(batch.startDate).toLocaleDateString() : "Start date not set"} – {batch.endDate ? new Date(batch.endDate).toLocaleDateString() : "No end date"}</p></div>
                        <div className="text-right"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${batch.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{batch.active ? "ACTIVE" : "INACTIVE"}</span><p className="mt-2 text-xs text-slate-500">{batch.enrollments.length} active enrolments</p></div>
                      </div>
                    </summary>
                    <div className="mt-4 border-t border-slate-100 pt-4">
                      {batch.enrollments.length === 0 ? <p className="text-sm text-slate-500">No active students in this batch.</p> : <div className="space-y-3">{batch.enrollments.map((enrollment) => <div key={enrollment.id} className="flex flex-wrap justify-between gap-2 rounded-xl bg-slate-50 p-3"><div><p className="text-sm font-bold">{enrollment.student.user.name || "Unnamed student"}</p><p className="mt-1 text-xs text-slate-500">{enrollment.student.studentCode || "No student code"} · {enrollment.student.user.mobile}</p><p className="mt-1 text-xs text-slate-500">{enrollment.student.user.email || "No email"}</p></div><span className="h-fit rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">{enrollment.student.user.status}</span></div>)}</div>}
                    </div>
                  </details>
                ))}
                {!loading && batches.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No batches found.</div>}
              </div>
            </section>

            <section id="resources-list" className="scroll-mt-24">
              <div className="mb-4">
                <h2 className="text-lg font-black">Resource Library</h2>
                <p className="mt-1 text-sm text-slate-500">Resources recorded in the database with course, chapter, access level, and storage link details.</p>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead><tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3">Resource</th><th className="px-4 py-3">Course / Chapter</th><th className="px-4 py-3">Type / Access</th><th className="px-4 py-3">Created</th><th className="px-4 py-3">Availability</th><th className="px-4 py-3">File</th>
                  </tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {!loading && resources.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-500">No resources found.</td></tr>}
                    {resources.map((resource) => (
                      <tr key={resource.id} className="hover:bg-slate-50">
                        <td className="px-4 py-4"><p className="font-bold">{resource.title}</p><p className="mt-1 max-w-xs truncate text-xs text-slate-500">{resource.description || resource.fileName || "No description"}</p></td>
                        <td className="px-4 py-4"><p className="font-semibold">{resource.course.name}</p><p className="mt-1 text-xs text-slate-500">{resource.chapter.subject.name} · {resource.chapter.title}</p></td>
                        <td className="px-4 py-4"><p>{resource.type}</p><p className="mt-1 text-xs text-slate-500">{resource.accessLevel}</p></td>
                        <td className="px-4 py-4 text-xs text-slate-500">{new Date(resource.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${resource.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{resource.active ? "ACTIVE" : "INACTIVE"}</span></td>
                        <td className="px-4 py-4">{resource.url ? <a href={resource.url} target="_blank" rel="noreferrer" className="font-bold text-blue-600 hover:underline">Open resource ↗</a> : <span className="text-xs text-slate-400">{resource.fileName || "No direct URL"}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {loading && <p className="p-8 text-center text-sm text-slate-500">Loading resources...</p>}
              </div>
              <p className="mt-3 text-xs text-slate-500">Uploader identity is not currently stored on the Resource model, so this view cannot reliably identify which staff member uploaded each item yet.</p>
            </section>

            <section id="staff-list" className="scroll-mt-24">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black">Staff Management</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Create, edit, and manage existing faculty accounts.
                  </p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                  {filteredStaff.length} staff shown
                </span>
              </div>

              <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-col gap-3 md:flex-row">
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search name, mobile, email or employee code..."
                    className={`${inputClass} flex-1`}
                    aria-label="Search staff"
                  />
                  <select
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    className={`${inputClass} md:w-48`}
                    aria-label="Filter staff by status"
                  >
                    <option value="ALL">All statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="BLOCKED">Blocked</option>
                  </select>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                        <th className="px-3 py-3 font-bold">Staff member</th>
                        <th className="px-3 py-3 font-bold">Contact</th>
                        <th className="px-3 py-3 font-bold">Designation</th>
                        <th className="px-3 py-3 font-bold">Status</th>
                        <th className="px-3 py-3 font-bold">Joined</th>
                        <th className="px-3 py-3 text-right font-bold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {!loading && filteredStaff.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-3 py-12 text-center">
                            <div className="text-2xl">♙</div>
                            <p className="mt-2 font-bold">No staff found</p>
                            <p className="mt-1 text-xs text-slate-500">
                              Try another search or create a staff account.
                            </p>
                          </td>
                        </tr>
                      )}

                      {filteredStaff.map((person) => (
                        <tr key={person.id} className="transition hover:bg-slate-50">
                          <td className="px-3 py-4">
                            <div className="flex items-center gap-3">
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-black text-blue-700">
                                {(person.name || "S").charAt(0).toUpperCase()}
                              </span>
                              <div>
                                <p className="font-bold">
                                  {person.name || "Unnamed staff"}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {person.facultyProfile?.employeeCode || "No employee code"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-4">
                            <p>{person.mobile}</p>
                            <p className="mt-1 text-xs text-slate-500">
                              {person.email || "No email"}
                            </p>
                          </td>
                          <td className="px-3 py-4">
                            <p>{person.facultyProfile?.designation || "Faculty"}</p>
                            {person.facultyProfile?.courses?.length ? (
                              <p className="mt-1 max-w-48 text-xs text-slate-500">
                                {person.facultyProfile.courses.map((item) => item.course.name).join(", ")}
                              </p>
                            ) : (
                              <p className="mt-1 text-xs text-slate-400">No courses assigned</p>
                            )}
                          </td>
                          <td className="px-3 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                                person.status === "ACTIVE"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : person.status === "BLOCKED"
                                    ? "bg-rose-50 text-rose-700"
                                    : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {person.status}
                            </span>
                          </td>
                          <td className="px-3 py-4 text-xs text-slate-500">
                            {new Date(person.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-3 py-4">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => openEdit(person)}
                                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                              >
                                Edit
                              </button>
                              {person.status !== "INACTIVE" && (
                                <button
                                  onClick={() => void deactivateStaff(person)}
                                  className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                                >
                                  Disable
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {loading && (
                    <div className="py-12 text-center text-sm text-slate-500">
                      Loading staff records...
                    </div>
                  )}
                </div>
              </div>
            </section>

            <footer className="flex flex-wrap justify-between gap-3 border-t border-slate-200 py-5 text-xs text-slate-500">
              <span>© TEJ Institute · Administration</span>
              <Link href="/" className="font-bold hover:text-blue-600">
                Back to Website →
              </Link>
            </footer>
          </div>
        </section>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setModalOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="staff-form-title"
            className="my-auto w-full max-w-2xl rounded-3xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-100 p-5 sm:p-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  Staff administration
                </p>
                <h2 id="staff-form-title" className="mt-1 text-xl font-black">
                  {editing ? "Edit Staff Account" : "Create Staff Account"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {editing
                    ? "Update staff details and account access."
                    : "Create a faculty login for your institute."}
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                disabled={saving}
                aria-label="Close form"
                className="rounded-xl px-3 py-2 text-xl text-slate-500 hover:bg-slate-100"
              >
                ×
              </button>
            </div>

            <form onSubmit={saveStaff} className="space-y-5 p-5 sm:p-6">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              {notice && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                  {notice}
                </div>
              )}

              {initialPassword && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                  <p className="font-bold text-blue-900">
                    Staff account created
                  </p>
                  <p className="mt-1 text-xs text-blue-800">
                    Share these initial credentials securely. This password is
                    shown only in this creation response.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <code className="rounded-lg bg-white px-3 py-2 text-sm text-slate-900">
                      {initialPassword}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(initialPassword);
                      }}
                      className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-bold text-blue-800"
                    >
                      Copy password
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setModalOpen(false);
                      setInitialPassword("");
                      setNotice("");
                    }}
                    className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800"
                  >
                    Done
                  </button>
                </div>
              )}

              {!initialPassword && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-bold">
                        Full name *
                      </span>
                      <input
                        required
                        value={form.name}
                        onChange={(event) => updateField("name", event.target.value)}
                        className={inputClass}
                        placeholder="Staff member name"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-bold">
                        Mobile number *
                      </span>
                      <input
                        required
                        inputMode="numeric"
                        pattern="[0-9]{10,15}"
                        value={form.mobile}
                        onChange={(event) => updateField("mobile", event.target.value)}
                        className={inputClass}
                        placeholder="10-digit mobile number"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-bold">
                        Email address
                      </span>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(event) => updateField("email", event.target.value)}
                        className={inputClass}
                        placeholder="staff@example.com"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-bold">
                        Employee code
                      </span>
                      <input
                        value={form.employeeCode}
                        onChange={(event) => updateField("employeeCode", event.target.value)}
                        className={inputClass}
                        placeholder="e.g. TEJ-FAC-001"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-bold">
                        Designation
                      </span>
                      <input
                        value={form.designation}
                        onChange={(event) => updateField("designation", event.target.value)}
                        className={inputClass}
                        placeholder="e.g. Mathematics Faculty"
                      />
                    </label>

                    {!editing && (
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-bold">
                          Initial password *
                        </span>
                        <input
                          required
                          type="password"
                          minLength={8}
                          maxLength={128}
                          autoComplete="new-password"
                          value={form.password}
                          onChange={(event) => updateField("password", event.target.value)}
                          className={inputClass}
                          placeholder="At least 8 characters"
                        />
                      </label>
                    )}

                    {editing && (
                      <>
                        <label className="block">
                          <span className="mb-1.5 block text-sm font-bold">
                            New password
                          </span>
                          <input
                            type="password"
                            minLength={8}
                            maxLength={128}
                            autoComplete="new-password"
                            value={form.password}
                            onChange={(event) => updateField("password", event.target.value)}
                            className={inputClass}
                            placeholder="Leave blank to keep current"
                          />
                        </label>

                        <label className="block">
                          <span className="mb-1.5 block text-sm font-bold">
                            Account status
                          </span>
                          <select
                            value={form.status}
                            onChange={(event) =>
                              updateField("status", event.target.value as StaffStatus)
                            }
                            className={inputClass}
                          >
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                            <option value="BLOCKED">Blocked</option>
                          </select>
                        </label>
                      </>
                    )}
                  </div>

                  <label className="block">
                    <span className="mb-1.5 block text-sm font-bold">
                      Staff notes / Bio
                    </span>
                    <textarea
                      rows={3}
                      value={form.bio}
                      onChange={(event) => updateField("bio", event.target.value)}
                      className={inputClass}
                      placeholder="Optional staff details"
                    />
                  </label>

                  <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      disabled={saving}
                      className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold hover:bg-slate-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving
                        ? "Saving..."
                        : editing
                          ? "Save Changes"
                          : "Create Staff Account"}
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
