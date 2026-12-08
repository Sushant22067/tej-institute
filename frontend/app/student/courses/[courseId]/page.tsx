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

export default async function StudentCoursePage({ params }: PageProps) {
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

  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId: student.id,
      status: "ACTIVE",
      batch: {
        active: true,
        course: {
          active: true,
          OR: [{ id: courseId }, { slug: courseId }],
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

  const chapters = await prisma.chapter.findMany({
    where: {
      resources: {
        some: {
          courseId: course.id,
          active: true,
        },
      },
    },
    orderBy: [{ subject: { name: "asc" } }, { number: "asc" }],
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
    const existing = subjectMap.get(chapter.subject.id);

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

  const subjects = Array.from(subjectMap.values());

  const resourceCount = await prisma.resource.count({
    where: {
      courseId: course.id,
      active: true,
    },
  });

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
              href="/student/courses"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Courses
            </Link>
            <span className="flex h-full items-center truncate border-b-2 border-[#075b9f] text-[#0b1b36]">
              {course.name}
            </span>
          </nav>

          <Link
            href="/student/courses"
            className="shrink-0 text-xs font-bold text-[#075b9f] hover:underline"
          >
            All courses
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
        <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
          <div className="p-5 sm:p-6">
            <span className="inline-block rounded-sm border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Enrolled
            </span>

            <h1 className="mt-2.5 text-2xl font-black tracking-tight text-[#0b1b36] sm:text-3xl">
              {course.name}
            </h1>

            <p className="mt-1 text-xs font-semibold text-[#075b9f] sm:text-sm">
              {enrollment.batch.name}
            </p>

            {course.description && (
              <p className="mt-2.5 max-w-2xl text-xs leading-6 text-slate-600 sm:text-sm">
                {course.description}
              </p>
            )}
          </div>

          <dl className="grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-200 bg-[#fafbfd]">
            <div className="px-4 py-3">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Subjects
              </dt>
              <dd className="mt-0.5 text-lg font-black tabular-nums text-[#0b1b36]">
                {subjects.length}
              </dd>
            </div>

            <div className="px-4 py-3">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Chapters
              </dt>
              <dd className="mt-0.5 text-lg font-black tabular-nums text-[#0b1b36]">
                {chapters.length}
              </dd>
            </div>

            <div className="px-4 py-3">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Resources
              </dt>
              <dd className="mt-0.5 text-lg font-black tabular-nums text-[#075b9f]">
                {resourceCount}
              </dd>
            </div>
          </dl>
        </section>

        <section className="space-y-3">
          <div className="flex items-end justify-between border-b border-slate-200 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#075b9f]">
                Course content
              </p>
              <h2 className="mt-0.5 text-lg font-black text-[#0b1b36]">
                Subjects
              </h2>
            </div>

            <span className="font-mono text-xs font-bold tabular-nums text-slate-500">
              {subjects.length}
            </span>
          </div>

          {subjects.length === 0 ? (
            <div className="rounded-md border border-slate-200 bg-white p-8 text-center">
              <h3 className="text-sm font-black text-[#0b1b36]">
                Course content is being prepared
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                No active learning resources have been added to this course yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {subjects.map((subject) => (
                <Link
                  key={subject.id}
                  href={`/student/courses/${course.id}/${subject.id}`}
                  className="group flex flex-col justify-between rounded-md border border-slate-200 border-l-2 border-l-[#075b9f] bg-white p-5 transition hover:border-[#075b9f]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-sm bg-[#0b1b36] text-sm font-black text-white">
                        {subject.name.charAt(0).toUpperCase()}
                      </span>

                      <span className="font-mono text-[11px] font-bold tabular-nums text-slate-500">
                        {subject.chapters} ch · {subject.resources} res
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-black tracking-tight text-[#0b1b36] group-hover:text-[#075b9f]">
                      {subject.name}
                    </h3>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-[#0b1b36]">
                    <span>Open subject</span>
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
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <Link
            href="/student/exams"
            className="group flex items-center justify-between rounded-md border border-slate-200 bg-white p-4 transition hover:border-[#075b9f]"
          >
            <div>
              <p className="text-sm font-black text-[#0b1b36] group-hover:text-[#075b9f]">
                Exams &amp; Tests
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Attempt available assessments on the CBT portal.
              </p>
            </div>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#075b9f]"
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
          </Link>

          <Link
            href="/student/results"
            className="group flex items-center justify-between rounded-md border border-slate-200 bg-white p-4 transition hover:border-[#075b9f]"
          >
            <div>
              <p className="text-sm font-black text-[#0b1b36] group-hover:text-[#075b9f]">
                Results
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Review recorded scores, grades, and ranks.
              </p>
            </div>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#075b9f]"
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
          </Link>
        </section>
      </main>
    </div>
  );
}