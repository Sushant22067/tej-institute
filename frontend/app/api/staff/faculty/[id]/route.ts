
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return user;
}

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

// PATCH /api/staff/faculty/:id
export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return errorResponse("Admin access required.", 403);
    }

    const { id } = await context.params;
    const body = await request.json();

    const profile = await prisma.facultyProfile.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });

    if (!profile) {
      return errorResponse("Faculty member not found.", 404);
    }

    const name = String(body.name ?? "").trim();
    const mobile = String(body.mobile ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase() || null;
    const employeeCode =
      String(body.employeeCode ?? "").trim() || null;
    const designation = String(body.designation ?? "").trim() || null;
    const bio = String(body.bio ?? "").trim() || null;
    const photoUrl = String(body.photoUrl ?? "").trim() || null;
    const status = body.status;

    const hasCourseIds = Array.isArray(body.courseIds);
    const courseIds = hasCourseIds
      ? [...new Set(body.courseIds.map(String).filter(Boolean))]
      : [];

    if (!name || !mobile) {
      return errorResponse("Name and mobile number are required.");
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(mobile)) {
      return errorResponse("Enter a valid mobile number.");
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return errorResponse("Enter a valid email address.");
    }

    if (
      status !== undefined &&
      !["ACTIVE", "INACTIVE", "BLOCKED"].includes(status)
    ) {
      return errorResponse("Invalid account status.");
    }

    const duplicateUser = await prisma.user.findFirst({
      where: {
        id: { not: profile.userId },
        OR: [
          { mobile },
          ...(email ? [{ email }] : []),
        ],
      },
      select: { mobile: true, email: true },
    });

    if (duplicateUser) {
      if (duplicateUser.mobile === mobile) {
        return errorResponse("This mobile number is already registered.", 409);
      }

      return errorResponse("This email address is already registered.", 409);
    }

    if (employeeCode) {
      const duplicateCode = await prisma.facultyProfile.findFirst({
        where: {
          employeeCode,
          id: { not: id },
        },
        select: { id: true },
      });

      if (duplicateCode) {
        return errorResponse("This employee code is already in use.", 409);
      }
    }

    if (hasCourseIds && courseIds.length > 0) {
      const courses = await prisma.course.findMany({
        where: { id: { in: courseIds } },
        select: { id: true },
      });

      if (courses.length !== courseIds.length) {
        return errorResponse("One or more selected courses do not exist.");
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: profile.userId },
        data: {
          name,
          mobile,
          email,
          ...(status ? { status } : {}),
        },
      });

      await tx.facultyProfile.update({
        where: { id },
        data: {
          employeeCode,
          designation,
          bio,
          photoUrl,
          ...(hasCourseIds
            ? {
                courses: {
                  deleteMany: {},
                  create: courseIds.map((courseId: string) => ({
                    course: { connect: { id: courseId } },
                  })),
                },
              }
            : {}),
        },
      });

      return tx.facultyProfile.findUniqueOrThrow({
        where: { id },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              mobile: true,
              email: true,
              role: true,
              status: true,
              createdAt: true,
            },
          },
          courses: {
            include: {
              course: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  active: true,
                },
              },
            },
          },
        },
      });
    });

    return NextResponse.json({
      message: "Faculty record updated successfully.",
      faculty: updated,
    });
  } catch (error) {
    console.error("PATCH faculty error:", error);
    return errorResponse("Unable to update faculty record.", 500);
  }
}

// DELETE /api/staff/faculty/:id
// Soft-deactivates the account instead of deleting the record.
export async function DELETE(
  _request: NextRequest,
  context: RouteContext,
) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return errorResponse("Admin access required.", 403);
    }

    const { id } = await context.params;

    const profile = await prisma.facultyProfile.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });

    if (!profile) {
      return errorResponse("Faculty member not found.", 404);
    }

    await prisma.user.update({
      where: { id: profile.userId },
      data: { status: "INACTIVE" },
    });

    return NextResponse.json({
      message: "Faculty account deactivated successfully.",
    });
  } catch (error) {
    console.error("DELETE faculty error:", error);
    return errorResponse("Unable to deactivate faculty account.", 500);
  }
}
