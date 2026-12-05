"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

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

type IstClockState = {
  month: number;
  minutes: number;
  clock: string;
};

const FALLBACK_IST: IstClockState = {
  month: 12,
  minutes: 540,
  clock: "",
};

function extractStaffName(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  const data = payload as Record<string, unknown>;
  const staff =
    data.staff && typeof data.staff === "object"
      ? (data.staff as Record<string, unknown>)
      : null;
  const user =
    data.user && typeof data.user === "object"
      ? (data.user as Record<string, unknown>)
      : null;

  const raw = staff?.name ?? user?.name ?? data.staffName ?? "";
  return typeof raw === "string" ? raw.trim() : "";
}

export default function StaffOverviewPage() {
  const [stats, setStats] = useState<Stats>(INITIAL_STATS);
  const [staffName, setStaffName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState<Theme>("light");
  const [istState, setIstState] = useState<IstClockState | null>(null);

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

  useEffect(() => {
    const tick = () => setIstState(getIstClockState());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  async function loadOverview() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/staff/overview", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load dashboard.");
      }

      setStats({
        students: data.stats.students ?? 0,
        present: data.stats.present ?? 0,
        absent: data.stats.absent ?? 0,
        newEnquiries: data.stats.newEnquiries ?? 0,
        pendingAssignments: data.stats.pendingAssignments ?? 0,
        resources: data.stats.resources ?? 0,
      });

      const resolvedName = extractStaffName(data);
      if (resolvedName) {
        setStaffName(resolvedName);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOverview();
  }, []);

  const currentIst = istState ?? FALLBACK_IST;

  const phase = useMemo(
    () => getSkyPhase(currentIst.minutes, currentIst.month),
    [currentIst.minutes, currentIst.month]
  );

  const greeting = useMemo(
    () => (istState ? getIstGreeting(istState.minutes) : "Welcome back"),
    [istState]
  );

  const firstName = staffName.split(/\s+/).filter(Boolean)[0] || "";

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
        dark ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-7xl space-y-7 p-4 sm:p-6 lg:p-8">
        {/* HERO BANNER */}
        <section
          className="relative isolate overflow-hidden rounded-3xl px-5 py-7 text-white shadow-xl transition-[background] duration-1000 sm:px-9 sm:py-10"
          style={{ background: phase.sky }}
        >
          <IstSkyBackdrop minutes={currentIst.minutes} phase={phase} />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/42 via-slate-950/15 to-transparent"
          />

          <div className="relative z-10 grid items-end gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold backdrop-blur-xs">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
                ACADEMIC OPERATIONS
              </span>

              <p className="mt-5 text-sm font-semibold text-white/90 sm:text-base">
                {greeting}
                {firstName ? `, ${firstName}` : ""} — let&apos;s have a
                productive day.
              </p>

              <h1 className="mt-1.5 text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Staff Dashboard
                <span className="block text-cyan-100">
                  Everything in one place.
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-7 text-white/85 sm:text-base">
                Manage students, monitor attendance, follow up on enquiries, and
                organize academic resources from one central workspace.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/staff/attendance"
                  className="inline-flex h-11 items-center rounded-xl bg-white px-5 text-sm font-black text-slate-900 transition hover:bg-blue-50"
                >
                  Manage Attendance →
                </Link>

                <Link
                  href="/staff/students"
                  className="inline-flex h-11 items-center rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  View Students
                </Link>

                <button
                  type="button"
                  onClick={() => void loadOverview()}
                  disabled={loading}
                  className="inline-flex h-11 items-center rounded-xl border border-white/25 bg-slate-950/25 px-4 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-slate-950/40 disabled:opacity-60"
                >
                  {loading ? "Syncing..." : "Sync Live"}
                </button>
              </div>
            </div>

            {/* Read-only 24h IST bar */}
            <div className="space-y-3 lg:pb-1">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/80">
                    {phase.label} · {phase.season} · IST
                  </p>
                  <p className="mt-0.5 text-xs text-white/80">{phase.note}</p>
                </div>

                <p className="font-mono text-lg font-black tabular-nums text-white sm:text-xl">
                  {istState?.clock || "--:--:--"}
                </p>
              </div>

              <div
                role="progressbar"
                aria-label="Current Indian Standard Time progress through 24 hours"
                aria-valuemin={0}
                aria-valuemax={24}
                aria-valuenow={
                  istState ? Math.round((istState.minutes / 60) * 10) / 10 : 0
                }
                className="relative h-2 w-full rounded-full bg-white/20 backdrop-blur-xs"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-200/90 via-sky-100/90 to-white transition-[width] duration-700"
                  style={{
                    width: `${istState ? (istState.minutes / 1440) * 100 : 0}%`,
                  }}
                />
                <span
                  aria-hidden="true"
                  style={{
                    left: `${istState ? (istState.minutes / 1440) * 100 : 0}%`,
                  }}
                  className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-950/40 bg-white shadow-md transition-[left] duration-700"
                />
              </div>

              <div className="flex justify-between text-[10px] font-bold text-white/75">
                <span>12 AM</span>
                <span>6 AM</span>
                <span>12 PM</span>
                <span>6 PM</span>
                <span>12 AM</span>
              </div>
            </div>
          </div>
        </section>

        {/* API ERROR */}
        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-500"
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
                    <p
                      className={`text-xs font-bold uppercase tracking-wider ${muted}`}
                    >
                      {metric.label}
                    </p>

                    <p className="mt-3 text-3xl font-black tabular-nums">
                      {loading ? "—" : metric.value.toLocaleString()}
                    </p>
                  </div>

                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-black ${metric.color}`}
                  >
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
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl font-black ${item.color}`}
                >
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
                  <span className="block text-sm font-black">{item.title}</span>
                  <span className={`mt-1 block text-xs ${muted}`}>
                    {item.description}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer
          className={`border-t py-5 text-xs ${muted} ${
            dark ? "border-slate-800" : "border-slate-200"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>© TEJ Institute · Staff Operations</p>
            <p>Academic Management Portal</p>
          </div>
        </footer>
      </div>
    </main>
  );
}

type SkyPhase = {
  label: string;
  season: string;
  note: string;
  sky: string;
  hazeColor: string;
  hazeOpacity: number;
  hillBack: string;
  hillFront: string;
  starsOpacity: number;
  cloudOpacity: number;
  cloudTint: string;
  isDay: boolean;
  sunriseMin: number;
  sunsetMin: number;
};

function getIstClockState(): IstClockState {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    month: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const month = Number(parts.find((p) => p.type === "month")?.value ?? 12);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 9) % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);

  const clock = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(now);

  return {
    month,
    minutes: hour * 60 + minute,
    clock,
  };
}

function getIstGreeting(minutes: number) {
  const hour = minutes / 60;
  if (hour >= 4 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  return "Good evening";
}

function getKonkanClimate(month: number) {
  if (month >= 6 && month <= 9) {
    return {
      season: "Monsoon",
      sunriseMin: 365,
      sunsetMin: 1150,
      cloudBoost: 0.2,
      hazeBoost: 0.14,
    };
  }
  if (month >= 3 && month <= 5) {
    return {
      season: "Summer",
      sunriseMin: 370,
      sunsetMin: 1140,
      cloudBoost: -0.05,
      hazeBoost: 0.08,
    };
  }
  if (month === 10) {
    return {
      season: "Post-Monsoon",
      sunriseMin: 392,
      sunsetMin: 1098,
      cloudBoost: 0.06,
      hazeBoost: 0.1,
    };
  }
  return {
    season: "Winter Haze",
    sunriseMin: 418,
    sunsetMin: 1082,
    cloudBoost: -0.06,
    hazeBoost: 0.18,
  };
}

function getSkyPhase(minutes: number, month: number): SkyPhase {
  const climate = getKonkanClimate(month);
  const { sunriseMin, sunsetMin } = climate;
  const clamp01 = (v: number) => Math.max(0.08, Math.min(0.6, v));

  if (minutes >= sunriseMin - 45 && minutes < sunriseMin + 55) {
    return {
      label: "Dawn",
      season: climate.season,
      note: "Cool coastal mist · early desk",
      sky: "linear-gradient(180deg, #2b3a67 0%, #66759b 44%, #c9a79c 78%, #e6ccb2 100%)",
      hazeColor: "#f3d5b5",
      hazeOpacity: 0.22 + climate.hazeBoost,
      hillBack: "#33415c",
      hillFront: "#1d263b",
      starsOpacity: 0.15,
      cloudOpacity: clamp01(0.24 + climate.cloudBoost),
      cloudTint: "#f5ebe0",
      isDay: true,
      sunriseMin,
      sunsetMin,
    };
  }

  if (minutes >= sunriseMin + 55 && minutes < 690) {
    return {
      label: "Morning",
      season: climate.season,
      note: "Soft hazy blue · morning lectures",
      sky: "linear-gradient(180deg, #2d6a9f 0%, #6298c4 52%, #b7d1e4 100%)",
      hazeColor: "#dce8f2",
      hazeOpacity: 0.18 + climate.hazeBoost,
      hillBack: "#3b5b7c",
      hillFront: "#233952",
      starsOpacity: 0,
      cloudOpacity: clamp01(0.3 + climate.cloudBoost),
      cloudTint: "#f1f5f9",
      isDay: true,
      sunriseMin,
      sunsetMin,
    };
  }

  if (minutes >= 690 && minutes < sunsetMin - 95) {
    return {
      label: "Afternoon",
      season: climate.season,
      note: "Bright coastal sky · warm horizon",
      sky: "linear-gradient(180deg, #25639c 0%, #5692c4 56%, #aecae0 100%)",
      hazeColor: "#e2ebf2",
      hazeOpacity: 0.2 + climate.hazeBoost,
      hillBack: "#355575",
      hillFront: "#1e344d",
      starsOpacity: 0,
      cloudOpacity: clamp01(0.28 + climate.cloudBoost),
      cloudTint: "#f8fafc",
      isDay: true,
      sunriseMin,
      sunsetMin,
    };
  }

  if (minutes >= sunsetMin - 95 && minutes < sunsetMin + 20) {
    return {
      label: "Sunset",
      season: climate.season,
      note: "Warm horizon · evening batches",
      sky: "linear-gradient(180deg, #32436e 0%, #6e6c8e 44%, #c48f74 78%, #dfc2a2 100%)",
      hazeColor: "#f1c8a8",
      hazeOpacity: 0.22 + climate.hazeBoost,
      hillBack: "#36395a",
      hillFront: "#1f2238",
      starsOpacity: 0.12,
      cloudOpacity: clamp01(0.28 + climate.cloudBoost),
      cloudTint: "#f2d6c2",
      isDay: true,
      sunriseMin,
      sunsetMin,
    };
  }

  if (minutes >= sunsetMin + 20 && minutes < sunsetMin + 80) {
    return {
      label: "Dusk",
      season: climate.season,
      note: "Hazy evening sky · doubt solving",
      sky: "linear-gradient(180deg, #162038 0%, #243352 54%, #3c4a68 100%)",
      hazeColor: "#7c8aa6",
      hazeOpacity: 0.14 + climate.hazeBoost * 0.6,
      hillBack: "#182238",
      hillFront: "#0e1526",
      starsOpacity: 0.42,
      cloudOpacity: clamp01(0.22 + climate.cloudBoost * 0.5),
      cloudTint: "#94a3b8",
      isDay: false,
      sunriseMin,
      sunsetMin,
    };
  }

  return {
    label: "Night",
    season: climate.season,
    note: "Calm night · paper & test prep",
    sky: "linear-gradient(180deg, #0b1222 0%, #142038 58%, #22314d 100%)",
    hazeColor: "#64748b",
    hazeOpacity: 0.12 + climate.hazeBoost * 0.5,
    hillBack: "#101a2e",
    hillFront: "#09101f",
    starsOpacity: 0.62,
    cloudOpacity: clamp01(0.2 + climate.cloudBoost * 0.5),
    cloudTint: "#94a3b8",
    isDay: false,
    sunriseMin,
    sunsetMin,
  };
}

const HERO_STARS = [
  { x: 560, y: 38, r: 1.2, delay: "0s" },
  { x: 655, y: 66, r: 1.0, delay: "1.1s" },
  { x: 745, y: 30, r: 1.3, delay: "2.2s" },
  { x: 840, y: 52, r: 1.0, delay: "0.6s" },
  { x: 930, y: 34, r: 1.2, delay: "1.7s" },
  { x: 1025, y: 60, r: 1.1, delay: "2.8s" },
  { x: 1115, y: 40, r: 1.3, delay: "0.9s" },
];

function IstSkyBackdrop({
  minutes,
  phase,
}: {
  minutes: number;
  phase: SkyPhase;
}) {
  const dayLength = phase.sunsetMin - phase.sunriseMin;
  const nightLength = 1440 - dayLength;

  const arcProgress = phase.isDay
    ? Math.max(0, Math.min(1, (minutes - phase.sunriseMin) / dayLength))
    : Math.max(
        0,
        Math.min(
          1,
          (minutes >= phase.sunsetMin
            ? minutes - phase.sunsetMin
            : minutes + (1440 - phase.sunsetMin)) / nightLength
        )
      );

  const angle = Math.PI * (1 - arcProgress);
  const bodyX = 910 + Math.cos(angle) * 205;
  const bodyY = 186 - Math.sin(angle) * 120;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <style jsx>{`
        @keyframes tej-cloud-drift-a {
          from {
            transform: translate3d(-260px, 0, 0);
          }
          to {
            transform: translate3d(1340px, 0, 0);
          }
        }
        @keyframes tej-cloud-drift-b {
          from {
            transform: translate3d(-220px, 0, 0);
          }
          to {
            transform: translate3d(1340px, 0, 0);
          }
        }
        .cloud-drift-a {
          animation: tej-cloud-drift-a 115s linear -36s infinite;
          will-change: transform;
        }
        .cloud-drift-b {
          animation: tej-cloud-drift-b 150s linear -88s infinite;
          will-change: transform;
        }
        .cloud-drift-c {
          animation: tej-cloud-drift-a 190s linear -120s infinite;
          will-change: transform;
        }
      `}</style>

      <svg
        viewBox="0 0 1200 340"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <mask id="tej-crescent-mask">
            <rect x="-40" y="-40" width="80" height="80" fill="white" />
            <circle cx="9" cy="-5" r="19" fill="black" />
          </mask>

          <linearGradient id="tej-horizon-haze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={phase.hazeColor} stopOpacity="0" />
            <stop
              offset="100%"
              stopColor={phase.hazeColor}
              stopOpacity={phase.hazeOpacity}
            />
          </linearGradient>

          <filter
            id="tej-cloud-soft"
            x="-20%"
            y="-40%"
            width="140%"
            height="180%"
          >
            <feGaussianBlur stdDeviation="5.5" />
          </filter>
        </defs>

        <g
          style={{
            opacity: phase.starsOpacity,
            transition: "opacity 1000ms ease",
          }}
        >
          {HERO_STARS.map((star, idx) => (
            <circle
              key={idx}
              cx={star.x}
              cy={star.y}
              r={star.r}
              fill="#e2e8f0"
              style={{ animationDelay: star.delay }}
              className="animate-pulse"
            />
          ))}
        </g>

        <g
          style={{
            transform: `translate(${bodyX}px, ${bodyY}px)`,
            transition: "transform 1000ms ease-out",
          }}
        >
          {phase.isDay ? (
            <>
              <circle r="76" fill="#fef3c7" fillOpacity="0.1" />
              <circle r="44" fill="#fef08a" fillOpacity="0.18" />
              <circle r="21" fill="#fffbeb" fillOpacity="0.94" />
            </>
          ) : (
            <>
              <circle r="66" fill="#cbd5e1" fillOpacity="0.08" />
              <circle r="38" fill="#e2e8f0" fillOpacity="0.12" />
              <circle
                r="20"
                fill="#f1f5f9"
                fillOpacity="0.92"
                mask="url(#tej-crescent-mask)"
              />
            </>
          )}
        </g>

        <g
          filter="url(#tej-cloud-soft)"
          style={{
            opacity: phase.cloudOpacity,
            transition: "opacity 1000ms ease",
          }}
        >
          <g className="cloud-drift-a" fill={phase.cloudTint}>
            <ellipse cx="90" cy="84" rx="74" ry="13" />
            <ellipse cx="132" cy="78" rx="46" ry="12" />
            <ellipse cx="52" cy="87" rx="42" ry="9" />
          </g>

          <g className="cloud-drift-b" fill={phase.cloudTint}>
            <ellipse cx="105" cy="142" rx="88" ry="12" />
            <ellipse cx="148" cy="136" rx="52" ry="10" />
          </g>

          <g className="cloud-drift-c" fill={phase.cloudTint}>
            <ellipse cx="82" cy="52" rx="64" ry="9" />
            <ellipse cx="116" cy="49" rx="38" ry="8" />
          </g>
        </g>

        <rect
          x="0"
          y="175"
          width="1200"
          height="165"
          fill="url(#tej-horizon-haze)"
        />

        <path
          d="M0 286 Q280 242 610 274 T1200 258 L1200 340 L0 340 Z"
          fill={phase.hillBack}
          fillOpacity="0.34"
          style={{ transition: "fill 1000ms ease" }}
        />
        <path
          d="M0 306 Q360 276 740 304 T1200 290 L1200 340 L0 340 Z"
          fill={phase.hillFront}
          fillOpacity="0.46"
          style={{ transition: "fill 1000ms ease" }}
        />
      </svg>
    </div>
  );
}