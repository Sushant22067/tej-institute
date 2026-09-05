import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  generateOtp,
  hashOtp,
  otpExpiresAt,
} from "@/lib/otp";
import {
  checkRateLimit,
  getClientIp,
} from "@/lib/auth-security";
import { Resend } from "resend";

const resend = new Resend(
  process.env.RESEND_API_KEY
);

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

type OtpPurpose =
  | "REGISTRATION"
  | "PASSWORD_RESET"
  | "FREE_RESOURCE";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();

    const purpose = body.purpose as OtpPurpose;

    // ---------------------------------------------------------
    // Validate email
    // ---------------------------------------------------------

    if (!isValidEmail(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter a valid email address.",
        },
        {
          status: 400,
        }
      );
    }

    // ---------------------------------------------------------
    // Validate OTP purpose
    // ---------------------------------------------------------

    if (
      purpose !== "REGISTRATION" &&
      purpose !== "PASSWORD_RESET" &&
      purpose !== "FREE_RESOURCE"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid verification request.",
        },
        {
          status: 400,
        }
      );
    }

    // ---------------------------------------------------------
    // Rate limiting
    // ---------------------------------------------------------

    const ip = getClientIp(request);

    const emailAllowed = await checkRateLimit(
      `otp:email:${purpose}:${email}`
    );

    const ipAllowed = await checkRateLimit(
      `otp:ip:${purpose}:${ip}`
    );

    if (!emailAllowed || !ipAllowed) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Too many verification requests. Please try again later.",
        },
        {
          status: 429,
        }
      );
    }

    // ---------------------------------------------------------
    // Check existing TEJ account
    // ---------------------------------------------------------

    const existing = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    // ---------------------------------------------------------
    // Normal registration
    // ---------------------------------------------------------

    if (
      purpose === "REGISTRATION" &&
      existing
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "An account already exists with this email. Please log in instead.",
        },
        {
          status: 409,
        }
      );
    }

    // ---------------------------------------------------------
    // Password reset
    // ---------------------------------------------------------

    if (
      purpose === "PASSWORD_RESET" &&
      !existing
    ) {
      return NextResponse.json({
        success: true,
        message:
          "If an account exists for this email, a verification code has been sent.",
      });
    }

    // ---------------------------------------------------------
    // Invalidate previous unused OTP challenges
    // ---------------------------------------------------------

    await prisma.otpChallenge.updateMany({
      where: {
        mobile: email,
        purpose,
        verifiedAt: null,
      },
      data: {
        expiresAt: new Date(),
      },
    });

    // ---------------------------------------------------------
    // Generate OTP
    // ---------------------------------------------------------

    const otp = generateOtp();

    const challenge =
      await prisma.otpChallenge.create({
        data: {
          mobile: email,
          codeHash: hashOtp(otp),
          purpose,
          expiresAt: otpExpiresAt(),
          attempts: 0,
        },
      });

    // ---------------------------------------------------------
    // Email configuration
    // ---------------------------------------------------------

    const from =
      process.env.RESEND_FROM_EMAIL ||
      "onboarding@resend.dev";

    let subject: string;

    let message: string;

    if (purpose === "REGISTRATION") {
      subject =
        "Verify your TEJ Institute account";

      message =
        "Use the verification code below to verify your email address.";
    } else if (
      purpose === "FREE_RESOURCE"
    ) {
      subject =
        "Verify your TEJ Institute free resource access";

      message =
        "Use the verification code below to verify your email and access TEJ free resources.";
    } else {
      subject =
        "Reset your TEJ Institute password";

      message =
        "Use the verification code below to reset your TEJ password.";
    }

    // ---------------------------------------------------------
    // Send OTP email
    // ---------------------------------------------------------

    const { error } =
      await resend.emails.send({
        from,
        to: [email],
        subject,
        html: `
          <div style="
            margin:0;
            padding:40px 20px;
            background:#f8fafc;
            font-family:Arial,Helvetica,sans-serif;
          ">

            <div style="
              max-width:520px;
              margin:0 auto;
              background:#ffffff;
              border:1px solid #e2e8f0;
              border-radius:18px;
              padding:32px;
            ">

              <h2 style="
                margin:0;
                color:#0f172a;
                font-size:24px;
                font-weight:800;
              ">
                TEJ Institute
              </h2>

              <p style="
                margin-top:24px;
                color:#475569;
                font-size:15px;
                line-height:1.6;
              ">
                ${message}
              </p>

              <div style="
                margin:24px 0;
                padding:18px;
                border-radius:12px;
                background:#eff6ff;
                text-align:center;
                font-size:32px;
                font-weight:800;
                letter-spacing:8px;
                color:#2563eb;
              ">
                ${otp}
              </div>

              <p style="
                color:#64748b;
                font-size:13px;
                line-height:1.6;
              ">
                This verification code expires shortly.
              </p>

              <p style="
                color:#64748b;
                font-size:13px;
                line-height:1.6;
              ">
                If you did not request this code,
                you can safely ignore this email.
              </p>

              <div style="
                margin-top:28px;
                padding-top:20px;
                border-top:1px solid #e2e8f0;
              ">

                <p style="
                  margin:0;
                  color:#94a3b8;
                  font-size:12px;
                ">
                  TEJ Institute
                </p>

              </div>

            </div>

          </div>
        `,
      });

    // ---------------------------------------------------------
    // If email failed, remove OTP challenge
    // ---------------------------------------------------------

    if (error) {
      console.error(
        "Resend error:",
        error
      );

      await prisma.otpChallenge.delete({
        where: {
          id: challenge.id,
        },
      });

      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to send verification email.",
        },
        {
          status: 500,
        }
      );
    }

    // ---------------------------------------------------------
    // Success
    // ---------------------------------------------------------

    return NextResponse.json({
      success: true,
      message:
        "Verification code sent to your email.",
      challengeId: challenge.id,
    });
  } catch (error) {
    console.error(
      "OTP request error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to send verification code.",
      },
      {
        status: 500,
      }
    );
  }
}