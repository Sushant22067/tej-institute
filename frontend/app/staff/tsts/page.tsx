"use client";

import Link from "next/link";

const actions = [
  {
    title: "Register Student",
    description:
      "Register students for the TEJ Institute Scholarship Cum Talent Search Exam, manage candidate details, and access registration records.",
    href: "/staff/tsts/register",
    buttonText: "Open Registration",
    icon: "📝",
    color: "blue",
  },
  {
    title: "Manage Results",
    description:
      "Enter examination marks, update result status, import results using Excel or CSV, and publish results for students.",
    href: "/staff/tsts/results",
    buttonText: "Open Results",
    icon: "📊",
    color: "emerald",
  },
];

export default function TSTSStaffPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header className="overflow-hidden rounded-3xl bg-gradient-to-r from-blue-950 via-blue-900 to-blue-700 p-6 text-white shadow-lg sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white p-2">
              <img
                src="/images/logo.png"
                alt="TEJ Institute"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
                TEJ Institute
              </p>

              <h1 className="mt-2 text-2xl font-bold sm:text-4xl">
                TSTS Staff Portal
              </h1>

              <p className="mt-3 text-sm text-blue-100 sm:text-base">
                TEJ Institute Scholarship Cum Talent Search Exam
              </p>

              <p className="mt-2 text-sm font-medium italic text-blue-200">
                Awake Your Brilliance with TEJ
              </p>
            </div>
          </div>
        </header>

        {/* Welcome section */}
        <section className="mt-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
            Examination Management
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            What would you like to do?
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Select an option below to manage TSTS student registrations or
            examination results.
          </p>
        </section>

        {/* Main actions */}
        <section className="mt-7 grid gap-6 md:grid-cols-2">
          {actions.map((action) => (
            <article
              key={action.title}
              className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-8"
            >
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-2xl text-3xl ${
                  action.color === "blue"
                    ? "bg-blue-50"
                    : "bg-emerald-50"
                }`}
                aria-hidden="true"
              >
                {action.icon}
              </div>

              <h3 className="mt-6 text-xl font-bold text-slate-900 sm:text-2xl">
                {action.title}
              </h3>

              <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
                {action.description}
              </p>

              <Link
                href={action.href}
                className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-center text-sm font-semibold text-white transition sm:w-auto ${
                  action.color === "blue"
                    ? "bg-blue-950 hover:bg-blue-800"
                    : "bg-emerald-700 hover:bg-emerald-800"
                }`}
              >
                {action.buttonText}
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </section>

        {/* Footer */}
        <footer className="mt-10 border-t border-slate-200 py-6 text-center">
          <p className="text-sm text-slate-500">
            TEJ Institute · TSTS Examination Management
          </p>
        </footer>
      </div>
    </main>
  );
}