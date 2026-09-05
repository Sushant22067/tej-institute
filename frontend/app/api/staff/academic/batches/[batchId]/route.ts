import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

async function requireStaff() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      {
        success: false,
        message: "Authentication required.",
      },
      { status: 401 }
    );
  }

  if (
    user.role !== "ADMIN" &&
    user.role !== "FACULTY"
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Staff access required.",
      },
      { status: 403 }
    );
  }

  return null;
}

type RouteContext = {
  params: Promise<{
    batchId: string;
  }>;
};

/**
 * PATCH /api/staff/academic/batches/[batchId]
 */
export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    const authError =
      await requireStaff();

    if (authError) {
      return authError;
    }

    const { batchId } =
      await params;

    const body = await request.json();

    if (
      body.active !== true &&
      body.active !== false
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid active value.",
        },
        { status: 400 }
      );
    }

    const batch =
      await prisma.batch.update({
        where: {
          id: batchId,
        },

        data: {
          active: body.active,
        },

        include: {
          course: true,
        },
      });

    return NextResponse.json({
      success: true,
      message:
        "Batch updated successfully.",
      batch,
    });
  } catch (error) {
    console.error(
      "PATCH batch error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to update batch.",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/staff/academic/batches/[batchId]
 */
export async function DELETE(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const authError =
      await requireStaff();

    if (authError) {
      return authError;
    }

    const { batchId } =
      await params;

    const batch =
      await prisma.batch.findUnique({
        where: {
          id: batchId,
        },

        include: {
          enrollments: {
            select: {
              id: true,
            },
          },
        },
      });

    if (!batch) {
      return NextResponse.json(
        {
          success: false,
          message: "Batch not found.",
        },
        { status: 404 }
      );
    }

    if (batch.enrollments.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This batch has enrolled students and cannot be deleted. Deactivate it instead.",
        },
        { status: 409 }
      );
    }

    await prisma.batch.delete({
      where: {
        id: batchId,
      },
    });

    return NextResponse.json({
      success: true,
      message:
        "Batch deleted successfully.",
    });
  } catch (error) {
    console.error(
      "DELETE batch error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to delete batch.",
      },
      { status: 500 }
    );
  }
}