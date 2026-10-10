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

    const subjects = await prisma.subject.findMany({
      orderBy: {
        createdAt: "desc",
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
      subjects,
    });
  } catch (error) {
    console.error("GET subjects error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load subjects.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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

    const name = String(body.name || "").trim();
    const requestedSlug = String(body.slug || "").trim();
    const courseId = String(body.courseId || "").trim();

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message: "Subject name is required.",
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

    const slug = createSlug(requestedSlug || name);

    const existing = await prisma.subject.findFirst({
      where: {
        courseId,
        name,
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message: "This subject already exists in this course.",
        },
        { status: 409 }
      );
    }

    const subject = await prisma.subject.create({
      data: {
        name,
        slug,
        courseId,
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

    return NextResponse.json(
      {
        success: true,
        subject,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST subject error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create subject.",
      },
      { status: 500 }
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

    if (user.role !== "ADMIN" && user.role !== "FACULTY") {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const id = String(body.id || "").trim();
    const name = String(body.name || "").trim();
    const courseId = String(body.courseId || "").trim();
    const slug = createSlug(String(body.slug || name));

    if (!id || !name || !courseId || !slug) {
      return NextResponse.json(
        { success: false, message: "Subject ID, name, course and slug are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.subject.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Subject not found." },
        { status: 404 }
      );
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return NextResponse.json(
        { success: false, message: "Selected course was not found." },
        { status: 404 }
      );
    }

    const duplicate = await prisma.subject.findFirst({
      where: {
        courseId,
        name: { equals: name, mode: "insensitive" },
        NOT: { id },
      },
    });

    if (duplicate) {
      return NextResponse.json(
        { success: false, message: "This subject already exists in that course." },
        { status: 409 }
      );
    }

    const subject = await prisma.subject.update({
      where: { id },
      data: { name, slug, courseId },
      include: {
        course: { select: { id: true, name: true } },
        _count: { select: { chapters: true } },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Subject updated successfully.",
      subject,
    });
  } catch (error) {
    console.error("PATCH subject error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update subject." },
      { status: 500 }
    );
  }
}
