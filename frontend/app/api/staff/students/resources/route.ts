import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user =
      await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Authentication required.",
        },
        {
          status: 401,
        }
      );
    }

    if (user.role !== "STUDENT") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Student access required.",
        },
        {
          status: 403,
        }
      );
    }

    const student =
      await prisma.studentProfile.findUnique({
        where: {
          userId: user.id,
        },
      });

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Student profile not found.",
        },
        {
          status: 404,
        }
      );
    }

    const enrollments =
      await prisma.enrollment.findMany({
        where: {
          studentId: student.id,
          status: "ACTIVE",
        },

        select: {
          batch: {
            select: {
              courseId: true,
            },
          },
        },
      });

    const enrolledCourseIds =
      enrollments.map(
        (enrollment) =>
          enrollment.batch.courseId
      );

    const resources =
      await prisma.resource.findMany({
        where: {
          active: true,

          OR: [
            {
              accessLevel: "PUBLIC",
            },

            {
              accessLevel:
                "LOGIN_REQUIRED",
            },

            {
              accessLevel:
                "ENROLLED_ONLY",

              courseId: {
                in: enrolledCourseIds,
              },
            },

            {
              assignments: {
                some: {
                  studentId:
                    student.id,
                },
              },
            },
          ],
        },

        include: {
          course: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },

          chapter: {
            select: {
              id: true,
              number: true,
              title: true,

              subject: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },

          assignments: {
            where: {
              studentId:
                student.id,
            },

            select: {
              id: true,
            },
          },
        },

        orderBy: [
          {
            course: {
              name: "asc",
            },
          },
          {
            createdAt: "desc",
          },
        ],
      });

    /*
     * If a resource has explicit assignments,
     * it must ONLY appear for assigned students.
     */
    const visibleResources =
      resources.filter(
        (resource) => {
          if (
            resource.assignments.length > 0
          ) {
            return true;
          }

          return (
            resource.accessLevel ===
              "PUBLIC" ||
            resource.accessLevel ===
              "LOGIN_REQUIRED" ||
            enrolledCourseIds.includes(
              resource.courseId
            )
          );
        }
      );

    return NextResponse.json({
      success: true,
      resources:
        visibleResources,
    });
  } catch (error) {
    console.error(
      "Student resources error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to load student resources.",
      },
      {
        status: 500,
      }
    );
  }
}