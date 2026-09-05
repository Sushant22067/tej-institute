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

  return Number.isFinite(number) ? number : null;
}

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

    if (!isStaff(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Staff access required.",
        },
        { status: 403 }
      );
    }

    const [tests, subjects] = await Promise.all([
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
      tests,
      subjects,
    });
  } catch (error) {
    console.error(
      "GET staff tests error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load tests.",
      },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request
) {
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

    if (!isStaff(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Staff access required.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();

    const title = clean(body.title);
    const description =
      clean(body.description) || null;

    const subjectId =
      clean(body.subjectId) || null;

    const scheduledAt =
      clean(body.scheduledAt);

    const durationMin =
      parseOptionalNumber(body.durationMin);

    const status =
      clean(body.status) || "UPCOMING";

    if (!title) {
      return NextResponse.json(
        {
          success: false,
          message: "Test title is required.",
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
      (!Number.isInteger(durationMin) ||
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
          message: "Invalid test status.",
        },
        { status: 400 }
      );
    }

    let parsedScheduledAt: Date | null =
      null;

    if (scheduledAt) {
      parsedScheduledAt =
        new Date(scheduledAt);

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

    if (subjectId) {
      const subject =
        await prisma.subject.findUnique({
          where: {
            id: subjectId,
          },
          select: {
            id: true,
          },
        });

      if (!subject) {
        return NextResponse.json(
          {
            success: false,
            message: "Subject not found.",
          },
          { status: 404 }
        );
      }
    }

    const test =
      await prisma.test.create({
        data: {
          title,
          description,
          subjectId,
          scheduledAt: parsedScheduledAt,
          durationMin,
          status: status as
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
      message: "Test created successfully.",
      test,
    });
  } catch (error) {
    console.error(
      "POST staff test error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create test.",
      },
      { status: 500 }
    );
  }
}