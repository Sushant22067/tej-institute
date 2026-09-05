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

export async function GET() {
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

    const newsEvents = await prisma.newsEvent.findMany({
      orderBy: [
        {
          displayOrder: "asc",
        },
        {
          createdAt: "desc",
        },
      ],
    });

    return NextResponse.json({
      success: true,
      newsEvents,
    });
  } catch (error) {
    console.error("Staff news events GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load news and events.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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

    const body = await request.json();

    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const category = String(body.category ?? "").trim();
    const imageUrl = String(body.imageUrl ?? "").trim();

    const eventDateValue = String(
      body.eventDate ?? ""
    ).trim();

    const displayOrder = Number(
      body.displayOrder ?? 0
    );

    const published =
      body.published !== false;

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

    let eventDate: Date | null = null;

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
    }

    const newsEvent = await prisma.newsEvent.create({
      data: {
        title,
        description: description || null,
        category: category as any,
        imageUrl,
        eventDate,
        published,
        displayOrder: Number.isFinite(displayOrder)
          ? displayOrder
          : 0,
      },
    });

    return NextResponse.json(
      {
        success: true,
        newsEvent,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Staff news events POST error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create news event.",
      },
      { status: 500 }
    );
  }
}