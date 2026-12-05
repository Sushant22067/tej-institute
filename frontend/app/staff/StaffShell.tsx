"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

type StaffShellProps = {
  children: ReactNode;
  userName: string;
  role: string;
};

type IconName =
  | "layout-dashboard"
  | "users"
  | "indian-rupee"
  | "graduation-cap"
  | "book-open"
  | "folder-open"
  | "calendar-days"
  | "quote"
  | "megaphone"
  | "clipboard-check"
  | "message-circle"
  | "chart-column"
  | "file-check"
  | "award"
  | "sparkles"
  | "settings"
  | "panel-left"
  | "log-out"
  | "arrow-left"
  | "sun"
  | "moon"
  | "menu"
  | "x";

type NavItem = {
  label: string;
  href: string;
  icon: IconName;
};

type NavGroup = {
  heading: string;
  items: NavItem[];
};

const navGroups: NavGroup[] = [
  {
    heading: "Overview",
    items: [
      { label: "Master Dashboard", href: "/staff", icon: "layout-dashboard" },
      { label: "Enquiries", href: "/staff/enquiries", icon: "message-circle" },
    ],
  },
  {
    heading: "Academics",
    items: [
      { label: "Students", href: "/staff/students", icon: "users" },
      { label: "Courses", href: "/staff/courses", icon: "book-open" },
      { label: "Attendance", href: "/staff/attendance", icon: "clipboard-check" },
      { label: "Assignments", href: "/staff/assignments", icon: "file-check" },
      { label: "Results", href: "/staff/results", icon: "chart-column" },
      { label: "Resources", href: "/staff/resources", icon: "folder-open" },
    ],
  },
  {
    heading: "Tests & Tools",
    items: [
      { label: "TSTS", href: "/staff/tsts", icon: "award" },
      { label: "Question Builder", href: "/question-builder", icon: "sparkles" },
    ],
  },
  {
    heading: "Operations & Site",
    items: [
      { label: "Fees", href: "/staff/fees", icon: "indian-rupee" },
      { label: "Faculty", href: "/staff/faculty", icon: "graduation-cap" },
      { label: "Announcements", href: "/staff/announcements", icon: "megaphone" },
      { label: "News & Events", href: "/staff/news-events", icon: "calendar-days" },
      { label: "Testimonials", href: "/staff/testimonials", icon: "quote" },
    ],
  },
];

const settingsItem: NavItem = {
  label: "Settings",
  href: "/staff/settings",
  icon: "settings",
};

const allNavItems: NavItem[] = [
  ...navGroups.flatMap((group) => group.items),
  settingsItem,
];

