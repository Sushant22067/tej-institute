import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function isStaff(role: string) {
  return role === "FACULTY" || role === "ADMIN";
}

function createSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function PATCH(
  request: Request,
  context: {
    params: Promise<{
      subjectId: string;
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

    const { subjectId } = await context.params;

    const existing = await prisma.subject.findUnique({
      where: {
        id: subjectId,
      },
    });

    if (!existing) {
      return NextResponse.json(
        {
          success: false,
          message: "Subject not found.",
        },
        { status: 404 }
      );
    }

    const body = await request.json();

    const name = String(
      body.name ?? existing.name
    ).trim();

    const courseId = String(
      body.courseId ?? existing.courseId
    ).trim();

    if (!name || !courseId) {
      return NextResponse.json(
        {
          success: false,
          message: "Subject name and course are required.",
        },
        { status: 400 }
      );
    }

    const course = await prisma.course.findUnique({
      where: {
        id: courseId,
      },
    });

    if (!course) {
      return NextResponse.json(
        {
          success: false,
          message: "Selected course was not found.",
        },
        { status: 404 }
      );
    }

    const duplicate = await prisma.subject.findFirst({
      where: {
        courseId,
        name,
        NOT: {
          id: subjectId,
        },
      },
    });

    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          message: "This subject already exists in this course.",
        },
        { status: 409 }
      );
    }

    const subject = await prisma.subject.update({
      where: {
        id: subjectId,
      },

      data: {
        name,
        courseId,
        slug: createSlug(name),
      },

      include: {
        course: {
          select: {
            id: true,
            name: true,
          },
        },

        _count: {
          select: {
            chapters: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      subject,
    });
  } catch (error) {
    console.error("PATCH subject error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update subject.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: {
    params: Promise<{
      subjectId: string;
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

    const { subjectId } = await context.params;

    await prisma.subject.delete({
      where: {
        id: subjectId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Subject deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE subject error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to delete subject. Remove its chapters/tests/assignments first if they exist.",
      },
      { status: 500 }
    );
  }
}