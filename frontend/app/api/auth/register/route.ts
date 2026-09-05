import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import {
  hashPassword,
  isValidPassword,
} from "@/lib/password";

function isValidEmail(
  email: string
) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    email
  );
}

function normalizeMobile(
  value: string
) {
  return value.replace(
    /\D/g,
    ""
  );
}

export async function POST(
  request: Request
) {
  try {
    const body =
      await request.json();

    const name = String(
      body.name ?? ""
    ).trim();

    const email = String(
      body.email ?? ""
    )
      .trim()
      .toLowerCase();

    const mobile =
      normalizeMobile(
        String(
          body.mobile ?? ""
        )
      );

    const password = String(
      body.password ?? ""
    );

    const role =
      body.role === "PARENT"
        ? "PARENT"
        : "STUDENT";

    const challengeId =
      String(
        body.challengeId ?? ""
      ).trim();

    if (
      name.length < 2 ||
      name.length > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Enter your full name.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      !isValidEmail(email)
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
      !/^\d{10}$/.test(
        mobile
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Enter a valid 10-digit mobile number.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      !isValidPassword(
        password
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

    if (!challengeId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Email verification is required.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * The challenge identifier is stored in
     * the existing `mobile` column for compatibility.
     */

    const challenge =
      await prisma.otpChallenge.findUnique({
        where: {
          id: challengeId,
        },
      });

    if (
      !challenge ||
      challenge.mobile !==
        email ||
      challenge.purpose !==
        "REGISTRATION" ||
      !challenge.verifiedAt
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Email verification is required.",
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
            "Your verification has expired. Please verify your email again.",
        },
        {
          status: 400,
        }
      );
    }

    const existing =
      await prisma.user.findFirst({
        where: {
          OR: [
            {
              email,
            },
            {
              mobile,
            },
          ],
        },
      });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message:
            "An account already exists with these details.",
        },
        {
          status: 409,
        }
      );
    }

    const passwordHash =
      await hashPassword(
        password
      );

    const user =
      await prisma.$transaction(
        async (tx) => {
          const created =
            await tx.user.create({
              data: {
                name,
                email,
                mobile,
                passwordHash,
                role,
                status: "ACTIVE",
              },
            });

          if (
            role === "PARENT"
          ) {
            await tx.parentProfile.create(
              {
                data: {
                  userId:
                    created.id,
                },
              }
            );
          } else {
            await tx.studentProfile.create(
              {
                data: {
                  userId:
                    created.id,
                },
              }
            );
          }

          await tx.otpChallenge.update(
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

          return created;
        }
      );

    const session =
      await createSession(
        user.id
      );

    return NextResponse.json({
      success: true,
      redirectTo:
        role === "PARENT"
          ? "/parent"
          : "/student",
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
      "Registration error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to create your account.",
      },
      {
        status: 500,
      }
    );
  }
}