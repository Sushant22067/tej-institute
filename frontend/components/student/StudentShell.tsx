"use client";

import { ReactNode, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import LogoutButton from "./LogoutButton";

type IconName =
  | "home"
  | "courses"
  | "notes"
  | "tasks"
  | "exams"
  | "results"
  | "schedule"
  | "attendance"
  | "fees"
  | "updates"
  | "profile";

type NavItem = {
  label: string;
  href: string;
  icon: IconName;
};

type NavGroup = {
  heading: string;
  items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    heading: "Study",
    items: [
      { label: "Overview", href: "/student", icon: "home" },
      { label: "Courses", href: "/student/courses", icon: "courses" },
      { label: "Resources", href: "/student/resources", icon: "notes" },
    ],
  },
  {
    heading: "Practice",
    items: [
      { label: "Assignments", href: "/student/assignments", icon: "tasks" },
      { label: "Exams & Tests", href: "/student/exams", icon: "exams" },
      { label: "Results", href: "/student/results", icon: "results" },
    ],
  },
  {
    heading: "Campus",
    items: [
      { label: "Schedules", href: "/student/schedules", icon: "schedule" },
      { label: "Attendance", href: "/student/attendance", icon: "attendance" },
      { label: "Fees", href: "/student/fees", icon: "fees" },
      { label: "Announcements", href: "/student/announcements", icon: "updates" },
      { label: "Profile", href: "/student/profile", icon: "profile" },
    ],
  },
];

const MOBILE_BAR: NavItem[] = [
  { label: "Home", href: "/student", icon: "home" },
  { label: "Courses", href: "/student/courses", icon: "courses" },
  { label: "Exams", href: "/student/exams", icon: "exams" },
  { label: "Schedule", href: "/student/schedules", icon: "schedule" },
];

type Props = {
  children: ReactNode;
};

function isActive(pathname: string, href: string) {
  if (href === "/student") return pathname === "/student";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavSymbol({ name }: { name: IconName }) {
  const base = "h-4 w-4 shrink-0";

  switch (name) {
    case "home":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={base}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5.5 9.5V20h13V9.5" />
        </svg>
      );
    case "courses":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={base}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z" />
          <path d="M4 5.5V21" />
        </svg>
      );
    case "notes":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={base}>
          <path d="M6 3h9l4 4v14H6z" />
          <path d="M15 3v4h4M9 12h6M9 16h6" />
        </svg>
      );
    case "tasks":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={base}>
          <rect x="4" y="4" width="16" height="16" rx="1.5" />
          <path d="m8.5 12 2.3 2.3L15.8 9.3" />
        </svg>
      );
    case "exams":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={base}>
          <path d="M4 19h16M7 15V9M12 15V5M17 15v-4" />
        </svg>
      );
    case "results":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={base}>
          <path d="M4 17 10 11l4 4 6-7" />
          <path d="M15 8h5v5" />
        </svg>
      );
    case "schedule":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={base}>
          <rect x="3" y="5" width="18" height="16" rx="1.5" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      );
    case "attendance":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={base}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.5 2" />
        </svg>
      );
    case "fees":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={base}>
          <path d="M6 5h12M6 9.5h12M9 5c3.5 0 5 1.7 5 4.5S12.5 14 9 14H6l8.5 6" />
        </svg>
      );
    case "updates":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={base}>
          <path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4z" />
          <path d="M10 20a2 2 0 0 0 4 0" />
        </svg>
      );
    case "profile":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={base}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      );
  }
}

