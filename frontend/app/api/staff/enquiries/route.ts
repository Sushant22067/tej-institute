import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function staffUser() {
  const user = await getCurrentUser();

  if (
    !user ||
    (user.role !== "FACULTY" &&
      user.role !== "ADMIN")
  ) {
    return null;
  }

  return user;
}

export async function GET() {
  try {
    const user = await staffUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403 }
      );
    }

    const enquiries = await prisma.enquiry.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        assignedTo: true,
      },
    });

    return NextResponse.json({
      success: true,
      enquiries,
    });
  } catch (error) {
    console.error("Enquiries GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load enquiries.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await staffUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403 }
      );
    }

    const body = await request.json();

    if (!body.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Enquiry ID is required.",
        },
        { status: 400 }
      );
    }

    const enquiry = await prisma.enquiry.update({
      where: {
        id: String(body.id),
      },

      data: {
        ...(body.status
          ? { status: body.status }
          : {}),

        ...(body.notes !== undefined
          ? { notes: body.notes || null }
          : {}),

        ...(body.assignedToId !== undefined
          ? {
              assignedToId:
                body.assignedToId || null,
            }
          : {}),
      },
    });

    return NextResponse.json({
      success: true,
      enquiry,
    });
  } catch (error) {
    console.error("Enquiry PATCH error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update enquiry.",
      },
      { status: 500 }
    );
  }
}