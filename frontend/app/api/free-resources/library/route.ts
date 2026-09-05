import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const resources = await prisma.resource.findMany({
      where: {
        active: true,
        accessLevel: "PUBLIC",
      },
      orderBy: [
        {
          displayOrder: "asc",
        },
        {
          createdAt: "desc",
        },
      ],
      include: {
        course: true,
        chapter: true,
      },
    });

    return NextResponse.json({
      success: true,
      resources,
    });
  } catch (error) {
    console.error(
      "FREE RESOURCE LIBRARY ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load free resources.",
      },
      {
        status: 500,
      }
    );
  }
}