export default function StudentShell({ children }: Props) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  function renderGroups(compact: boolean) {
    return (
      <nav
        aria-label="Student navigation"
        className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.heading}>
            {!compact && (
              <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400/80">
                {group.heading}
              </p>
            )}

            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      title={compact ? item.label : undefined}
                      aria-current={active ? "page" : undefined}
                      className={`relative flex items-center rounded-sm text-[13px] font-semibold transition ${
                        compact
                          ? "justify-center px-0 py-2.5"
                          : "gap-3 px-2.5 py-2"
                      } ${
                        active
                          ? "bg-white/[0.11] text-white"
                          : "text-slate-300/90 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-1 left-0 w-0.5 bg-sky-400"
                        />
                      )}
                      <NavSymbol name={item.icon} />
                      {!compact && <span className="truncate">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-950 lg:flex">
      {/* Desktop sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-[#162a4d] bg-[#0b1b36] text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:transition-[width] lg:duration-200 ${
          collapsed ? "lg:w-[68px]" : "lg:w-[236px]"
        }`}
      >
        <div
          className={`flex h-12 items-center border-b border-white/10 ${
            collapsed ? "justify-center px-2" : "justify-between px-3.5"
          }`}
        >
          <Link href="/student" className="flex min-w-0 items-center gap-2.5">
            <div className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-sm bg-white p-0.5">
              <Image
                src="/icons/icon-192.png"
                alt="TEJ Institute"
                width={24}
                height={24}
                className="h-full w-full object-contain"
              />
            </div>

            {!collapsed && (
              <span className="truncate text-sm font-black tracking-tight text-white">
                TEJ Institute
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`grid h-7 w-7 shrink-0 place-items-center rounded-sm text-slate-300 transition hover:bg-white/10 hover:text-white ${
              collapsed ? "hidden" : ""
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
        </div>

        {collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="mx-auto mt-2 grid h-7 w-10 place-items-center rounded-sm border border-white/15 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        )}

        {renderGroups(collapsed)}

        {/* Bottom-pinned logout */}
        <div className="mt-auto border-t border-white/10 p-2.5 [&_button]:flex [&_button]:w-full [&_button]:items-center [&_button]:justify-center [&_button]:gap-2 [&_button]:rounded-sm [&_button]:border [&_button]:border-rose-500 [&_button]:bg-rose-600 [&_button]:px-2.5 [&_button]:py-2 [&_button]:text-xs [&_button]:font-bold [&_button]:text-white [&_button]:transition hover:[&_button]:bg-rose-700 [&_button_svg]:h-4 [&_button_svg]:w-4 [&_button_svg]:shrink-0">
          <LogoutButton />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-[#162a4d] bg-[#0b1b36] px-4 text-white lg:hidden">
        <Link href="/student" className="flex items-center gap-2">
          <div className="grid h-6 w-6 place-items-center overflow-hidden rounded-sm bg-white p-0.5">
            <Image
              src="/icons/icon-192.png"
              alt="TEJ Institute"
              width={20}
              height={20}
              className="h-full w-full object-contain"
            />
          </div>
          <span className="text-sm font-black tracking-tight">TEJ Student</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-xs font-bold text-white"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          <span>Menu</span>
        </button>
      </header>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Student navigation"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-slate-950/50"
          />

          <div className="order-first flex h-[100dvh] w-68 max-w-[82vw] flex-col border-r border-[#162a4d] bg-[#0b1b36] text-white">
            <div className="flex h-12 items-center justify-between border-b border-white/10 px-4">
              <span className="text-sm font-black tracking-tight">
                TEJ Institute
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="grid h-7 w-7 place-items-center rounded-sm text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            {renderGroups(false)}

            <div className="mt-auto border-t border-white/10 p-3 [&_button]:flex [&_button]:w-full [&_button]:items-center [&_button]:justify-center [&_button]:gap-2 [&_button]:rounded-sm [&_button]:border [&_button]:border-rose-500 [&_button]:bg-rose-600 [&_button]:px-3 [&_button]:py-2 [&_button]:text-xs [&_button]:font-bold [&_button]:text-white [&_button]:transition hover:[&_button]:bg-rose-700 [&_button_svg]:h-4 [&_button_svg]:w-4 [&_button_svg]:shrink-0">
              <LogoutButton />
            </div>
          </div>
        </div>
      )}

      {/* Main viewport */}
      <div className="min-w-0 flex-1 pb-16 lg:pb-0">{children}</div>

      {/* Mobile bottom bar */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white lg:hidden"
      >
        {MOBILE_BAR.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-bold ${
                active ? "text-[#075b9f]" : "text-slate-500"
              }`}
            >
              <NavSymbol name={item.icon} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-bold text-slate-500"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}