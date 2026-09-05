import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function getGrade(
  percentage: number | null
) {
  if (percentage === null) {
    return "—";
  }

  if (percentage >= 90) {
    return "A+";
  }

  if (percentage >= 80) {
    return "A";
  }

  if (percentage >= 70) {
    return "B+";
  }

  if (percentage >= 60) {
    return "B";
  }

  if (percentage >= 50) {
    return "C";
  }

  if (percentage >= 40) {
    return "D";
  }

  return "F";
}

function getGradeClass(
  percentage: number | null
) {
  if (percentage === null) {
    return "bg-slate-100 text-slate-600";
  }

  if (percentage >= 80) {
    return "bg-green-50 text-green-700";
  }

  if (percentage >= 60) {
    return "bg-blue-50 text-blue-700";
  }

  if (percentage >= 40) {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-red-50 text-red-700";
}

function formatDate(
  date: Date
) {
  return date.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}

export default async function ResultsPage() {
  const user =
    await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "STUDENT") {
    redirect("/");
  }

  const student =
    await prisma.studentProfile.findUnique({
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
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h1 className="text-xl font-black text-red-900">
          Student profile not found
        </h1>

        <p className="mt-2 text-sm text-red-700">
          Your account is not linked to a
          student profile. Please contact
          the institute.
        </p>
      </div>
    );
  }

  const results =
    student.results;

  const percentages =
    results
      .map(
        (result) =>
          result.percentage
      )
      .filter(
        (
          value
        ): value is number =>
          typeof value ===
            "number" &&
          Number.isFinite(value)
      );

  const average =
    percentages.length > 0
      ? Math.round(
          (percentages.reduce(
            (sum, value) =>
              sum + value,
            0
          ) /
            percentages.length) *
            100
        ) / 100
      : null;

  const bestScore =
    percentages.length > 0
      ? Math.max(...percentages)
      : null;

  const rankedResults =
    results.filter(
      (result) =>
        result.rank !== null
    );

  const bestRank =
    rankedResults.length > 0
      ? Math.min(
          ...rankedResults.map(
            (result) =>
              result.rank as number
          )
        )
      : null;

  const firstName =
    user.name
      ?.trim()
      .split(/\s+/)[0] ||
    "Student";

  return (
    <div className="space-y-8">

      {/* HEADER */}

      <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">

        <div>
          <p className="text-sm font-bold text-[#075b9f]">
            Academic Performance
          </p>

          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
            My Results
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            {firstName}, here is your recorded
            academic performance from TEJ
            Institute.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
            Tests Recorded
          </p>

          <p className="mt-1 text-2xl font-black text-slate-950">
            {results.length}
          </p>
        </div>
      </section>

      {/* SUMMARY */}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-400">
            Average Score
          </p>

          <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">
            {average !== null
              ? `${average}%`
              : "—"}
          </p>

          <p className="mt-1 text-xs font-medium text-slate-400">
            Across recorded tests
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-400">
            Best Score
          </p>

          <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">
            {bestScore !== null
              ? `${bestScore}%`
              : "—"}
          </p>

          <p className="mt-1 text-xs font-medium text-slate-400">
            Highest recorded percentage
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-400">
            Best Rank
          </p>

          <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">
            {bestRank !== null
              ? `#${bestRank}`
              : "—"}
          </p>

          <p className="mt-1 text-xs font-medium text-slate-400">
            Highest recorded position
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-400">
            Latest Result
          </p>

          <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">
            {results[0]?.percentage !==
            null &&
            results[0]?.percentage !==
              undefined
              ? `${results[0].percentage}%`
              : "—"}
          </p>

          <p className="mt-1 text-xs font-medium text-slate-400">
            Most recently recorded
          </p>
        </div>
      </section>

      {/* EMPTY STATE */}

      {results.length === 0 ? (
        <section className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-2xl">
            📊
          </div>

          <h2 className="mt-5 text-xl font-black text-slate-900">
            No results recorded yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Your test results will appear
            here once your faculty records
            your marks.
          </p>
        </section>
      ) : (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5 md:p-6">
            <h2 className="text-xl font-black text-slate-950">
              Test History
            </h2>

            <p className="mt-1 text-xs font-medium text-slate-400">
              Your marks and performance
              recorded by the institute.
            </p>
          </div>

          {/* DESKTOP TABLE */}

          <div className="hidden overflow-x-auto md:block">

            <table className="w-full min-w-[900px]">

              <thead className="bg-slate-50">
                <tr className="border-b border-slate-100">

                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Test
                  </th>

                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Date
                  </th>

                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Marks
                  </th>

                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Score
                  </th>

                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Grade
                  </th>

                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Rank
                  </th>

                  <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Remarks
                  </th>

                </tr>
              </thead>

              <tbody>

                {results.map(
                  (result) => (
                    <tr
                      key={result.id}
                      className="border-b border-slate-100 last:border-0"
                    >

                      <td className="px-6 py-5">
                        <p className="text-sm font-black text-slate-900">
                          {result.test.title}
                        </p>

                        <p className="mt-1 text-xs font-medium text-slate-400">
                          {result.test.subject
                            ?.name ||
                            "General Test"}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm font-semibold text-slate-600">
                        {formatDate(
                          result.createdAt
                        )}
                      </td>

                      <td className="px-6 py-5 text-sm font-black text-slate-900">
                        {result.marks ??
                          "—"}{" "}
                        /{" "}
                        {result.totalMarks ??
                          "—"}
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-black text-blue-700">
                          {result.percentage !==
                          null
                            ? `${result.percentage}%`
                            : "—"}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-black ${getGradeClass(
                            result.percentage
                          )}`}
                        >
                          {getGrade(
                            result.percentage
                          )}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm font-black text-slate-900">
                        {result.rank !==
                        null
                          ? `#${result.rank}`
                          : "—"}
                      </td>

                      <td className="max-w-[220px] px-6 py-5 text-sm leading-5 text-slate-500">
                        {result.remarks ||
                          "—"}
                      </td>

                    </tr>
                  )
                )}

              </tbody>
            </table>
          </div>

          {/* MOBILE CARDS */}

          <div className="divide-y divide-slate-100 md:hidden">

            {results.map(
              (result) => (
                <article
                  key={result.id}
                  className="p-5"
                >

                  <div className="flex items-start justify-between gap-4">

                    <div>
                      <h3 className="text-sm font-black text-slate-900">
                        {result.test.title}
                      </h3>

                      <p className="mt-1 text-xs font-medium text-slate-400">
                        {result.test.subject
                          ?.name ||
                          "General Test"}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-black ${getGradeClass(
                        result.percentage
                      )}`}
                    >
                      {getGrade(
                        result.percentage
                      )}
                    </span>

                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">

                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Marks
                      </p>

                      <p className="mt-1 text-sm font-black text-slate-900">
                        {result.marks ??
                          "—"}{" "}
                        /{" "}
                        {result.totalMarks ??
                          "—"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Score
                      </p>

                      <p className="mt-1 text-sm font-black text-slate-900">
                        {result.percentage !==
                        null
                          ? `${result.percentage}%`
                          : "—"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Rank
                      </p>

                      <p className="mt-1 text-sm font-black text-slate-900">
                        {result.rank !==
                        null
                          ? `#${result.rank}`
                          : "—"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Date
                      </p>

                      <p className="mt-1 text-sm font-black text-slate-900">
                        {formatDate(
                          result.createdAt
                        )}
                      </p>
                    </div>

                  </div>

                  {result.remarks && (
                    <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Faculty Remarks
                      </p>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {result.remarks}
                      </p>
                    </div>
                  )}

                </article>
              )
            )}

          </div>
        </section>
      )}

    </div>
  );
}