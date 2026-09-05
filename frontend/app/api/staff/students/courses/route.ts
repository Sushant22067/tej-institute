import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    if (user.role !== "STUDENT") {
      return NextResponse.json(
        {
          success: false,
          message: "Student access required.",
        },
        { status: 403 }
      );
    }

    const profile =
      await prisma.studentProfile.findUnique({
        where: {
          userId: user.id,
        },

        include: {
          enrollments: {
            where: {
              status: "ACTIVE",
            },

            include: {
              batch: {
                include: {
                  course: {
                    select: {
                      id: true,
                      name: true,
                      slug: true,
                      description: true,
                      active: true,
                    },
                  },
                },
              },
            },

            orderBy: {
              joinedAt: "desc",
            },
          },
        },
      });

    if (!profile) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Student profile not found.",
        },
        { status: 404 }
      );
    }

    const courses =
      profile.enrollments
        .filter(
          (enrollment) =>
            enrollment.batch.course
              .active
        )
        .map((enrollment) => ({
          id:
            enrollment.batch.course.id,

          name:
            enrollment.batch.course.name,

          slug:
            enrollment.batch.course.slug,

          description:
            enrollment.batch.course
              .description,

          batchId:
            enrollment.batch.id,

          batchName:
            enrollment.batch.name,

          enrollmentId:
            enrollment.id,

          joinedAt:
            enrollment.joinedAt,
        }));

    return NextResponse.json({
      success: true,
      courses,
    });
  } catch (error) {
    console.error(
      "GET /api/student/courses error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to load student courses.",
      },
      { status: 500 }
    );
  }
}