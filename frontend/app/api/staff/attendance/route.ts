import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireStaff() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  if (
    user.role !== "FACULTY" &&
    user.role !== "ADMIN"
  ) {
    return null;
  }

  return user;
}

export async function GET(request: Request) {
  try {
    const user = await requireStaff();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403 }
      );
    }

    const url = new URL(request.url);
    const dateValue =
      url.searchParams.get("date") ||
      new Date().toISOString().slice(0, 10);

    const date = new Date(`${dateValue}T00:00:00`);

    const students =
      await prisma.studentProfile.findMany({
        orderBy: {
          createdAt: "asc",
        },

        include: {
          user: true,
          centre: true,

          enrollments: {
            where: {
              status: "ACTIVE",
            },

            include: {
              batch: {
                include: {
                  course: true,
                },
              },
            },
          },

          attendance: {
            where: {
              date,
            },
          },
        },
      });

    return NextResponse.json({
      success: true,
      date: dateValue,
      students,
    });
  } catch (error) {
    console.error("Attendance GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load attendance.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireStaff();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const dateValue = String(body.date || "");
    const records = Array.isArray(body.records)
      ? body.records
      : [];

    if (!dateValue || records.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Attendance data is required.",
        },
        { status: 400 }
      );
    }

    const date = new Date(`${dateValue}T00:00:00`);

    await prisma.$transaction(
      records.map(
        (record: {
          studentId: string;
          present: boolean;
          remarks?: string;
        }) =>
          prisma.attendance.upsert({
            where: {
              studentId_date: {
                studentId: record.studentId,
                date,
              },
            },

            create: {
              studentId: record.studentId,
              date,
              present: Boolean(record.present),
              remarks: record.remarks || null,
            },

            update: {
              present: Boolean(record.present),
              remarks: record.remarks || null,
            },
          })
      )
    );

    return NextResponse.json({
      success: true,
      message: "Attendance saved successfully.",
    });
  } catch (error) {
    console.error("Attendance POST error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to save attendance.",
      },
      { status: 500 }
    );
  }
}