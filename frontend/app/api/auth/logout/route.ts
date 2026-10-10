
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "nodejs";

async function logout(request: NextRequest) {
  const cookieStore = await cookies();

  // Remove the TEJ session cookie.
  cookieStore.delete("tej_session");

  // Also expire it on the response.
  const response = NextResponse.redirect(
    new URL("/login", request.url),
  );

  response.cookies.set("tej_session", "", {
    httpOnly: true,
    secure: process.env.SESSION_COOKIE_SECURE === "true",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });

  return response;
}

// Supports direct navigation to the logout URL.
export async function GET(request: NextRequest) {
  return logout(request);
}

// Supports logout forms and POST requests.
export async function POST(request: NextRequest) {
  return logout(request);
}
