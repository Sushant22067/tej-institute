import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isStaff(role: string) {
  return role === "FACULTY" || role === "ADMIN";
}

function clean(value: unknown) {
  return String(value ?? "").trim();
}

function parseOptionalNumber(value: unknown) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : null;
}

/*
 * GET
 *
 * Returns:
 * - Results
 * - Students
 * - Tests
 * - Subjects
 */
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Authentication required.",
        },
        { status: 401 }
      );
    }

    if (!isStaff(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Staff access required.",
        },
        { status: 403 }
      );
    }

    const [
      results,
      students,
      tests,
      subjects,
    ] = await Promise.all([
      prisma.result.findMany({
        orderBy: {
          createdAt: "desc",
        },

        include: {
          student: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  mobile: true,
                  email: true,
                },
              },
            },
          },

          test: {
            include: {
              subject: true,
            },
          },
        },
      }),

      prisma.studentProfile.findMany({
        orderBy: {
          createdAt: "desc",
        },

        include: {
          user: {
            select: {
              id: true,
              name: true,
              mobile: true,
              email: true,
              status: true,
            },
          },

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
                    },
                  },
                },
              },
            },
          },
        },
      }),

      prisma.test.findMany({
        orderBy: [
          {
            scheduledAt: "desc",
          },
          {
            createdAt: "desc",
          },
        ],

        include: {
          subject: true,
        },
      }),

      prisma.subject.findMany({
        orderBy: {
          name: "asc",
        },

        include: {
          course: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      results,
      students,
      tests,
      subjects,
    });
  } catch (error) {
    console.error(
      "GET staff results error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to load results.",
      },
      { status: 500 }
    );
  }
}

/*
 * POST
 *
 * Handles:
 *
 * 1. Normal result creation
 * 2. Test creation when:
 *
 * action === "CREATE_TEST"
 */
export async function POST(
  request: Request
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Authentication required.",
        },
        { status: 401 }
      );
    }

    if (!isStaff(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Staff access required.",
        },
        { status: 403 }
      );
    }

    const body =
      await request.json();

    /*
     * CREATE TEST
     */

    if (
      body.action ===
      "CREATE_TEST"
    ) {
      const title = clean(
        body.title
      );

      const description =
        clean(body.description) ||
        null;

      const subjectId =
        clean(body.subjectId) ||
        null;

      const scheduledAt =
        clean(body.scheduledAt);

      const durationMin =
        parseOptionalNumber(
          body.durationMin
        );

      const status =
        clean(body.status) ||
        "UPCOMING";

      if (!title) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Test title is required.",
          },
          { status: 400 }
        );
      }

      if (title.length > 200) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Test title cannot exceed 200 characters.",
          },
          { status: 400 }
        );
      }

      if (
        durationMin !== null &&
        (!Number.isInteger(
          durationMin
        ) ||
          durationMin <= 0)
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Duration must be a positive whole number.",
          },
          { status: 400 }
        );
      }

      if (
        ![
          "UPCOMING",
          "ACTIVE",
          "COMPLETED",
        ].includes(status)
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid test status.",
          },
          { status: 400 }
        );
      }

      let parsedScheduledAt:
        | Date
        | null = null;

      if (scheduledAt) {
        parsedScheduledAt =
          new Date(
            scheduledAt
          );

        if (
          Number.isNaN(
            parsedScheduledAt.getTime()
          )
        ) {
          return NextResponse.json(
            {
              success: false,
              message:
                "Invalid scheduled date.",
            },
            { status: 400 }
          );
        }
      }

      /*
       * Verify subject if supplied.
       */

      if (subjectId) {
        const subject =
          await prisma.subject.findUnique(
            {
              where: {
                id: subjectId,
              },

              select: {
                id: true,
              },
            }
          );

        if (!subject) {
          return NextResponse.json(
            {
              success: false,
              message:
                "Subject not found.",
            },
            { status: 404 }
          );
        }
      }

      /*
       * Create test.
       */

      const test =
        await prisma.test.create({
          data: {
            title,
            description,
            subjectId,
            scheduledAt:
              parsedScheduledAt,
            durationMin,
            status:
              status as
                | "UPCOMING"
                | "ACTIVE"
                | "COMPLETED",
          },

          include: {
            subject: true,
          },
        });

      return NextResponse.json({
        success: true,
        message:
          "Test created successfully.",
        test,
      });
    }

    /*
     * NORMAL RESULT CREATION
     */

    const studentId = clean(
      body.studentId
    );

    const testId = clean(
      body.testId
    );

    const marks =
      parseOptionalNumber(
        body.marks
      );

    const totalMarks =
      parseOptionalNumber(
        body.totalMarks
      );

    const rank =
      parseOptionalNumber(
        body.rank
      );

    const remarks =
      clean(body.remarks) ||
      null;

    if (!studentId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Student is required.",
        },
        { status: 400 }
      );
    }

    if (!testId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Test is required.",
        },
        { status: 400 }
      );
    }

    if (
      marks === null ||
      totalMarks === null
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Marks and total marks are required.",
        },
        { status: 400 }
      );
    }

    if (marks < 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Marks cannot be negative.",
        },
        { status: 400 }
      );
    }

    if (totalMarks <= 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Total marks must be greater than zero.",
        },
        { status: 400 }
      );
    }

    if (marks > totalMarks) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Marks cannot be greater than total marks.",
        },
        { status: 400 }
      );
    }

    if (
      rank !== null &&
      (!Number.isInteger(rank) ||
        rank <= 0)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Rank must be a positive whole number.",
        },
        { status: 400 }
      );
    }

    /*
     * Verify student.
     */

    const student =
      await prisma.studentProfile.findUnique(
        {
          where: {
            id: studentId,
          },

          select: {
            id: true,
          },
        }
      );

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Student not found.",
        },
        { status: 404 }
      );
    }

    /*
     * Verify test.
     */

    const test =
      await prisma.test.findUnique({
        where: {
          id: testId,
        },

        select: {
          id: true,
          title: true,
        },
      });

    if (!test) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Test not found.",
        },
        { status: 404 }
      );
    }

    const percentage =
      Math.round(
        (marks / totalMarks) *
          10000
      ) / 100;

    /*
     * Because Result has:
     *
     * @@unique([studentId, testId])
     *
     * upsert prevents duplicate results.
     */

    const result =
      await prisma.result.upsert({
        where: {
          studentId_testId: {
            studentId,
            testId,
          },
        },

        create: {
          studentId,
          testId,
          marks,
          totalMarks,
          percentage,
          rank,
          remarks,
        },

        update: {
          marks,
          totalMarks,
          percentage,
          rank,
          remarks,
        },

        include: {
          student: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  mobile: true,
                  email: true,
                },
              },
            },
          },

          test: {
            include: {
              subject: true,
            },
          },
        },
      });

    return NextResponse.json({
      success: true,
      message:
        "Result saved successfully.",
      result,
    });
  } catch (error) {
    console.error(
      "POST staff result error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to save result.",
      },
      { status: 500 }
    );
  }
}

