
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const navItems = [
  {
    label: "Dashboard",
    href: "/student",
    icon: "⌂",
  },
  {
    label: "My Tests",
    href: "/student/tests",
    icon: "✓",
  },
  {
    label: "My Courses",
    href: "/student/courses",
    icon: "▣",
  },
  {
    label: "Resources",
    href: "/student/resources",
    icon: "▤",
  },
  {
    label: "Results",
    href: "/student/results",
    icon: "▥",
  },
  {
    label: "Announcements",
    href: "/student/announcements",
    icon: "◌",
  },
  {
    label: "FEES",
    href: "/student/fees",
    icon: "₹",
  },
  {
    label: "Attendance",
    href: "/student/attendance",
    icon: "◌",
  },
  {
    label: "Schedules",
    href: "/student/schedules",
    icon: "◌",
  },
  {
    label: "Profile",
    href: "/student/profile",
    icon: "○",
  },
];

type StudentShellProps = {
  children: React.ReactNode;

  /*
   * These values can be passed from the server layout.
   * Keeping them optional means the shell remains easy
   * to use while the student data is being wired up.
   */
  studentName?: string | null;
  studentCode?: string | null;
  className?: string | null;
  examGoal?: string | null;
};

function getInitials(name?: string | null) {
  const value = name?.trim();

  if (!value) {
    return "ST";
  }

  const parts = value.split(/\s+/);

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return (
    parts[0].charAt(0) +
    parts[parts.length - 1].charAt(0)
  ).toUpperCase();
}

export default function StudentShell({
  children,
  studentName,
  studentCode,
  className,
  examGoal,
}: StudentShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const displayName =
    studentName?.trim() || "Student";

  const initials = getInitials(studentName);

  const displayClass =
    className?.trim() || "Class not assigned";

  const displayExam =
    examGoal?.trim() || "Exam not assigned";

  function isActive(href: string) {
    if (href === "/student") {
      return pathname === "/student";
    }

    return pathname.startsWith(href);
  }

  async function handleLogout() {
    if (loggingOut) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmed) {
      return;
    }

    setLoggingOut(true);

    try {
      const response = await fetch(
        "/api/auth/logout",
        {
          method: "POST",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Logout request failed."
        );
      }

      /*
       * Replace the current page instead of pushing
       * another history entry.
       */
      router.replace("/login");

      /*
       * Force Next.js to refresh its server state
       * after the session cookie has been destroyed.
       */
      router.refresh();
    } catch (error) {
      console.error(
        "Student logout failed:",
        error
      );

      setLoggingOut(false);

      window.alert(
        "Unable to logout right now. Please try again."
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f8fb] text-slate-950">
      {/* =====================================================
          SIDEBAR
      ====================================================== */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[270px] border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* =================================================
              LOGO
          ================================================== */}

          <div className="flex h-[76px] items-center border-b border-slate-100 px-6">
            <Link
              href="/student"
              onClick={() =>
                setMobileMenuOpen(false)
              }
              className="flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#075b9f] text-lg font-black text-white shadow-sm">
                T
              </div>

              <div>
                <p className="text-lg font-black tracking-tight text-slate-950">
                  TEJ
                </p>

                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  Student Portal
                </p>
              </div>
            </Link>
          </div>

          {/* =================================================
              NAVIGATION
          ================================================== */}

          <div className="px-4 pt-6">
            <p className="px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
              Learning
            </p>

            <nav className="mt-3 space-y-1">
              {navItems.map((item) => {
                const active = isActive(
                  item.href
                );

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() =>
                      setMobileMenuOpen(false)
                    }
                    className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold transition ${
                      active
                        ? "bg-[#eaf5fc] text-[#075b9f]"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-black ${
                        active
                          ? "bg-white text-[#075b9f]"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.icon}
                    </span>

                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* =================================================
              STUDENT ACCOUNT + LOGOUT
          ================================================== */}

          <div className="mt-auto border-t border-slate-100 p-4">
            {/* Student information */}

            <Link
              href="/student/profile"
              onClick={() =>
                setMobileMenuOpen(false)
              }
              className="block rounded-2xl bg-slate-50 p-4 transition hover:bg-slate-100"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#075b9f] text-xs font-black text-white">
                  {initials}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-slate-900">
                    {displayName}
                  </p>

                  <p className="truncate text-xs font-medium text-slate-400">
                    {studentCode ||
                      "Student ID pending"}
                  </p>
                </div>
              </div>

              <div className="mt-3 border-t border-slate-200 pt-3">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
                  Academic
                </p>

                <p className="mt-1 truncate text-xs font-bold text-slate-600">
                  {displayClass}
                  {" • "}
                  {displayExam}
                </p>
              </div>
            </Link>

            {/* Logout */}

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-3 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-black text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-sm font-black">
                {loggingOut ? "…" : "↪"}
              </span>

              <span>
                {loggingOut
                  ? "Logging out..."
                  : "Logout"}
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* =====================================================
          MOBILE OVERLAY
      ====================================================== */}

      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
          onClick={() =>
            setMobileMenuOpen(false)
          }
        />
      )}

      {/* =====================================================
          MAIN AREA
      ====================================================== */}

      <div className="lg:pl-[270px]">
        {/* =================================================
            HEADER
        ================================================== */}

        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-8">
          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-xl lg:hidden"
            onClick={() =>
              setMobileMenuOpen(true)
            }
            aria-label="Open menu"
          >
            ☰
          </button>

          {/* DESKTOP HEADER */}

          <div className="hidden lg:block">
            <p className="text-sm font-bold text-slate-400">
              TEJ Institute
            </p>

            <p className="text-sm font-black text-slate-900">
              Student Learning Portal
            </p>
          </div>

          {/* RIGHT SIDE */}

          <div className="ml-auto flex items-center gap-3">
            {/* NOTIFICATIONS */}

            <Link
              href="/student/notifications"
              className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-lg transition hover:bg-slate-50"
              aria-label="Notifications"
            >
              ◌

              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#f20d16]" />
            </Link>

            {/* PROFILE */}

            <Link
              href="/student/profile"
              className="flex items-center gap-3 rounded-xl p-1.5 pr-2 transition hover:bg-slate-50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#075b9f] text-sm font-black text-white">
                {initials}
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-[180px] truncate text-sm font-black text-slate-900">
                  {displayName}
                </p>

                <p className="text-xs font-medium text-slate-400">
                  Student
                </p>
              </div>
            </Link>
          </div>
        </header>

        {/* =================================================
            PAGE
        ================================================== */}

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
