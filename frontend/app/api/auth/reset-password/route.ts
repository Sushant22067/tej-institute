import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  isValidPassword,
} from "@/lib/password";
import {
  destroyAllUserSessions,
} from "@/lib/auth";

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

    const challengeId =
      String(
        body.challengeId ?? ""
      ).trim();

    const newPassword =
      String(
        body.newPassword ?? ""
      );

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid password reset request.",
        },
        {
          status: 400,
        }
      );
    }

    if (!challengeId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Verification is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      !isValidPassword(
        newPassword
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password must be between 8 and 128 characters.",
        },
        {
          status: 400,
        }
      );
    }

    const challenge =
      await prisma.otpChallenge.findUnique(
        {
          where: {
            id: challengeId,
          },
        }
      );

    if (
      !challenge ||
      challenge.mobile !== email ||
      challenge.purpose !==
        "PASSWORD_RESET" ||
      !challenge.verifiedAt
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password reset verification is invalid.",
        },
        {
          status: 400,
        }
      );
    }

    const user =
      await prisma.user.findUnique({
        where: {
          email,
        },
      });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to reset password.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      challenge.expiresAt <=
      new Date()
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password reset verification has expired.",
        },
        {
          status: 400,
        }
      );
    }

    const passwordHash =
      await hashPassword(
        newPassword
      );

    await prisma.$transaction(
      async (tx) => {
        await tx.user.update({
          where: {
            id: user.id,
          },
          data: {
            passwordHash,
          },
        });

        await tx.otpChallenge.update({
          where: {
            id:
              challenge.id,
          },
          data: {
            expiresAt:
              new Date(),
          },
        });
      }
    );

    /*
     * A password reset invalidates every
     * previously issued session.
     */

    await destroyAllUserSessions(
      user.id
    );

    return NextResponse.json({
      success: true,
      message:
        "Password reset successfully. You can now log in.",
    });
  } catch (error) {
    console.error(
      "Reset password error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to reset password.",
      },
      {
        status: 500,
      }
    );
  }
}