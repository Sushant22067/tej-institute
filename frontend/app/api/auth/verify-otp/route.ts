import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hashOtp,
} from "@/lib/otp";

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

    const otp = String(
      body.otp ?? ""
    ).trim();

    const challengeId =
      String(
        body.challengeId ?? ""
      ).trim();

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Enter a valid email address.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      !/^\d{6}$/.test(otp)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Enter the 6-digit verification code.",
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
            "Invalid verification request.",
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
      challenge.mobile !== email
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid verification request.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      challenge.verifiedAt
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This verification code has already been used.",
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
            "This verification code has expired. Please request a new one.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Maximum OTP attempts.
     */

    if (
      challenge.attempts >= 5
    ) {
      await prisma.otpChallenge.update(
        {
          where: {
            id:
              challenge.id,
          },
          data: {
            expiresAt:
              new Date(),
          },
        }
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Too many incorrect attempts. Please request a new code.",
        },
        {
          status: 429,
        }
      );
    }

    const submittedHash =
      hashOtp(otp);

    if (
      submittedHash !==
      challenge.codeHash
    ) {
      await prisma.otpChallenge.update(
        {
          where: {
            id:
              challenge.id,
          },
          data: {
            attempts: {
              increment: 1,
            },
          },
        }
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Incorrect verification code.",
        },
        {
          status: 400,
        }
      );
    }

    await prisma.otpChallenge.update(
      {
        where: {
          id:
            challenge.id,
        },
        data: {
          verifiedAt:
            new Date(),
        },
      }
    );

    return NextResponse.json({
      success: true,
      message:
        "Email verified successfully.",
      challengeId:
        challenge.id,
      purpose:
        challenge.purpose,
    });
  } catch (error) {
    console.error(
      "OTP verification error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to verify the code.",
      },
      {
        status: 500,
      }
    );
  }
}