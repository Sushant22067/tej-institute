import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in." },
        { status: 401 }
      );
    }

    if (user.role !== "STUDENT" || user.status !== "ACTIVE") {
      return NextResponse.json(
        {
          success: false,
          message: "Active student access required.",
        },
        { status: 403 }
      );
    }

    const announcements = await prisma.announcement.findMany({
      where: { published: true },
      orderBy: [
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json(
      {
        success: true,
        announcements: announcements.map((item) => ({
          id: item.id,
          title: item.title,
          message: item.message,
          priority: item.priority,
          createdAt: item.createdAt.toISOString(),
          updatedAt: item.updatedAt.toISOString(),
        })),
      },
      {
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } catch (e) {
    console.error("Student announcements GET:", e);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load announcements.",
      },
      { status: 500 }
    );
  }
}