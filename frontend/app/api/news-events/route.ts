import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const newsEvents = await prisma.newsEvent.findMany({
      where: {
        published: true,
      },
      orderBy: [
        {
          displayOrder: "asc",
        },
        {
          createdAt: "desc",
        },
      ],
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        imageUrl: true,
        eventDate: true,
        displayOrder: true,
      },
    });

    return NextResponse.json({
      success: true,
      newsEvents,
    });
  } catch (error) {
    console.error("Public news events error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load news and events.",
      },
      { status: 500 }
    );
  }
}