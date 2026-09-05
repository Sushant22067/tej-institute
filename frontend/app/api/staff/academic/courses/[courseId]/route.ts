import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function isStaff(userRole: string) {
  return (
    userRole === "FACULTY" ||
    userRole === "ADMIN"
  );
}

function createSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * ============================================================
 * UPDATE COURSE
 * ============================================================
 */

export async function PATCH(
  request: Request,
  context: {
    params: Promise<{
      courseId: string;
    }>;
  }
) {
  try {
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

    if (!isStaff(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Staff access required.",
        },
        {
          status: 403,
        }
      );
    }

    const { courseId } =
      await context.params;

    const existing =
      await prisma.course.findUnique({
        where: {
          id: courseId,
        },
      });

    if (!existing) {
      return NextResponse.json(
        {
          success: false,
          message: "Course not found.",
        },
        {
          status: 404,
        }
      );
    }

    const body =
      await request.json();

    const name =
      String(
        body.name ?? existing.name
      ).trim();

    const description =
      String(
        body.description ??
          existing.description ??
          ""
      ).trim();

    const requestedSlug =
      String(
        body.slug ??
          existing.slug
      ).trim();

    const active =
      typeof body.active === "boolean"
        ? body.active
        : existing.active;

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Course name is required.",
        },
        {
          status: 400,
        }
      );
    }

    const slug =
      createSlug(requestedSlug || name);

    if (!slug) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid course slug.",
        },
        {
          status: 400,
        }
      );
    }

    const duplicate =
      await prisma.course.findFirst({
        where: {
          slug,
          NOT: {
            id: courseId,
          },
        },
      });

    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Another course already uses this slug.",
        },
        {
          status: 409,
        }
      );
    }

    const course =
      await prisma.course.update({
        where: {
          id: courseId,
        },

        data: {
          name,
          slug,
          description:
            description || null,
          active,
        },

        include: {
          _count: {
            select: {
              batches: true,
              resources: true,
            },
          },
        },
      });

    return NextResponse.json({
      success: true,
      course,
    });
  } catch (error) {
    console.error(
      "PATCH course error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to update course.",
      },
      {
        status: 500,
      }
    );
  }
}

/**
 * ============================================================
 * ARCHIVE / DEACTIVATE COURSE
 * ============================================================
 */

export async function DELETE(
  request: Request,
  context: {
    params: Promise<{
      courseId: string;
    }>;
  }
) {
  try {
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

    if (!isStaff(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Staff access required.",
        },
        {
          status: 403,
        }
      );
    }

    const { courseId } =
      await context.params;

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
          message: "Course not found.",
        },
        {
          status: 404,
        }
      );
    }

    await prisma.course.update({
      where: {
        id: courseId,
      },

      data: {
        active: false,
      },
    });

    return NextResponse.json({
      success: true,
      message:
        "Course archived successfully.",
    });
  } catch (error) {
    console.error(
      "DELETE course error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to archive course.",
      },
      {
        status: 500,
      }
    );
  }
}