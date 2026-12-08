"use client";

import Link from "next/link";
import { useState } from "react";

export type ProfileFolioProps = {
  name: string;
  initials: string;
  studentCode: string | null;
  status: string;
  className: string;
  examGoal: string;
  joinedLabel: string;
  tenureLabel: string;
  mobile: string;
  mobileHref: string | null;
  email: string;
  emailHref: string | null;
  dateOfBirth: string;
  gender: string;
  city: string;
  enrollments: Array<{
    id: string;
    status: string;
    joinedLabel: string;
    batchName: string;
    courseId: string;
    courseName: string;
  }>;
  centre: {
    name: string;
    city: string;
    phone: string;
    phoneHref: string | null;
    address: string;
    mapsHref: string;
  } | null;
};

type TabKey = "overview" | "batches" | "centre";

export function ProfileFolio(props: ProfileFolioProps) {
  const [tab, setTab] = useState<TabKey>("overview");
  const [copied, setCopied] = useState(false);

  const isActive = props.status === "ACTIVE";
  const primary = props.enrollments[0] ?? null;

  async function copyCode() {
    if (!props.studentCode) return;
    try {
      await navigator.clipboard.writeText(props.studentCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-950">
      <header className="print:hidden border-b border-slate-200 bg-white px-4 sm:px-6">
        <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between gap-4">
          <nav
            aria-label="Section links"
            className="flex h-full items-center gap-6 text-xs font-bold sm:text-sm"
          >
            <Link
              href="/student"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Overview
            </Link>
            <span className="flex h-full items-center border-b-2 border-[#075b9f] text-[#0b1b36]">
              Profile
            </span>
          </nav>

          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-sm border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0b1b36] transition hover:border-[#075b9f] hover:text-[#075b9f]"
          >
            Print
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
        <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
          <div className="p-5 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-sm bg-[#0b1b36] text-lg font-black tracking-wider text-white">
                  {props.initials}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider ${
                        isActive ? "text-emerald-700" : "text-amber-700"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive ? "bg-emerald-600" : "bg-amber-500"
                        }`}
                      />
                      {props.status}
                    </span>
                    <span className="text-slate-300">/</span>
                    <span className="text-xs font-medium text-slate-500">
                      {props.tenureLabel}
                    </span>
                  </div>

                  <h1 className="mt-1 truncate text-2xl font-black tracking-tight text-[#0b1b36]">
                    {props.name}
                  </h1>

                  <p className="mt-0.5 truncate text-xs font-semibold text-slate-500 sm:text-sm">
                    {primary
                      ? `${primary.courseName} — ${primary.batchName}`
                      : `${props.className} · ${props.examGoal}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-sm border border-slate-200 bg-[#f8fafd] px-4 py-2.5 sm:min-w-[220px]">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Roll / ID
                  </p>
                  <p className="mt-0.5 truncate font-mono text-sm font-black text-[#0b1b36]">
                    {props.studentCode ?? "UNASSIGNED"}
                  </p>
                </div>

                {props.studentCode && (
                  <button
                    type="button"
                    onClick={copyCode}
                    className="print:hidden shrink-0 rounded-sm border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#0b1b36] transition hover:border-[#075b9f] hover:text-[#075b9f]"
                  >
                    {copied ? "Copied" : "Copy"}
                  </button>
                )}
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-2 divide-y divide-slate-200 border-t border-slate-200 bg-[#fafbfd] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <Spec label="Class" value={props.className} />
            <Spec label="Target exam" value={props.examGoal} />
            <Spec
              label="Home centre"
              value={props.centre?.name ?? "Unassigned"}
            />
            <Spec label="Admitted" value={props.joinedLabel} />
          </dl>
        </section>

        <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
          <div
            role="tablist"
            aria-label="Profile sections"
            className="print:hidden flex gap-6 border-b border-slate-200 px-4 sm:px-6"
          >
            {(
              [
                { id: "overview", label: "Details" },
                {
                  id: "batches",
                  label: `Batches (${props.enrollments.length})`,
                },
                { id: "centre", label: "Centre" },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`border-b-2 py-3 text-xs font-bold transition sm:text-sm ${
                    active
                      ? "border-[#075b9f] text-[#0b1b36]"
                      : "border-transparent text-slate-500 hover:text-[#0b1b36]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6">
            {tab === "overview" && (
              <dl className="divide-y divide-slate-100">
                <Row label="Full name" value={props.name} />
                <Row
                  label="Mobile"
                  value={props.mobile}
                  href={props.mobileHref}
                />
                <Row
                  label="Email"
                  value={props.email}
                  href={props.emailHref}
                  breakAll
                />
                <Row label="Date of birth" value={props.dateOfBirth} />
                <Row label="Gender" value={props.gender} />
                <Row label="City" value={props.city} />
              </dl>
            )}

            {tab === "batches" &&
              (props.enrollments.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {props.enrollments.map((item) => (
                    <Link
                      key={item.id}
                      href={`/student/courses/${item.courseId}`}
                      className="group flex flex-wrap items-center justify-between gap-3 py-3.5 transition first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-black text-[#0b1b36] group-hover:text-[#075b9f]">
                          {item.courseName}
                        </p>
                        <p className="mt-0.5 text-xs font-medium tabular-nums text-slate-500">
                          {item.batchName} · Joined {item.joinedLabel}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="rounded-sm border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                          {item.status}
                        </span>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="h-3.5 w-3.5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#075b9f]"
                        >
                          <path d="M9 6l6 6-6 6" />
                        </svg>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 sm:text-sm">
                  No active batch assigned yet. Ask the office to link your
                  batch.
                </p>
              ))}

            {tab === "centre" &&
              (props.centre ? (
                <div className="space-y-5">
                  <dl className="divide-y divide-slate-100">
                    <Row label="Centre" value={props.centre.name} />
                    <Row label="City" value={props.centre.city} />
                    <Row
                      label="Desk phone"
                      value={props.centre.phone}
                      href={props.centre.phoneHref}
                    />
                    <Row label="Address" value={props.centre.address} />
                  </dl>

                  <a
                    href={props.centre.mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0b1b36] transition hover:border-[#075b9f] hover:text-[#075b9f]"
                  >
                    <span>Directions in Google Maps</span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-3.5 w-3.5"
                    >
                      <path d="M7 17 17 7M9 7h8v8" />
                    </svg>
                  </a>
                </div>
              ) : (
                <p className="text-xs text-slate-500 sm:text-sm">
                  No centre assigned yet.
                </p>
              ))}
          </div>

          <footer className="print:hidden flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-[#fafbfd] px-5 py-3.5 text-xs text-slate-500 sm:px-6">
            <span>Edited only by TEJ staff to keep IDs and fees aligned.</span>

            <div className="flex flex-wrap gap-4 font-bold text-[#0b1b36]">
              <Link href="/student/schedules" className="hover:text-[#075b9f]">
                Schedules
              </Link>
              <Link href="/student/attendance" className="hover:text-[#075b9f]">
                Attendance
              </Link>
              <Link href="/student/fees" className="hover:text-[#075b9f]">
                Fees
              </Link>
              <Link href="/student/exams" className="hover:text-[#075b9f]">
                Exams
              </Link>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 px-4 py-3">
      <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-sm font-black text-[#0b1b36]">
        {value}
      </dd>
    </div>
  );
}

function Row({
  label,
  value,
  href,
  breakAll = false,
}: {
  label: string;
  value: string;
  href?: string | null;
  breakAll?: boolean;
}) {
  return (
    <div className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[170px_1fr] sm:items-baseline sm:gap-4">
      <dt className="text-xs font-semibold text-slate-500">{label}</dt>
      <dd
        className={`text-sm font-bold text-[#0b1b36] ${
          breakAll ? "break-all" : ""
        }`}
      >
        {href ? (
          <a href={href} className="text-[#075b9f] hover:underline">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}