import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function getGrade(percentage: number | null) {
  if (percentage === null) return "—";
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= 40) return "D";
  return "F";
}

function getGradeAccent(percentage: number | null): {
  border: string;
  badge: string;
} {
  if (percentage === null) {
    return {
      border: "border-l-slate-300",
      badge: "border-slate-200 bg-slate-100 text-slate-600",
    };
  }

  if (percentage >= 80) {
    return {
      border: "border-l-emerald-600",
      badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
    };
  }

  if (percentage >= 60) {
    return {
      border: "border-l-[#075b9f]",
      badge: "border-sky-200 bg-sky-50 text-[#075b9f]",
    };
  }

  if (percentage >= 40) {
    return {
      border: "border-l-amber-500",
      badge: "border-amber-200 bg-amber-50 text-amber-800",
    };
  }

  return {
    border: "border-l-rose-600",
    badge: "border-rose-200 bg-rose-50 text-rose-700",
  };
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default async function ResultsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "STUDENT") {
    redirect("/");
  }

  const student = await prisma.studentProfile.findUnique({
    where: {
      userId: user.id,
    },
    include: {
      results: {
        orderBy: {
          createdAt: "desc",
        },
        include: {
          test: {
            include: {
              subject: true,
            },
          },
        },
      },
    },
  });

  if (!student) {
    return (
      <div className="min-h-screen bg-[#f4f6fb] p-4 sm:p-6">
        <div className="mx-auto max-w-2xl rounded-md border border-rose-200 bg-rose-50 p-6">
          <h1 className="text-lg font-black text-rose-950">
            Student profile not found
          </h1>
          <p className="mt-1.5 text-sm text-rose-800">
            Your account is not linked to a student profile. Please contact the
            institute.
          </p>
        </div>
      </div>
    );
  }

  const results = student.results;

  const percentages = results
    .map((result) => result.percentage)
    .filter(
      (value): value is number =>
        typeof value === "number" && Number.isFinite(value),
    );

  const average =
    percentages.length > 0
      ? Math.round(
          (percentages.reduce((sum, value) => sum + value, 0) /
            percentages.length) *
            100,
        ) / 100
      : null;

  const bestScore = percentages.length > 0 ? Math.max(...percentages) : null;

  const rankedResults = results.filter((result) => result.rank !== null);

  const bestRank =
    rankedResults.length > 0
      ? Math.min(...rankedResults.map((result) => result.rank as number))
      : null;

  const latestPercentage = results[0]?.percentage;

  const firstName = user.name?.trim().split(/\s+/)[0] || "Student";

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
            <Link
              href="/student/exams"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Exams
            </Link>
            <span className="flex h-full items-center border-b-2 border-[#075b9f] text-[#0b1b36]">
              Results
            </span>
          </nav>

          <span className="font-mono text-xs font-bold tabular-nums text-slate-500">
            {results.length} recorded
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
        <section className="border-b border-slate-200 pb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#075b9f]">
            Practice
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-[#0b1b36]">
            My Results
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            {firstName}, recorded test marks, grades, and batch ranks.
          </p>
        </section>

        <section className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <LedgerCell
            label="Average"
            value={average !== null ? `${average}%` : "—"}
            hint="Recorded tests"
          />
          <LedgerCell
            label="Best score"
            value={bestScore !== null ? `${bestScore}%` : "—"}
            hint="Highest percentage"
            tone="text-emerald-700"
          />
          <LedgerCell
            label="Best rank"
            value={bestRank !== null ? `#${bestRank}` : "—"}
            hint="Highest position"
            tone="text-[#075b9f]"
          />
          <LedgerCell
            label="Latest"
            value={
              latestPercentage !== null && latestPercentage !== undefined
                ? `${latestPercentage}%`
                : "—"
            }
            hint="Most recent"
          />
        </section>

        {results.length === 0 ? (
          <section className="rounded-md border border-slate-200 bg-white p-10 text-center">
            <h2 className="text-sm font-black text-[#0b1b36]">
              No results recorded yet
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-slate-500">
              Your test results will appear here once your faculty records your
              marks.
            </p>
          </section>
        ) : (
          <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#fafbfd] px-4 py-3 sm:px-5">
              <h2 className="text-xs font-black uppercase tracking-[0.14em] text-[#0b1b36]">
                Test history
              </h2>
              <span className="font-mono text-[11px] font-bold tabular-nums text-slate-500">
                {results.length}
              </span>
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-[#fafbfd] text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5 sm:px-5">Test</th>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Marks</th>
                    <th className="px-4 py-2.5">Score</th>
                    <th className="px-4 py-2.5">Grade</th>
                    <th className="px-4 py-2.5">Rank</th>
                    <th className="px-4 py-2.5 sm:px-5">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.map((result) => {
                    const accent = getGradeAccent(result.percentage);

                    return (
                      <tr
                        key={result.id}
                        className="transition hover:bg-[#fafbfd]"
                      >
                        <td
                          className={`border-l-2 px-4 py-3.5 sm:px-5 ${accent.border}`}
                        >
                          <p className="font-bold text-[#0b1b36]">
                            {result.test.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {result.test.subject?.name || "General Test"}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold tabular-nums text-slate-600">
                          {formatDate(result.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs font-black tabular-nums text-[#0b1b36]">
                          {result.marks ?? "—"} / {result.totalMarks ?? "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span className="inline-block rounded-sm border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs font-black tabular-nums text-[#075b9f]">
                            {result.percentage !== null
                              ? `${result.percentage}%`
                              : "—"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span
                            className={`inline-block rounded-sm border px-2 py-0.5 text-xs font-black ${accent.badge}`}
                          >
                            {getGrade(result.percentage)}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs font-black tabular-nums text-[#0b1b36]">
                          {result.rank !== null ? `#${result.rank}` : "—"}
                        </td>
                        <td className="max-w-[240px] px-4 py-3.5 text-xs leading-5 text-slate-600 sm:px-5">
                          {result.remarks || "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-200 md:hidden">
              {results.map((result) => {
                const accent = getGradeAccent(result.percentage);

                return (
                  <article
                    key={result.id}
                    className={`border-l-2 p-4 ${accent.border}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-black text-[#0b1b36]">
                          {result.test.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {result.test.subject?.name || "General Test"}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-sm border px-2 py-0.5 text-xs font-black ${accent.badge}`}
                      >
                        {getGrade(result.percentage)}
                      </span>
                    </div>

                    <div className="mt-3.5 grid grid-cols-2 divide-x divide-y divide-slate-200 border border-slate-200 bg-[#f8fafd]">
                      <div className="px-3 py-2">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Marks
                        </p>
                        <p className="mt-0.5 text-xs font-black tabular-nums text-[#0b1b36]">
                          {result.marks ?? "—"} / {result.totalMarks ?? "—"}
                        </p>
                      </div>

                      <div className="px-3 py-2">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Score
                        </p>
                        <p className="mt-0.5 text-xs font-black tabular-nums text-[#075b9f]">
                          {result.percentage !== null
                            ? `${result.percentage}%`
                            : "—"}
                        </p>
                      </div>

                      <div className="px-3 py-2">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Rank
                        </p>
                        <p className="mt-0.5 text-xs font-black tabular-nums text-[#0b1b36]">
                          {result.rank !== null ? `#${result.rank}` : "—"}
                        </p>
                      </div>

                      <div className="px-3 py-2">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Date
                        </p>
                        <p className="mt-0.5 text-xs font-bold tabular-nums text-[#0b1b36]">
                          {formatDate(result.createdAt)}
                        </p>
                      </div>
                    </div>

                    {result.remarks && (
                      <div className="mt-3 rounded-sm border border-slate-200 bg-[#fafbfd] p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Faculty remarks
                        </p>
                        <p className="mt-1 text-xs leading-5 text-slate-600">
                          {result.remarks}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function LedgerCell({
  label,
  value,
  hint,
  tone = "text-[#0b1b36]",
}: {
  label: string;
  value: string;
  hint: string;
  tone?: string;
}) {
  return (
    <div className="px-4 py-3.5">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className={`mt-1 text-xl font-black tabular-nums ${tone}`}>{value}</p>
      <p className="mt-0.5 text-[11px] text-slate-500">{hint}</p>
    </div>
  );
}