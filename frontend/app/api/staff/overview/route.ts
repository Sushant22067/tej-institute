import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        {
          status: 401,
        }
      );
    }

    if (
      user.role !== "FACULTY" &&
      user.role !== "ADMIN"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Staff access required.",
        },
        {
          status: 403,
        }
      );
    }

    const start = new Date();

    start.setHours(
      0,
      0,
      0,
      0
    );

    const end = new Date(start);

    end.setDate(
      end.getDate() + 1
    );

    const [
      students,
      todayAttendance,
      newEnquiries,
      pendingAssignments,
    ] = await Promise.all([
      prisma.studentProfile.count(),

      prisma.attendance.findMany({
        where: {
          date: {
            gte: start,
            lt: end,
          },
        },

        select: {
          present: true,
        },
      }),

      prisma.enquiry.count({
        where: {
          status: "NEW",
        },
      }),

      prisma.studentAssignment.count({
        where: {
          status: "PENDING",
        },
      }),
    ]);

    const present =
      todayAttendance.filter(
        (item) => item.present
      ).length;

    const absent =
      todayAttendance.filter(
        (item) => !item.present
      ).length;

    /*
     * Resource count is intentionally queried separately.
     * If the Resource table has a problem, the rest of the
     * staff dashboard can still function.
     */

    let resources = 0;

    try {
      resources =
        await prisma.resource.count({
          where: {
            active: true,
          },
        });
    } catch (resourceError) {
      console.error(
        "Resource count error:",
        resourceError
      );

      resources = 0;
    }

    return NextResponse.json({
      success: true,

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
    console.error(
      "Staff overview error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to load dashboard.",
      },
      {
        status: 500,
      }
    );
  }
}