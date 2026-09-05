import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import {
  verifyPassword,
} from "@/lib/password";
import {
  checkRateLimit,
  getClientIp,
} from "@/lib/auth-security";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(
  request: Request
) {
  try {
    const body =
      await request.json();

    const email = String(
      body.email ?? ""
    )
      .trim()
      .toLowerCase();

    const password = String(
      body.password ?? ""
    );

    if (
      !isValidEmail(email) ||
      password.length === 0 ||
      password.length > 128
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid email or password.",
        },
        {
          status: 400,
        }
      );
    }

    const ip =
      getClientIp(request);

    const emailAllowed =
      await checkRateLimit(
        `login:email:${email}`
      );

    const ipAllowed =
      await checkRateLimit(
        `login:ip:${ip}`
      );

    if (
      !emailAllowed ||
      !ipAllowed
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Too many login attempts. Please try again later.",
        },
        {
          status: 429,
        }
      );
    }

    const user =
      await prisma.user.findUnique({
        where: {
          email,
        },
      });

    /*
     * Do not reveal whether an email
     * exists in the database.
     */

    if (
      !user ||
      !user.passwordHash
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid email or password.",
        },
        {
          status: 401,
        }
      );
    }

    if (
      user.status !==
      "ACTIVE"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This account is currently unavailable.",
        },
        {
          status: 403,
        }
      );
    }

    const valid =
      await verifyPassword(
        password,
        user.passwordHash
      );

    if (!valid) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid email or password.",
        },
        {
          status: 401,
        }
      );
    }

    const session =
      await createSession(
        user.id
      );

    let redirectTo = "/";

    switch (user.role) {
      case "STUDENT":
        redirectTo = "/student";
        break;

      case "PARENT":
        redirectTo = "/parent";
        break;

      case "FACULTY":
      case "ADMIN":
        redirectTo = "/staff";
        break;

      default:
        redirectTo = "/";
    }

    return NextResponse.json({
      success: true,
      redirectTo,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        status: user.status,
      },
      expiresAt:
        session.expiresAt,
    });
  } catch (error) {
    console.error(
      "Login error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to complete login.",
      },
      {
        status: 500,
      }
    );
  }
}