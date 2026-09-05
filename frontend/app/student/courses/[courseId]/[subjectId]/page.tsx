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

function resourceIcon(type: string) {
  switch (type) {
    case "VIDEO":
      return "▶";

    case "NOTES":
      return "PDF";

    case "DPP":
      return "DPP";

    case "PYQ":
      return "PYQ";

    default:
      return "FILE";
  }
}

export default async function StudentSubjectPage({
  params,
}: PageProps) {
  const {
    courseId,
    subjectId,
  } = await params;

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "STUDENT") {
    if (
      user.role === "ADMIN" ||
      user.role === "FACULTY"
    ) {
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

  const student =
    await prisma.studentProfile.findUnique({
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
   * VERIFY COURSE ENROLLMENT
   * ----------------------------------------------------------
   */

  const enrollment =
    await prisma.enrollment.findFirst({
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

  const course =
    enrollment.batch.course;

  /*
   * ----------------------------------------------------------
   * FIND SUBJECT
   * ----------------------------------------------------------
   */

  const subject =
    await prisma.subject.findFirst({
      where: {
        OR: [
          {
            id: subjectId,
          },
          {
            slug: subjectId,
          },
        ],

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

  /*
   * ----------------------------------------------------------
   * CHAPTERS + RESOURCES
   * ----------------------------------------------------------
   */

  const chapters =
    await prisma.chapter.findMany({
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

  const totalResources =
    chapters.reduce(
      (total, chapter) =>
        total + chapter.resources.length,
      0
    );

  return (
    <div className="space-y-8">
      {/* BACK */}

      <div className="space-y-2">
        <Link
          href={`/student/courses/${course.id}`}
          className="inline-flex items-center gap-2 text-xs font-black text-[#075b9f] hover:underline"
        >
          ← Back to {course.name}
        </Link>

        <p className="pt-2 text-xs font-black uppercase tracking-[0.18em] text-[#075b9f]">
          {course.name}
        </p>

        <h1 className="text-3xl font-black tracking-tight text-slate-900">
          {subject.name}
        </h1>

        <p className="text-sm leading-6 text-slate-500">
          {chapters.length} chapters · {totalResources} learning
          resources
        </p>
      </div>

      {/* CHAPTERS */}

      {chapters.length === 0 ? (
        <section className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eaf5fc] text-2xl">
            📚
          </div>

          <h2 className="mt-5 text-xl font-black text-slate-900">
            No content available yet
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Resources for this subject will appear here when they
            are published by TEJ Institute.
          </p>
        </section>
      ) : (
        <div className="space-y-5">
          {chapters.map((chapter) => (
            <section
              key={chapter.id}
              className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
            >
              {/* CHAPTER HEADER */}

              <div className="border-b border-slate-100 bg-slate-50 p-5 md:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
                      Chapter {chapter.number}
                    </p>

                    <h2 className="mt-1 text-lg font-black text-slate-900">
                      {chapter.title}
                    </h2>
                  </div>

                  <span className="rounded-full bg-white px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-500 shadow-sm">
                    {chapter.resources.length}{" "}
                    {chapter.resources.length === 1
                      ? "Resource"
                      : "Resources"}
                  </span>
                </div>
              </div>

              {/* RESOURCES */}

              <div className="divide-y divide-slate-100">
                {chapter.resources.map(
                  (resource) => (
                    <Link
                      key={resource.id}
                      href={`/api/student/resources/${resource.id}/view`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-[76px] items-center gap-4 p-4 text-left transition hover:bg-slate-50 md:px-6"
                    >
                      {/* ICON */}

                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf5fc] text-[10px] font-black text-[#075b9f]">
                        {resourceIcon(
                          resource.type
                        )}
                      </span>

                      {/* CONTENT */}

                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-black text-slate-900 group-hover:text-[#075b9f]">
                          {resource.title}
                        </span>

                        <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          <span>
                            {resource.type}
                          </span>

                          {resource.fileName && (
                            <span className="max-w-[220px] truncate">
                              {resource.fileName}
                            </span>
                          )}
                        </span>

                        {resource.description && (
                          <span className="mt-1 block line-clamp-1 text-xs text-slate-400">
                            {resource.description}
                          </span>
                        )}
                      </span>

                      {/* OPEN */}

                      <span className="shrink-0 text-lg font-black text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#075b9f]">
                        →
                      </span>
                    </Link>
                  )
                )}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}