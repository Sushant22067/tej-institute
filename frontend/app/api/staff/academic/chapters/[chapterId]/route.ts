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
      chapterId: string;
    }>;
  }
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

    const { chapterId } =
      await context.params;

    const existing =
      await prisma.chapter.findUnique({
        where: {
          id: chapterId,
        },
      });

    if (!existing) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Chapter not found.",
        },
        { status: 404 }
      );
    }

    const body =
      await request.json();

    const title =
      String(
        body.title ??
          existing.title
      ).trim();

    const number =
      body.number !== undefined
        ? Number(body.number)
        : existing.number;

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

    const duplicate =
      await prisma.chapter.findFirst({
        where: {
          subjectId:
            existing.subjectId,

          number,

          NOT: {
            id: chapterId,
          },
        },
      });

    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Another chapter already uses this number.",
        },
        { status: 409 }
      );
    }

    const chapter =
      await prisma.chapter.update({
        where: {
          id: chapterId,
        },

        data: {
          number,
          title,
          slug: createSlug(title),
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

    return NextResponse.json({
      success: true,
      chapter,
    });
  } catch (error) {
    console.error(
      "PATCH chapter error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to update chapter.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: {
    params: Promise<{
      chapterId: string;
    }>;
  }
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

    const { chapterId } =
      await context.params;

    await prisma.chapter.delete({
      where: {
        id: chapterId,
      },
    });

    return NextResponse.json({
      success: true,
      message:
        "Chapter deleted successfully.",
    });
  } catch (error) {
    console.error(
      "DELETE chapter error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to delete chapter. Remove its resources first if they exist.",
      },
      { status: 500 }
    );
  }
}