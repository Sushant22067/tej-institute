import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "STUDENT") {
    redirect("/");
  }

  const profile = await prisma.studentProfile.findUnique({
    where: {
      userId: user.id,
    },
    include: {
      enrollments: {
        include: {
          batch: {
            include: {
              course: true,
            },
          },
        },
      },
      results: true,
    },
  });

  if (!profile) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h1 className="text-xl font-black text-red-900">
          Student profile not found
        </h1>

        <p className="mt-2 text-sm text-red-700">
          Your student account exists, but the student profile is
          not linked correctly. Please contact the institute.
        </p>
      </div>
    );
  }

  const courses = profile.enrollments;

  /*
   * ---------------------------------------------------------
   * RESULTS
   * ---------------------------------------------------------
   */

  const results = [...profile.results].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  );

  /*
   * Result score calculation is intentionally defensive because
   * the exact Result fields can vary with the Prisma schema.
   */

  const scoreValues = results
    .map((result) => {
      const record = result as Record<string, unknown>;

      const possibleValues = [
        record.percentage,
        record.score,
        record.marks,
        record.totalScore,
      ];

      for (const value of possibleValues) {
        if (
          typeof value === "number" &&
          Number.isFinite(value)
        ) {
          return value;
        }
      }

      return null;
    })
    .filter(
      (value): value is number =>
        typeof value === "number"
    );

  const averageScore =
    scoreValues.length > 0
      ? Math.round(
          scoreValues.reduce(
            (sum, value) => sum + value,
            0
          ) / scoreValues.length
        )
      : null;

  /*
   * ---------------------------------------------------------
   * CURRENT COURSE
   * ---------------------------------------------------------
   */

  const currentEnrollment = courses[0] ?? null;
  const currentCourse =
    currentEnrollment?.batch.course ?? null;

  const currentBatch =
    currentEnrollment?.batch ?? null;

  /*
   * ---------------------------------------------------------
   * GREETING
   * ---------------------------------------------------------
   */

  const firstName =
    user.name?.trim().split(/\s+/)[0] ||
    "Student";

  /*
   * ---------------------------------------------------------
   * DISPLAY RESULTS
   * ---------------------------------------------------------
   */

  const recentResults = results.slice(0, 5).map(
    (result) => {
      const record = result as Record<string, unknown>;

      const score =
        typeof record.percentage === "number"
          ? `${record.percentage}%`
          : typeof record.score === "number"
            ? `${record.score}`
            : typeof record.marks === "number"
              ? `${record.marks}`
              : "—";

      const resultName =
        typeof record.name === "string"
          ? record.name
          : typeof record.testName === "string"
            ? record.testName
            : "Test Result";

      return {
        id: result.id,
        name: resultName,
        score,
        date: new Date(
          result.createdAt
        ).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      };
    }
  );

  return (
    <div className="space-y-6">
      {/* =====================================================
          PAGE HEADER
      ====================================================== */}

      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold text-[#075b9f]">
            Student Dashboard
          </p>

          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
            Good morning, {firstName} 👋
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Keep learning, keep practicing, and stay ready for
            your next test.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
            Student ID
          </p>

          <p className="mt-1 text-sm font-black text-slate-900">
            {profile.studentCode || "Not assigned"}
          </p>
        </div>
      </section>

      {/* =====================================================
          COURSE
      ====================================================== */}

      {currentCourse ? (
        <section className="overflow-hidden rounded-3xl bg-[#075b9f] p-5 text-white shadow-sm md:p-7">
          <div className="flex flex-col justify-between gap-7 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-white/65">
                My Course
              </p>

              <h2 className="mt-2 text-2xl font-black">
                {currentCourse.name}
              </h2>

              <p className="mt-2 text-sm text-white/75">
                {currentBatch?.name || "Current Batch"}
              </p>

              {currentCourse.description && (
                <p className="mt-2 max-w-xl text-sm text-white/70">
                  {currentCourse.description}
                </p>
              )}
            </div>

            <Link
              href={`/student/courses/${currentCourse.id}`}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-5 text-sm font-black text-[#075b9f] shadow-sm transition hover:bg-slate-50"
            >
              Open Course
              <span className="ml-2">→</span>
            </Link>
          </div>
        </section>
      ) : (
        <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
            My Course
          </p>

          <h2 className="mt-2 text-2xl font-black text-slate-950">
            No course assigned
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Your course will appear here after the institute
            enrolls you.
          </p>
        </section>
      )}

      {/* =====================================================
          STATS
      ====================================================== */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-400">
            Average Score
          </p>

          <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">
            {averageScore !== null
              ? `${averageScore}%`
              : "—"}
          </p>

          <p className="mt-1 text-xs font-medium text-slate-400">
            Across completed tests
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-400">
            Enrolled Courses
          </p>

          <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">
            {courses.length}
          </p>

          <p className="mt-1 text-xs font-medium text-slate-400">
            Assigned to your account
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-400">
            Tests Completed
          </p>

          <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">
            {results.length}
          </p>

          <p className="mt-1 text-xs font-medium text-slate-400">
            Recorded results
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-400">
            Account
          </p>

          <p className="mt-2 text-xl font-black tracking-tight text-green-600">
            {user.status}
          </p>

          <p className="mt-1 text-xs font-medium text-slate-400">
            Current account status
          </p>
        </div>
      </section>

      {/* =====================================================
          PERFORMANCE + COURSE
      ====================================================== */}

      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        {/* PERFORMANCE */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-slate-950">
                Performance
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Your recorded test results
              </p>
            </div>

            <Link
              href="/student/results"
              className="text-xs font-black text-[#075b9f]"
            >
              View results →
            </Link>
          </div>

          {scoreValues.length === 0 ? (
            <div className="mt-6 flex h-56 items-center justify-center rounded-xl bg-slate-50">
              <p className="text-sm font-medium text-slate-400">
                No test results recorded yet.
              </p>
            </div>
          ) : (
            <div className="mt-6 flex h-56 items-end gap-3 border-b border-l border-slate-200 px-3 pb-0 pt-5">
              {scoreValues
                .slice(-8)
                .map((score, index) => {
                  const height = Math.max(
                    5,
                    Math.min(100, score)
                  );

                  return (
                    <div
                      key={`${score}-${index}`}
                      className="flex h-full flex-1 items-end"
                    >
                      <div
                        className="w-full rounded-t-lg bg-[#075b9f]/15"
                        style={{
                          height: `${height}%`,
                        }}
                        title={`${score}%`}
                      />
                    </div>
                  );
                })}
            </div>
          )}

          {scoreValues.length > 0 && (
            <div className="mt-3 flex justify-between text-[10px] font-bold text-slate-400">
              <span>Recent</span>
              <span>Tests</span>
              <span>Latest</span>
            </div>
          )}
        </div>

        {/* COURSE */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-slate-950">
                My Course
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                {currentBatch?.name ||
                  "No active enrollment"}
              </p>
            </div>

            <Link
              href="/student/courses"
              className="text-xs font-black text-[#075b9f]"
            >
              Open →
            </Link>
          </div>

          {currentCourse ? (
            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-black text-slate-900">
                {currentCourse.name}
              </p>

              <p className="mt-2 text-xs font-medium leading-5 text-slate-500">
                {currentCourse.description ||
                  "Access your subjects, chapters and learning resources."}
              </p>

              <Link
                href={`/student/courses/${currentCourse.id}`}
                className="mt-4 inline-flex rounded-xl bg-[#075b9f] px-4 py-2.5 text-xs font-black text-white"
              >
                Continue Learning →
              </Link>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl bg-slate-50 p-5">
              <p className="text-sm font-bold text-slate-700">
                No course assigned
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Contact the institute if you should already be
                enrolled.
              </p>
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl border border-slate-100 p-3">
              <p className="text-lg font-black">
                {courses.length}
              </p>

              <p className="text-[10px] font-bold text-slate-400">
                Courses
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 p-3">
              <p className="text-lg font-black">
                {results.length}
              </p>

              <p className="text-[10px] font-bold text-slate-400">
                Results
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          ENROLLED COURSES
      ====================================================== */}

      {courses.length > 0 && (
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-black text-slate-950">
              All Enrolled Courses
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Courses assigned to this student account.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((enrollment) => {
              const course = enrollment.batch.course;

              return (
                <Link
                  key={enrollment.id}
                  href={`/student/courses/${course.id}`}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#075b9f] text-lg font-black text-white">
                    {course.name
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <h3 className="mt-4 text-base font-black text-slate-900">
                    {course.name}
                  </h3>

                  <p className="mt-1 text-xs font-medium text-slate-400">
                    {enrollment.batch.name}
                  </p>

                  <p className="mt-4 text-xs font-black text-[#075b9f]">
                    Open Course →
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* =====================================================
          RECENT RESULTS
      ====================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-5 md:p-6">
          <div>
            <h2 className="text-lg font-black text-slate-950">
              Recent Results
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Your latest completed tests
            </p>
          </div>

          <Link
            href="/student/results"
            className="text-xs font-black text-[#075b9f]"
          >
            View all →
          </Link>
        </div>

        {recentResults.length === 0 ? (
          <div className="p-6">
            <p className="text-sm font-medium text-slate-400">
              No test results available yet.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentResults.map((result) => (
              <div
                key={result.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between md:px-6"
              >
                <div>
                  <p className="text-sm font-black text-slate-900">
                    {result.name}
                  </p>

                  <p className="mt-1 text-xs font-medium text-slate-400">
                    {result.date}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Score
                  </p>

                  <p className="mt-1 text-sm font-black">
                    {result.score}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}