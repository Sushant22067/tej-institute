import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

async function requireStaff() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      ),
    };
  }

  if (
    user.role !== "ADMIN" &&
    user.role !== "FACULTY"
  ) {
    return {
      user: null,
      response: NextResponse.json(
        {
          success: false,
          message: "Staff access required.",
        },
        { status: 403 }
      ),
    };
  }

  return {
    user,
    response: null,
  };
}

/**
 * GET /api/staff/academic/batches
 */
export async function GET() {
  try {
    const auth = await requireStaff();

    if (auth.response) {
      return auth.response;
    }

    const [batches, courses] =
      await Promise.all([
        prisma.batch.findMany({
          orderBy: {
            createdAt: "desc",
          },
          include: {
            course: true,
          },
        }),

        prisma.course.findMany({
          orderBy: {
            name: "asc",
          },
        }),
      ]);

    return NextResponse.json({
      success: true,
      batches,
      courses,
    });
  } catch (error) {
    console.error(
      "GET /api/staff/academic/batches error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load batches.",
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/staff/academic/batches
 */
export async function POST(
  request: Request
) {
  try {
    const auth = await requireStaff();

    if (auth.response) {
      return auth.response;
    }

    const body = await request.json();

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const courseId =
      typeof body.courseId === "string"
        ? body.courseId.trim()
        : "";

    const startDate =
      body.startDate || null;

    const endDate =
      body.endDate || null;

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message: "Batch name is required.",
        },
        { status: 400 }
      );
    }

    if (!courseId) {
      return NextResponse.json(
        {
          success: false,
          message: "Course is required.",
        },
        { status: 400 }
      );
    }

    const course =
      await prisma.course.findUnique({
        where: {
          id: courseId,
        },
      });

    if (!course) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Selected course does not exist.",
        },
        { status: 404 }
      );
    }

    if (
      startDate &&
      endDate &&
      new Date(startDate) >
        new Date(endDate)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "End date cannot be before start date.",
        },
        { status: 400 }
      );
    }

    const existing =
      await prisma.batch.findFirst({
        where: {
          courseId,
          name: {
            equals: name,
            mode: "insensitive",
          },
        },
      });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A batch with this name already exists for this course.",
        },
        { status: 409 }
      );
    }

    const batch =
      await prisma.batch.create({
        data: {
          name,
          courseId,

          // Your Prisma schema uses `active`,
          // not `status`.
          active: true,

          startDate: startDate
            ? new Date(startDate)
            : null,

          endDate: endDate
            ? new Date(endDate)
            : null,
        },

        include: {
          course: true,
        },
      });

    return NextResponse.json(
      {
        success: true,
        message:
          "Batch created successfully.",
        batch,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "POST /api/staff/academic/batches error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create batch.",
      },
      { status: 500 }
    );
  }
}