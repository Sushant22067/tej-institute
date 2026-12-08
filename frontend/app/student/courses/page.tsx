import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function StudentCoursesPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "STUDENT") {
    if (user.role === "ADMIN" || user.role === "FACULTY") {
      redirect("/staff");
    }

    if (user.role === "PARENT") {
      redirect("/parent");
    }

    redirect("/");
  }

  const student = await prisma.studentProfile.findUnique({
    where: {
      userId: user.id,
    },
    select: {
      id: true,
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
            Your student account has not been configured correctly. Please
            contact TEJ Institute administration.
          </p>
        </div>
      </div>
    );
  }

  const enrollments = await prisma.enrollment.findMany({
    where: {
      studentId: student.id,
      status: "ACTIVE",
      batch: {
        active: true,
        course: {
          active: true,
        },
      },
    },
    orderBy: {
      joinedAt: "desc",
    },
    select: {
      id: true,
      batch: {
        select: {
          id: true,
          name: true,
          course: {
            select: {
              id: true,
              name: true,
              slug: true,
              description: true,
            },
          },
        },
      },
    },
  });

  const courses = enrollments.map((enrollment) => ({
    enrollmentId: enrollment.id,
    batchId: enrollment.batch.id,
    batchName: enrollment.batch.name,
    course: enrollment.batch.course,
  }));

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
              Courses
            </span>
            <Link
              href="/student/pdf-notes"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              PDF Notes
            </Link>
          </nav>

          <span className="font-mono text-xs font-bold tabular-nums text-slate-500">
            {courses.length} active
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
        <section className="border-b border-slate-200 pb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#075b9f]">
            Study
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-[#0b1b36]">
            My Courses
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Enrolled batches, subjects, chapters, and study material.
          </p>
        </section>

        {courses.length === 0 ? (
          <section className="rounded-md border border-slate-200 bg-white p-10 text-center">
            <h2 className="text-sm font-black text-[#0b1b36]">
              No active courses
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-slate-500">
              You currently do not have an active course enrollment. Contact TEJ
              Institute if you believe this is incorrect.
            </p>
          </section>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {courses.map((item) => (
              <Link
                key={item.enrollmentId}
                href={`/student/courses/${item.course.id}`}
                className="group flex flex-col justify-between overflow-hidden rounded-md border border-slate-200 border-l-2 border-l-[#075b9f] bg-white p-5 transition hover:border-[#075b9f]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-sm bg-[#0b1b36] text-sm font-black text-white">
                      {item.course.name.charAt(0).toUpperCase()}
                    </span>

                    <span className="rounded-sm border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      Enrolled
                    </span>
                  </div>

                  <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-[#075b9f]">
                    {item.batchName}
                  </p>

                  <h2 className="mt-1 text-lg font-black tracking-tight text-[#0b1b36] group-hover:text-[#075b9f]">
                    {item.course.name}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">
                    {item.course.description ||
                      "Access your subjects, chapters, tests, and learning resources."}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-[#0b1b36]">
                  <span>Open course</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-3.5 w-3.5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#075b9f]"
                  >
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}