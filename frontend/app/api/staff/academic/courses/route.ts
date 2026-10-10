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
 * GET COURSES
 * ============================================================
 */

export async function GET() {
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

    const courses =
      await prisma.course.findMany({
        orderBy: {
          createdAt: "desc",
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
      courses,
    });
  } catch (error) {
    console.error(
      "GET courses error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to load courses.",
      },
      {
        status: 500,
      }
    );
  }
}

/**
 * ============================================================
 * CREATE COURSE
 * ============================================================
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

    const body = await request.json();

    const name =
      String(body.name || "").trim();

    const description =
      String(
        body.description || ""
      ).trim();

    const requestedSlug =
      String(
        body.slug || ""
      ).trim();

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
      createSlug(
        requestedSlug || name
      );

    if (!slug) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please provide a valid course name.",
        },
        {
          status: 400,
        }
      );
    }

    const existing =
      await prisma.course.findUnique({
        where: {
          slug,
        },
      });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A course with this slug already exists.",
        },
        {
          status: 409,
        }
      );
    }

    const course =
      await prisma.course.create({
        data: {
          name,
          slug,
          description:
            description || null,
          active: true,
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

    return NextResponse.json(
      {
        success: true,
        course,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "POST course error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to create course.",
      },
      {
        status: 500,
      }
    );
  }
}


export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (!isStaff(user.role)) {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const id = String(body.id || "").trim();
    const name = String(body.name || "").trim();
    const slug = createSlug(String(body.slug || name));
    const description = String(body.description || "").trim();

    if (!id || !name || !slug) {
      return NextResponse.json(
        { success: false, message: "Course ID, name and slug are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.course.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Course not found." },
        { status: 404 }
      );
    }

    const duplicate = await prisma.course.findFirst({
      where: { slug, NOT: { id } },
    });

    if (duplicate) {
      return NextResponse.json(
        { success: false, message: "That course slug is already in use." },
        { status: 409 }
      );
    }

    const course = await prisma.course.update({
      where: { id },
      data: { name, slug, description: description || null },
      include: {
        _count: { select: { batches: true, resources: true } },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Course updated successfully.",
      course,
    });
  } catch (error) {
    console.error("PATCH course error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update course." },
      { status: 500 }
    );
  }
}
