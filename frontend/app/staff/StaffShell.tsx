"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

type StaffShellProps = {
  children: ReactNode;
  userName: string;
  role: string;
};

const navigation = [
  { label: "Master Dashboard", href: "/staff", icon: "layout-dashboard" },
  { label: "Students", href: "/staff/students", icon: "users" },
  { label: "Fees", href: "/staff/fees", icon: "dollar-sign" },
  { label: "Faculty", href: "/staff/faculty", icon: "graduation-cap" },
  { label: "Courses", href: "/staff/courses", icon: "book-open" },
  { label: "Resources", href: "/staff/resources", icon: "folder-open" },
  { label: "News & Events", href: "/staff/news-events", icon: "calendar-days" },
  { label: "Testimonials", href: "/staff/testimonials", icon: "graduation-cap" },
  { label: "Announcements", href: "/staff/announcements", icon: "megaphone" },
  { label: "Attendance", href: "/staff/attendance", icon: "clipboard-check" },
  { label: "Enquiries", href: "/staff/enquiries", icon: "message-circle" },
  { label: "Results", href: "/staff/results", icon: "chart-no-axes-column" },
  { label: "Assignments", href: "/staff/assignments", icon: "file-check" },
  { label: "TSTS", href: "/staff/tsts", icon: "book-open" },
  { label: "Question Builder", href: "/question-builder", icon: "layout-dashboard" },
];

