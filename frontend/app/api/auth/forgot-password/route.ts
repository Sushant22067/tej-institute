import { NextResponse } from "next/server";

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

    const response =
      await fetch(
        new URL(
          "/api/auth/request-otp",
          request.url
        ),
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
            "x-forwarded-for":
              request.headers.get(
                "x-forwarded-for"
              ) || "",
            "x-real-ip":
              request.headers.get(
                "x-real-ip"
              ) || "",
          },
          body: JSON.stringify({
            email,
            purpose:
              "PASSWORD_RESET",
          }),
        }
      );

    const data =
      await response.json();

    return NextResponse.json(
      data,
      {
        status:
          response.status,
      }
    );
  } catch (error) {
    console.error(
      "Forgot password error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to process password reset.",
      },
      {
        status: 500,
      }
    );
  }
}