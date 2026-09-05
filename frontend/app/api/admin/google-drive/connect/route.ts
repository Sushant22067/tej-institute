import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  createGoogleOAuthClient,
  GOOGLE_DRIVE_SCOPE,
} from "@/lib/google-oauth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user =
      await getCurrentUser();

    if (
      !user ||
      user.role !== "ADMIN"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Administrator access required.",
        },
        { status: 403 }
      );
    }

    const state =
      crypto.randomBytes(32).toString("hex");

    const oauth2Client =
      createGoogleOAuthClient();

    const authorizationUrl =
      oauth2Client.generateAuthUrl({
        access_type: "offline",
        prompt: "consent",
        include_granted_scopes: true,
        scope: [GOOGLE_DRIVE_SCOPE],
        state,
      });

    const response =
      NextResponse.redirect(
        authorizationUrl
      );

    response.cookies.set(
      "tej_google_oauth_state",
      state,
      {
        httpOnly: true,
        secure:
          process.env.NODE_ENV ===
          "production",
        sameSite: "lax",
        path: "/",
        maxAge: 10 * 60,
      }
    );

    return response;
  } catch (error) {
    console.error(
      "Google Drive OAuth connect error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to start Google Drive authorization.",
      },
      { status: 500 }
    );
  }
}