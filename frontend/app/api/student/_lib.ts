import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function requireStudent() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      response: NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      ),
    } as const;
  }

  if (user.role !== "STUDENT") {
    return {
      response: NextResponse.json(
        {
          success: false,
          message: "Student access required.",
        },
        { status: 403 }
      ),
    } as const;
  }

  if (user.status !== "ACTIVE") {
    return {
      response: NextResponse.json(
        {
          success: false,
          message: "This account is not active.",
        },
        { status: 403 }
      ),
    } as const;
  }

  const profile = await prisma.studentProfile.findUnique({
    where: {
      userId: user.id,
    },
    include: {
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
    },
  });

  if (!profile) {
    return {
      response: NextResponse.json(
        {
          success: false,
          message: "Student profile not found.",
        },
        { status: 404 }
      ),
    } as const;
  }

  return { user, profile } as const;
}

export function errorResponse(
  message: string,
  error: unknown
) {
  console.error(message, error);

  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 500 }
  );
}

export { prisma, NextResponse };