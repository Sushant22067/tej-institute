
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_PERMISSIONS = {
  students: false,
  batches: false,
  attendance: false,
  resources: true,
  assignments: false,
  tests: false,
};

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (
      user.role !== "FACULTY" &&
      user.role !== "ADMIN"
    ) {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "Account is inactive." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Administrators retain full access.
    if (user.role === "ADMIN") {
      return NextResponse.json(
        {
          success: true,
          permissions: {
            students: true,
            batches: true,
            attendance: true,
            resources: true,
            assignments: true,
            tests: true,
          },
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    // Always read the current permissions from the database.
    const profile = await prisma.facultyProfile.findUnique({
      where: { userId: user.id },
      select: { permissions: true },
    });

    const saved = profile?.permissions;

    const permissions =
      saved && typeof saved === "object" && !Array.isArray(saved)
        ? saved as Record<string, unknown>
        : {};

    const result = Object.fromEntries(
      Object.keys(DEFAULT_PERMISSIONS).map((key) => [
        key,
        typeof permissions[key] === "boolean"
          ? permissions[key]
          : DEFAULT_PERMISSIONS[key as keyof typeof DEFAULT_PERMISSIONS],
      ])
    );

    return NextResponse.json(
      { success: true, permissions: result },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Staff permissions error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load permissions." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
