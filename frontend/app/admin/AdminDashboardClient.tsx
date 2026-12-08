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

type SectionKey =
  | "Overview"
  | "Students"
  | "Staff / Faculty"
  | "Batches"
  | "Resources"
  | "Site Control";

type StaffTab = "Profile" | "Permissions" | "Device" | "Status" | "Delete";
type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";
type SortDir = "ASC" | "DESC";

const DEFAULT_PERMISSIONS: StaffPermissions = {
  students: false,
  batches: false,
  attendance: false,
  resources: true,
  assignments: false,
  tests: false,
};

const ALL_PERMISSIONS: StaffPermissions = {
  students: true,
  batches: true,
  attendance: true,
  resources: true,
  assignments: true,
  tests: true,
};

const NO_PERMISSIONS: StaffPermissions = {
  students: false,
  batches: false,
  attendance: false,
  resources: false,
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

const NAV: { label: SectionKey; icon: string }[] = [
  { label: "Overview", icon: "▦" },
  { label: "Students", icon: "♙" },
  { label: "Staff / Faculty", icon: "♧" },
  { label: "Batches", icon: "▤" },
  { label: "Resources", icon: "▣" },
  { label: "Site Control", icon: "⌘" },
];

const PERMISSION_ITEMS: {
  key: keyof StaffPermissions;
  label: string;
  description: string;
}[] = [
  { key: "students", label: "Student management", description: "View and manage student records." },
  { key: "batches", label: "Batches and courses", description: "Access batch and course administration." },
  { key: "attendance", label: "Attendance", description: "Access attendance workflows." },
  { key: "resources", label: "Learning resources", description: "Manage learning resources." },
  { key: "assignments", label: "Assignments", description: "Manage assignments and submissions." },
  { key: "tests", label: "Tests and test series", description: "Manage tests and exam workflows." },
];

const WEBSITE_MODULES: {
  group: string;
  title: string;
  href: string;
  liveHref?: string;
  note: string;
}[] = [
  {
    group: "Public Website",
    title: "News, Events & Gallery",
    href: "/staff/news-events",
    liveHref: "/",
    note: "Publish, hide, reorder, or replace campus photos.",
  },
  {
    group: "Public Website",
    title: "Announcements",
    href: "/staff/announcements",
    liveHref: "/",
    note: "Push notices, exam dates, and batch alerts.",
  },
  {
    group: "Public Website",
    title: "Testimonials",
    href: "/staff/testimonials",
    liveHref: "/",
    note: "Curate student & parent reviews.",
  },
  {
    group: "Admissions",
    title: "Enquiries & TEJ Disha Leads",
    href: "/staff/enquiries",
    note: "Call, WhatsApp, assign counsellors, and convert leads.",
  },
  {
    group: "Academics",
    title: "Students & Enrollment",
    href: "/staff/students",
    note: "Full personal, education, and parent records.",
  },
  {
    group: "Academics",
    title: "Courses & Batches",
    href: "/staff/courses",
    note: "Control active courses, batches, and schedules.",
  },
  {
    group: "Academics",
    title: "Attendance",
    href: "/staff/attendance",
    note: "Daily roll call, remarks, and absentee export.",
  },
  {
    group: "Academics",
    title: "Assignments",
    href: "/staff/assignments",
    note: "Track pending and submitted work.",
  },
  {
    group: "Exams & Content",
    title: "Results",
    href: "/staff/results",
    note: "Create tests, enter marks, ranks, and score sheets.",
  },
  {
    group: "Exams & Content",
    title: "TSTS (Test Series)",
    href: "/staff/tsts",
    note: "Manage online CBT tests and papers.",
  },
  {
    group: "Exams & Content",
    title: "Question Builder",
    href: "/question-builder",
    note: "Generate CBSE, HSC, and Class 10 papers & PDFs.",
  },
  {
    group: "Operations",
    title: "Fees",
    href: "/staff/fees",
    note: "Track fee status and collections.",
  },
  {
    group: "Operations",
    title: "Portal Settings",
    href: "/staff/settings",
    note: "Institute-level defaults and configuration.",
  },
];

const inputClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base font-medium text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 sm:min-h-10 sm:text-sm";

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

function cleanPhone(value: string) {
  return value.replace(/\D/g, "").slice(0, 15);
}

function formatDate(value: unknown) {
  if (!value) return "—";
  const date = new Date(String(value));
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

function csvCell(value: unknown) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function generateTempPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#";
  let out = "Tej@";
  for (let i = 0; i < 8; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export default function AdminDashboardClient() {
  const [data, setData] = useState<DashboardData>(EMPTY);
  const [section, setSection] = useState<SectionKey>("Overview");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortDir, setSortDir] = useState<SortDir>("ASC");
  const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  const [editingStaff, setEditingStaff] = useState<RecordItem | null>(null);
  const [creatingStaff, setCreatingStaff] = useState(false);
  const [staffForm, setStaffForm] = useState<StaffForm | null>(null);
  const [staffTab, setStaffTab] = useState<StaffTab>("Profile");

  const [sessionStaff, setSessionStaff] = useState<RecordItem | null>(null);
  const [sessions, setSessions] = useState<RecordItem[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionsError, setSessionsError] = useState("");
  const [today, setToday] = useState("");

  const hasModalOpen =
    Boolean(editingStaff || creatingStaff || sessionStaff) || mobileMenuOpen;

  useEffect(() => {
    setToday(
      new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date())
    );
  }, []);

  useEffect(() => {
    if (!hasModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || saving) return;
      if (sessionStaff) {
        setSessionStaff(null);
        setSessions([]);
      } else if (editingStaff || creatingStaff) {
        setCreatingStaff(false);
        setEditingStaff(null);
        setStaffForm(null);
      } else if (mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [hasModalOpen, saving, sessionStaff, editingStaff, creatingStaff, mobileMenuOpen]);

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

    if (statusFilter !== "ALL" && section !== "Resources") {
      list = list.filter((item) => {
        const active =
          section === "Batches"
            ? Boolean(item.active)
            : statusIsActive(item.user?.status ?? item.status);
        return statusFilter === "ACTIVE" ? active : !active;
      });
    }

    const term = search.trim().toLowerCase();
    const filtered = !term
      ? list
      : list.filter((item) => {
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
          return values.some((value) =>
            String(value ?? "")
              .toLowerCase()
              .includes(term)
          );
        });

    return [...filtered].sort((a, b) => {
      const labelA = String(a.user?.name ?? a.name ?? a.title ?? "").toLowerCase();
      const labelB = String(b.user?.name ?? b.name ?? b.title ?? "").toLowerCase();
      return sortDir === "ASC"
        ? labelA.localeCompare(labelB)
        : labelB.localeCompare(labelA);
    });
  }, [section, search, statusFilter, sortDir, data]);

  const stats = [
    { label: "Total students", value: data.stats.totalStudents, icon: "🎓", color: "bg-blue-50 text-blue-700", target: "Students" as SectionKey },
    { label: "Total staff", value: data.stats.totalStaff, icon: "👥", color: "bg-indigo-50 text-indigo-700", target: "Staff / Faculty" as SectionKey },
    { label: "Active batches", value: data.stats.totalBatches, icon: "📚", color: "bg-amber-50 text-amber-700", target: "Batches" as SectionKey },
    { label: "Courses", value: data.stats.totalCourses, icon: "🗂️", color: "bg-cyan-50 text-cyan-700", target: "Batches" as SectionKey },
    { label: "Resources", value: data.stats.totalResources, icon: "📁", color: "bg-emerald-50 text-emerald-700", target: "Resources" as SectionKey },
    { label: "Active staff", value: data.stats.activeStaff, icon: "✓", color: "bg-green-50 text-green-700", target: "Staff / Faculty" as SectionKey },
  ];

  function openSection(name: SectionKey) {
    setSection(name);
    setSearch("");
    setStatusFilter("ALL");
    setSelectedStaffIds([]);
    setNotice("");
    setMobileMenuOpen(false);
  }

  function beginEdit(staff: RecordItem, initialTab: StaffTab = "Profile") {
    setCreatingStaff(false);
    setStaffTab(initialTab);
    setEditingStaff(staff);
    setStaffForm(makeStaffForm(staff));
    setError("");
    setNotice("");
  }

  function beginDuplicateStaff(staff: RecordItem) {
    setCreatingStaff(true);
    setStaffTab("Profile");
    setEditingStaff(null);
    setStaffForm({
      userId: "",
      name: "",
      mobile: "",
      email: "",
      employeeCode: "",
      designation: String(staff.facultyProfile?.designation ?? staff.designation ?? ""),
      bio: String(staff.facultyProfile?.bio ?? staff.bio ?? ""),
      status: "ACTIVE",
      password: generateTempPassword(),
      permissions: getPermissions(staff),
    });
    setError("");
    setNotice("Copied designation and permissions into a new staff draft.");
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
    if (saving) return;
    setCreatingStaff(false);
    setEditingStaff(null);
    setStaffForm(null);
  }

  function copyText(text: string, doneMessage: string) {
    navigator.clipboard
      .writeText(text)
      .then(() => setNotice(doneMessage))
      .catch(() => setError("Unable to copy to clipboard."));
  }

  function toggleStaffSelection(id: string) {
    setSelectedStaffIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }

  function selectAllVisibleStaff() {
    const ids = records.map((item) => String(item.id)).filter(Boolean);
    setSelectedStaffIds(ids);
  }

  async function runBulkStaffStatus(nextStatus: "ACTIVE" | "INACTIVE") {
    if (selectedStaffIds.length === 0) return;
    if (
      !window.confirm(
        `Set ${selectedStaffIds.length} staff account(s) to ${nextStatus}?`
      )
    ) {
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const results = await Promise.all(
        selectedStaffIds.map((userId) =>
          fetch("/api/admin/staff", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, status: nextStatus }),
          })
        )
      );

      const failed = results.filter((res) => !res.ok).length;
      if (failed > 0) {
        throw new Error(`${failed} account(s) failed to update.`);
      }

      setNotice(
        `Updated ${selectedStaffIds.length} staff account(s) to ${nextStatus}.`
      );
      setSelectedStaffIds([]);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Bulk update failed.");
    } finally {
      setSaving(false);
    }
  }

  async function runBulkStaffPermissions(permissions: StaffPermissions, label: string) {
    if (selectedStaffIds.length === 0) return;
    if (!window.confirm(`Apply "${label}" to ${selectedStaffIds.length} staff account(s)?`)) {
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const results = await Promise.all(
        selectedStaffIds.map((userId) =>
          fetch("/api/admin/staff", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, permissions }),
          })
        )
      );

      const failed = results.filter((res) => !res.ok).length;
      if (failed > 0) {
        throw new Error(`${failed} account(s) failed to update.`);
      }

      setNotice(`Applied "${label}" to ${selectedStaffIds.length} staff account(s).`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Bulk permission update failed.");
    } finally {
      setSaving(false);
    }
  }

  async function runBulkRevokeSessions() {
    if (selectedStaffIds.length === 0) return;
    if (
      !window.confirm(
        `Sign out ${selectedStaffIds.length} staff account(s) across all devices?`
      )
    ) {
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const results = await Promise.all(
        selectedStaffIds.map((userId) =>
          fetch("/api/admin/staff/sessions", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId }),
          })
        )
      );

      const failed = results.filter((res) => !res.ok).length;
      if (failed > 0) {
        throw new Error(`${failed} session revoke call(s) failed.`);
      }

      setNotice(`Revoked sessions for ${selectedStaffIds.length} staff account(s).`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to revoke sessions.");
    } finally {
      setSaving(false);
    }
  }

  async function resetStaffPassword(staff: RecordItem) {
    const tempPassword = generateTempPassword();
    if (
      !window.confirm(
        `Reset password for ${staff.name || "this staff member"} to a new temporary password?`
      )
    ) {
      return;
    }

    await updateStaff(
      { userId: staff.id, password: tempPassword },
      `Password reset for ${staff.name || "staff"}. Temporary password: ${tempPassword}`
    );
    copyText(
      `TEJ Institute Staff Login\nMobile: ${staff.mobile}\nTemp Password: ${tempPassword}`,
      `Password reset & copied for ${staff.name || "staff"}.`
    );
  }

  async function deleteResourceDirect(resource: RecordItem) {
    if (!window.confirm(`Delete resource "${resource.title || "Untitled"}"?`)) {
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(
        `/api/staff/resources/${encodeURIComponent(String(resource.id))}`,
        { method: "DELETE" }
      );
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete resource.");
      }
      setNotice(`Deleted "${resource.title || "resource"}".`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to delete resource.");
    } finally {
      setSaving(false);
    }
  }

  async function deactivateStudentDirect(student: RecordItem) {
    const name = student.user?.name || student.name || "this student";
    if (!window.confirm(`Deactivate ${name}? Academic records stay preserved.`)) {
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(
        `/api/staff/students?studentId=${encodeURIComponent(String(student.id))}`,
        { method: "DELETE" }
      );
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to deactivate student.");
      }
      setNotice(`Deactivated ${name}.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to deactivate student.");
    } finally {
      setSaving(false);
    }
  }

  function exportDirectoryCsv() {
    let headers: string[] = [];
    let rows: unknown[][] = [];

    if (section === "Students") {
      headers = ["Name", "Student ID", "Mobile", "Email", "Class", "Goal", "Status"];
      rows = records.map((item) => [
        item.user?.name || item.name || "",
        item.studentCode || "",
        item.user?.mobile || item.mobile || "",
        item.user?.email || item.email || "",
        item.user?.className ?? item.className ?? "",
        item.user?.examGoal ?? item.examGoal ?? "",
        item.user?.status ?? item.status ?? "",
      ]);
    } else if (section === "Staff / Faculty") {
      headers = ["Name", "Employee ID", "Mobile", "Email", "Designation", "Status"];
      rows = records.map((item) => [
        item.name || "",
        item.facultyProfile?.employeeCode || item.employeeCode || "",
        item.mobile || "",
        item.email || "",
        item.facultyProfile?.designation || item.designation || "Faculty",
        item.status || "",
      ]);
    } else if (section === "Batches") {
      headers = ["Batch", "Course", "Enrolled Count", "Status"];
      rows = records.map((item) => [
        item.name || "",
        item.course?.name || "",
        item.enrollments?.length ?? 0,
        item.active ? "Active" : "Inactive",
      ]);
    } else if (section === "Resources") {
      headers = ["Title", "Type", "Course", "Chapter", "Access", "URL"];
      rows = records.map((item) => [
        item.title || item.fileName || "",
        item.type || "",
        item.course?.name || "",
        item.chapter?.title || "",
        item.accessLevel || "",
        item.url || "",
      ]);
    }

    if (headers.length === 0) return;

    const csv = [
      headers.map(csvCell).join(","),
      ...rows.map((row) => row.map(csvCell).join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tej-${section.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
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

    const name = staffForm.name.trim();
    const mobile = cleanPhone(staffForm.mobile);
    if (!name) {
      setError("Staff name is required.");
      return;
    }
    if (!/^[0-9]{10,15}$/.test(mobile)) {
      setError("Enter a valid mobile number (10-15 digits).");
      return;
    }

    const payload: RecordItem = {
      userId: staffForm.userId,
      name,
      mobile,
      email: staffForm.email.trim().toLowerCase() || null,
      employeeCode: staffForm.employeeCode.trim() || null,
      designation: staffForm.designation.trim() || null,
      bio: staffForm.bio.trim() || null,
      status: staffForm.status,
      permissions: staffForm.permissions,
    };

    if (staffForm.password.trim()) {
      payload.password = staffForm.password;
    }

    if (creatingStaff) {
      if (!staffForm.password.trim() || staffForm.password.length < 8) {
        setError("Set an initial password of at least 8 characters.");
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
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not create staff account.");
        }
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
      `${currentlyActive ? "Freeze" : "Activate"} ${staff.name || "this staff account"}?`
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
      const response = await fetch(
        `/api/admin/staff?userId=${encodeURIComponent(String(staff.id))}`,
        { method: "DELETE" }
      );
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not deactivate staff account.");
      }
      setNotice("Staff account deactivated.");
      setEditingStaff(null);
      setStaffForm(null);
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
      const response = await fetch(
        `/api/admin/staff/sessions?userId=${encodeURIComponent(String(staff.id))}`,
        { cache: "no-store" }
      );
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
    if (
      !window.confirm(
        `Revoke all sessions for ${sessionStaff.name || "this staff member"}? They will need to sign in again.`
      )
    ) {
      return;
    }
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

  const enabledPermissionCount = staffForm
    ? Object.values(staffForm.permissions).filter(Boolean).length
    : 0;

  return (
    <main className="min-h-screen bg-[#f4f7fc] text-slate-900 md:flex">
      {/* Desktop sidebar */}
      <aside className="hidden w-[252px] shrink-0 flex-col bg-[#101a2e] p-4 text-white md:sticky md:top-0 md:flex md:h-screen">
        <a href="/admin" className="mb-6 flex items-center gap-3 px-2 py-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-black">
            T
          </span>
          <span>
            <strong className="block text-base font-black">TEJ Institute</strong>
            <span className="text-[11px] text-slate-400">Admin Control Center</span>
          </span>
        </a>

        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
          Administration
        </p>

        <nav className="space-y-1">
          {NAV.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => openSection(item.label)}
              className={`flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-semibold transition ${
                section === item.label
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-2 rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm font-bold">Administrator</p>
          <p className="text-xs leading-5 text-slate-400">
            Full control over staff, students, content, and public pages.
          </p>
          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <a
              href="/staff"
              className="rounded-lg border border-slate-700 px-2 py-2 text-center text-xs font-bold hover:bg-slate-800"
            >
              Staff
            </a>
            <a
              href="/"
              className="rounded-lg border border-slate-700 px-2 py-2 text-center text-xs font-bold hover:bg-slate-800"
            >
              Live Site
            </a>
            <a
              href="/api/auth/logout"
              className="col-span-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2 py-2 text-center text-xs font-bold text-rose-300 hover:bg-rose-500/20"
            >
              Logout
            </a>
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
          className="fixed inset-0 z-50 md:hidden"
        >
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />

          <aside className="absolute inset-y-0 left-0 flex w-[min(290px,84vw)] flex-col bg-[#101a2e] p-4 text-white shadow-2xl">
            <div className="mb-5 flex items-center justify-between px-1 py-1">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-base font-black">
                  T
                </span>
                <strong className="text-sm font-black">TEJ Admin</strong>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-xl text-slate-300 hover:bg-slate-800"
              >
                ×
              </button>
            </div>

            <nav className="space-y-1">
              {NAV.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => openSection(item.label)}
                  className={`flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition ${
                    section === item.label
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="mt-auto space-y-2 border-t border-slate-800 pt-4">
              <a
                href="/staff"
                className="flex h-10 items-center justify-center rounded-xl border border-slate-700 text-xs font-bold hover:bg-slate-800"
              >
                Open Staff Portal
              </a>
              <a
                href="/"
                className="flex h-10 items-center justify-center rounded-xl border border-slate-700 text-xs font-bold hover:bg-slate-800"
              >
                Open Live Website
              </a>
              <a
                href="/api/auth/logout"
                className="flex h-10 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs font-bold text-rose-300"
              >
                Logout
              </a>
            </div>
          </aside>
        </div>
      )}

      <section className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3.5 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-lg text-slate-700 hover:bg-slate-50 md:hidden"
            >
              ☰
            </button>

            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">
                TEJ / Administration
              </p>
              <h1 className="truncate text-xl font-black sm:text-2xl">
                {section}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={beginAddStaff}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-800 hover:bg-slate-50"
            >
              + Staff
            </button>

            <a
              href="/staff/students"
              className="hidden h-10 items-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-800 hover:bg-slate-50 sm:inline-flex"
            >
              + Student
            </a>

            <a
              href="/staff/announcements"
              className="hidden h-10 items-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-800 hover:bg-slate-50 lg:inline-flex"
            >
              + Notice
            </a>

            <a
              href="/question-builder"
              className="hidden h-10 items-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-800 hover:bg-slate-50 xl:inline-flex"
            >
              Paper Builder
            </a>

            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              className="h-10 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Refreshing…" : "↻ Sync"}
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-[1600px] space-y-5 p-4 sm:p-6 xl:p-7">
          {error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => void load()}
                className="font-bold underline"
              >
                Retry
              </button>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
            >
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice("")}
                className="text-lg font-bold"
                aria-label="Dismiss notice"
              >
                ×
              </button>
            </div>
          )}

          {section === "Overview" && (
            <>
              <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-xs sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-lg text-white shadow-md shadow-blue-200">
                    ✦
                  </span>
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-blue-600">
                      Institute control center
                    </p>
                    <h2 className="mt-0.5 text-2xl font-black tracking-tight sm:text-3xl">
                      Welcome back, Admin
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {today || "TEJ Institute"} · {data.stats.activeStaff}{" "}
                      active / {data.stats.inactiveStaff} inactive staff
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openSection("Site Control")}
                    className="h-10 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    Open Site Control →
                  </button>
                  <a
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 hover:bg-slate-50"
                  >
                    Preview Live Site ↗
                  </a>
                </div>
              </section>

              <section className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-6">
                {stats.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => openSection(item.target)}
                    className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-500">
                        {item.label}
                      </p>
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl text-base ${item.color}`}
                      >
                        {item.icon}
                      </span>
                    </div>
                    <p className="mt-3 text-2xl font-black tabular-nums text-slate-900 sm:text-3xl">
                      {loading ? "—" : Number(item.value ?? 0).toLocaleString()}
                    </p>
                  </button>
                ))}
              </section>

              {/* Direct command bar */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold">Instant site &amp; ops actions</h3>
                    <p className="text-xs text-slate-500">
                      Jump straight into publishing, admissions, exams, or fees
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openSection("Site Control")}
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    All 13 consoles →
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                  {[
                    { label: "News & Gallery", href: "/staff/news-events" },
                    { label: "Announcements", href: "/staff/announcements" },
                    { label: "Testimonials", href: "/staff/testimonials" },
                    { label: "Enquiries", href: "/staff/enquiries" },
                    { label: "Courses", href: "/staff/courses" },
                    { label: "Fees", href: "/staff/fees" },
                    { label: "Attendance", href: "/staff/attendance" },
                    { label: "Results", href: "/staff/results" },
                    { label: "TSTS Exams", href: "/staff/tsts" },
                    { label: "Assignments", href: "/staff/assignments" },
                    { label: "Paper Builder", href: "/question-builder" },
                    { label: "Settings", href: "/staff/settings" },
                  ].map((action) => (
                    <a
                      key={action.href}
                      href={action.href}
                      className="flex h-11 items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-xs font-bold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
                    >
                      <span className="truncate">{action.label}</span>
                      <span className="text-slate-400">→</span>
                    </a>
                  ))}
                </div>
              </section>

              <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold">Institute overview</h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Current records across your institute
                      </p>
                    </div>
                    <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                      Live
                    </span>
                  </div>

                  <div className="mt-5 space-y-4">
                    {[
                      {
                        label: "Students",
                        value: data.stats.totalStudents,
                        total: Math.max(data.stats.totalStudents, data.stats.totalStaff, 1),
                        color: "bg-blue-600",
                      },
                      {
                        label: "Staff / Faculty",
                        value: data.stats.totalStaff,
                        total: Math.max(data.stats.totalStudents, data.stats.totalStaff, 1),
                        color: "bg-sky-500",
                      },
                      {
                        label: "Batches",
                        value: data.stats.totalBatches,
                        total: Math.max(data.stats.totalBatches, data.stats.totalCourses, 1),
                        color: "bg-cyan-500",
                      },
                      {
                        label: "Resources",
                        value: data.stats.totalResources,
                        total: Math.max(data.stats.totalResources, data.stats.totalCourses, 1),
                        color: "bg-indigo-500",
                      },
                    ].map((item) => (
                      <div key={item.label}>
                        <div className="mb-1.5 flex items-center justify-between text-sm">
                          <span className="font-semibold text-slate-600">{item.label}</span>
                          <span className="font-extrabold tabular-nums text-slate-900">
                            {loading ? "—" : item.value.toLocaleString()}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{
                              width: `${Math.max(4, Math.min(100, (item.value / item.total) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                  <h3 className="font-extrabold">Directories</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Inspect, filter, and act on live records
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {(
                      [
                        { label: "Students", icon: "♙", color: "bg-blue-50 text-blue-700" },
                        { label: "Staff / Faculty", icon: "♧", color: "bg-sky-50 text-sky-700" },
                        { label: "Batches", icon: "▤", color: "bg-cyan-50 text-cyan-700" },
                        { label: "Resources", icon: "▣", color: "bg-indigo-50 text-indigo-700" },
                      ] as { label: SectionKey; icon: string; color: string }[]
                    ).map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => openSection(item.label)}
                        className="rounded-xl border border-slate-100 p-4 text-left transition hover:border-blue-200 hover:bg-blue-50/40"
                      >
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg ${item.color}`}
                        >
                          {item.icon}
                        </span>
                        <span className="mt-2.5 block text-sm font-bold">{item.label}</span>
                        <span className="mt-0.5 block text-xs text-slate-400">Open →</span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      openSection("Staff / Faculty");
                      beginAddStaff();
                    }}
                    className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white shadow-xs transition hover:bg-blue-700"
                  >
                    <span>＋</span> Add staff member
                  </button>
                </div>
              </section>
            </>
          )}

          {section === "Site Control" && (
            <section className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <div>
                  <h2 className="text-lg font-black">Website &amp; portal control</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Every public-facing feed and staff module wired in your app.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center rounded-xl border border-slate-200 px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Public Home ↗
                  </a>
                  <a
                    href="/login/student"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center rounded-xl border border-slate-200 px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Student Login ↗
                  </a>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {WEBSITE_MODULES.map((mod) => (
                  <article
                    key={mod.href}
                    className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                  >
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-600">
                      {mod.group}
                    </p>
                    <h3 className="mt-1.5 text-base font-black text-slate-900">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-slate-500">
                      {mod.note}
                    </p>

                    <div className="mt-auto flex flex-wrap gap-2 pt-4">
                      <a
                        href={mod.href}
                        className="inline-flex h-10 flex-1 items-center justify-center rounded-xl bg-slate-900 px-3.5 text-xs font-bold text-white hover:bg-slate-800"
                      >
                        Manage →
                      </a>
                      {mod.liveHref && (
                        <a
                          href={mod.liveHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-10 items-center rounded-xl border border-slate-200 px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          Live ↗
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {section !== "Overview" && section !== "Site Control" && (
            <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
              <div className="space-y-3 border-b border-slate-100 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-black">{section} directory</h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {loading ? "Loading records…" : `${records.length} records shown`}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSortDir((d) => (d === "ASC" ? "DESC" : "ASC"))}
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Sort: {sortDir === "ASC" ? "A → Z" : "Z → A"}
                    </button>

                    <button
                      type="button"
                      onClick={exportDirectoryCsv}
                      disabled={loading || records.length === 0}
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Export CSV
                    </button>

                    {section === "Staff / Faculty" && (
                      <button
                        type="button"
                        onClick={beginAddStaff}
                        className="h-10 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700"
                      >
                        + Add staff
                      </button>
                    )}

                    {section === "Students" && (
                      <a
                        href="/staff/students"
                        className="inline-flex h-10 items-center rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700"
                      >
                        Enroll / Edit in Student Console →
                      </a>
                    )}

                    {section === "Batches" && (
                      <a
                        href="/staff/courses"
                        className="inline-flex h-10 items-center rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700"
                      >
                        Manage Courses &amp; Batches →
                      </a>
                    )}

                    {section === "Resources" && (
                      <a
                        href="/staff/resources"
                        className="inline-flex h-10 items-center rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700"
                      >
                        Upload / Assign →
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={`Search ${section.toLowerCase()}…`}
                    aria-label={`Search ${section}`}
                    className="min-h-11 flex-1 rounded-xl border border-slate-200 px-4 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:min-h-10 sm:text-sm"
                  />

                  {section !== "Resources" && (
                    <div
                      role="group"
                      aria-label="Filter by status"
                      className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1"
                    >
                      {(["ALL", "ACTIVE", "INACTIVE"] as StatusFilter[]).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setStatusFilter(status)}
                          className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-bold transition sm:flex-initial ${
                            statusFilter === status
                              ? "bg-white text-slate-900 shadow-xs"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          {status === "ALL" ? "All" : status === "ACTIVE" ? "Active" : "Inactive"}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bulk staff control bar */}
                {section === "Staff / Faculty" && (
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <button
                      type="button"
                      onClick={selectAllVisibleStaff}
                      className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      Select visible ({records.length})
                    </button>

                    {selectedStaffIds.length > 0 && (
                      <>
                        <span className="text-xs font-bold text-blue-700">
                          {selectedStaffIds.length} selected
                        </span>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void runBulkStaffStatus("ACTIVE")}
                          className="h-9 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Activate
                        </button>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void runBulkStaffStatus("INACTIVE")}
                          className="h-9 rounded-lg border border-amber-300 bg-amber-50 px-3 text-xs font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                        >
                          Freeze
                        </button>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            void runBulkStaffPermissions(ALL_PERMISSIONS, "Full access")
                          }
                          className="h-9 rounded-lg border border-blue-200 bg-blue-50 px-3 text-xs font-bold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                        >
                          Grant all perms
                        </button>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            void runBulkStaffPermissions(NO_PERMISSIONS, "No access")
                          }
                          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                        >
                          Strip perms
                        </button>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void runBulkRevokeSessions()}
                          className="h-9 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                        >
                          Force sign-out
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedStaffIds([])}
                          className="ml-auto text-xs font-bold text-slate-500 hover:underline"
                        >
                          Clear
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {section === "Batches" ? (
                <div className="divide-y divide-slate-100">
                  {records.map((batch) => (
                    <details key={batch.id} className="p-4 sm:p-5">
                      <summary className="cursor-pointer list-none">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-bold">{batch.name || "Unnamed batch"}</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {batch.course?.name || "No course assigned"} ·{" "}
                              {batch.enrollments?.length ?? 0} students
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <StatusPill
                              active={Boolean(batch.active)}
                              label={batch.active ? "Active" : "Inactive"}
                            />
                            <a
                              href="/staff/attendance"
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
                            >
                              Roll call
                            </a>
                          </div>
                        </div>
                      </summary>

                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[540px] text-left text-sm">
                          <thead className="bg-slate-50 text-xs text-slate-500">
                            <tr>
                              <th className="p-3">Student</th>
                              <th className="p-3">Student ID</th>
                              <th className="p-3">Mobile</th>
                              <th className="p-3">Email</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(batch.enrollments ?? []).map((enrollment: RecordItem) => (
                              <tr key={enrollment.id} className="border-t border-slate-100">
                                <td className="p-3 font-medium">
                                  {enrollment.student?.user?.name || "Unnamed"}
                                </td>
                                <td className="p-3 font-mono text-xs">
                                  {enrollment.student?.studentCode || "—"}
                                </td>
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
                <>
                  {/* Mobile cards */}
                  <div className="divide-y divide-slate-100 lg:hidden">
                    {records.map((item, index) => (
                      <article key={item.id || index} className="space-y-3 p-4">
                        {section === "Students" && (
                          <>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-sm font-bold">
                                  {item.user?.name || item.name || "Unnamed student"}
                                </p>
                                <p className="font-mono text-xs text-slate-500">
                                  {item.studentCode || "—"}
                                </p>
                              </div>
                              <StatusPill
                                active={statusIsActive(item.user?.status ?? item.status)}
                                label={item.user?.status ?? item.status ?? "Unknown"}
                              />
                            </div>
                            <p className="text-xs text-slate-600">
                              {item.user?.mobile || item.mobile || "—"}
                              {item.user?.email || item.email
                                ? ` · ${item.user?.email || item.email}`
                                : ""}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {(item.user?.mobile || item.mobile) && (
                                <a
                                  href={`tel:${item.user?.mobile || item.mobile}`}
                                  className="inline-flex h-10 items-center rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700"
                                >
                                  Call
                                </a>
                              )}
                              {item.studentCode && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    copyText(String(item.studentCode), "Student ID copied.")
                                  }
                                  className="h-10 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700"
                                >
                                  Copy ID
                                </button>
                              )}
                              {statusIsActive(item.user?.status ?? item.status) && (
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => void deactivateStudentDirect(item)}
                                  className="h-10 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 disabled:opacity-50"
                                >
                                  Deactivate
                                </button>
                              )}
                            </div>
                          </>
                        )}

                        {section === "Staff / Faculty" && (
                          <>
                            <div className="flex items-start justify-between gap-2">
                              <label className="flex items-start gap-2.5">
                                <input
                                  type="checkbox"
                                  checked={selectedStaffIds.includes(String(item.id))}
                                  onChange={() => toggleStaffSelection(String(item.id))}
                                  className="mt-1 h-4 w-4 accent-blue-600"
                                />
                                <div>
                                  <p className="text-sm font-bold">
                                    {item.name || "Unnamed staff"}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {item.facultyProfile?.designation || item.designation || "Faculty"}{" "}
                                    · {item.facultyProfile?.employeeCode || item.employeeCode || "No ID"}
                                  </p>
                                </div>
                              </label>
                              <StatusPill
                                active={statusIsActive(item.status)}
                                label={item.status || "Unknown"}
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => beginEdit(item, "Profile")}
                                className="h-10 rounded-xl bg-blue-600 text-xs font-bold text-white"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => beginEdit(item, "Permissions")}
                                className="h-10 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
                              >
                                Perms
                              </button>
                              <button
                                type="button"
                                onClick={() => void openSessions(item)}
                                className="h-10 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
                              >
                                Sessions
                              </button>
                              <button
                                type="button"
                                onClick={() => void resetStaffPassword(item)}
                                disabled={saving}
                                className="h-10 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-50"
                              >
                                Reset Pass
                              </button>
                              <button
                                type="button"
                                onClick={() => void changeStaffStatus(item)}
                                disabled={saving}
                                className="h-10 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-50"
                              >
                                {statusIsActive(item.status) ? "Freeze" : "Activate"}
                              </button>
                              <button
                                type="button"
                                onClick={() => beginDuplicateStaff(item)}
                                className="h-10 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
                              >
                                Clone Role
                              </button>
                            </div>
                          </>
                        )}

                        {section === "Resources" && (
                          <>
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-bold">
                                {item.title || item.fileName || "Untitled resource"}
                              </p>
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                {item.type || "—"}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">
                              {[item.course?.name, item.chapter?.title].filter(Boolean).join(" · ") ||
                                "—"}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {item.url && (
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex h-10 items-center rounded-xl border border-slate-200 px-3 text-xs font-bold text-blue-700"
                                >
                                  Open ↗
                                </a>
                              )}
                              {item.url && (
                                <button
                                  type="button"
                                  onClick={() => copyText(String(item.url), "Resource URL copied.")}
                                  className="h-10 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700"
                                >
                                  Copy URL
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => void deleteResourceDirect(item)}
                                className="h-10 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 disabled:opacity-50"
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </article>
                    ))}
                    {!loading && records.length === 0 && <Empty />}
                  </div>

                  {/* Desktop table */}
                  <div className="hidden overflow-x-auto lg:block">
                    <table className="w-full min-w-[780px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                          {(section === "Students"
                            ? ["Student", "Student ID", "Mobile", "Email", "Class / Goal", "Status", "Actions"]
                            : section === "Staff / Faculty"
                              ? ["", "Staff member", "Employee ID", "Mobile", "Designation", "Status", "Actions"]
                              : ["Resource", "Type", "Course", "Chapter", "Access", "Actions"]
                          ).map((heading, idx) => (
                            <th key={`${heading}-${idx}`} className="whitespace-nowrap p-3 font-bold">
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {records.map((item, index) => (
                          <tr key={item.id || index} className="border-t border-slate-100 hover:bg-slate-50">
                            {section === "Students" && (
                              <>
                                <td className="p-3 font-semibold">
                                  {item.user?.name || item.name || "Unnamed student"}
                                </td>
                                <td className="p-3 font-mono text-xs">{item.studentCode || "—"}</td>
                                <td className="p-3">{item.user?.mobile || item.mobile || "—"}</td>
                                <td className="p-3">{item.user?.email || item.email || "—"}</td>
                                <td className="p-3">
                                  {[
                                    item.user?.className ?? item.className,
                                    item.user?.examGoal ?? item.examGoal,
                                  ]
                                    .filter(Boolean)
                                    .join(" · ") || "—"}
                                </td>
                                <td className="p-3">
                                  <StatusPill
                                    active={statusIsActive(item.user?.status ?? item.status)}
                                    label={item.user?.status ?? item.status ?? "Unknown"}
                                  />
                                </td>
                                <td className="p-3">
                                  <div className="flex flex-wrap gap-1.5">
                                    {item.studentCode && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          copyText(String(item.studentCode), "Student ID copied.")
                                        }
                                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold hover:bg-slate-100"
                                      >
                                        Copy ID
                                      </button>
                                    )}
                                    {statusIsActive(item.user?.status ?? item.status) && (
                                      <button
                                        type="button"
                                        disabled={saving}
                                        onClick={() => void deactivateStudentDirect(item)}
                                        className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                                      >
                                        Deactivate
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </>
                            )}

                            {section === "Staff / Faculty" && (
                              <>
                                <td className="p-3">
                                  <input
                                    type="checkbox"
                                    aria-label={`Select ${item.name || "staff"}`}
                                    checked={selectedStaffIds.includes(String(item.id))}
                                    onChange={() => toggleStaffSelection(String(item.id))}
                                    className="h-4 w-4 accent-blue-600"
                                  />
                                </td>
                                <td className="p-3">
                                  <p className="font-semibold">{item.name || "Unnamed staff"}</p>
                                  {item.email && (
                                    <p className="mt-0.5 text-xs text-slate-500">{item.email}</p>
                                  )}
                                </td>
                                <td className="p-3 font-mono text-xs">
                                  {item.facultyProfile?.employeeCode || item.employeeCode || "—"}
                                </td>
                                <td className="p-3">{item.mobile || "—"}</td>
                                <td className="p-3">
                                  {item.facultyProfile?.designation || item.designation || "Faculty"}
                                </td>
                                <td className="p-3">
                                  <StatusPill
                                    active={statusIsActive(item.status)}
                                    label={item.status || "Unknown"}
                                  />
                                </td>
                                <td className="p-3">
                                  <div className="flex flex-wrap gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => beginEdit(item, "Profile")}
                                      className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => beginEdit(item, "Permissions")}
                                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold hover:bg-slate-100"
                                    >
                                      Perms
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => void openSessions(item)}
                                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold hover:bg-slate-100"
                                    >
                                      Sessions
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => void resetStaffPassword(item)}
                                      disabled={saving}
                                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold hover:bg-slate-100 disabled:opacity-50"
                                    >
                                      Reset Pass
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => beginDuplicateStaff(item)}
                                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold hover:bg-slate-100"
                                    >
                                      Clone Role
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => void changeStaffStatus(item)}
                                      disabled={saving}
                                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold hover:bg-slate-100 disabled:opacity-50"
                                    >
                                      {statusIsActive(item.status) ? "Freeze" : "Activate"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => void deactivateStaff(item)}
                                      disabled={saving}
                                      className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                                    >
                                      Deactivate
                                    </button>
                                  </div>
                                </td>
                              </>
                            )}

                            {section === "Resources" && (
                              <>
                                <td className="p-3 font-semibold">
                                  {item.title || item.fileName || "Untitled resource"}
                                </td>
                                <td className="p-3">{item.type || "—"}</td>
                                <td className="p-3">{item.course?.name || "—"}</td>
                                <td className="p-3">{item.chapter?.title || "—"}</td>
                                <td className="p-3">{item.accessLevel || "—"}</td>
                                <td className="p-3">
                                  <div className="flex flex-wrap gap-1.5">
                                    {item.url && (
                                      <a
                                        href={item.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-blue-700 hover:bg-slate-100"
                                      >
                                        Open ↗
                                      </a>
                                    )}
                                    {item.url && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          copyText(String(item.url), "Resource URL copied.")
                                        }
                                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold hover:bg-slate-100"
                                      >
                                        Copy URL
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      disabled={saving}
                                      onClick={() => void deleteResourceDirect(item)}
                                      className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {!loading && records.length === 0 && <Empty />}
                  </div>
                </>
              )}
            </section>
          )}

          <footer className="border-t border-slate-200 py-5 text-xs text-slate-500">
            TEJ Institute · Administrator control center
          </footer>
        </div>
      </section>

      {/* Create / edit staff modal */}
      {(editingStaff || creatingStaff) && staffForm && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-staff-title"
        >
          <div className="mx-auto my-4 grid w-full max-w-6xl gap-4 lg:grid-cols-[290px_minmax(0,1fr)]">
            <aside className="h-fit rounded-3xl border border-white/80 bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                  STAFF PROFILE
                </span>
                <button
                  type="button"
                  onClick={closeStaffForm}
                  aria-label="Close staff modal"
                  className="rounded-xl px-3 py-1 text-2xl text-slate-400 hover:bg-slate-100"
                >
                  ×
                </button>
              </div>

              <div className="mx-auto mt-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-sky-100 text-2xl font-black text-blue-700 ring-4 ring-blue-50">
                {(staffForm.name || "S").trim().slice(0, 2).toUpperCase()}
              </div>

              <h2 id="edit-staff-title" className="mt-4 text-center text-xl font-black">
                {staffForm.name || (creatingStaff ? "New staff member" : "Staff member")}
              </h2>
              <p className="mt-1 text-center text-sm text-slate-500">
                {staffForm.designation || "Faculty / Staff"}
              </p>

              <div className="mt-5 space-y-3 rounded-2xl bg-slate-50 p-4 text-sm">
                <ProfileLine label="Email" value={staffForm.email || "Not provided"} />
                <ProfileLine label="Mobile" value={staffForm.mobile || "Not provided"} />
                <ProfileLine label="Employee ID" value={staffForm.employeeCode || "Not assigned"} />
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Status</span>
                  <StatusPill active={statusIsActive(staffForm.status)} label={staffForm.status} />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-slate-100 p-3">
                  <p className="text-xs text-slate-500">Permissions</p>
                  <p className="mt-1 text-xl font-black">
                    {enabledPermissionCount}
                    <span className="text-xs font-medium text-slate-400"> / 6</span>
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 p-3">
                  <p className="text-xs text-slate-500">Account</p>
                  <p className="mt-1 text-sm font-bold">{creatingStaff ? "New" : "Existing"}</p>
                </div>
              </div>

              {!creatingStaff && editingStaff && (
                <button
                  type="button"
                  onClick={() => void openSessions(editingStaff)}
                  className="mt-4 h-10 w-full rounded-xl border border-slate-200 px-4 text-xs font-bold hover:border-blue-300 hover:bg-blue-50"
                >
                  View device sessions
                </button>
              )}
            </aside>

            <form
              onSubmit={saveStaff}
              className="min-w-0 overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl"
            >
              <div className="border-b border-slate-100 px-5 pt-6 sm:px-7">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                  TEJ Institute · Access administration
                </p>
                <h3 className="mt-1.5 text-2xl font-black tracking-tight">
                  {creatingStaff ? "Create staff account" : "Manage staff account"}
                </h3>
                <p className="mt-1 pb-4 text-sm text-slate-500">
                  Manage identity, permissions, device sessions, and status.
                </p>

                <div className="-mb-px flex gap-1 overflow-x-auto">
                  {(
                    [
                      "Profile",
                      "Permissions",
                      "Device",
                      "Status",
                      ...(!creatingStaff ? ["Delete"] : []),
                    ] as StaffTab[]
                  ).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStaffTab(tab)}
                      className={`shrink-0 border-b-2 px-4 py-3 text-sm font-bold transition ${
                        staffTab === tab
                          ? "border-blue-600 text-blue-700"
                          : "border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-h-[360px] p-5 sm:p-7">
                {staffTab === "Profile" && (
                  <div>
                    <h4 className="text-lg font-black">Staff details</h4>
                    <p className="mt-1 text-sm text-slate-500">
                      Identity and contact information.
                    </p>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <Field label="Full name *">
                        <input
                          required
                          value={staffForm.name}
                          onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                          placeholder="Full name"
                          className={inputClass}
                        />
                      </Field>
                      <Field label="Mobile *">
                        <input
                          required
                          inputMode="numeric"
                          value={staffForm.mobile}
                          onChange={(e) =>
                            setStaffForm({ ...staffForm, mobile: cleanPhone(e.target.value) })
                          }
                          placeholder="10 digit mobile"
                          className={inputClass}
                        />
                      </Field>
                      <Field label="Email address">
                        <input
                          type="email"
                          value={staffForm.email}
                          onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                          placeholder="name@tejinstitute.in"
                          className={inputClass}
                        />
                      </Field>
                      <Field label="Employee ID">
                        <input
                          value={staffForm.employeeCode}
                          onChange={(e) =>
                            setStaffForm({ ...staffForm, employeeCode: e.target.value })
                          }
                          placeholder="TEJ-FAC-001"
                          className={inputClass}
                        />
                      </Field>
                      <Field label="Designation">
                        <input
                          value={staffForm.designation}
                          onChange={(e) =>
                            setStaffForm({ ...staffForm, designation: e.target.value })
                          }
                          placeholder="Faculty / coordinator"
                          className={inputClass}
                        />
                      </Field>
                      <Field
                        label={
                          creatingStaff
                            ? "Initial password *"
                            : "Change password (optional)"
                        }
                      >
                        <input
                          type="password"
                          minLength={8}
                          autoComplete="new-password"
                          required={creatingStaff}
                          value={staffForm.password}
                          onChange={(e) =>
                            setStaffForm({ ...staffForm, password: e.target.value })
                          }
                          placeholder={
                            creatingStaff
                              ? "Minimum 8 characters"
                              : "Leave blank to keep current"
                          }
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const generated = generateTempPassword();
                            setStaffForm({ ...staffForm, password: generated });
                            copyText(generated, `Generated & copied password: ${generated}`);
                          }}
                          className="mt-1.5 text-xs font-bold text-blue-600 hover:underline"
                        >
                          Generate &amp; copy strong password
                        </button>
                      </Field>
                      <div className="sm:col-span-2">
                        <Field label="Profile note / bio">
                          <textarea
                            rows={3}
                            value={staffForm.bio}
                            onChange={(e) => setStaffForm({ ...staffForm, bio: e.target.value })}
                            placeholder="Subjects taught or coordinator notes"
                            className={inputClass}
                          />
                        </Field>
                      </div>
                    </div>
                  </div>
                )}

                {staffTab === "Permissions" && (
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="text-lg font-black">Access permissions</h4>
                        <p className="mt-1 text-sm text-slate-500">
                          Choose which staff modules this account can open.
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setStaffForm({ ...staffForm, permissions: { ...ALL_PERMISSIONS } })
                          }
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-50"
                        >
                          Grant all
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setStaffForm({ ...staffForm, permissions: { ...NO_PERMISSIONS } })
                          }
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-50"
                        >
                          Clear all
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 rounded-2xl border border-slate-200 p-2 sm:p-4">
                      {PERMISSION_ITEMS.map((permission) => (
                        <label
                          key={permission.key}
                          className="flex cursor-pointer items-center justify-between gap-4 border-b border-slate-100 p-3.5 last:border-0 hover:bg-blue-50/40"
                        >
                          <span>
                            <span className="block text-sm font-bold">{permission.label}</span>
                            <span className="mt-0.5 block text-xs text-slate-500">
                              {permission.description}
                            </span>
                          </span>
                          <input
                            type="checkbox"
                            checked={staffForm.permissions[permission.key]}
                            onChange={(e) =>
                              setStaffForm({
                                ...staffForm,
                                permissions: {
                                  ...staffForm.permissions,
                                  [permission.key]: e.target.checked,
                                },
                              })
                            }
                            className="h-5 w-5 accent-blue-600"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {staffTab === "Device" && (
                  <div>
                    <h4 className="text-lg font-black">Device &amp; login activity</h4>
                    <p className="mt-1 text-sm text-slate-500">
                      Review active sessions or sign the account out everywhere.
                    </p>
                    {creatingStaff ? (
                      <div className="mt-5 rounded-2xl border border-dashed p-8 text-center text-sm text-slate-500">
                        Device activity is available after creating the account.
                      </div>
                    ) : (
                      <div className="mt-5 rounded-2xl border border-slate-200 p-5">
                        <p className="font-bold">Recorded login sessions</p>
                        <p className="mt-1 text-sm text-slate-500">
                          Inspect session timestamps or revoke all sessions.
                        </p>
                        <button
                          type="button"
                          onClick={() => editingStaff && void openSessions(editingStaff)}
                          className="mt-4 h-10 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700"
                        >
                          View device sessions
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {staffTab === "Status" && (
                  <div>
                    <h4 className="text-lg font-black">Account status</h4>
                    <p className="mt-1 text-sm text-slate-500">
                      Inactive or blocked accounts cannot sign in.
                    </p>
                    <div className="mt-5 rounded-2xl border border-slate-200 p-5">
                      <p className="text-sm font-bold">Choose status</p>
                      <div className="mt-3 flex flex-wrap items-center gap-4">
                        <StatusPill
                          active={statusIsActive(staffForm.status)}
                          label={staffForm.status}
                        />
                        <select
                          value={staffForm.status}
                          onChange={(e) => setStaffForm({ ...staffForm, status: e.target.value })}
                          className={`${inputClass} mt-0 max-w-xs`}
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="INACTIVE">Inactive / Frozen</option>
                          <option value="BLOCKED">Blocked</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {staffTab === "Delete" && (
                  <div>
                    <h4 className="text-lg font-black">Deactivate staff account</h4>
                    <p className="mt-1 text-sm text-slate-500">
                      Disables sign-in while keeping historical academic records.
                    </p>
                    <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-6">
                      <h5 className="font-black text-rose-900">
                        Deactivate {staffForm.name || "this staff member"}?
                      </h5>
                      <p className="mt-2 text-sm leading-6 text-rose-800">
                        Existing sessions should be cleared and sign-in blocked.
                      </p>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => {
                          if (editingStaff) void deactivateStaff(editingStaff);
                        }}
                        className="mt-4 h-10 rounded-xl bg-rose-600 px-4 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                      >
                        Deactivate account
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-5 py-4 sm:px-7">
                <p className="text-xs text-slate-500">
                  {staffTab === "Permissions"
                    ? `${enabledPermissionCount} of 6 access areas enabled`
                    : "Changes apply when saved."}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={closeStaffForm}
                    className="h-10 rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  {staffTab !== "Delete" && (
                    <button
                      type="submit"
                      disabled={saving}
                      className="h-10 rounded-xl bg-blue-600 px-5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 disabled:opacity-50"
                    >
                      {saving
                        ? "Saving…"
                        : creatingStaff
                          ? "Create staff account"
                          : "Save changes"}
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sessions modal */}
      {sessionStaff && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-slate-950/60 p-0 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sessions-title"
        >
          <section className="w-full max-w-2xl overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  Account security
                </p>
                <h2 id="sessions-title" className="mt-1 text-xl font-black">
                  Sessions · {sessionStaff.name || "Staff member"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Review recorded sessions or sign this account out everywhere.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSessionStaff(null);
                  setSessions([]);
                }}
                className="rounded-lg px-3 py-1 text-2xl text-slate-500 hover:bg-slate-100"
                aria-label="Close sessions"
              >
                ×
              </button>
            </div>

            <div className="max-h-[60dvh] space-y-3 overflow-y-auto p-5">
              {sessionsError && (
                <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                  {sessionsError}
                </p>
              )}
              {sessionsLoading && <p className="text-sm text-slate-500">Loading sessions…</p>}
              {!sessionsLoading && !sessionsError && sessions.length === 0 && (
                <Empty message="No active sessions for this account." />
              )}
              {sessions.map((session) => (
                <article key={session.id} className="rounded-xl border border-slate-200 p-4">
                  <p className="break-all font-mono text-xs font-bold text-slate-800">
                    {session.id}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Created: {formatDate(session.createdAt)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Expires: {formatDate(session.expiresAt)}
                  </p>
                </article>
              ))}
            </div>

            <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200 bg-slate-50 p-4 sm:p-5">
              <button
                type="button"
                onClick={() => void openSessions(sessionStaff)}
                className="h-10 rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold hover:bg-slate-100"
              >
                Refresh sessions
              </button>
              <button
                type="button"
                onClick={() => void revokeSessions()}
                disabled={sessionsLoading}
                className="h-10 rounded-xl bg-rose-600 px-4 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Revoke all sessions
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
      {label}
      {children}
    </label>
  );
}

function ProfileLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="shrink-0 text-slate-500">{label}</span>
      <span className="break-all text-right text-xs font-semibold text-slate-800">
        {value}
      </span>
    </div>
  );
}

function StatusPill({ active, label }: { active: boolean; label: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
        active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
      }`}
    >
      {label}
    </span>
  );
}

function Empty({ message = "No records found." }: { message?: string }) {
  return <div className="p-10 text-center text-sm text-slate-500">{message}</div>;
}