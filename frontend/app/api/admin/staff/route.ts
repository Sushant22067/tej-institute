import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hashPassword, isValidPassword } from "@/lib/password";

export const runtime = "nodejs";

type StaffPermissions = {
  students: boolean;
  batches: boolean;
  attendance: boolean;
  resources: boolean;
  assignments: boolean;
  tests: boolean;
};

const DEFAULT_PERMISSIONS: StaffPermissions = {
  students: false,
  batches: false,
  attendance: false,
  resources: true,
  assignments: false,
  tests: false,
};

function clean(value: unknown) {
  return String(value ?? "").trim();
}

function cleanMobile(value: unknown) {
  return clean(value).replace(/\D/g, "");
}

function normalizePermissions(value: unknown): StaffPermissions {
  const input =
    value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : {};

  return {
    students: Boolean(input.students ?? input.STUDENTS ?? DEFAULT_PERMISSIONS.students),
    batches: Boolean(input.batches ?? input.BATCHES ?? DEFAULT_PERMISSIONS.batches),
    attendance: Boolean(input.attendance ?? input.ATTENDANCE ?? DEFAULT_PERMISSIONS.attendance),
    resources: Boolean(input.resources ?? input.RESOURCES ?? DEFAULT_PERMISSIONS.resources),
    assignments: Boolean(input.assignments ?? input.ASSIGNMENTS ?? DEFAULT_PERMISSIONS.assignments),
    tests: Boolean(input.tests ?? input.TESTS ?? DEFAULT_PERMISSIONS.tests),
  };
}

async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 },
      ),
    };
  }

  if (user.role !== "ADMIN" || user.status !== "ACTIVE") {
    return {
      user: null,
      response: NextResponse.json(
        { success: false, message: "Active admin access required." },
        { status: 403 },
      ),
    };
  }

  return { user, response: null };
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
      { status: 409 },
    );
  }

  return null;
}

function validEmail(email: string) {
  return !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validMobile(mobile: string) {
  return /^[0-9]{10,15}$/.test(mobile);
}

// GET: overview data used by AdminDashboardClient.
export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    const [
      staff,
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
      prisma.user.findMany({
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
              permissions: true,
              courses: {
                select: { course: { select: { id: true, name: true } } },
              },
            },
          },
        },
      }),
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.user.count({ where: { role: "FACULTY", status: "ACTIVE" } }),
      prisma.user.count({
        where: { role: "FACULTY", status: { in: ["INACTIVE", "BLOCKED"] } },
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
            },
          },
          enrollments: {
            where: { status: "ACTIVE" },
            orderBy: { joinedAt: "desc" },
            select: {
              status: true,
              joinedAt: true,
              batch: {
                select: { id: true, name: true, course: { select: { id: true, name: true } } },
              },
            },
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
                  user: { select: { id: true, name: true, mobile: true, email: true, status: true } },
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

    const staffWithPermissions = staff.map((member) => ({
      ...member,
      permissions: normalizePermissions(member.facultyProfile?.permissions),
    }));

    return NextResponse.json({
      success: true,
      staff: staffWithPermissions,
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
    console.error("Admin dashboard GET error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load institute dashboard." },
      { status: 500 },
    );
  }
}

