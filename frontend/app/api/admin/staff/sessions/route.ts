
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

async function authorizeAdmin() {
  const admin = await getCurrentUser();

  if (!admin) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  if (admin.role !== "ADMIN" || admin.status !== "ACTIVE") {
    return NextResponse.json(
      { success: false, message: "Admin access required." },
      { status: 403 }
    );
  }

  return null;
}

// GET: View a staff member's sessions.
export async function GET(request: Request) {
  try {
    const denied = await authorizeAdmin();
    if (denied) return denied;

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId")?.trim();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Staff ID is required." },
        { status: 400 }
      );
    }

    const staff = await prisma.user.findFirst({
      where: { id: userId, role: "FACULTY" },
      select: { id: true },
    });

    if (!staff) {
      return NextResponse.json(
        { success: false, message: "Staff account not found." },
        { status: 404 }
      );
    }

    const sessions = await prisma.session.findMany({
      where: {
        userId,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        createdAt: true,
        expiresAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      sessions,
    });
  } catch (error) {
    console.error("Admin session GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load sessions." },
      { status: 500 }
    );
  }
}

// DELETE: Revoke all sessions for a staff member.
export async function DELETE(request: Request) {
  try {
    const denied = await authorizeAdmin();
    if (denied) return denied;

    const body = await request.json();
    const userId = String(body.userId ?? "").trim();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Staff ID is required." },
        { status: 400 }
      );
    }

    const staff = await prisma.user.findFirst({
      where: { id: userId, role: "FACULTY" },
      select: { id: true },
    });

    if (!staff) {
      return NextResponse.json(
        { success: false, message: "Staff account not found." },
        { status: 404 }
      );
    }

    const result = await prisma.session.deleteMany({
      where: { userId },
    });

    return NextResponse.json({
      success: true,
      message: "All staff sessions have been revoked.",
      revokedCount: result.count,
    });
  } catch (error) {
    console.error("Admin session DELETE error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to revoke sessions." },
      { status: 500 }
    );
  }
}
