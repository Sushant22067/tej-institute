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
      <div className="p-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="text-xl font-black text-red-900">
            Student profile not found
          </h1>

          <p className="mt-2 text-sm text-red-700">
            Your student account has not been configured correctly.
            Please contact TEJ Institute administration.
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
    <div className="space-y-8">
      {/* HEADER */}

      <section>
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#075b9f]">
          Learning
        </p>

        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
          My Courses
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Access your enrolled courses, subjects, chapters and
          learning resources.
        </p>
      </section>

      {/* COURSES */}

      {courses.length === 0 ? (
        <section className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eaf5fc] text-2xl">
            📚
          </div>

          <h2 className="mt-5 text-xl font-black text-slate-900">
            No active courses
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            You currently do not have an active course enrollment.
            Contact TEJ Institute if you believe this is incorrect.
          </p>
        </section>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((item) => (
            <Link
              key={item.enrollmentId}
              href={`/student/courses/${item.course.id}`}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              {/* TOP */}

              <div className="bg-[#075b9f] p-6 text-white">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-xl font-black">
                    {item.course.name
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-wider">
                    Enrolled
                  </span>
                </div>

                <h2 className="mt-6 text-2xl font-black">
                  {item.course.name}
                </h2>

                <p className="mt-2 text-sm text-white/80">
                  {item.batchName}
                </p>
              </div>

              {/* BODY */}

              <div className="p-6">
                <p className="min-h-[48px] text-sm leading-6 text-slate-500">
                  {item.course.description ||
                    "Access your subjects, chapters, tests and learning resources."}
                </p>

                <div className="mt-6 flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                    Open course
                  </span>

                  <span className="text-lg font-black text-[#075b9f] transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}