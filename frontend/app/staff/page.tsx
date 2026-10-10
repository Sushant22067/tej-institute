
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Stats = {
  students: number;
  present: number;
  absent: number;
  newEnquiries: number;
  pendingAssignments: number;
  resources: number;
};

const INITIAL_STATS: Stats = {
  students: 0,
  present: 0,
  absent: 0,
  newEnquiries: 0,
  pendingAssignments: 0,
  resources: 0,
};

type Theme = "light" | "dark";

export default function StaffOverviewPage() {
  const [stats, setStats] = useState<Stats>(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState<Theme>("light");

  const dark = theme === "dark";

  useEffect(() => {
    const savedTheme = localStorage.getItem("tej-staff-theme");

    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("tej-staff-theme", theme);
  }, [theme]);

  async function loadOverview() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/staff/overview", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load dashboard."
        );
      }

      setStats({
        students: data.stats.students ?? 0,
        present: data.stats.present ?? 0,
        absent: data.stats.absent ?? 0,
        newEnquiries: data.stats.newEnquiries ?? 0,
        pendingAssignments: data.stats.pendingAssignments ?? 0,
        resources: data.stats.resources ?? 0,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOverview();
  }, []);

  const panel = dark
    ? "border-slate-800 bg-slate-900"
    : "border-slate-200 bg-white";

  const muted = dark ? "text-slate-400" : "text-slate-500";

  const cardHover = dark
    ? "hover:border-blue-500 hover:bg-slate-800"
    : "hover:border-blue-300 hover:shadow-lg";

  const metrics = [
    {
      label: "Total Students",
      value: stats.students,
      detail: "Registered students",
      href: "/staff/students",
      icon: "♙",
      color: "bg-blue-500/10 text-blue-500",
      border: "border-t-blue-500",
    },
    {
      label: "Present Today",
      value: stats.present,
      detail: "Attendance marked",
      href: "/staff/attendance",
      icon: "✓",
      color: "bg-emerald-500/10 text-emerald-500",
      border: "border-t-emerald-500",
    },
    {
      label: "Absent Today",
      value: stats.absent,
      detail: "Requires attention",
      href: "/staff/attendance",
      icon: "!",
      color: "bg-rose-500/10 text-rose-500",
      border: "border-t-rose-500",
    },
    {
      label: "New Enquiries",
      value: stats.newEnquiries,
      detail: "New admission leads",
      href: "/staff/enquiries",
      icon: "↗",
      color: "bg-violet-500/10 text-violet-500",
      border: "border-t-violet-500",
    },
    {
      label: "Pending Assignments",
      value: stats.pendingAssignments,
      detail: "Awaiting completion",
      href: "/staff/assignments",
      icon: "▤",
      color: "bg-amber-500/10 text-amber-500",
      border: "border-t-amber-500",
    },
    {
      label: "Academic Resources",
      value: stats.resources,
      detail: "Available resources",
      href: "/staff/resources",
      icon: "▣",
      color: "bg-cyan-500/10 text-cyan-500",
      border: "border-t-cyan-500",
    },
  ];

  const operations = [
    {
      title: "Attendance",
      description: "Mark and review daily attendance.",
      category: "DAILY OPERATIONS",
      href: "/staff/attendance",
      icon: "✓",
      color: "bg-emerald-500/10 text-emerald-500",
    },
    {
      title: "Admissions & Enquiries",
      description: "Manage admission leads and follow-ups.",
      category: "ADMISSIONS",
      href: "/staff/enquiries",
      icon: "↗",
      color: "bg-blue-500/10 text-blue-500",
    },
    {
      title: "Assignments",
      description: "Review assignments and submissions.",
      category: "ACADEMIC WORK",
      href: "/staff/assignments",
      icon: "▤",
      color: "bg-amber-500/10 text-amber-500",
    },
    {
      title: "Resource Management",
      description: "Organize lectures, notes, DPPs and PYQs.",
      category: "LEARNING CONTENT",
      href: "/staff/resources",
      icon: "▣",
      color: "bg-violet-500/10 text-violet-500",
    },
  ];

  const quickLinks = [
    {
      title: "Students",
      description: "View student records",
      href: "/staff/students",
      icon: "♙",
    },
    {
      title: "Results",
      description: "Review performance",
      href: "/staff/results",
      icon: "▥",
    },
    {
      title: "Assignments",
      description: "Manage submissions",
      href: "/staff/assignments",
      icon: "▤",
    },
    {
      title: "Resources",
      description: "Manage study materials",
      href: "/staff/resources",
      icon: "▣",
    },
  ];

  return (
    <main
      className={`min-h-screen transition-colors duration-300 ${
        dark
          ? "bg-slate-950 text-slate-100"
          : "bg-slate-50 text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-7xl space-y-7 p-4 sm:p-6 lg:p-8">

        {/* HEADER */}

        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-xl font-black text-white shadow-lg">
              T
            </div>

            <div>
              <p className="text-lg font-black tracking-wide">TEJ</p>
              <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${muted}`}>
                Institute
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTheme(dark ? "light" : "dark")}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              aria-pressed={dark}
              className={`rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                dark
                  ? "border-slate-700 bg-slate-900 hover:bg-slate-800"
                  : "border-slate-200 bg-white hover:bg-slate-100"
              }`}
            >
              {dark ? "☀️ Light mode" : "🌙 Dark mode"}
            </button>

            <Link
              href="/staff"
              className={`hidden rounded-xl border px-4 py-2.5 text-sm font-bold sm:inline-flex ${panel} ${cardHover}`}
            >
              Staff Home
            </Link>
          </div>
        </header>

        {/* HERO BANNER */}

        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 px-6 py-9 text-white shadow-xl sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-16 -top-24 -z-10 h-80 w-80 rounded-full border-[36px] border-white/10" />

          <div className="pointer-events-none absolute right-20 top-28 -z-10 h-40 w-40 rounded-full bg-cyan-300/20 blur-3xl" />

          <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                ACADEMIC OPERATIONS
              </span>

              <p className="mt-6 text-sm font-medium text-blue-100">
                Welcome to TEJ Institute
              </p>

              <h1 className="mt-2 text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Staff Dashboard
                <span className="block text-cyan-200">
                  Everything in one place.
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-7 text-blue-100 sm:text-base">
                Manage students, monitor attendance, follow up
                on enquiries, and organize academic resources
                from one central workspace.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/staff/attendance"
                  className="rounded-xl bg-white px-5 py-3 text-sm font-black text-blue-700 transition hover:bg-blue-50"
                >
                  Manage Attendance →
                </Link>

                <Link
                  href="/staff/students"
                  className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  View Students
                </Link>
              </div>
            </div>

            {/* Inline institute illustration */}

            <div className="mx-auto hidden w-full max-w-sm lg:block">
              <svg
                viewBox="0 0 380 280"
                className="w-full drop-shadow-2xl"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label="Illustration of an educational institute"
              >
                <circle cx="190" cy="135" r="125" fill="white" fillOpacity=".07" />
                <circle cx="285" cy="52" r="20" fill="#FDE68A" />

                <path d="M35 238H345" stroke="#BFDBFE" strokeWidth="3" strokeLinecap="round" />

                <path d="M75 117L190 47L305 117V230H75V117Z" fill="#EFF6FF" />
                <path d="M60 117L190 38L320 117H60Z" fill="#BFDBFE" />

                <path d="M155 67H225V93H155V67Z" fill="#1D4ED8" />

                <text x="190" y="84" fontSize="13" fontWeight="900" fill="white" textAnchor="middle">
                  TEJ
                </text>

                <rect x="93" y="126" width="194" height="12" rx="2" fill="#93C5FD" />

                {[0, 1, 2].map((n) => (
                  <g key={n}>
                    <rect x={105 + n * 61} y="151" width="42" height="38" rx="3" fill="#60A5FA" />
                    <path d={`M${126 + n * 61} 151V189`} stroke="#DBEAFE" strokeWidth="2" />
                    <path d={`M${105 + n * 61} 170H${147 + n * 61}`} stroke="#DBEAFE" strokeWidth="2" />
                  </g>
                ))}

                <path d="M163 230V201C163 186 174 176 190 176C206 176 217 186 217 201V230H163Z" fill="#1D4ED8" />

                <rect x="18" y="74" width="45" height="45" rx="12" fill="white" fillOpacity=".15" />
                <path d="M30 89L40 84L51 89L40 94L30 89Z" stroke="white" strokeWidth="2" strokeLinejoin="round" />
                <path d="M34 92V99C38 103 44 103 48 99V92" stroke="white" strokeWidth="2" />

                <rect x="307" y="118" width="48" height="48" rx="13" fill="white" fillOpacity=".15" />
                <path d="M321 131H341V153H321V131Z" stroke="white" strokeWidth="2" />
                <path d="M326 137H336M326 142H336M326 147H333" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </section>

        {/* API ERROR */}

        {error && (
          <div
            role="alert"
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-500`}
          >
            <span>{error}</span>

            <button
              type="button"
              onClick={() => void loadOverview()}
              className="rounded-lg border border-rose-500/30 px-3 py-2 font-bold hover:bg-rose-500/10"
            >
              Retry
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-black">Institute Overview</h2>
            <p className={`mt-1 text-sm ${muted}`}>
              Key academic and administrative metrics.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {metrics.map((metric) => (
              <Link
                key={metric.label}
                href={metric.href}
                className={`group rounded-2xl border border-t-4 p-5 shadow-sm transition duration-200 hover:-translate-y-1 ${panel} ${cardHover} ${metric.border}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className={`text-xs font-bold uppercase tracking-wider ${muted}`}>
                      {metric.label}
                    </p>

                    <p className="mt-3 text-3xl font-black tabular-nums">
                      {loading ? "—" : metric.value.toLocaleString()}
                    </p>
                  </div>

                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-black ${metric.color}`}>
                    {metric.icon}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <p className={`text-xs ${muted}`}>{metric.detail}</p>
                  <span className="font-bold text-blue-500 transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* MAIN OPERATIONS */}

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-black">Main Operations</h2>
            <p className={`mt-1 text-sm ${muted}`}>
              Access your daily administrative tasks.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {operations.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className={`group rounded-2xl border p-5 transition duration-200 hover:-translate-y-1 ${panel} ${cardHover}`}
              >
                <span className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl font-black ${item.color}`}>
                  {item.icon}
                </span>

                <p className="mt-5 text-[10px] font-black tracking-[0.15em] text-blue-500">
                  {item.category}
                </p>

                <h3 className="mt-2 font-black">{item.title}</h3>

                <p className={`mt-2 min-h-[48px] text-sm leading-6 ${muted}`}>
                  {item.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-current/10 pt-4">
                  <span className="text-xs font-bold text-blue-500">
                    Open section
                  </span>
                  <span className="text-blue-500 transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* QUICK ACCESS */}

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-black">Quick Access</h2>
            <p className={`mt-1 text-sm ${muted}`}>
              Jump directly to frequently used sections.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {quickLinks.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className={`group flex items-center gap-3 rounded-2xl border p-4 transition hover:-translate-y-0.5 sm:p-5 ${panel} ${cardHover}`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-xl font-black text-blue-500">
                  {item.icon}
                </span>

                <span className="min-w-0">
                  <span className="block text-sm font-black">
                    {item.title}
                  </span>
                  <span className={`mt-1 block text-xs ${muted}`}>
                    {item.description}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* FOOTER */}

        <footer className={`border-t py-5 text-xs ${muted} ${dark ? "border-slate-800" : "border-slate-200"}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>© TEJ Institute · Staff Operations</p>
            <p>Academic Management Portal</p>
          </div>
        </footer>
      </div>
    </main>
  );
}
