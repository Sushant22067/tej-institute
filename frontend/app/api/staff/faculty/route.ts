
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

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

// GET /api/staff/faculty?search=
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return errorResponse("Admin access required.", 403);
    }

    const search = request.nextUrl.searchParams.get("search")?.trim() ?? "";

    const faculty = await prisma.facultyProfile.findMany({
      where: search
        ? {
            OR: [
              { employeeCode: { contains: search, mode: "insensitive" } },
              { designation: { contains: search, mode: "insensitive" } },
              { user: { name: { contains: search, mode: "insensitive" } } },
              { user: { mobile: { contains: search } } },
              { user: { email: { contains: search, mode: "insensitive" } } },
            ],
          }
        : undefined,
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
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ faculty });
  } catch (error) {
    console.error("GET faculty error:", error);
    return errorResponse("Unable to load faculty records.", 500);
  }
}

// POST /api/staff/faculty
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return errorResponse("Admin access required.", 403);
    }

    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const mobile = String(body.mobile ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase() || null;
    const employeeCode =
      String(body.employeeCode ?? "").trim() || null;
    const designation = String(body.designation ?? "").trim() || null;
    const bio = String(body.bio ?? "").trim() || null;
    const photoUrl = String(body.photoUrl ?? "").trim() || null;
    const courseIds = Array.isArray(body.courseIds)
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

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { mobile },
          ...(email ? [{ email }] : []),
        ],
      },
      select: { id: true, mobile: true, email: true },
    });

    if (existingUser) {
      if (existingUser.mobile === mobile) {
        return errorResponse("This mobile number is already registered.", 409);
      }

      return errorResponse("This email address is already registered.", 409);
    }

    if (employeeCode) {
      const existingProfile = await prisma.facultyProfile.findUnique({
        where: { employeeCode },
        select: { id: true },
      });

      if (existingProfile) {
        return errorResponse("This employee code is already in use.", 409);
      }
    }

    if (courseIds.length > 0) {
      const courses = await prisma.course.findMany({
        where: { id: { in: courseIds } },
        select: { id: true },
      });

      if (courses.length !== courseIds.length) {
        return errorResponse("One or more selected courses do not exist.");
      }
    }

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          mobile,
          email,
          role: "FACULTY",
          status: "ACTIVE",
          // Account setup/password creation is intentionally separate.
          passwordHash: null,
        },
      });

      const profile = await tx.facultyProfile.create({
        data: {
          userId: user.id,
          employeeCode,
          designation,
          bio,
          photoUrl,
          courses: {
            create: courseIds.map((courseId: string) => ({
              course: { connect: { id: courseId } },
            })),
          },
        },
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

      return profile;
    });

    return NextResponse.json(
      { message: "Faculty member created successfully.", faculty: created },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST faculty error:", error);
    return errorResponse("Unable to create faculty member.", 500);
  }
}
