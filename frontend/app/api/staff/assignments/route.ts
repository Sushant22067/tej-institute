import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (
      !user ||
      (user.role !== "FACULTY" &&
        user.role !== "ADMIN")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Staff access required.",
        },
        { status: 403 }
      );
    }

    const assignments =
      await prisma.studentAssignment.findMany({
        orderBy: {
          updatedAt: "desc",
        },

        include: {
          student: {
            include: {
              user: true,
            },
          },

          assignment: {
            include: {
              subject: true,
            },
          },
        },
      });

    return NextResponse.json({
      success: true,
      assignments,
    });
  } catch (error) {
    console.error("Assignments error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load assignments.",
      },
      { status: 500 }
    );
  }
}