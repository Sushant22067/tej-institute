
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
  { label: "Overview", href: "/staff", icon: "⌂" },
  { label: "Students", href: "/staff/students", icon: "♙" },
  { label: "Faculty", href: "/staff/faculty", icon: "♟" },
  { label: "Courses", href: "/staff/courses", icon: "▤" },
  { label: "Resources", href: "/staff/resources", icon: "▣" },
  { label: "News & Events", href: "/staff/news-events", icon: "▦" },
  { label: "Attendance", href: "/staff/attendance", icon: "✓" },
  { label: "Enquiries", href: "/staff/enquiries", icon: "✳" },
  { label: "Results", href: "/staff/results", icon: "▥" },
  { label: "Assignments", href: "/staff/assignments", icon: "▧" },
];

const secondaryNavigation = [
  { label: "Settings", href: "/staff/settings", icon: "⚙" },
];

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
    const savedTheme = localStorage.getItem("tej-staff-theme");
    const savedSidebar = localStorage.getItem("tej-staff-sidebar");

    setDark(savedTheme === "dark");
    setCollapsed(savedSidebar === "collapsed");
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
    if (!mobileOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  function isActive(href: string) {
    if (href === "/staff") return pathname === "/staff";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const shell = dark
    ? "bg-[#0b1120] text-slate-100"
    : "bg-[#f5f7fb] text-slate-900";

  const sidebar = dark
    ? "border-slate-800 bg-[#0f172a]"
    : "border-slate-200 bg-white";

  const muted = dark ? "text-slate-400" : "text-slate-500";

  const border = dark ? "border-slate-800" : "border-slate-200";

  const activeItem = dark
    ? "bg-blue-500/15 text-blue-300"
    : "bg-blue-50 text-blue-700";

  const inactiveItem = dark
    ? "text-slate-400 hover:bg-slate-800 hover:text-white"
    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950";

  const widthClass = collapsed ? "lg:w-[88px]" : "lg:w-[264px]";
  const mainOffset = collapsed ? "lg:pl-[88px]" : "lg:pl-[264px]";

  function renderNavigation(compact = false) {
    return (
      <>
        <p
          className={`mb-3 px-3 text-[10px] font-black uppercase tracking-[0.18em] ${muted} ${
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
              className={`group relative mb-1 flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                active ? activeItem : inactiveItem
              } ${compact ? "justify-center px-2" : ""}`}
            >
              {active && (
                <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-blue-600" />
              )}

              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg transition ${
                  active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                    : dark
                      ? "bg-slate-800 group-hover:bg-slate-700"
                      : "bg-slate-100 group-hover:bg-white"
                }`}
              >
                {item.icon}
              </span>

              {!compact && <span className="truncate">{item.label}</span>}

              {!compact && active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-500" />
              )}
            </Link>
          );
        })}

        <div className={`my-5 border-t ${border}`} />

        <p
          className={`mb-3 px-3 text-[10px] font-black uppercase tracking-[0.18em] ${muted} ${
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
              className={`mb-1 flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                active ? activeItem : inactiveItem
              } ${compact ? "justify-center px-2" : ""}`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-500/10 text-lg">
                {item.icon}
              </span>
              {!compact && item.label}
            </Link>
          );
        })}
      </>
    );
  }

  return (
    <div
      className={`${dark ? "dark" : ""} ${shell} min-h-screen transition-colors duration-200`}
    >
      {/* DESKTOP SIDEBAR */}

      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r transition-[width] duration-200 lg:flex ${sidebar} ${widthClass}`}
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
              <p className={`text-[10px] font-black uppercase tracking-[0.18em] ${muted}`}>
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
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white ring-4 ring-blue-500/10">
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
            <span className="text-lg">←</span>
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

      {/* MOBILE SIDEBAR */}

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />

          <aside className={`absolute inset-y-0 left-0 flex w-[min(300px,85vw)] flex-col border-r shadow-2xl ${sidebar}`}>
            <div className={`flex h-[76px] items-center justify-between border-b px-5 ${border}`}>
              <Link href="/staff" className="flex items-center gap-3">
                <img
                  src="/images/logo.png"
                  alt="TEJ Institute"
                  className="h-10 w-auto max-w-[140px] object-contain"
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
              <p className="truncate text-sm font-black">{userName || "Staff"}</p>
              <p className={`mt-1 text-xs uppercase ${muted}`}>{role}</p>

              <a
                href="/api/auth/logout"
                className="mt-4 block rounded-xl px-3 py-3 text-sm font-bold text-rose-500 hover:bg-rose-500/10"
              >
                ↪ Logout
              </a>
            </div>
          </aside>
        </div>
      )}

      {/* MAIN WORKSPACE */}

      <div className={`min-h-screen transition-[padding] duration-200 ${mainOffset}`}>
        <header className={`sticky top-0 z-30 flex h-[76px] items-center justify-between gap-3 border-b px-4 backdrop-blur-xl sm:px-6 lg:px-8 ${dark ? "border-slate-800 bg-[#0b1120]/90" : "border-slate-200 bg-white/90"}`}>
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-xl lg:hidden ${border} ${inactiveItem}`}
            >
              ☰
            </button>

            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg transition lg:flex ${border} ${inactiveItem}`}
            >
              ☰
            </button>

            <div className="min-w-0">
              <p className={`hidden text-[10px] font-black uppercase tracking-[0.18em] sm:block ${muted}`}>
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
              <span className="hidden sm:inline">
                {dark ? "Light mode" : "Dark mode"}
              </span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                aria-expanded={profileOpen}
                aria-label="Open account menu"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white ring-4 ring-blue-500/10 transition hover:bg-blue-700"
              >
                {initial}
              </button>

              {profileOpen && (
                <div className={`absolute right-0 top-12 z-50 w-60 rounded-2xl border p-3 shadow-xl ${sidebar}`}>
                  <div className={`border-b px-2 pb-3 ${border}`}>
                    <p className="truncate text-sm font-black">
                      {userName || "Staff"}
                    </p>
                    <p className={`mt-1 text-xs uppercase ${muted}`}>{role}</p>
                  </div>

                  <Link
                    href="/staff/settings"
                    className={`mt-2 block rounded-xl px-3 py-2.5 text-sm font-semibold ${inactiveItem}`}
                  >
                    ⚙ Account settings
                  </Link>

                  <Link
                    href="/"
                    className={`block rounded-xl px-3 py-2.5 text-sm font-semibold ${inactiveItem}`}
                  >
                    ← Back to website
                  </Link>

                  <a
                    href="/api/auth/logout"
                    className="block rounded-xl px-3 py-2.5 text-sm font-bold text-rose-500 hover:bg-rose-500/10"
                  >
                    ↪ Logout
                  </a>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="min-w-0 p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
