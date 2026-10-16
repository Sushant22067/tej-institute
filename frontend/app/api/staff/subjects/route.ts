
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "Please log in." },
        { status: 401 }
      );
    }

    if (!["ADMIN", "FACULTY"].includes(user.role)) {
      return NextResponse.json(
        { success: false, message: "Access denied." },
        { status: 403 }
      );
    }

    const subjects = await prisma.subject.findMany({
      where: { course: { active: true } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ success: true, subjects });
  } catch (error) {
    console.error("Staff subjects GET:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load subjects." },
      { status: 500 }
    );
  }
}
