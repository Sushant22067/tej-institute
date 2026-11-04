
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET: Fetch all wishes
export async function GET() {
  try {
    const wishes = await prisma.diwaliWish.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        studentName: true,
        message: true,
        position: true,
        deviceId: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      { success: true, wishes },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Diwali GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load wishes." },
      { status: 500 }
    );
  }
}

// POST: Publish wish without login
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const studentName = String(body.studentName ?? "").trim();
    const message = String(body.message ?? "").trim();
    const deviceId = String(body.deviceId ?? "").trim();
    const position = Number(body.position);

    if (!studentName || studentName.length > 60) {
      return NextResponse.json(
        { success: false, message: "Enter a valid name (maximum 60 characters)." },
        { status: 400 }
      );
    }

    if (!message || message.length > 300) {
      return NextResponse.json(
        { success: false, message: "Wish must contain 1–300 characters." },
        { status: 400 }
      );
    }

    if (!/^[a-zA-Z0-9-]{20,100}$/.test(deviceId)) {
      return NextResponse.json(
        { success: false, message: "Invalid device ID. Please refresh and try again." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(position) || position < 1 || position > 100) {
      return NextResponse.json(
        { success: false, message: "Invalid wall position." },
        { status: 400 }
      );
    }

    // Check whether this device has already submitted
    const existingWish = await prisma.diwaliWish.findUnique({
      where: { deviceId },
      select: { id: true },
    });

    if (existingWish) {
      return NextResponse.json(
        {
          success: false,
          message: "This device has already published a Diwali wish.",
        },
        { status: 409 }
      );
    }

    // Save wish
    const wish = await prisma.diwaliWish.create({
      data: {
        studentName,
        message,
        position,
        deviceId,
      },
      select: {
        id: true,
        studentName: true,
        message: true,
        position: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Your Diwali wish has been published!",
      wish,
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This device has already submitted a wish, or this position is occupied.",
        },
        { status: 409 }
      );
    }

    console.error("Diwali POST error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to publish your wish." },
      { status: 500 }
    );
  }
}
