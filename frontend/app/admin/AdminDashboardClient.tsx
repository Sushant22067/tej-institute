"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";

type RecordItem = Record<string, any>;

type DashboardData = {
  staff: RecordItem[];
  students: RecordItem[];
  batches: RecordItem[];
  resources: RecordItem[];
  stats: {
    totalStaff: number;
    activeStaff: number;
    inactiveStaff: number;
    totalStudents: number;
    totalBatches: number;
    totalCourses: number;
    totalResources: number;
  };
};

type StaffPermissions = {
  students: boolean;
  batches: boolean;
  attendance: boolean;
  resources: boolean;
  assignments: boolean;
  tests: boolean;
};

type StaffForm = {
  userId: string;
  name: string;
  mobile: string;
  email: string;
  employeeCode: string;
  designation: string;
  bio: string;
  status: string;
  password: string;
  permissions: StaffPermissions;
};

const DEFAULT_PERMISSIONS: StaffPermissions = {
  students: false,
  batches: false,
  attendance: false,
  resources: true,
  assignments: false,
  tests: false,
};

const EMPTY: DashboardData = {
  staff: [],
  students: [],
  batches: [],
  resources: [],
  stats: {
    totalStaff: 0,
    activeStaff: 0,
    inactiveStaff: 0,
    totalStudents: 0,
    totalBatches: 0,
    totalCourses: 0,
    totalResources: 0,
  },
};

const NAV = [
  { label: "Overview", icon: "▦" },
  { label: "Students", icon: "♙" },
  { label: "Staff / Faculty", icon: "♧" },
  { label: "Batches", icon: "▤" },
  { label: "Resources", icon: "▣" },
] as const;

const PERMISSION_ITEMS: { key: keyof StaffPermissions; label: string; description: string }[] = [
  { key: "students", label: "Student management", description: "View and manage student records." },
  { key: "batches", label: "Batches and courses", description: "Access batch and course administration." },
  { key: "attendance", label: "Attendance", description: "Access attendance workflows." },
  { key: "resources", label: "Learning resources", description: "Manage learning resources." },
  { key: "assignments", label: "Assignments", description: "Manage assignments and submissions." },
  { key: "tests", label: "Tests and test series", description: "Manage tests and exam workflows." },
];

function getPermissions(staff: RecordItem): StaffPermissions {
  const saved = staff.permissions ?? staff.facultyProfile?.permissions ?? {};
  return {
    students: Boolean(saved.students ?? saved.STUDENTS ?? DEFAULT_PERMISSIONS.students),
    batches: Boolean(saved.batches ?? saved.BATCHES ?? DEFAULT_PERMISSIONS.batches),
    attendance: Boolean(saved.attendance ?? saved.ATTENDANCE ?? DEFAULT_PERMISSIONS.attendance),
    resources: Boolean(saved.resources ?? saved.RESOURCES ?? DEFAULT_PERMISSIONS.resources),
    assignments: Boolean(saved.assignments ?? saved.ASSIGNMENTS ?? DEFAULT_PERMISSIONS.assignments),
    tests: Boolean(saved.tests ?? saved.TESTS ?? DEFAULT_PERMISSIONS.tests),
  };
}

function makeStaffForm(staff: RecordItem): StaffForm {
  return {
    userId: String(staff.id ?? ""),
    name: String(staff.name ?? ""),
    mobile: String(staff.mobile ?? ""),
    email: String(staff.email ?? ""),
    employeeCode: String(staff.facultyProfile?.employeeCode ?? staff.employeeCode ?? ""),
    designation: String(staff.facultyProfile?.designation ?? staff.designation ?? ""),
    bio: String(staff.facultyProfile?.bio ?? staff.bio ?? ""),
    status: String(staff.status ?? "ACTIVE"),
    password: "",
    permissions: getPermissions(staff),
  };
}

function statusIsActive(status: unknown) {
  return String(status ?? "").toUpperCase() === "ACTIVE";
}

