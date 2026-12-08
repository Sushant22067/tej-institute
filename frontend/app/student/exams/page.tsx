import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { getStudentExamsPageData } from "@/app/api/student/_lib";

export const dynamic = "force-dynamic";

const CBT_BASE_URL = (
  process.env.NEXT_PUBLIC_CBT_URL ?? "https://test.tejinstitute.in/student/login"
).replace(/\/+$/, "");

export default async function StudentTestsPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect("/");

  const data = await getStudentExamsPageData(user.id);

  if (!data) {
    return (
      <div className="min-h-screen bg-[#f4f6fb] p-4 sm:p-6">
        <div className="mx-auto max-w-2xl rounded-md border border-rose-200 bg-rose-50 p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-rose-700">
            TEJ Institute
          </p>
          <h1 className="mt-1.5 text-lg font-black text-rose-950">
            Student profile not found
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-rose-800">
            Your student account exists, but the student profile is not linked
            correctly. Please contact the institute.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-950">
      <header className="border-b border-slate-200 bg-white px-4 sm:px-6">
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
              Exams
            </span>
            <Link
              href="/student/results"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Results
            </Link>
          </nav>

          <a
            href={CBT_BASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#0b1b36] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#075b9f]"
          >
            <span>CBT Portal</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-3 w-3"
            >
              <path d="M7 17 17 7M9 7h8v8" />
            </svg>
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
        <section className="border-b border-slate-200 pb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#075b9f]">
            Practice
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-[#0b1b36]">
            Exams &amp; Tests
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Live CBT papers on test.tejinstitute.in and recorded scores.
          </p>
        </section>

        <section className="overflow-hidden rounded-md border border-[#162a4d] bg-[#0b1b36] text-white">
          <div className="flex flex-col justify-between gap-5 p-5 sm:p-6 md:flex-row md:items-center">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-sky-300">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                />
                <span>test.tejinstitute.in</span>
              </div>

              <h2 className="mt-2 text-xl font-black tracking-tight">
                Online CBT examination portal
              </h2>

              <p className="mt-1.5 max-w-xl text-xs leading-5 text-slate-300 sm:text-sm">
                JEE, NEET, and MHT-CET computer-based tests run on
                test.tejinstitute.in. Sign in there with your institute
                credentials.
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-sm border border-white/15 bg-white/[0.06] px-2.5 py-1 font-mono">
                  ID: {data.studentCode || "Not assigned"}
                </span>
                {data.activeCourse && (
                  <span className="rounded-sm border border-white/15 bg-white/[0.06] px-2.5 py-1">
                    {data.activeCourse}
                  </span>
                )}
                {data.activeBatch && (
                  <span className="rounded-sm border border-white/15 bg-white/[0.06] px-2.5 py-1">
                    {data.activeBatch}
                  </span>
                )}
              </div>
            </div>

            <a
              href={CBT_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm bg-white px-4 py-2.5 text-xs font-black text-[#0b1b36] transition hover:bg-sky-50"
            >
              <span>Open CBT Portal</span>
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
        </section>

        <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 bg-[#fafbfd] px-4 py-3 sm:px-5">
            <h2 className="text-xs font-black uppercase tracking-[0.14em] text-[#0b1b36]">
              Completed examinations
            </h2>
            <Link
              href="/student/results"
              className="text-xs font-bold text-[#075b9f] hover:underline"
            >
              Full results
            </Link>
          </div>

          {data.completedTests.length ? (
            <div className="divide-y divide-slate-200">
              {data.completedTests.map((test) => (
                <div
                  key={test.id}
                  className="flex flex-col justify-between gap-3 border-l-2 border-l-emerald-600 p-4 sm:flex-row sm:items-center sm:px-5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-sm border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        Completed
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {test.subject}
                      </span>
                    </div>

                    <h3 className="mt-1.5 truncate text-sm font-black text-[#0b1b36]">
                      {test.title}
                    </h3>

                    <p className="mt-0.5 text-xs tabular-nums text-slate-500">
                      {test.date}
                      {test.duration ? ` · ${test.duration}` : ""}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Score
                    </p>
                    <p className="mt-0.5 text-lg font-black tabular-nums text-[#0b1b36]">
                      {test.score}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-xs leading-5 text-slate-500 sm:text-sm">
              No completed tests recorded on your portal profile yet. Take your
              scheduled paper on{" "}
              <a
                href={CBT_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#075b9f] hover:underline"
              >
                test.tejinstitute.in
              </a>
              .
            </div>
          )}
        </section>
      </main>
    </div>
  );
}