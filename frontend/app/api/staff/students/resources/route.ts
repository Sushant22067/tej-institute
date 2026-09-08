import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    /*
     * =====================================================
     * 1. AUTHENTICATE STUDENT
     * =====================================================
     */

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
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
          message: "Student access required.",
        },
        {
          status: 403,
        }
      );
    }

    /*
     * =====================================================
     * 2. GET STUDENT PROFILE
     * =====================================================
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
      return NextResponse.json(
        {
          success: false,
          message: "Student profile not found.",
        },
        {
          status: 404,
        }
      );
    }

    /*
     * =====================================================
     * 3. GET ACTIVE ENROLLMENTS
     * =====================================================
     */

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

    /*
     * =====================================================
     * 4. GET VISIBLE RESOURCES
     * =====================================================
     *
     * A resource is visible when:
     *
     * - It is PUBLIC and has no explicit recipients
     * - It is LOGIN_REQUIRED and has no explicit recipients
     * - It is ENROLLED_ONLY and the student is enrolled
     *   AND it has no explicit recipients
     * - It is explicitly assigned to this student
     *
     * Explicit recipient assignments override general access.
     */

    const resources =
      await prisma.resource.findMany({
        where: {
          active: true,

          OR: [
            /*
             * Public resources with no
             * explicit student assignments.
             */
            {
              accessLevel: "PUBLIC",

              recipients: {
                none: {},
              },
            },

            /*
             * Login-required resources with no
             * explicit student assignments.
             */
            {
              accessLevel: "LOGIN_REQUIRED",

              recipients: {
                none: {},
              },
            },

            /*
             * Enrolled-only resources available
             * to students enrolled in the course,
             * provided there are no explicit recipients.
             */
            {
              accessLevel: "ENROLLED_ONLY",

              courseId: {
                in: enrolledCourseIds,
              },

              recipients: {
                none: {},
              },
            },

            /*
             * Resource explicitly assigned
             * to this student.
             */
            {
              recipients: {
                some: {
                  studentId: student.id,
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

          /*
           * Return the assignment/recipient record
           * for the current student only.
           */
          recipients: {
            where: {
              studentId: student.id,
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
     * =====================================================
     * 5. RETURN RESOURCES
     * =====================================================
     */

    return NextResponse.json({
      success: true,
      resources,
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