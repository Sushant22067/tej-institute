import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

function getIstDayBounds() {
  const istDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  const start = new Date(`${istDate}T00:00:00.000+05:30`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { start, end };
}

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (user.role !== "FACULTY" && user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403 }
      );
    }

    const { start, end } = getIstDayBounds();

    const [
      students,
      attendanceGroups,
      newEnquiries,
      pendingAssignments,
    ] = await Promise.all([
      prisma.studentProfile.count(),

      prisma.attendance.groupBy({
        by: ["present"],
        where: {
          date: {
            gte: start,
            lt: end,
          },
        },
        _count: { _all: true },
      }),

      prisma.enquiry.count({
        where: { status: "NEW" },
      }),

      prisma.studentAssignment.count({
        where: { status: "PENDING" },
      }),
    ]);

    let present = 0;
    let absent = 0;
    for (const row of attendanceGroups) {
      if (row.present) present = row._count._all;
      else absent = row._count._all;
    }

    let resources = 0;
    try {
      resources = await prisma.resource.count({
        where: { active: true },
      });
    } catch (resourceError) {
      console.error("Resource count error:", resourceError);
      resources = 0;
    }

    return NextResponse.json({
      success: true,
      staff: {
        name: user.name ?? null,
      },
      stats: {
        students,
        present,
        absent,
        newEnquiries,
        pendingAssignments,
        resources,
      },
    });
  } catch (error) {
    console.error("Staff overview error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load dashboard." },
      { status: 500 }
    );
  }
}