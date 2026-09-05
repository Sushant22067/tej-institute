import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createGoogleOAuthClient } from "@/lib/google-oauth";

export const runtime = "nodejs";

function escapeHtml(
  value: string
): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function GET(
  request: Request
) {
  try {
    const user =
      await getCurrentUser();

    if (
      !user ||
      user.role !== "ADMIN"
    ) {
      return new NextResponse(
        "Administrator access required.",
        { status: 403 }
      );
    }

    const url =
      new URL(request.url);

    const code =
      url.searchParams.get("code");

    const returnedState =
      url.searchParams.get("state");

    const error =
      url.searchParams.get("error");

    if (error) {
      return new NextResponse(
        `<h1>Google Drive authorization cancelled</h1><p>${escapeHtml(error)}</p>`,
        {
          status: 400,
          headers: {
            "Content-Type":
              "text/html; charset=utf-8",
          },
        }
      );
    }

    const savedState =
      request.headers
        .get("cookie")
        ?.match(
          /(?:^|;\s*)tej_google_oauth_state=([^;]+)/
        )?.[1];

    if (
      !returnedState ||
      !savedState ||
      returnedState !== savedState
    ) {
      return new NextResponse(
        "Invalid OAuth state. Authorization was rejected.",
        { status: 400 }
      );
    }

    if (!code) {
      return new NextResponse(
        "Google did not return an authorization code.",
        { status: 400 }
      );
    }

    const oauth2Client =
      createGoogleOAuthClient();

    const { tokens } =
      await oauth2Client.getToken(
        code
      );

    const refreshToken =
      tokens.refresh_token;

    if (!refreshToken) {
      return new NextResponse(
        `
        <html>
          <body>
            <h1>No refresh token returned</h1>
            <p>
              Google did not return a refresh token.
              Revoke the existing TEJ authorization from your Google account
              and start the connection again.
            </p>
          </body>
        </html>
        `,
        {
          status: 400,
          headers: {
            "Content-Type":
              "text/html; charset=utf-8",
          },
        }
      );
    }

    const safeToken =
      escapeHtml(refreshToken);

    const response =
      new NextResponse(
        `
        <!doctype html>
        <html>
          <head>
            <meta charset="utf-8">
            <title>TEJ Google Drive Connected</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                max-width: 900px;
                margin: 50px auto;
                padding: 20px;
              }

              textarea {
                width: 100%;
                min-height: 120px;
                font-family: monospace;
              }

              .warning {
                padding: 15px;
                background: #fff3cd;
                border: 1px solid #ffecb5;
                margin: 20px 0;
              }

              button {
                padding: 12px 18px;
                cursor: pointer;
              }
            </style>
          </head>

          <body>
            <h1>Google Drive connected successfully</h1>

            <p>
              Your Google account has authorized TEJ INSTITUTE
              to manage Drive files.
            </p>

            <div class="warning">
              <strong>Important:</strong>
              This refresh token gives the TEJ backend ongoing
              access to your Google Drive. Do not share it with anyone.
            </div>

            <p>
              Copy the token below and place it in
              <code>frontend/.env.local</code>:
            </p>

            <textarea id="token" readonly>${safeToken}</textarea>

            <br><br>

            <button onclick="copyToken()">
              Copy refresh token
            </button>

            <p id="status"></p>

            <script>
              async function copyToken() {
                const token =
                  document.getElementById("token").value;

                await navigator.clipboard.writeText(token);

                document.getElementById("status").textContent =
                  "Copied. Paste it into GOOGLE_DRIVE_REFRESH_TOKEN.";
              }
            </script>
          </body>
        </html>
        `,
        {
          status: 200,
          headers: {
            "Content-Type":
              "text/html; charset=utf-8",
            "Cache-Control":
              "no-store, no-cache, must-revalidate",
          },
        }
      );

    response.cookies.set(
      "tej_google_oauth_state",
      "",
      {
        httpOnly: true,
        secure:
          process.env.NODE_ENV ===
          "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      }
    );

    return response;
  } catch (error) {
    console.error(
      "Google Drive OAuth callback error:",
      error
    );

    return new NextResponse(
      "Google Drive authorization failed.",
      { status: 500 }
    );
  }
}