const secondaryNavigation = [
  { label: "Settings", href: "/staff/settings", icon: "settings" },
];

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const paths: Record<string, ReactNode> = {
    "layout-dashboard": (
      <>
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="14" y="3" width="7" height="5" rx="2" />
        <rect x="14" y="11" width="7" height="10" rx="2" />
        <rect x="3" y="14" width="8" height="7" rx="2" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    "graduation-cap": (
      <>
        <path d="m2 10 10-5 10 5-10 5-10-5Z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5M22 10v6" />
      </>
    ),
    "book-open": (
      <>
        <path d="M12 7v14" />
        <path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-4a3 3 0 0 0-3 2 3 3 0 0 0-3-2H5a2 2 0 0 1-2-2Z" />
      </>
    ),
    "folder-open": (
      <>
        <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v2" />
        <path d="M3 7v12a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2l2-8H5l-2 8" />
      </>
    ),
    "calendar-days": (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18M8 15h.01M12 15h.01M16 15h.01M8 18h.01M12 18h.01" />
      </>
    ),
    megaphone: (
      <>
        <path d="m3 11 18-5v12L3 13v-2Z" />
        <path d="m7 14 2 6h4l-3-7M21 10l2-2M21 15l2 2" />
      </>
    ),
    "clipboard-check": (
      <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4.5V3h6v1.5M8 12l3 3 5-5" />
      </>
    ),
    "message-circle": (
      <>
        <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
      </>
    ),
    "chart-no-axes-column": (
      <>
        <path d="M3 3v18h18M9 17V9M14 17V5M19 17v-6" />
      </>
    ),
    "file-check": (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 15l2.5 2.5L16 12" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4L7.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name] ?? <circle cx="12" cy="12" r="8" />}
    </svg>
  );
}

export default function StaffShell({
  children,
  userName,
  role,
}: StaffShellProps) {
  const pathname = usePathname();

  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const initial = userName.trim().charAt(0).toUpperCase() || "S";

  useEffect(() => {
    setDark(localStorage.getItem("tej-staff-theme") === "dark");
    setCollapsed(localStorage.getItem("tej-staff-sidebar") === "collapsed");
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      localStorage.setItem("tej-staff-theme", dark ? "dark" : "light");
    }
  }, [dark, ready]);

  useEffect(() => {
    if (ready) {
      localStorage.setItem(
        "tej-staff-sidebar",
        collapsed ? "collapsed" : "expanded"
      );
    }
  }, [collapsed, ready]);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen && !profileOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setProfileOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [mobileOpen, profileOpen]);

  function isActive(href: string) {
    if (href === "/staff") return pathname === "/staff";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const shell = dark
    ? "bg-[#090f1e] text-slate-100"
    : "bg-[#f6f8fc] text-slate-900";

  const sidebar = dark
    ? "border-slate-800 bg-[#0d1527]"
    : "border-slate-200/80 bg-white";

  const border = dark ? "border-slate-800" : "border-slate-200";
  const muted = dark ? "text-slate-400" : "text-slate-500";

  const inactiveItem = dark
    ? "text-slate-400 hover:bg-slate-800/80 hover:text-white"
    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950";

  const activeItem = dark
    ? "bg-blue-500/15 text-blue-300"
    : "bg-blue-50 text-blue-700";

  const widthClass = collapsed ? "lg:w-[88px]" : "lg:w-[264px]";
  const mainOffset = collapsed ? "lg:pl-[88px]" : "lg:pl-[264px]";

  function renderNavigation(compact = false) {
    return (
      <>
        <p
          className={`mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] ${muted} ${
            compact ? "sr-only" : ""
          }`}
        >
          Main menu
        </p>

        {navigation.map((item) => {
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              title={compact ? item.label : undefined}
              aria-current={active ? "page" : undefined}
              className={`group relative mb-1 flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
                active
                  ? `${activeItem} shadow-sm`
                  : inactiveItem
              } ${compact ? "justify-center px-2" : ""}`}
            >
              {active && (
                <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-blue-600" />
              )}

              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-200 ${
                  active
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : dark
                      ? "bg-slate-800/80 text-slate-400 group-hover:bg-slate-700 group-hover:text-white"
                      : "bg-slate-100 text-slate-600 group-hover:bg-white group-hover:shadow-sm"
                }`}
              >
                <Icon name={item.icon} className="h-[18px] w-[18px]" />
              </span>

              {!compact && <span className="min-w-0 flex-1 truncate">{item.label}</span>}

              {!compact && active && (
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
              )}
            </Link>
          );
        })}

        <div className={`my-5 border-t ${border}`} />

        <p
          className={`mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] ${muted} ${
            compact ? "sr-only" : ""
          }`}
        >
          Preferences
        </p>

        {secondaryNavigation.map((item) => {
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              title={compact ? item.label : undefined}
              aria-current={active ? "page" : undefined}
              className={`mb-1 flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
                active ? activeItem : inactiveItem
              } ${compact ? "justify-center px-2" : ""}`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-500/10">
                <Icon name={item.icon} className="h-[18px] w-[18px]" />
              </span>
              {!compact && <span>{item.label}</span>}
            </Link>
          );
        })}
      </>
    );
  }

  return (
    <div className={`${dark ? "dark" : ""} ${shell} min-h-screen transition-colors duration-200`}>
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r transition-[width] duration-300 lg:flex ${sidebar} ${widthClass}`}
      >
        <Link
          href="/staff"
          className={`flex h-[76px] shrink-0 items-center border-b px-5 ${border} ${
            collapsed ? "justify-center" : "gap-3"
          }`}
        >
          <img
            src="/images/logo.png"
            alt="TEJ Institute"
            className="h-10 w-auto max-w-[155px] object-contain"
          />

          {!collapsed && (
            <span className="min-w-0">
              <span className="block text-sm font-black tracking-wide">
                TEJ INSTITUTE
              </span>
              <span className={`mt-0.5 block text-[9px] font-bold uppercase tracking-[0.2em] ${muted}`}>
                Staff workspace
              </span>
            </span>
          )}
        </Link>

        <div className={`px-5 pb-3 pt-6 ${collapsed ? "px-2 text-center" : ""}`}>
          {!collapsed && (
            <>
              <p className={`text-[10px] font-extrabold uppercase tracking-[0.18em] ${muted}`}>
                Management
              </p>
              <h2 className="mt-1 text-sm font-black">Staff Portal</h2>
            </>
          )}
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          {renderNavigation(collapsed)}
        </nav>

        <div className={`shrink-0 border-t p-3 ${border}`}>
          <div
            className={`mb-2 flex items-center gap-3 rounded-xl p-3 ${
              dark ? "bg-slate-800/70" : "bg-slate-50"
            } ${collapsed ? "justify-center px-1" : ""}`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-700 text-sm font-black text-white ring-4 ring-blue-500/10">
              {initial}
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-black">{userName || "Staff"}</p>
                <p className={`mt-1 text-[9px] font-bold uppercase tracking-wider ${muted}`}>
                  {role}
                </p>
              </div>
            )}
          </div>

          <Link
            href="/"
            title={collapsed ? "Back to website" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${inactiveItem} ${
              collapsed ? "justify-center px-1" : ""
            }`}
          >
            <Icon name="layout-dashboard" className="h-[18px] w-[18px]" />
            {!collapsed && "Back to website"}
          </Link>

          <a
            href="/api/auth/logout"
            title={collapsed ? "Logout" : undefined}
            className={`mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-500 transition hover:bg-rose-500/10 ${
              collapsed ? "justify-center px-1" : ""
            }`}
          >
            <span className="text-lg">↪</span>
            {!collapsed && "Logout"}
          </a>

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className={`mt-2 flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition ${border} ${inactiveItem}`}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <span>{collapsed ? "→" : "←"}</span>
            {!collapsed && "Collapse sidebar"}
          </button>
        </div>
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />

          <aside className={`absolute inset-y-0 left-0 flex w-[min(310px,88vw)] flex-col border-r shadow-2xl animate-in slide-in-from-left duration-200 ${sidebar}`}>
            <div className={`flex h-[76px] items-center justify-between border-b px-5 ${border}`}>
              <Link href="/staff" className="flex min-w-0 items-center gap-3">
                <img
                  src="/images/logo.png"
                  alt="TEJ Institute"
                  className="h-10 w-auto max-w-[130px] object-contain"
                />
                <span className="text-sm font-black">Staff Portal</span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className={`rounded-lg px-3 py-2 text-xl ${inactiveItem}`}
              >
                ×
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-3">
              {renderNavigation()}
            </nav>

            <div className={`border-t p-4 ${border}`}>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-black text-white">
                  {initial}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-black">{userName || "Staff"}</p>
                  <p className={`mt-1 text-xs uppercase ${muted}`}>{role}</p>
                </div>
              </div>

              <a
                href="/api/auth/logout"
                className="mt-4 flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-bold text-rose-500 transition hover:bg-rose-500/10"
              >
                ↪ Logout
              </a>
            </div>
          </aside>
        </div>
      )}

      {/* Main workspace */}
      <div className={`min-h-screen transition-[padding] duration-300 ${mainOffset}`}>
        <header
          className={`sticky top-0 z-30 flex h-[76px] items-center justify-between gap-3 border-b px-4 backdrop-blur-xl sm:px-6 lg:px-8 ${
            dark
              ? "border-slate-800 bg-[#090f1e]/90"
              : "border-slate-200/80 bg-white/90"
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition lg:hidden ${border} ${inactiveItem}`}
            >
              <span className="text-xl">☰</span>
            </button>

            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition lg:flex ${border} ${inactiveItem}`}
            >
              <span className="text-lg">☰</span>
            </button>

            <div className="min-w-0">
              <p className={`hidden text-[10px] font-extrabold uppercase tracking-[0.18em] sm:block ${muted}`}>
                TEJ Institute / Staff
              </p>

              <h1 className="truncate text-base font-black sm:mt-1 sm:text-lg">
                {navigation.find((item) => isActive(item.href))?.label ||
                  secondaryNavigation.find((item) => isActive(item.href))?.label ||
                  "Staff Workspace"}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className={`hidden text-xs font-semibold xl:block ${muted}`}>
              Academic Management
            </span>

            <button
              type="button"
              onClick={() => setDark(!dark)}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              aria-pressed={dark}
              className={`flex h-10 items-center gap-2 rounded-xl border px-3 text-xs font-bold transition sm:px-4 sm:text-sm ${border} ${inactiveItem}`}
            >
              <span aria-hidden="true">{dark ? "☀" : "☾"}</span>
              <span className="hidden sm:inline">{dark ? "Light mode" : "Dark mode"}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                aria-expanded={profileOpen}
                aria-label="Open account menu"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-700 text-sm font-black text-white shadow-md shadow-blue-600/20 ring-4 ring-blue-500/10 transition hover:scale-105"
              >
                {initial}
              </button>

              {profileOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close account menu"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setProfileOpen(false)}
                  />

                  <div className={`absolute right-0 top-12 z-50 w-60 rounded-2xl border p-3 shadow-xl ${sidebar}`}>
                    <div className={`border-b px-2 pb-3 ${border}`}>
                      <p className="truncate text-sm font-black">{userName || "Staff"}</p>
                      <p className={`mt-1 text-xs uppercase ${muted}`}>{role}</p>
                    </div>

                    <Link
                      href="/staff/settings"
                      className={`mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${inactiveItem}`}
                    >
                      <Icon name="settings" className="h-4 w-4" />
                      Account settings
                    </Link>

                    <Link
                      href="/"
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${inactiveItem}`}
                    >
                      <span>←</span>
                      Back to website
                    </Link>

                    <a
                      href="/api/auth/logout"
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-rose-500 transition hover:bg-rose-500/10"
                    >
                      <span>↪</span>
                      Logout
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="min-w-0 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}