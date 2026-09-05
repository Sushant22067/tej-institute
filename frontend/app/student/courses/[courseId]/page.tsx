import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    courseId: string;
  }>;
};

export default async function StudentCoursePage({
  params,
}: PageProps) {
  const { courseId } = await params;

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

  /*
   * ----------------------------------------------------------
   * STUDENT
   * ----------------------------------------------------------
   */

  const student = await prisma.studentProfile.findUnique({
    where: {
      userId: user.id,
    },

    select: {
      id: true,
    },
  });

  if (!student) {
    redirect("/student/courses");
  }

  /*
   * ----------------------------------------------------------
   * VERIFY ENROLLMENT
   * ----------------------------------------------------------
   */

  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId: student.id,

      status: "ACTIVE",

      batch: {
        active: true,

        course: {
          active: true,

          OR: [
            {
              id: courseId,
            },
            {
              slug: courseId,
            },
          ],
        },
      },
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

  if (!enrollment) {
    notFound();
  }

  const course = enrollment.batch.course;

  /*
   * ----------------------------------------------------------
   * GET SUBJECTS USED BY THIS COURSE
   *
   * Subjects are connected through chapters/resources in
   * the current schema.
   * ----------------------------------------------------------
   */

  const chapters = await prisma.chapter.findMany({
    where: {
      resources: {
        some: {
          courseId: course.id,
          active: true,
        },
      },
    },

    orderBy: [
      {
        subject: {
          name: "asc",
        },
      },
      {
        number: "asc",
      },
    ],

    select: {
      id: true,
      number: true,
      title: true,
      slug: true,

      subject: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },

      _count: {
        select: {
          resources: {
            where: {
              courseId: course.id,
              active: true,
            },
          },
        },
      },
    },
  });

  /*
   * Group chapters by subject.
   */

  const subjectMap = new Map<
    string,
    {
      id: string;
      name: string;
      slug: string;
      chapters: number;
      resources: number;
    }
  >();

  for (const chapter of chapters) {
    const existing = subjectMap.get(
      chapter.subject.id
    );

    if (existing) {
      existing.chapters += 1;
      existing.resources += chapter._count.resources;
    } else {
      subjectMap.set(chapter.subject.id, {
        id: chapter.subject.id,
        name: chapter.subject.name,
        slug: chapter.subject.slug,
        chapters: 1,
        resources: chapter._count.resources,
      });
    }
  }

  const subjects = Array.from(
    subjectMap.values()
  );

  /*
   * ----------------------------------------------------------
   * COURSE RESOURCE COUNT
   * ----------------------------------------------------------
   */

  const resourceCount =
    await prisma.resource.count({
      where: {
        courseId: course.id,
        active: true,
      },
    });

  return (
    <div className="space-y-8">
      {/* BACK */}

      <Link
        href="/student/courses"
        className="inline-flex items-center gap-2 text-xs font-black text-[#075b9f] hover:underline"
      >
        ← Back to My Courses
      </Link>

      {/* COURSE HEADER */}

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-[#075b9f] px-6 py-8 text-white md:px-8 md:py-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-wider">
                Enrolled Course
              </span>

              <h1 className="mt-4 text-3xl font-black tracking-tight md:text-4xl">
                {course.name}
              </h1>

              <p className="mt-2 text-sm text-white/80">
                {enrollment.batch.name}
              </p>

              {course.description && (
                <p className="mt-4 max-w-2xl text-sm leading-6 text-white/80">
                  {course.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/10 px-5 py-4 text-center">
                <div className="text-2xl font-black">
                  {subjects.length}
                </div>

                <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-white/70">
                  Subjects
                </div>
              </div>

              <div className="rounded-2xl bg-white/10 px-5 py-4 text-center">
                <div className="text-2xl font-black">
                  {resourceCount}
                </div>

                <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-white/70">
                  Resources
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid divide-y divide-slate-100 md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="p-5">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Batch
            </p>

            <p className="mt-2 text-sm font-black text-slate-900">
              {enrollment.batch.name}
            </p>
          </div>

          <div className="p-5">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Available Resources
            </p>

            <p className="mt-2 text-sm font-black text-slate-900">
              {resourceCount} active resources
            </p>
          </div>
        </div>
      </section>

      {/* SUBJECTS */}

      <section>
        <div className="mb-5">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#075b9f]">
            Course Content
          </p>

          <h2 className="mt-1 text-2xl font-black text-slate-900">
            Subjects
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Select a subject to view its chapters and study resources.
          </p>
        </div>

        {subjects.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <h3 className="text-lg font-black text-slate-900">
              Course content is being prepared
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              No active learning resources have been added to this
              course yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {subjects.map((subject) => (
              <Link
                key={subject.id}
                href={`/student/courses/${course.id}/${subject.id}`}
                className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf5fc] text-lg font-black text-[#075b9f]">
                    {subject.name
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <span className="text-xl font-black text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#075b9f]">
                    →
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-black text-slate-900">
                  {subject.name}
                </h3>

                <div className="mt-4 flex gap-3">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-500">
                    {subject.chapters} Chapters
                  </span>

                  <span className="rounded-full bg-[#eaf5fc] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#075b9f]">
                    {subject.resources} Resources
                  </span>
                </div>

                <div className="mt-6 text-xs font-black text-[#075b9f]">
                  Open Subject →
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* OTHER STUDENT AREAS */}

      <section className="grid gap-4 md:grid-cols-2">
        <Link
          href="/student/tests"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
        >
          <div className="text-xl">📝</div>

          <h3 className="mt-3 font-black text-slate-900">
            Tests
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Attempt your available assessments.
          </p>
        </Link>

        <Link
          href="/student/results"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
        >
          <div className="text-xl">📊</div>

          <h3 className="mt-3 font-black text-slate-900">
            Results
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            View your academic performance.
          </p>
        </Link>
      </section>
    </div>
  );
}