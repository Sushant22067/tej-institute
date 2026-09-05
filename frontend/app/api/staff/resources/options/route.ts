import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";

import { prisma } from "@/lib/prisma";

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

    if (
      user.role !== "FACULTY" &&
      user.role !== "ADMIN"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Staff access required.",
        },
        {
          status: 403,
        }
      );
    }

    const [
      courses,
      subjects,
      chapters,
      students,
    ] = await Promise.all([
      prisma.course.findMany({
        where: {
          active: true,
        },

        orderBy: {
          name: "asc",
        },

        select: {
          id: true,
          name: true,
          slug: true,
        },
      }),

      prisma.subject.findMany({
        orderBy: {
          name: "asc",
        },

        select: {
          id: true,
          name: true,
          slug: true,
          courseId: true,
        },
      }),

      prisma.chapter.findMany({
        orderBy: [
          {
            subjectId: "asc",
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
          subjectId: true,
        },
      }),

      prisma.studentProfile.findMany({
        orderBy: {
          user: {
            name: "asc",
          },
        },

        select: {
          id: true,
          studentCode: true,

          user: {
            select: {
              id: true,
              name: true,
              email: true,
              mobile: true,
              status: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      courses,
      subjects,
      chapters,
      students,
    });
  } catch (error) {
    console.error(
      "Resource options error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to load resource options.",
      },
      {
        status: 500,
      }
    );
  }
}