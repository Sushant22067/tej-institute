
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  hashPassword,
  isValidPassword,
} from "@/lib/password";

export const runtime = "nodejs";

function clean(value: unknown) {
  return String(value ?? "").trim();
}

async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      error: NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  if (user.role !== "ADMIN") {
    return {
      error: NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      ),
    };
  }

  return { user };
}

function handleDuplicate(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Mobile, email, or employee code is already registered.",
      },
      { status: 409 }
    );
  }

  return null;
}

// GET: List existing staff
export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const staff = await prisma.user.findMany({
      where: { role: "FACULTY" },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        mobile: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        facultyProfile: {
          select: {
            employeeCode: true,
            designation: true,
            bio: true,
            photoUrl: true,
            courses: {
              select: {
                course: { select: { id: true, name: true } },
              },
            },
          },
        },
      },
    });

    const [
      totalStudents,
      activeStaff,
      inactiveStaff,
      totalBatches,
      totalCourses,
      totalResources,
      students,
      batches,
      resources,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.user.count({ where: { role: "FACULTY", status: "ACTIVE" } }),
      prisma.user.count({
        where: {
          role: "FACULTY",
          status: { in: ["INACTIVE", "BLOCKED"] },
        },
      }),
      prisma.batch.count(),
      prisma.course.count(),
      prisma.resource.count(),
      prisma.studentProfile.findMany({
        orderBy: { createdAt: "desc" },
        take: 500,
        select: {
          id: true,
          studentCode: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
              mobile: true,
              email: true,
              status: true,
              className: true,
              examGoal: true,
              city: true,
            },
          },
          enrollments: {
            where: { status: "ACTIVE" },
            select: {
              status: true,
              joinedAt: true,
              batch: {
                select: {
                  id: true,
                  name: true,
                  course: { select: { id: true, name: true } },
                },
              },
            },
            orderBy: { joinedAt: "desc" },
          },
        },
      }),
      prisma.batch.findMany({
        orderBy: [{ active: "desc" }, { name: "asc" }],
        take: 300,
        select: {
          id: true,
          name: true,
          active: true,
          startDate: true,
          endDate: true,
          course: { select: { id: true, name: true } },
          enrollments: {
            where: { status: "ACTIVE" },
            orderBy: { joinedAt: "desc" },
            take: 500,
            select: {
              id: true,
              status: true,
              joinedAt: true,
              student: {
                select: {
                  studentCode: true,
                  user: {
                    select: {
                      id: true,
                      name: true,
                      mobile: true,
                      email: true,
                      status: true,
                    },
                  },
                },
              },
            },
          },
        },
      }),
      prisma.resource.findMany({
        orderBy: { createdAt: "desc" },
        take: 500,
        select: {
          id: true,
          title: true,
          description: true,
          type: true,
          accessLevel: true,
          active: true,
          createdAt: true,
          fileName: true,
          url: true,
          course: { select: { id: true, name: true } },
          chapter: {
            select: {
              id: true,
              title: true,
              subject: { select: { id: true, name: true } },
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      staff,
      students,
      batches,
      resources,
      stats: {
        totalStaff: staff.length,
        activeStaff,
        inactiveStaff,
        totalStudents,
        totalBatches,
        totalCourses,
        totalResources,
      },
    });
  } catch (error) {
    console.error("Admin staff GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load staff." },
      { status: 500 }
    );
  }
}