function formatDate(value: unknown) {
  if (!value) return "—";
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

export default function AdminDashboardClient() {
  const [data, setData] = useState<DashboardData>(EMPTY);
  const [section, setSection] = useState<string>("Overview");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingStaff, setEditingStaff] = useState<RecordItem | null>(null);
  const [creatingStaff, setCreatingStaff] = useState(false);
  const [staffForm, setStaffForm] = useState<StaffForm | null>(null);
  const [staffTab, setStaffTab] = useState<"Profile" | "Permissions" | "Device" | "Status" | "Delete">("Profile");
  const [sessionStaff, setSessionStaff] = useState<RecordItem | null>(null);
  const [sessions, setSessions] = useState<RecordItem[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionsError, setSessionsError] = useState("");
  const [today, setToday] = useState("");

  useEffect(() => {
    // Format the date only in the browser to avoid server/client locale hydration mismatches.
    setToday(
      new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date()),
    );
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/staff", { cache: "no-store" });
      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        if (response.status === 401 || response.status === 403) {
          window.location.assign("/login?next=/admin");
          return;
        }
        throw new Error(result.message || "Unable to load dashboard.");
      }

      setData({
        ...EMPTY,
        ...result,
        staff: Array.isArray(result.staff) ? result.staff : [],
        students: Array.isArray(result.students) ? result.students : [],
        batches: Array.isArray(result.batches) ? result.batches : [],
        resources: Array.isArray(result.resources) ? result.resources : [],
        stats: { ...EMPTY.stats, ...(result.stats ?? {}) },
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const records = useMemo(() => {
    let list: RecordItem[] = [];
    if (section === "Students") list = data.students;
    if (section === "Staff / Faculty") list = data.staff;
    if (section === "Batches") list = data.batches;
    if (section === "Resources") list = data.resources;

    const term = search.trim().toLowerCase();
    if (!term) return list;

    return list.filter((item) => {
      const values = [
        item.name,
        item.title,
        item.mobile,
        item.email,
        item.studentCode,
        item.employeeCode,
        item.designation,
        item.className,
        item.examGoal,
        item.city,
        item.course?.name,
        item.chapter?.title,
        item.user?.name,
        item.user?.mobile,
        item.user?.email,
        item.facultyProfile?.employeeCode,
        item.facultyProfile?.designation,
      ];
      return values.some((value) => String(value ?? "").toLowerCase().includes(term));
    });
  }, [section, search, data]);

  const stats = [
    { label: "Total students", value: data.stats.totalStudents, icon: "🎓", color: "bg-blue-50 text-blue-700" },
    { label: "Total staff", value: data.stats.totalStaff, icon: "👥", color: "bg-blue-50 text-blue-700" },
    { label: "Active batches", value: data.stats.totalBatches, icon: "📚", color: "bg-amber-50 text-amber-700" },
    { label: "Courses", value: data.stats.totalCourses, icon: "🗂️", color: "bg-cyan-50 text-cyan-700" },
    { label: "Resources", value: data.stats.totalResources, icon: "📁", color: "bg-emerald-50 text-emerald-700" },
    { label: "Active staff", value: data.stats.activeStaff, icon: "✓", color: "bg-green-50 text-green-700" },
  ];

  function openSection(name: string) {
    setSection(name);
    setSearch("");
    setNotice("");
  }

  function beginEdit(staff: RecordItem) {
    setCreatingStaff(false);
    setStaffTab("Profile");
    setEditingStaff(staff);
    setStaffForm(makeStaffForm(staff));
    setNotice("");
  }

  function beginAddStaff() {
    setCreatingStaff(true);
    setStaffTab("Profile");
    setEditingStaff(null);
    setStaffForm({
      userId: "",
      name: "",
      mobile: "",
      email: "",
      employeeCode: "",
      designation: "",
      bio: "",
      status: "ACTIVE",
      password: "",
      permissions: { ...DEFAULT_PERMISSIONS },
    });
    setError("");
    setNotice("");
  }

  function closeStaffForm() {
    setCreatingStaff(false);
    setEditingStaff(null);
    setStaffForm(null);
  }

  async function updateStaff(payload: RecordItem, successMessage: string) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update this staff account.");
      }
      setNotice(successMessage);
      setEditingStaff(null);
      setStaffForm(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update this staff account.");
    } finally {
      setSaving(false);
    }
  }

  async function saveStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!staffForm) return;
    const payload: RecordItem = {
      userId: staffForm.userId,
      name: staffForm.name.trim(),
      mobile: staffForm.mobile.trim(),
      email: staffForm.email.trim() || null,
      employeeCode: staffForm.employeeCode.trim() || null,
      designation: staffForm.designation.trim() || null,
      bio: staffForm.bio.trim() || null,
      status: staffForm.status,
      permissions: staffForm.permissions,
    };
    if (staffForm.password.trim()) payload.password = staffForm.password;
    if (creatingStaff) {
      if (!staffForm.password.trim()) {
        setError("Set an initial password for the new staff account.");
        return;
      }
      setSaving(true);
      setError("");
      setNotice("");
      try {
        const response = await fetch("/api/admin/staff", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, password: staffForm.password }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.success) throw new Error(result.message || "Could not create staff account.");
        setNotice("Staff account created successfully.");
        closeStaffForm();
        await load();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not create staff account.");
      } finally {
        setSaving(false);
      }
      return;
    }
    await updateStaff(payload, "Staff profile updated successfully.");
  }

  async function changeStaffStatus(staff: RecordItem) {
    const currentlyActive = statusIsActive(staff.status);
    const nextStatus = currentlyActive ? "INACTIVE" : "ACTIVE";
    const confirmed = window.confirm(
      `${currentlyActive ? "Deactivate" : "Activate"} ${staff.name || "this staff account"}?`
    );
    if (!confirmed) return;
    await updateStaff(
      { userId: staff.id, status: nextStatus },
      `${staff.name || "Staff account"} status changed to ${nextStatus}.`
    );
  }

  async function deactivateStaff(staff: RecordItem) {
    const confirmed = window.confirm(
      `Deactivate ${staff.name || "this staff account"}? This keeps the account record and is safer than permanent deletion.`
    );
    if (!confirmed) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/staff?userId=${encodeURIComponent(String(staff.id))}`, {
        method: "DELETE",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not deactivate staff account.");
      }
      setNotice("Staff account deactivated.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not deactivate staff account.");
    } finally {
      setSaving(false);
    }
  }

  async function openSessions(staff: RecordItem) {
    setSessionStaff(staff);
    setSessions([]);
    setSessionsError("");
    setSessionsLoading(true);
    try {
      const response = await fetch(`/api/admin/staff/sessions?userId=${encodeURIComponent(String(staff.id))}`, {
        cache: "no-store",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load sessions.");
      }
      setSessions(Array.isArray(result.sessions) ? result.sessions : []);
    } catch (e) {
      setSessionsError(e instanceof Error ? e.message : "Could not load sessions.");
    } finally {
      setSessionsLoading(false);
    }
  }

  async function revokeSessions() {
    if (!sessionStaff) return;
    if (!window.confirm(`Revoke all sessions for ${sessionStaff.name || "this staff member"}? They will need to sign in again.`)) return;
    setSessionsLoading(true);
    setSessionsError("");
    try {
      const response = await fetch("/api/admin/staff/sessions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: sessionStaff.id }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not revoke sessions.");
      }
      setNotice("Staff sessions revoked.");
      await openSessions(sessionStaff);
    } catch (e) {
      setSessionsError(e instanceof Error ? e.message : "Could not revoke sessions.");
    } finally {
      setSessionsLoading(false);
      await load();
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f7fc] text-slate-900 md:flex">
      <aside className="flex w-full shrink-0 flex-col bg-[#101a2e] p-4 text-white md:sticky md:top-0 md:flex md:h-screen md:min-h-screen md:w-[250px] md:flex-col">
        <a href="/admin" className="mb-6 flex items-center gap-3 px-2 py-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-xl font-black">T</span>
          <span>
            <strong className="block text-lg">TEJ Institute</strong>
            <span className="text-xs text-slate-400">Admin Control Center</span>
          </span>
        </a>

        <p className="mb-2 px-3 text-xs font-bold uppercase tracking-widest text-slate-500">Administration</p>
        <nav className="grid grid-cols-2 gap-2 md:grid-cols-1">
          {NAV.map((item) => (
            <button
              key={item.label}
              onClick={() => openSection(item.label)}
              className={`rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                section === item.label ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <span className="mr-2">{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>

        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-4 md:mt-auto">
          <p className="font-bold">Administrator</p>
          <p className="mt-1 text-xs leading-5 text-slate-400">Institute-wide data, staff access and account controls.</p>
          <a href="/" className="mt-3 block rounded-lg border border-slate-700 px-3 py-2 text-center text-sm hover:bg-slate-800">
            Back to website
          </a>
        </div>
      </aside>

      <section className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-5 py-4 shadow-[0_1px_0_rgba(148,163,184,0.15)] backdrop-blur">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">TEJ / Administration</p>
            <h1 className="mt-1 text-2xl font-black">{section}</h1>
            <p className="mt-1 text-sm text-slate-500">Manage institute operations from one place.</p>
          </div>
          <button
            onClick={() => void load()}
            disabled={loading}
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Refreshing…" : "↻ Refresh"}
          </button>
        </header>

        <div className="mx-auto max-w-[1600px] space-y-5 p-4 sm:p-6 xl:p-7">
          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>{error}</span>
                <button onClick={() => void load()} className="font-bold underline">Retry</button>
              </div>
            </div>
          )}
          {notice && (
            <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
              {notice}
              <button onClick={() => setNotice("")} className="ml-3 font-bold" aria-label="Dismiss notice">×</button>
            </div>
          )}

          {section === "Overview" && (
            <>
              <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-xl text-white shadow-lg shadow-blue-200">✦</span>
                  <div><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-blue-600">Institute control center</p><h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">Welcome back, Admin 👋</h2><p className="mt-1 text-sm text-slate-500">Here’s what’s happening at TEJ Institute today.</p></div>
                </div>
                <div className="text-sm text-slate-500"><p className="font-bold text-slate-700">{today || "Institute overview"}</p><p className="mt-1">Let’s make education better today.</p></div>
              </section>

              <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
                {stats.map((item, index) => (
                  <article key={item.label} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_3px_14px_rgba(15,23,42,0.03)] transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-slate-500">{item.label}</p><span className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${item.color}`}>{item.icon}</span></div>
                    <p className="mt-3 text-3xl font-black tracking-tight text-slate-900">{loading ? "—" : Number(item.value ?? 0).toLocaleString()}</p>
                    <p className="mt-1 text-[11px] font-medium text-slate-400">TEJ Institute records</p>
                  </article>
                ))}
              </section>

              <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-3"><div><h3 className="font-extrabold">Institute overview</h3><p className="mt-1 text-xs text-slate-500">Current records across your institute</p></div><span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">Live data</span></div>
                  <div className="mt-6 space-y-4">
                    {[{label:"Students",value:data.stats.totalStudents,total:Math.max(data.stats.totalStudents, data.stats.totalStaff,1),color:"bg-blue-600"},{label:"Staff / Faculty",value:data.stats.totalStaff,total:Math.max(data.stats.totalStudents,data.stats.totalStaff,1),color:"bg-sky-500"},{label:"Batches",value:data.stats.totalBatches,total:Math.max(data.stats.totalBatches,data.stats.totalCourses,1),color:"bg-cyan-500"},{label:"Resources",value:data.stats.totalResources,total:Math.max(data.stats.totalResources,data.stats.totalCourses,1),color:"bg-indigo-500"}].map((item)=><div key={item.label}><div className="mb-2 flex items-center justify-between text-sm"><span className="font-semibold text-slate-600">{item.label}</span><span className="font-extrabold text-slate-900">{loading?"—":item.value.toLocaleString()}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${item.color}`} style={{width:`${Math.max(4,Math.min(100,(item.value/item.total)*100))}%`}}/></div></div>)}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h3 className="font-extrabold">Quick access</h3><p className="mt-1 text-xs text-slate-500">Common administration tasks</p></div><span className="text-xl text-blue-600">✧</span></div><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3">{[{label:"Students",icon:"♙",color:"bg-blue-50 text-blue-700"},{label:"Staff / Faculty",icon:"♧",color:"bg-sky-50 text-sky-700"},{label:"Batches",icon:"▤",color:"bg-cyan-50 text-cyan-700"},{label:"Resources",icon:"▣",color:"bg-indigo-50 text-indigo-700"}].map((item)=><button key={item.label} onClick={()=>openSection(item.label)} className="rounded-xl border border-slate-100 p-4 text-left transition hover:border-blue-200 hover:bg-blue-50/50"><span className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${item.color}`}>{item.icon}</span><span className="mt-3 block text-sm font-bold">{item.label}</span><span className="mt-1 block text-xs text-slate-400">Open directory →</span></button>)}</div><button onClick={()=>{openSection("Staff / Faculty");beginAddStaff();}} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"><span className="text-lg">＋</span> Add staff member</button></div>
              </section>

              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <QuickCard title="Staff accounts & permissions" description="Edit profiles, activate or deactivate accounts, manage access settings and revoke sessions." onClick={() => openSection("Staff / Faculty")} />
                <QuickCard title="Student directory" description="Search student profile, contact and enrollment information." onClick={() => openSection("Students")} />
                <QuickCard title="Batch directory" description="Inspect batches, courses and enrolled students." onClick={() => openSection("Batches")} />
                <QuickCard title="Resource library" description="Browse resources, access levels, courses, chapters and links." onClick={() => openSection("Resources")} />
              </section>
            </>
          )}

          {section !== "Overview" && (
            <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.035)]">
              <div className="border-b border-slate-100 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-black">{section} directory</h2>
                    <p className="mt-1 text-sm text-slate-500">Search and review records from the institute database.</p>
                  </div>
                  {section === "Staff / Faculty" && (
                    <button
                      type="button"
                      onClick={beginAddStaff}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
                    >
                      <span className="text-lg leading-none">＋</span> Add staff
                    </button>
                  )}
                </div>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={`Search ${section.toLowerCase()}…`}
                  className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-3 text-xs text-slate-500">{loading ? "Loading records…" : `${records.length} records shown`}</p>
              </div>

              {section === "Batches" ? (
                <div className="divide-y divide-slate-100">
                  {records.map((batch) => (
                    <details key={batch.id} className="p-4 sm:p-5">
                      <summary className="cursor-pointer list-none">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-bold">{batch.name || "Unnamed batch"}</p>
                            <p className="mt-1 text-sm text-slate-500">{batch.course?.name || "No course assigned"}</p>
                          </div>
                          <StatusPill active={Boolean(batch.active)} label={batch.active ? "Active" : "Inactive"} />
                        </div>
                      </summary>
                      <div className="mt-4 overflow-x-auto">
                        <p className="mb-2 text-sm font-bold">Enrolled students ({batch.enrollments?.length ?? 0})</p>
                        <table className="w-full min-w-[560px] text-left text-sm">
                          <thead className="bg-slate-50 text-xs text-slate-500">
                            <tr><th className="p-3">Student</th><th className="p-3">Student ID</th><th className="p-3">Mobile</th><th className="p-3">Email</th></tr>
                          </thead>
                          <tbody>
                            {(batch.enrollments ?? []).map((enrollment: RecordItem) => (
                              <tr key={enrollment.id} className="border-t border-slate-100">
                                <td className="p-3">{enrollment.student?.user?.name || "Unnamed"}</td>
                                <td className="p-3">{enrollment.student?.studentCode || "—"}</td>
                                <td className="p-3">{enrollment.student?.user?.mobile || "—"}</td>
                                <td className="p-3">{enrollment.student?.user?.email || "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </details>
                  ))}
                  {!loading && records.length === 0 && <Empty />}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        {(section === "Students"
                          ? ["Student", "Student ID", "Mobile", "Email", "Class / Goal", "Status"]
                          : section === "Staff / Faculty"
                            ? ["Staff member", "Employee ID", "Mobile", "Email", "Designation", "Status", "Actions"]
                            : ["Resource", "Type", "Course", "Chapter", "Access", "Created", "Link"]
                        ).map((heading) => <th key={heading} className="whitespace-nowrap p-3 font-bold">{heading}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((item, index) => (
                        <tr key={item.id || index} className="border-t border-slate-100 hover:bg-slate-50">
                          {section === "Students" && (
                            <>
                              <td className="p-3 font-semibold">{item.user?.name || item.name || "Unnamed student"}</td>
                              <td className="p-3">{item.studentCode || "—"}</td>
                              <td className="p-3">{item.user?.mobile || item.mobile || "—"}</td>
                              <td className="p-3">{item.user?.email || item.email || "—"}</td>
                              <td className="p-3">{[item.user?.className ?? item.className, item.user?.examGoal ?? item.examGoal].filter(Boolean).join(" · ") || "—"}</td>
                              <td className="p-3"><StatusPill active={statusIsActive(item.user?.status ?? item.status)} label={item.user?.status ?? item.status ?? "Unknown"} /></td>
                            </>
                          )}

                          {section === "Staff / Faculty" && (
                            <>
                              <td className="p-3">
                                <p className="font-semibold">{item.name || "Unnamed staff"}</p>
                                <p className="mt-1 text-xs text-slate-500">{item.facultyProfile?.bio || ""}</p>
                              </td>
                              <td className="p-3">{item.facultyProfile?.employeeCode || item.employeeCode || "—"}</td>
                              <td className="p-3">{item.mobile || "—"}</td>
                              <td className="p-3">{item.email || "—"}</td>
                              <td className="p-3">{item.facultyProfile?.designation || item.designation || "Faculty"}</td>
                              <td className="p-3"><StatusPill active={statusIsActive(item.status)} label={item.status || "Unknown"} /></td>
                              <td className="p-3">
                                <div className="flex flex-wrap gap-2">
                                  <button onClick={() => beginEdit(item)} className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700">Edit</button>
                                  <button onClick={() => void changeStaffStatus(item)} disabled={saving} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-100 disabled:opacity-50">
                                    {statusIsActive(item.status) ? "Freeze" : "Activate"}
                                  </button>
                                  <button onClick={() => void openSessions(item)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-100">Sessions</button>
                                  <button onClick={() => void deactivateStaff(item)} disabled={saving} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50">Deactivate</button>
                                </div>
                              </td>
                            </>
                          )}

                          {section === "Resources" && (
                            <>
                              <td className="p-3 font-semibold">{item.title || item.fileName || "Untitled resource"}</td>
                              <td className="p-3">{item.type || "—"}</td>
                              <td className="p-3">{item.course?.name || "—"}</td>
                              <td className="p-3">{item.chapter?.title || "—"}</td>
                              <td className="p-3">{item.accessLevel || "—"}</td>
                              <td className="whitespace-nowrap p-3">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "—"}</td>
                              <td className="p-3">{item.url ? <a href={item.url} target="_blank" rel="noreferrer" className="font-bold text-blue-700 underline">Open</a> : "—"}</td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!loading && records.length === 0 && <Empty />}
                </div>
              )}
            </section>
          )}

          <footer className="border-t border-slate-200 py-5 text-xs text-slate-500">
            TEJ Institute · Administrator control center
          </footer>
        </div>
      </section>

      {(editingStaff || creatingStaff) && staffForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-labelledby="edit-staff-title">
          <div className="mx-auto my-4 grid w-full max-w-6xl gap-4 lg:grid-cols-[290px_minmax(0,1fr)]">
            <aside className="h-fit rounded-3xl border border-white/80 bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between"><span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">STAFF PROFILE</span><button type="button" onClick={closeStaffForm} className="rounded-xl px-3 py-1 text-2xl text-slate-400 hover:bg-slate-100">×</button></div>
              <div className="mx-auto mt-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-sky-100 text-2xl font-black text-blue-700 ring-4 ring-blue-50">{(staffForm.name || "S").trim().slice(0,2).toUpperCase()}</div>
              <h2 id="edit-staff-title" className="mt-4 text-center text-xl font-black">{staffForm.name || (creatingStaff ? "New staff member" : "Staff member")}</h2>
              <p className="mt-1 text-center text-sm text-slate-500">{staffForm.designation || "Faculty / Staff"}</p>
              <div className="mt-5 space-y-4 rounded-2xl bg-slate-50 p-4 text-sm">
                <ProfileLine label="Email" value={staffForm.email || "Not provided"} />
                <ProfileLine label="Telephone" value={staffForm.mobile || "Not provided"} />
                <ProfileLine label="Employee ID" value={staffForm.employeeCode || "Not assigned"} />
                <div className="flex items-center justify-between"><span className="text-slate-500">Status</span><StatusPill active={statusIsActive(staffForm.status)} label={staffForm.status} /></div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2"><div className="rounded-xl border border-slate-100 p-3"><p className="text-xs text-slate-500">Permissions</p><p className="mt-1 text-xl font-black">{Object.values(staffForm.permissions).filter(Boolean).length}<span className="text-xs font-medium text-slate-400"> / 6</span></p></div><div className="rounded-xl border border-slate-100 p-3"><p className="text-xs text-slate-500">Account</p><p className="mt-1 text-sm font-bold">{creatingStaff ? "New" : "Existing"}</p></div></div>
              {!creatingStaff && <button type="button" onClick={() => void openSessions(editingStaff!)} className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold hover:border-blue-300 hover:bg-blue-50">▯ &nbsp; View device sessions</button>}
            </aside>
            <form onSubmit={saveStaff} className="min-w-0 overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl">
              <div className="border-b border-slate-100 px-5 pt-6 sm:px-7">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">TEJ Institute · Access administration</p>
                <h3 className="mt-2 text-2xl font-black tracking-tight">{creatingStaff ? "Create staff account" : "Manage staff account"}</h3>
                <p className="mt-1 pb-5 text-sm text-slate-500">Manage identity, permissions, device sessions and account status.</p>
                <div className="-mb-px flex gap-1 overflow-x-auto">
                  {(["Profile","Permissions","Device","Status",...(!creatingStaff ? ["Delete"] : [])] as string[]).map((tab) => <button key={tab} type="button" onClick={() => setStaffTab(tab as typeof staffTab)} className={`shrink-0 border-b-2 px-4 py-3 text-sm font-bold transition ${staffTab===tab ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800"}`}>{tab==="Profile"?"↗":tab==="Permissions"?"◎":tab==="Device"?"▯":tab==="Status"?"♙":"♲"} &nbsp;{tab}</button>)}
                </div>
              </div>
              <div className="min-h-[380px] p-5 sm:p-7">
                {staffTab === "Profile" && <div><h4 className="text-lg font-black">Staff details</h4><p className="mt-1 text-sm text-slate-500">Update identity and contact information.</p><div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <Field label="Full name *"><input required value={staffForm.name} onChange={(e)=>setStaffForm({...staffForm,name:e.target.value})} placeholder="Full name" className={inputClass}/></Field>
                  <Field label="Telephone *"><input required value={staffForm.mobile} onChange={(e)=>setStaffForm({...staffForm,mobile:e.target.value})} placeholder="Mobile number" className={inputClass}/></Field>
                  <Field label="Email address"><input type="email" value={staffForm.email} onChange={(e)=>setStaffForm({...staffForm,email:e.target.value})} placeholder="name@institute.com" className={inputClass}/></Field>
                  <Field label="Employee ID"><input value={staffForm.employeeCode} onChange={(e)=>setStaffForm({...staffForm,employeeCode:e.target.value})} placeholder="TEJ-FAC-001" className={inputClass}/></Field>
                  <Field label="Designation"><input value={staffForm.designation} onChange={(e)=>setStaffForm({...staffForm,designation:e.target.value})} placeholder="Faculty / coordinator" className={inputClass}/></Field>
                  <Field label={creatingStaff ? "Initial password *" : "Change password (optional)"}><input type="password" minLength={8} autoComplete="new-password" required={creatingStaff} value={staffForm.password} onChange={(e)=>setStaffForm({...staffForm,password:e.target.value})} placeholder={creatingStaff?"Minimum 8 characters":"Leave blank to keep current"} className={inputClass}/></Field>
                  <div className="sm:col-span-2"><Field label="Profile note / bio"><textarea rows={3} value={staffForm.bio} onChange={(e)=>setStaffForm({...staffForm,bio:e.target.value})} placeholder="Optional profile information" className={inputClass}/></Field></div>
                </div></div>}
                {staffTab === "Permissions" && <div><div className="flex flex-wrap items-start justify-between gap-3"><div><h4 className="text-lg font-black">Access permissions</h4><p className="mt-1 text-sm text-slate-500">Select which areas this staff member can access.</p></div><button type="button" onClick={()=>setStaffForm({...staffForm,permissions:{students:false,batches:false,attendance:false,resources:false,assignments:false,tests:false}})} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-50">Clear all</button></div><div className="mt-5 rounded-2xl border border-slate-200 p-3 sm:p-5"><p className="mb-3 text-sm font-bold">All permissions</p>{PERMISSION_ITEMS.map((permission)=><label key={permission.key} className="flex cursor-pointer items-center justify-between gap-4 border-b border-slate-100 p-4 last:border-0 hover:bg-blue-50/50"><span><span className="block text-sm font-bold">{permission.label}</span><span className="mt-1 block text-xs text-slate-500">{permission.description}</span></span><input type="checkbox" checked={staffForm.permissions[permission.key]} onChange={(e)=>setStaffForm({...staffForm,permissions:{...staffForm.permissions,[permission.key]:e.target.checked}})} className="h-5 w-5 accent-blue-600"/></label>)}</div><p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">These permissions must be saved by your API and enforced by protected backend routes to take effect.</p></div>}
                {staffTab === "Device" && <div><h4 className="text-lg font-black">Device & login activity</h4><p className="mt-1 text-sm text-slate-500">Review sessions and control account access.</p>{creatingStaff?<div className="mt-5 rounded-2xl border border-dashed p-8 text-center text-sm text-slate-500">Device activity is available after creating the account.</div>:<div className="mt-5 rounded-2xl border border-slate-200 p-5"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">▯</span><div><p className="font-bold">Recorded login sessions</p><p className="mt-1 text-sm text-slate-500">Review session dates and revoke all sessions.</p></div></div><button type="button" onClick={()=>void openSessions(editingStaff!)} className="mt-5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">View device sessions</button></div>}<p className="mt-4 text-xs leading-5 text-slate-500">Device, browser, IP address and last activity require those fields to be recorded by the login/session backend.</p></div>}
                {staffTab === "Status" && <div><h4 className="text-lg font-black">Account status</h4><p className="mt-1 text-sm text-slate-500">Inactive or blocked accounts should not be able to sign in.</p><div className="mt-5 rounded-2xl border border-slate-200 p-5"><p className="text-sm font-bold">Choose status</p><div className="mt-3 flex flex-wrap items-center gap-4"><StatusPill active={statusIsActive(staffForm.status)} label={staffForm.status}/><select value={staffForm.status} onChange={(e)=>setStaffForm({...staffForm,status:e.target.value})} className={`${inputClass} mt-0 max-w-xs`}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive / Frozen</option><option value="BLOCKED">Blocked</option></select></div></div><div className="mt-4 rounded-2xl bg-rose-50 p-5"><p className="font-bold text-rose-800">Suspending access</p><p className="mt-2 text-sm leading-6 text-rose-700">Save changes to apply the selected status. Your API should revoke existing sessions when an account is frozen or blocked.</p></div></div>}
                {staffTab === "Delete" && <div><h4 className="text-lg font-black">Deactivate staff account</h4><p className="mt-1 text-sm text-slate-500">Preserve records and historical data by deactivating instead of permanently deleting.</p><div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-6"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-xl text-rose-600">♲</div><h5 className="mt-4 font-black text-rose-900">Deactivate {staffForm.name || "this staff member"}?</h5><p className="mt-2 text-sm leading-6 text-rose-800">The account should no longer be able to sign in. Related academic records are retained.</p><button type="button" disabled={saving} onClick={()=>{if(editingStaff) void deactivateStaff(editingStaff)}} className="mt-5 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-50">Deactivate account</button></div></div>}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-5 py-4 sm:px-7"><p className="text-xs text-slate-500">{staffTab==="Permissions"?`${Object.values(staffForm.permissions).filter(Boolean).length} access areas enabled`:"Changes apply when saved."}</p><div className="flex gap-2"><button type="button" onClick={closeStaffForm} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold hover:bg-slate-50">Cancel</button>{staffTab!=="Delete"&&<button type="submit" disabled={saving} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50">{saving?"Saving…":creatingStaff?"Create staff account":"Save changes"}</button>}</div></div>
            </form>
          </div>
        </div>
      )}

            {sessionStaff && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="sessions-title">
          <section className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Account security</p>
                <h2 id="sessions-title" className="mt-1 text-xl font-black">Sessions · {sessionStaff.name || "Staff member"}</h2>
                <p className="mt-1 text-sm text-slate-500">Review recorded sessions or revoke all sessions for this account.</p>
              </div>
              <button onClick={() => { setSessionStaff(null); setSessions([]); }} className="rounded-lg px-3 py-1 text-2xl text-slate-500 hover:bg-slate-100" aria-label="Close sessions">×</button>
            </div>
            <div className="space-y-3 p-5">
              {sessionsError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{sessionsError}</p>}
              {sessionsLoading && <p className="text-sm text-slate-500">Loading sessions…</p>}
              {!sessionsLoading && !sessionsError && sessions.length === 0 && <Empty message="No sessions returned for this account." />}
              {sessions.map((session) => (
                <article key={session.id} className="rounded-xl border border-slate-200 p-4">
                  <p className="break-all text-sm font-bold">Session ID: {session.id}</p>
                  <p className="mt-2 text-xs text-slate-500">Created: {formatDate(session.createdAt)}</p>
                  <p className="mt-1 text-xs text-slate-500">Expires: {formatDate(session.expiresAt)}</p>
                </article>
              ))}
            </div>
            <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200 bg-slate-50 p-5">
              <button onClick={() => void openSessions(sessionStaff)} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold hover:bg-white">Refresh sessions</button>
              <button onClick={() => void revokeSessions()} disabled={sessionsLoading} className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50">Revoke all sessions</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

const inputClass = "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-sm font-semibold text-slate-700">{label}{children}</label>;
}

function ProfileLine({ label, value }: { label: string; value: string }) { return <div className="flex items-start justify-between gap-3"><span className="shrink-0 text-slate-500">{label}</span><span className="break-all text-right text-xs font-semibold text-slate-800">{value}</span></div>; }

function StatusPill({ active, label }: { active: boolean; label: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
      {label}
    </span>
  );
}

function QuickCard({ title, description, onClick }: { title: string; description: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
      <h3 className="font-black">{title}<span className="float-right text-blue-600">→</span></h3>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
    </button>
  );
}

function Empty({ message = "No records found." }: { message?: string }) {
  return <div className="p-10 text-center text-sm text-slate-500">{message}</div>;
}