function Icon({
  name,
  className = "h-[18px] w-[18px]",
}: {
  name: IconName;
  className?: string;
}) {
  const paths: Record<IconName, ReactNode> = {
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
    "indian-rupee": (
      <>
        <path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3a4.5 4.5 0 0 0 0-9" />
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
    quote: (
      <>
        <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.75-2-2-2H4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h4c0 1-.5 3-2 4" />
        <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.75-2-2-2h-4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h4c0 1-.5 3-2 4" />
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
    "chart-column": (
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
    award: (
      <>
        <circle cx="12" cy="8" r="6" />
        <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
      </>
    ),
    sparkles: (
      <>
        <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
        <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4L7.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z" />
      </>
    ),
    "panel-left": (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 3v18" />
      </>
    ),
    "log-out": (
      <>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="m16 17 5-5-5-5M21 12H9" />
      </>
    ),
    "arrow-left": (
      <>
        <path d="M19 12H5M12 19l-7-7 7-7" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </>
    ),
    moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    x: <path d="M18 6 6 18M6 6l12 12" />,
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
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

  const displayName = userName.trim() || "Staff";
  const initial = displayName.charAt(0).toUpperCase();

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

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  function isActive(href: string) {
    if (href === "/staff") return pathname === "/staff";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const currentPage = allNavItems.find((item) => isActive(item.href));

  const shellClass = dark
    ? "bg-[#090f1e] text-slate-100"
    : "bg-[#f6f8fc] text-slate-900";

  const surfaceClass = dark
    ? "border-slate-800 bg-[#0d1527]"
    : "border-slate-200/80 bg-white";

  const borderClass = dark ? "border-slate-800" : "border-slate-200/80";
  const mutedClass = dark ? "text-slate-400" : "text-slate-500";

  const inactiveClass = dark
    ? "text-slate-300 hover:bg-slate-800/80 hover:text-white"
    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950";

  const activeClass = dark
    ? "bg-blue-500/15 text-blue-300"
    : "bg-blue-50 text-blue-700";

  function renderNavLink(item: NavItem, compact: boolean) {
    const active = isActive(item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        title={compact ? item.label : undefined}
        aria-label={compact ? item.label : undefined}
        aria-current={active ? "page" : undefined}
        className={`group relative flex h-10 items-center gap-3 rounded-xl px-2.5 text-[13px] font-semibold transition-colors ${
          active ? activeClass : inactiveClass
        } ${compact ? "justify-center px-0" : ""}`}
      >
        {active && (
          <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-blue-600" />
        )}

        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
            active
              ? "bg-blue-600 text-white"
              : dark
                ? "text-slate-400 group-hover:text-white"
                : "text-slate-500 group-hover:text-slate-900"
          }`}
        >
          <Icon name={item.icon} />
        </span>

        {!compact && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
      </Link>
    );
  }

  function renderNavigation(compact = false) {
    return (
      <div className="space-y-5">
        {navGroups.map((group) => (
          <div key={group.heading}>
            <p
              className={`mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.16em] ${mutedClass} ${
                compact ? "sr-only" : ""
              }`}
            >
              {group.heading}
            </p>

            <div className="space-y-0.5">
              {group.items.map((item) => renderNavLink(item, compact))}
            </div>
          </div>
        ))}

        <div className={`border-t pt-4 ${borderClass}`}>
          {renderNavLink(settingsItem, compact)}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${dark ? "dark" : ""} ${shellClass} min-h-screen transition-colors duration-200`}
    >
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r transition-[width] duration-200 lg:flex ${surfaceClass} ${
          collapsed ? "lg:w-[76px]" : "lg:w-[256px]"
        }`}
      >
        <Link
          href="/staff"
          className={`flex h-16 shrink-0 items-center border-b px-4 ${borderClass} ${
            collapsed ? "justify-center" : "gap-3"
          }`}
        >
          <img
            src="/images/logo.png"
            alt="TEJ Institute"
            className="h-9 w-9 shrink-0 rounded-lg object-contain"
          />

          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-sm font-black tracking-tight">
                TEJ Institute
              </span>
              <span className={`block text-[11px] font-medium ${mutedClass}`}>
                Staff Portal
              </span>
            </span>
          )}
        </Link>

        <nav
          aria-label="Staff navigation"
          className="min-h-0 flex-1 overflow-y-auto px-3 py-4"
        >
          {renderNavigation(collapsed)}
        </nav>

        <div className={`shrink-0 border-t p-3 ${borderClass}`}>
          <div
            className={`flex items-center gap-2.5 rounded-xl p-2 ${
              dark ? "bg-slate-800/60" : "bg-slate-50"
            } ${collapsed ? "justify-center" : ""}`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-black text-white">
              {initial}
            </div>

            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold">{displayName}</p>
                <p
                  className={`truncate text-[10px] font-semibold uppercase tracking-wider ${mutedClass}`}
                >
                  {role}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[60] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Staff navigation"
        >
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />

          <aside
            className={`absolute inset-y-0 left-0 flex w-[min(300px,86vw)] flex-col border-r shadow-2xl ${surfaceClass}`}
          >
            <div
              className={`flex h-16 items-center justify-between border-b px-4 ${borderClass}`}
            >
              <Link href="/staff" className="flex min-w-0 items-center gap-2.5">
                <img
                  src="/images/logo.png"
                  alt="TEJ Institute"
                  className="h-9 w-9 shrink-0 rounded-lg object-contain"
                />
                <span className="truncate text-sm font-black">
                  TEJ Institute
                </span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${inactiveClass}`}
              >
                <Icon name="x" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4">
              {renderNavigation()}
            </nav>

            <div className={`space-y-1 border-t p-3 ${borderClass}`}>
              <Link
                href="/"
                className={`flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors ${inactiveClass}`}
              >
                <Icon name="arrow-left" />
                Back to website
              </Link>

              <a
                href="/api/auth/logout"
                className="flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-rose-500 transition-colors hover:bg-rose-500/10"
              >
                <Icon name="log-out" />
                Logout
              </a>
            </div>
          </aside>
        </div>
      )}

      {/* Main workspace */}
      <div
        className={`min-h-screen transition-[padding] duration-200 ${
          collapsed ? "lg:pl-[76px]" : "lg:pl-[256px]"
        }`}
      >
        <header
          className={`sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b px-4 backdrop-blur-md sm:px-6 lg:px-8 ${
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
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors lg:hidden ${borderClass} ${inactiveClass}`}
            >
              <Icon name="menu" />
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((current) => !current)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors lg:flex ${borderClass} ${inactiveClass}`}
            >
              <Icon name="panel-left" />
            </button>

            <h1 className="truncate text-base font-black sm:text-lg">
              {currentPage?.label || "Staff Workspace"}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setDark((current) => !current)}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Light mode" : "Dark mode"}
              aria-pressed={dark}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${borderClass} ${inactiveClass}`}
            >
              <Icon name={dark ? "sun" : "moon"} />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((current) => !current)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label="Open account menu"
                className={`flex h-9 items-center gap-2 rounded-xl border pl-1.5 pr-2.5 transition-colors ${borderClass} ${inactiveClass}`}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-black text-white">
                  {initial}
                </span>
                <span className="hidden max-w-[120px] truncate text-xs font-bold sm:inline">
                  {displayName}
                </span>
              </button>

              {profileOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close account menu"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setProfileOpen(false)}
                  />

                  <div
                    role="menu"
                    className={`absolute right-0 top-11 z-50 w-56 rounded-2xl border p-2 shadow-xl ${surfaceClass}`}
                  >
                    <div className={`border-b px-2.5 py-2 ${borderClass}`}>
                      <p className="truncate text-sm font-bold">{displayName}</p>
                      <p
                        className={`text-[11px] font-semibold uppercase tracking-wider ${mutedClass}`}
                      >
                        {role}
                      </p>
                    </div>

                    <div className="mt-1.5 space-y-0.5">
                      <Link
                        href="/staff/settings"
                        role="menuitem"
                        className={`flex h-9 items-center gap-2.5 rounded-xl px-2.5 text-sm font-semibold transition-colors ${inactiveClass}`}
                      >
                        <Icon name="settings" className="h-4 w-4" />
                        Settings
                      </Link>

                      <Link
                        href="/"
                        role="menuitem"
                        className={`flex h-9 items-center gap-2.5 rounded-xl px-2.5 text-sm font-semibold transition-colors ${inactiveClass}`}
                      >
                        <Icon name="arrow-left" className="h-4 w-4" />
                        Back to website
                      </Link>

                      <a
                        href="/api/auth/logout"
                        role="menuitem"
                        className="flex h-9 items-center gap-2.5 rounded-xl px-2.5 text-sm font-semibold text-rose-500 transition-colors hover:bg-rose-500/10"
                      >
                        <Icon name="log-out" className="h-4 w-4" />
                        Logout
                      </a>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}