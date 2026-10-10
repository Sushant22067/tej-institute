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

    const chapters =
      await prisma.chapter.findMany({
        orderBy: [
          {
            subjectId: "asc",
          },
          {
            number: "asc",
          },
        ],

        include: {
          subject: {
            include: {
              course: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },

          _count: {
            select: {
              resources: true,
            },
          },
        },
      });

    return NextResponse.json({
      success: true,
      chapters,
    });
  } catch (error) {
    console.error(
      "GET chapters error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to load chapters.",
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

    const subjectId =
      String(
        body.subjectId || ""
      ).trim();

    const title =
      String(
        body.title || ""
      ).trim();

    const number =
      Number(body.number);

    if (!subjectId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Subject is required.",
        },
        { status: 400 }
      );
    }

    if (!title) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Chapter title is required.",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(number) ||
      number < 1
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Chapter number must be a positive integer.",
        },
        { status: 400 }
      );
    }

    const subject =
      await prisma.subject.findUnique({
        where: {
          id: subjectId,
        },
      });

    if (!subject) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Selected subject was not found.",
        },
        { status: 404 }
      );
    }

    const existing =
      await prisma.chapter.findFirst({
        where: {
          subjectId,
          OR: [
            {
              number,
            },
            {
              title,
            },
          ],
        },
      });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A chapter with this number or title already exists in this subject.",
        },
        { status: 409 }
      );
    }

    const chapter =
      await prisma.chapter.create({
        data: {
          number,
          title,
          slug: createSlug(title),
          subjectId,
        },

        include: {
          subject: {
            include: {
              course: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },

          _count: {
            select: {
              resources: true,
            },
          },
        },
      });

    return NextResponse.json(
      {
        success: true,
        chapter,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "POST chapter error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to create chapter.",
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
    const title = String(body.title || "").trim();
    const subjectId = String(body.subjectId || "").trim();
    const number = Number(body.number);

    if (
      !id ||
      !title ||
      !subjectId ||
      !Number.isInteger(number) ||
      number < 1
    ) {
      return NextResponse.json(
        { success: false, message: "Chapter ID, title, subject and a positive chapter number are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.chapter.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Chapter not found." },
        { status: 404 }
      );
    }

    const subject = await prisma.subject.findUnique({
      where: { id: subjectId },
    });

    if (!subject) {
      return NextResponse.json(
        { success: false, message: "Selected subject was not found." },
        { status: 404 }
      );
    }

    const duplicate = await prisma.chapter.findFirst({
      where: {
        subjectId,
        OR: [{ number }, { title }],
        NOT: { id },
      },
    });

    if (duplicate) {
      return NextResponse.json(
        { success: false, message: "That chapter number or title already exists in this subject." },
        { status: 409 }
      );
    }

    const chapter = await prisma.chapter.update({
      where: { id },
      data: {
        title,
        number,
        subjectId,
        slug: createSlug(title),
      },
      include: {
        subject: {
          include: {
            course: { select: { id: true, name: true } },
          },
        },
        _count: { select: { resources: true } },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Chapter updated successfully.",
      chapter,
    });
  } catch (error) {
    console.error("PATCH chapter error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update chapter." },
      { status: 500 }
    );
  }
}
