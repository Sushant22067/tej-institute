import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const CATEGORIES = [
  "NEWS",
  "EVENT",
  "ANNOUNCEMENT",
  "ACHIEVEMENT",
  "WORKSHOP",
  "GALLERY",
] as const;

function isStaffOrAdmin(role?: string) {
  return role === "FACULTY" || role === "ADMIN";
}

type RouteContext = {
  params: Promise<{
    newsEventId: string;
  }>;
};

export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    const user = await getCurrentUser();

    if (!user || !isStaffOrAdmin(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Staff access required.",
        },
        { status: 403 }
      );
    }

    const { newsEventId } = await params;

    const existing = await prisma.newsEvent.findUnique({
      where: {
        id: newsEventId,
      },
    });

    if (!existing) {
      return NextResponse.json(
        {
          success: false,
          message: "News event not found.",
        },
        { status: 404 }
      );
    }

    const body = await request.json();

    const title = String(
      body.title ?? existing.title
    ).trim();

    const description = String(
      body.description ?? existing.description ?? ""
    ).trim();

    const category = String(
      body.category ?? existing.category
    ).trim();

    const imageUrl = String(
      body.imageUrl ?? existing.imageUrl
    ).trim();

    const eventDateValue = String(
      body.eventDate ?? ""
    ).trim();

    const displayOrder = Number(
      body.displayOrder ?? existing.displayOrder
    );

    const published =
      typeof body.published === "boolean"
        ? body.published
        : existing.published;

    if (!title) {
      return NextResponse.json(
        {
          success: false,
          message: "Title is required.",
        },
        { status: 400 }
      );
    }

    if (!CATEGORIES.includes(category as any)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid category.",
        },
        { status: 400 }
      );
    }

    if (!imageUrl) {
      return NextResponse.json(
        {
          success: false,
          message: "Image URL is required.",
        },
        { status: 400 }
      );
    }

    let eventDate: Date | null = existing.eventDate;

    if (eventDateValue) {
      const parsedDate = new Date(eventDateValue);

      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid event date.",
          },
          { status: 400 }
        );
      }

      eventDate = parsedDate;
    } else {
      eventDate = null;
    }

    const newsEvent = await prisma.newsEvent.update({
      where: {
        id: newsEventId,
      },
      data: {
        title,
        description: description || null,
        category: category as any,
        imageUrl,
        eventDate,
        published,
        displayOrder: Number.isFinite(displayOrder)
          ? displayOrder
          : existing.displayOrder,
      },
    });

    return NextResponse.json({
      success: true,
      newsEvent,
    });
  } catch (error) {
    console.error("Staff news events PATCH error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update news event.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
  try {
    const user = await getCurrentUser();

    if (!user || !isStaffOrAdmin(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Staff access required.",
        },
        { status: 403 }
      );
    }

    const { newsEventId } = await params;

    const existing = await prisma.newsEvent.findUnique({
      where: {
        id: newsEventId,
      },
    });

    if (!existing) {
      return NextResponse.json(
        {
          success: false,
          message: "News event not found.",
        },
        { status: 404 }
      );
    }

    await prisma.newsEvent.delete({
      where: {
        id: newsEventId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "News event deleted.",
    });
  } catch (error) {
    console.error("Staff news events DELETE error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete news event.",
      },
      { status: 500 }
    );
  }
}