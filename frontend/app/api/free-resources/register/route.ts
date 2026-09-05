import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidMobile } from "@/lib/otp";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();

    const mobile = String(body.mobile ?? "").trim();
    const location = String(body.location ?? "").trim();

    const currentClass = String(
      body.currentClass ?? ""
    ).trim();

    const goal = String(body.goal ?? "").trim();

    const challengeId = String(
      body.challengeId ?? ""
    ).trim();

    /*
     * ---------------------------------------------------------
     * VALIDATION
     * ---------------------------------------------------------
     */

    if (name.length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter your full name.",
        },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    if (!isValidMobile(mobile)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid mobile number.",
        },
        { status: 400 }
      );
    }

    if (!challengeId) {
      return NextResponse.json(
        {
          success: false,
          message: "Please verify your email first.",
        },
        { status: 400 }
      );
    }

    /*
     * ---------------------------------------------------------
     * VERIFY OTP CHALLENGE
     * ---------------------------------------------------------
     */

    const challenge =
      await prisma.otpChallenge.findUnique({
        where: {
          id: challengeId,
        },
      });

    if (!challenge) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Verification request not found. Please request a new OTP.",
        },
        { status: 400 }
      );
    }

    if (challenge.mobile !== email) {
      return NextResponse.json(
        {
          success: false,
          message: "Verification details do not match.",
        },
        { status: 400 }
      );
    }

    if (challenge.purpose !== "FREE_RESOURCE") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid verification request.",
        },
        { status: 400 }
      );
    }

    if (!challenge.verifiedAt) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please verify your email before continuing.",
        },
        { status: 400 }
      );
    }

    /*
     * ---------------------------------------------------------
     * CREATE / UPDATE FREE RESOURCE VISITOR
     * ---------------------------------------------------------
     */

    const visitor =
      await prisma.freeResourceVisitor.upsert({
        where: {
          email,
        },

        create: {
          name,
          email,
          mobile,
          location: location || null,
          currentClass: currentClass || null,
          goal: goal || null,
          emailVerifiedAt:
            challenge.verifiedAt,
        },

        update: {
          name,
          mobile,
          location: location || null,
          currentClass: currentClass || null,
          goal: goal || null,
          emailVerifiedAt:
            challenge.verifiedAt,
        },
      });

    return NextResponse.json({
      success: true,
      message:
        "Your free resource access has been activated.",
      visitorId: visitor.id,
    });
  } catch (error) {
    console.error(
      "Free resource registration error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to complete registration.",
      },
      { status: 500 }
    );
  }
}