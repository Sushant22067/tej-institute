import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function error(message: string, status: number) {
  return NextResponse.json(
    { success: false, message },
    { status, headers: { "Cache-Control": "no-store" } }
  );
}

async function authorize() {
  const user = await getCurrentUser();

  if (!user) {
    return { response: error("Please log in.", 401) };
  }

  if (
    !["ADMIN", "FACULTY"].includes(user.role) ||
    user.status !== "ACTIVE"
  ) {
    return {
      response: error("Active staff access required.", 403),
    };
  }

  return { user };
}

function serialize(item: any) {
  return {
    ...item,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

export async function GET() {
  try {
    const auth = await authorize();
    if (auth.response) return auth.response;

    const announcements = await prisma.announcement.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      announcements: announcements.map(serialize),
    });
  } catch (e) {
    console.error("Staff announcements GET:", e);
    return error("Unable to load announcements.", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await authorize();
    if (auth.response) return auth.response;

    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return error("Invalid request body.", 400);
    }

    const title =
      typeof body.title === "string" ? body.title.trim() : "";
    const message =
      typeof body.message === "string" ? body.message.trim() : "";
    const priority = String(body.priority ?? "NORMAL").toUpperCase();
    const published = body.published === true;

    if (!title || !message) {
      return error("Title and message are required.", 400);
    }

    if (title.length > 180) {
      return error("Title must be 180 characters or fewer.", 400);
    }

    if (message.length > 20000) {
      return error("Message is too long.", 400);
    }

    if (!["LOW", "NORMAL", "HIGH", "URGENT"].includes(priority)) {
      return error("Invalid priority.", 400);
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        message,
        priority,
        published,
        createdById: auth.user.id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Announcement created successfully.",
        announcement: serialize(announcement),
      },
      { status: 201 }
    );
  } catch (e) {
    console.error("Staff announcements POST:", e);
    return error("Unable to create announcement.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await authorize();
    if (auth.response) return auth.response;

    const body = await request.json().catch(() => null);
    const id = typeof body?.id === "string" ? body.id.trim() : "";

    if (!id) return error("Announcement ID is required.", 400);

    const data: {
      title?: string;
      message?: string;
      priority?: string;
      published?: boolean;
    } = {};

    if (body.title !== undefined) {
      if (
        typeof body.title !== "string" ||
        !body.title.trim() ||
        body.title.trim().length > 180
      ) {
        return error("Enter a valid title (maximum 180 characters).", 400);
      }
      data.title = body.title.trim();
    }

    if (body.message !== undefined) {
      if (
        typeof body.message !== "string" ||
        !body.message.trim() ||
        body.message.trim().length > 20000
      ) {
        return error("Enter a valid announcement message.", 400);
      }
      data.message = body.message.trim();
    }

    if (body.priority !== undefined) {
      const priority = String(body.priority).toUpperCase();
      if (!["LOW", "NORMAL", "HIGH", "URGENT"].includes(priority)) {
        return error("Invalid priority.", 400);
      }
      data.priority = priority;
    }

    if (body.published !== undefined) {
      if (typeof body.published !== "boolean") {
        return error("Published must be true or false.", 400);
      }
      data.published = body.published;
    }

    if (Object.keys(data).length === 0) {
      return error("No changes were provided.", 400);
    }

    const result = await prisma.announcement.updateMany({
      where: { id },
      data,
    });

    if (result.count === 0) {
      return error("Announcement not found.", 404);
    }

    const announcement = await prisma.announcement.findUnique({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Announcement updated successfully.",
      announcement: announcement ? serialize(announcement) : null,
    });
  } catch (e) {
    console.error("Staff announcements PATCH:", e);
    return error("Unable to update announcement.", 500);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await authorize();
    if (auth.response) return auth.response;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();

    if (!id) return error("Announcement ID is required.", 400);

    const result = await prisma.announcement.deleteMany({
      where: { id },
    });

    if (result.count === 0) {
      return error("Announcement not found.", 404);
    }

    return NextResponse.json({
      success: true,
      message: "Announcement deleted successfully.",
    });
  } catch (e) {
    console.error("Staff announcements DELETE:", e);
    return error("Unable to delete announcement.", 500);
  }
}