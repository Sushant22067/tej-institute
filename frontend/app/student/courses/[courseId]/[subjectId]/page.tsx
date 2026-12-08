import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    courseId: string;
    subjectId: string;
  }>;
};

function resourceAccent(type: string): {
  code: string;
  border: string;
  badge: string;
} {
  switch (type) {
    case "VIDEO":
      return {
        code: "VID",
        border: "border-l-[#075b9f]",
        badge: "border-sky-200 bg-sky-50 text-[#075b9f]",
      };
    case "NOTES":
      return {
        code: "PDF",
        border: "border-l-[#0b1b36]",
        badge: "border-slate-300 bg-slate-100 text-[#0b1b36]",
      };
    case "DPP":
      return {
        code: "DPP",
        border: "border-l-amber-500",
        badge: "border-amber-200 bg-amber-50 text-amber-800",
      };
    case "PYQ":
      return {
        code: "PYQ",
        border: "border-l-emerald-600",
        badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
      };
    default:
      return {
        code: "FILE",
        border: "border-l-slate-300",
        badge: "border-slate-200 bg-slate-100 text-slate-600",
      };
  }
}

export default async function StudentSubjectPage({ params }: PageProps) {
  const { courseId, subjectId } = await params;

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
      batch: {
        select: {
          name: true,
          course: {
            select: {
              id: true,
              name: true,
              slug: true,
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

  const subject = await prisma.subject.findFirst({
    where: {
      OR: [{ id: subjectId }, { slug: subjectId }],
      chapters: {
        some: {
          resources: {
            some: {
              courseId: course.id,
              active: true,
            },
          },
        },
      },
    },
    select: {
      id: true,
      name: true,
      slug: true,
    },
  });

  if (!subject) {
    notFound();
  }

  const chapters = await prisma.chapter.findMany({
    where: {
      subjectId: subject.id,
      resources: {
        some: {
          courseId: course.id,
          active: true,
        },
      },
    },
    orderBy: {
      number: "asc",
    },
    select: {
      id: true,
      number: true,
      title: true,
      slug: true,
      resources: {
        where: {
          courseId: course.id,
          active: true,
        },
        orderBy: {
          createdAt: "asc",
        },
        select: {
          id: true,
          title: true,
          description: true,
          type: true,
          accessLevel: true,
          fileName: true,
          fileSize: true,
          mimeType: true,
          thumbnailUrl: true,
        },
      },
    },
  });

  const totalResources = chapters.reduce(
    (total, chapter) => total + chapter.resources.length,
    0,
  );

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-950">
      <header className="border-b border-slate-200 bg-white px-4 sm:px-6">
        <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between gap-4">
          <nav
            aria-label="Section links"
            className="flex h-full min-w-0 items-center gap-5 overflow-x-auto text-xs font-bold sm:text-sm"
          >
            <Link
              href="/student"
              className="flex h-full shrink-0 items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Overview
            </Link>
            <Link
              href={`/student/courses/${course.id}`}
              className="flex h-full shrink-0 items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              {course.name}
            </Link>
            <span className="flex h-full shrink-0 items-center border-b-2 border-[#075b9f] text-[#0b1b36]">
              {subject.name}
            </span>
          </nav>

          <span className="hidden shrink-0 font-mono text-xs font-bold tabular-nums text-slate-500 sm:inline">
            {chapters.length} ch · {totalResources} res
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
        <section className="border-b border-slate-200 pb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#075b9f]">
            {course.name}
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-[#0b1b36]">
            {subject.name}
          </h1>
          <p className="mt-1 text-xs tabular-nums text-slate-500 sm:text-sm">
            {chapters.length} {chapters.length === 1 ? "chapter" : "chapters"} ·{" "}
            {totalResources} learning{" "}
            {totalResources === 1 ? "resource" : "resources"}
          </p>
        </section>

        {chapters.length === 0 ? (
          <section className="rounded-md border border-slate-200 bg-white p-10 text-center">
            <h2 className="text-sm font-black text-[#0b1b36]">
              No content available yet
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Resources for this subject will appear here when published by TEJ
              Institute.
            </p>
          </section>
        ) : (
          <div className="space-y-4">
            {chapters.map((chapter) => (
              <section
                key={chapter.id}
                className="overflow-hidden rounded-md border border-slate-200 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#fafbfd] px-4 py-3 sm:px-5">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Chapter {String(chapter.number).padStart(2, "0")}
                    </p>
                    <h2 className="mt-0.5 text-base font-black text-[#0b1b36]">
                      {chapter.title}
                    </h2>
                  </div>

                  <span className="font-mono text-[11px] font-bold tabular-nums text-slate-500">
                    {chapter.resources.length}{" "}
                    {chapter.resources.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {chapter.resources.map((resource) => {
                    const accent = resourceAccent(resource.type);

                    return (
                      <Link
                        key={resource.id}
                        href={`/api/student/resources/${resource.id}/view`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group flex items-center gap-3.5 border-l-2 px-4 py-3.5 transition hover:bg-[#fafbfd] sm:px-5 ${accent.border}`}
                      >
                        <span
                          className={`grid h-9 w-11 shrink-0 place-items-center rounded-sm border font-mono text-[10px] font-black ${accent.badge}`}
                        >
                          {accent.code}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-[#0b1b36] group-hover:text-[#075b9f]">
                            {resource.title}
                          </span>

                          <span className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
                            <span className="font-semibold">
                              {resource.type}
                            </span>
                            {resource.fileName && (
                              <span className="max-w-[240px] truncate font-mono text-[10px] text-slate-400">
                                {resource.fileName}
                              </span>
                            )}
                          </span>

                          {resource.description && (
                            <span className="mt-1 block line-clamp-1 text-xs text-slate-500">
                              {resource.description}
                            </span>
                          )}
                        </span>

                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="h-3.5 w-3.5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#075b9f]"
                        >
                          <path d="M7 17 17 7M9 7h8v8" />
                        </svg>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}