// POST: Create a staff account
export async function POST(request: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const body = await request.json();

    const name = clean(body.name);
    const mobile = clean(body.mobile).replace(/\s+/g, "");
    const email = clean(body.email).toLowerCase();
    const password = String(body.password ?? "");
    const employeeCode = clean(body.employeeCode);
    const designation = clean(body.designation);
    const bio = clean(body.bio);

    if (!name) {
      return NextResponse.json(
        { success: false, message: "Staff name is required." },
        { status: 400 }
      );
    }

    if (!/^[0-9]{10,15}$/.test(mobile)) {
      return NextResponse.json(
        { success: false, message: "Enter a valid mobile number." },
        { status: 400 }
      );
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { success: false, message: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (!isValidPassword(password)) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be between 8 and 128 characters.",
        },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);

    const staff = await prisma.user.create({
      data: {
        name,
        mobile,
        email: email || null,
        passwordHash,
        role: "FACULTY",
        status: "ACTIVE",
        facultyProfile: {
          create: {
            employeeCode: employeeCode || null,
            designation: designation || null,
            bio: bio || null,
          },
        },
      },
      select: {
        id: true,
        name: true,
        mobile: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        facultyProfile: {
          select: {
            employeeCode: true,
            designation: true,
            bio: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Staff account created successfully.",
        staff,
        initialPassword: password,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin staff POST error:", error);

    const duplicate = handleDuplicate(error);
    if (duplicate) return duplicate;

    return NextResponse.json(
      { success: false, message: "Unable to create staff account." },
      { status: 500 }
    );
  }
}

// PATCH: Edit staff details, status, or password
export async function PATCH(request: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const body = await request.json();

    const userId = clean(body.userId);
    const name = clean(body.name);
    const mobile = clean(body.mobile).replace(/\s+/g, "");
    const email = clean(body.email).toLowerCase();
    const employeeCode = clean(body.employeeCode);
    const designation = clean(body.designation);
    const bio = clean(body.bio);
    const status = clean(body.status);
    const password = String(body.password ?? "");

    if (!userId || !name) {
      return NextResponse.json(
        { success: false, message: "Staff ID and name are required." },
        { status: 400 }
      );
    }

    if (!/^[0-9]{10,15}$/.test(mobile)) {
      return NextResponse.json(
        { success: false, message: "Enter a valid mobile number." },
        { status: 400 }
      );
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { success: false, message: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (
      status &&
      !["ACTIVE", "INACTIVE", "BLOCKED"].includes(status)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid account status." },
        { status: 400 }
      );
    }

    if (password && !isValidPassword(password)) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be between 8 and 128 characters.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findFirst({
      where: { id: userId, role: "FACULTY" },
      select: { id: true, status: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Staff account not found." },
        { status: 404 }
      );
    }

    const data: {
      name: string;
      mobile: string;
      email: string | null;
      status?: "ACTIVE" | "INACTIVE" | "BLOCKED";
      passwordHash?: string;
    } = {
      name,
      mobile,
      email: email || null,
    };

    if (status) {
      data.status = status as "ACTIVE" | "INACTIVE" | "BLOCKED";
    }

    if (password) {
      data.passwordHash = await hashPassword(password);
    }

    const staff = await prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: userId },
        data,
      });

      await tx.facultyProfile.upsert({
        where: { userId },
        create: {
          userId,
          employeeCode: employeeCode || null,
          designation: designation || null,
          bio: bio || null,
        },
        update: {
          employeeCode: employeeCode || null,
          designation: designation || null,
          bio: bio || null,
        },
      });

      if (
        status === "INACTIVE" ||
        status === "BLOCKED" ||
        password
      ) {
        await tx.session.deleteMany({
          where: { userId },
        });
      }

      return tx.user.findUniqueOrThrow({
        where: { id: updated.id },
        select: {
          id: true,
          name: true,
          mobile: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          facultyProfile: {
            select: {
              employeeCode: true,
              designation: true,
              bio: true,
            },
          },
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Staff account updated successfully.",
      staff,
    });
  } catch (error) {
    console.error("Admin staff PATCH error:", error);

    const duplicate = handleDuplicate(error);
    if (duplicate) return duplicate;

    return NextResponse.json(
      { success: false, message: "Unable to update staff account." },
      { status: 500 }
    );
  }
}

// DELETE: Deactivate staff and revoke sessions
export async function DELETE(request: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const userId = clean(searchParams.get("userId"));

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Staff ID is required." },
        { status: 400 }
      );
    }

    const staff = await prisma.user.findFirst({
      where: { id: userId, role: "FACULTY" },
      select: { id: true, status: true },
    });

    if (!staff) {
      return NextResponse.json(
        { success: false, message: "Staff account not found." },
        { status: 404 }
      );
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { status: "INACTIVE" },
      }),
      prisma.session.deleteMany({
        where: { userId },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Staff deactivated and sessions revoked.",
    });
  } catch (error) {
    console.error("Admin staff DELETE error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to deactivate staff." },
      { status: 500 }
    );
  }
}