/*
 * PATCH
 *
 * Update an existing result.
 */
export async function PATCH(
  request: Request
) {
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
        { status: 401 }
      );
    }

    if (!isStaff(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Staff access required.",
        },
        { status: 403 }
      );
    }

    const body =
      await request.json();

    const resultId =
      clean(body.resultId);

    if (!resultId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Result ID is required.",
        },
        { status: 400 }
      );
    }

    const existing =
      await prisma.result.findUnique(
        {
          where: {
            id: resultId,
          },
        }
      );

    if (!existing) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Result not found.",
        },
        { status: 404 }
      );
    }

    const marks =
      parseOptionalNumber(
        body.marks
      );

    const totalMarks =
      parseOptionalNumber(
        body.totalMarks
      );

    const rank =
      parseOptionalNumber(
        body.rank
      );

    const remarks =
      clean(body.remarks) ||
      null;

    if (
      marks === null ||
      totalMarks === null
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Marks and total marks are required.",
        },
        { status: 400 }
      );
    }

    if (
      marks < 0 ||
      totalMarks <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Enter valid marks and total marks.",
        },
        { status: 400 }
      );
    }

    if (marks > totalMarks) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Marks cannot be greater than total marks.",
        },
        { status: 400 }
      );
    }

    if (
      rank !== null &&
      (!Number.isInteger(rank) ||
        rank <= 0)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Rank must be a positive whole number.",
        },
        { status: 400 }
      );
    }

    const percentage =
      Math.round(
        (marks / totalMarks) *
          10000
      ) / 100;

    const result =
      await prisma.result.update({
        where: {
          id: resultId,
        },

        data: {
          marks,
          totalMarks,
          percentage,
          rank,
          remarks,
        },

        include: {
          student: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  mobile: true,
                  email: true,
                },
              },
            },
          },

          test: {
            include: {
              subject: true,
            },
          },
        },
      });

    return NextResponse.json({
      success: true,
      message:
        "Result updated successfully.",
      result,
    });
  } catch (error) {
    console.error(
      "PATCH staff result error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to update result.",
      },
      { status: 500 }
    );
  }
}