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

export default function StaffDashboard() {
  const [stats, setStats] = useState<Stats>({
    students: 0,
    present: 0,
    absent: 0,
    newEnquiries: 0,
    pendingAssignments: 0,
    resources: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(
          "/api/staff/overview",
          {
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (data.success) {
          setStats({
            students: data.stats.students ?? 0,
            present: data.stats.present ?? 0,
            absent: data.stats.absent ?? 0,
            newEnquiries:
              data.stats.newEnquiries ?? 0,
            pendingAssignments:
              data.stats.pendingAssignments ?? 0,
            resources:
              data.stats.resources ?? 0,
          });
        }
      } catch (error) {
        console.error(
          "Unable to load staff dashboard:",
          error
        );
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const cards = [
    {
      label: "Total Students",
      value: stats.students,
      description: "Registered students",
      href: "/staff/students",
    },

    {
      label: "Present Today",
      value: stats.present,
      description: "Attendance marked",
      href: "/staff/attendance",
    },

    {
      label: "Absent Today",
      value: stats.absent,
      description: "Requires attention",
      href: "/staff/attendance",
    },

    {
      label: "New Enquiries",
      value: stats.newEnquiries,
      description: "New admission leads",
      href: "/staff/enquiries",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl">

      {/* =====================================================
          PAGE HEADER
      ====================================================== */}

      <div className="mb-8">
        <p className="text-sm font-bold text-blue-600">
          Staff Dashboard
        </p>

        <h2 className="mt-1 text-3xl font-black tracking-tight">
          Operations Overview
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Manage TEJ academic operations from one place.
        </p>
      </div>

      {/* =====================================================
          STAT CARDS
      ====================================================== */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {cards.map((card) => (
          <Link
            href={card.href}
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
          >
            <p className="text-xs font-black uppercase tracking-wider text-slate-400">
              {card.label}
            </p>

            <p className="mt-3 text-3xl font-black">
              {loading ? "—" : card.value}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {card.description}
            </p>
          </Link>
        ))}

      </div>

      {/* =====================================================
          OPERATIONS
      ====================================================== */}

      <div className="mt-8 grid gap-5 lg:grid-cols-2">

        {/* ATTENDANCE */}

        <Link
          href="/staff/attendance"
          className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:border-blue-200 hover:shadow-lg"
        >
          <p className="text-xs font-black uppercase tracking-wider text-blue-600">
            Today's Operations
          </p>

          <h3 className="mt-2 text-xl font-black">
            Attendance
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Mark and update today's student attendance.
          </p>

          <div className="mt-6 flex gap-3">
            <span className="rounded-xl bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700">
              {loading ? "—" : stats.present} Present
            </span>

            <span className="rounded-xl bg-red-50 px-4 py-2 text-sm font-black text-red-700">
              {loading ? "—" : stats.absent} Absent
            </span>
          </div>
        </Link>

        {/* ENQUIRIES */}

        <Link
          href="/staff/enquiries"
          className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:border-blue-200 hover:shadow-lg"
        >
          <p className="text-xs font-black uppercase tracking-wider text-blue-600">
            Admissions
          </p>

          <h3 className="mt-2 text-xl font-black">
            Enquiries
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Follow up with students and parents who have
            submitted an enquiry.
          </p>

          <div className="mt-6">
            <span className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-black text-blue-700">
              {loading
                ? "—"
                : stats.newEnquiries}{" "}
              New Enquiries
            </span>
          </div>
        </Link>

      </div>

      {/* =====================================================
          RESOURCE MANAGEMENT
      ====================================================== */}

      <div className="mt-8">

        <Link
          href="/staff/resources"
          className="group block rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
        >

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">

            <div className="flex items-start gap-5">

              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                ▣
              </div>

              <div>
                <p className="text-xs font-black uppercase tracking-wider text-blue-600">
                  Academic Content
                </p>

                <h3 className="mt-2 text-xl font-black">
                  Resource Management
                </h3>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  Upload and manage video lectures, notes,
                  DPPs and PYQs. Assign resources to the
                  correct course and chapter without changing
                  website code.
                </p>
              </div>

            </div>

            <div className="flex items-center gap-4">

              <div className="rounded-xl bg-slate-50 px-5 py-3">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Active Resources
                </p>

                <p className="mt-1 text-2xl font-black text-slate-950">
                  {loading
                    ? "—"
                    : stats.resources}
                </p>
              </div>

              <span className="hidden text-sm font-black text-blue-600 md:block">
                Manage →
              </span>

            </div>

          </div>

        </Link>

      </div>

      {/* =====================================================
          QUICK ACTIONS
      ====================================================== */}

      <div className="mt-8">

        <p className="mb-4 text-xs font-black uppercase tracking-wider text-slate-400">
          Quick Access
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {/* STUDENTS */}

          <Link
            href="/staff/students"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
          >
            <span className="text-2xl text-blue-600">
              ◉
            </span>

            <h3 className="mt-4 font-black">
              Students
            </h3>

            <p className="mt-1 text-sm leading-5 text-slate-500">
              Search and view student records.
            </p>
          </Link>

          {/* RESULTS */}

          <Link
            href="/staff/results"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
          >
            <span className="text-2xl text-blue-600">
              ▣
            </span>

            <h3 className="mt-4 font-black">
              Results
            </h3>

            <p className="mt-1 text-sm leading-5 text-slate-500">
              Review academic performance.
            </p>
          </Link>

          {/* ASSIGNMENTS */}

          <Link
            href="/staff/assignments"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
          >
            <span className="text-2xl text-blue-600">
              □
            </span>

            <h3 className="mt-4 font-black">
              Assignments
            </h3>

            <p className="mt-1 text-sm leading-5 text-slate-500">
              Monitor assignment submissions.
            </p>
          </Link>

          {/* RESOURCES */}

          <Link
            href="/staff/resources"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
          >
            <span className="text-2xl text-blue-600">
              ◫
            </span>

            <h3 className="mt-4 font-black">
              Resources
            </h3>

            <p className="mt-1 text-sm leading-5 text-slate-500">
              Upload and manage academic content.
            </p>
          </Link>

        </div>

      </div>

    </div>
  );
}