// POST: create a faculty account.
export async function POST(request: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    const body = (await request.json()) as Record<string, unknown>;
    const name = clean(body.name);
    const mobile = cleanMobile(body.mobile);
    const email = clean(body.email).toLowerCase();
    const password = String(body.password ?? "");
    const employeeCode = clean(body.employeeCode);
    const designation = clean(body.designation);
    const bio = clean(body.bio);
    const permissions = normalizePermissions(body.permissions) as Prisma.InputJsonValue;

    if (!name) {
      return NextResponse.json({ success: false, message: "Staff name is required." }, { status: 400 });
    }
    if (!validMobile(mobile)) {
      return NextResponse.json({ success: false, message: "Enter a valid mobile number." }, { status: 400 });
    }
    if (!validEmail(email)) {
      return NextResponse.json({ success: false, message: "Enter a valid email address." }, { status: 400 });
    }
    if (!isValidPassword(password)) {
      return NextResponse.json(
        { success: false, message: "Password must be between 8 and 128 characters." },
        { status: 400 },
      );
    }

    const staff = await prisma.user.create({
      data: {
        name,
        mobile,
        email: email || null,
        passwordHash: await hashPassword(password),
        role: "FACULTY",
        status: "ACTIVE",
        facultyProfile: {
          create: {
            employeeCode: employeeCode || null,
            designation: designation || null,
            bio: bio || null,
            permissions,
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
            permissions: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Staff account created successfully.",
        staff: { ...staff, permissions: normalizePermissions(staff.facultyProfile?.permissions) },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Admin staff POST error:", error);
    const duplicate = handleDuplicate(error);
    if (duplicate) return duplicate;
    return NextResponse.json({ success: false, message: "Unable to create staff account." }, { status: 500 });
  }
}

// PATCH: update profile, permissions, account status, and/or password.
export async function PATCH(request: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    const body = (await request.json()) as Record<string, unknown>;
    const userId = clean(body.userId);
    const hasName = body.name !== undefined;
    const hasMobile = body.mobile !== undefined;
    const hasEmail = body.email !== undefined;
    const hasEmployeeCode = body.employeeCode !== undefined;
    const hasDesignation = body.designation !== undefined;
    const hasBio = body.bio !== undefined;
    const hasPermissions = body.permissions !== undefined;

    const name = clean(body.name);
    const mobile = cleanMobile(body.mobile);
    const email = clean(body.email).toLowerCase();
    const employeeCode = clean(body.employeeCode);
    const designation = clean(body.designation);
    const bio = clean(body.bio);
    const status = clean(body.status).toUpperCase();
    const password = String(body.password ?? "");
    const permissions = normalizePermissions(body.permissions) as Prisma.InputJsonValue;

    if (!userId) {
      return NextResponse.json({ success: false, message: "Staff ID is required." }, { status: 400 });
    }
    if (hasName && !name) {
      return NextResponse.json({ success: false, message: "Staff name is required." }, { status: 400 });
    }
    if (hasMobile && !validMobile(mobile)) {
      return NextResponse.json({ success: false, message: "Enter a valid mobile number." }, { status: 400 });
    }
    if (hasEmail && !validEmail(email)) {
      return NextResponse.json({ success: false, message: "Enter a valid email address." }, { status: 400 });
    }
    if (status && !["ACTIVE", "INACTIVE", "BLOCKED"].includes(status)) {
      return NextResponse.json({ success: false, message: "Invalid account status." }, { status: 400 });
    }
    if (password && !isValidPassword(password)) {
      return NextResponse.json(
        { success: false, message: "Password must be between 8 and 128 characters." },
        { status: 400 },
      );
    }

    const existing = await prisma.user.findFirst({
      where: { id: userId, role: "FACULTY" },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ success: false, message: "Staff account not found." }, { status: 404 });
    }

    const updateData: Prisma.UserUpdateInput = {};
    if (hasName) updateData.name = name;
    if (hasMobile) updateData.mobile = mobile;
    if (hasEmail) updateData.email = email || null;
    if (status) updateData.status = status as "ACTIVE" | "INACTIVE" | "BLOCKED";
    if (password) updateData.passwordHash = await hashPassword(password);

    const shouldUpsertProfile =
      hasEmployeeCode || hasDesignation || hasBio || hasPermissions;

    const updatedStaff = await prisma.$transaction(async (tx) => {
      if (Object.keys(updateData).length > 0) {
        await tx.user.update({ where: { id: userId }, data: updateData });
      }

      if (shouldUpsertProfile) {
        await tx.facultyProfile.upsert({
          where: { userId },
          create: {
            userId,
            employeeCode: hasEmployeeCode ? employeeCode || null : null,
            designation: hasDesignation ? designation || null : null,
            bio: hasBio ? bio || null : null,
            permissions,
          },
          update: {
            ...(hasEmployeeCode ? { employeeCode: employeeCode || null } : {}),
            ...(hasDesignation ? { designation: designation || null } : {}),
            ...(hasBio ? { bio: bio || null } : {}),
            ...(hasPermissions ? { permissions } : {}),
          },
        });
      }

      if (status === "INACTIVE" || status === "BLOCKED" || password) {
        await tx.session.deleteMany({ where: { userId } });
      }

      return tx.user.findUniqueOrThrow({
        where: { id: userId },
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
              permissions: true,
            },
          },
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Staff account updated successfully.",
      staff: {
        ...updatedStaff,
        permissions: normalizePermissions(updatedStaff.facultyProfile?.permissions),
      },
    });
  } catch (error) {
    console.error("Admin staff PATCH error:", error);
    const duplicate = handleDuplicate(error);
    if (duplicate) return duplicate;
    return NextResponse.json({ success: false, message: "Unable to update staff account." }, { status: 500 });
  }
}

// DELETE: deactivate the account and revoke sessions; this is intentionally reversible.
export async function DELETE(request: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    const { searchParams } = new URL(request.url);
    const userId = clean(searchParams.get("userId"));
    if (!userId) {
      return NextResponse.json({ success: false, message: "Staff ID is required." }, { status: 400 });
    }

    const staff = await prisma.user.findFirst({
      where: { id: userId, role: "FACULTY" },
      select: { id: true },
    });
    if (!staff) {
      return NextResponse.json({ success: false, message: "Staff account not found." }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.user.update({ where: { id: userId }, data: { status: "INACTIVE" } }),
      prisma.session.deleteMany({ where: { userId } }),
    ]);

    return NextResponse.json({ success: true, message: "Staff deactivated and sessions revoked." });
  } catch (error) {
    console.error("Admin staff DELETE error:", error);
    return NextResponse.json({ success: false, message: "Unable to deactivate staff." }, { status: 500 });
  }
}