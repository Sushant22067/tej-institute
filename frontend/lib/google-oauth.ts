import { google } from "googleapis";

const clientId =
  process.env.GOOGLE_OAUTH_CLIENT_ID;

const clientSecret =
  process.env.GOOGLE_OAUTH_CLIENT_SECRET;

const redirectUri =
  process.env.GOOGLE_OAUTH_REDIRECT_URI;

if (!clientId) {
  throw new Error(
    "GOOGLE_OAUTH_CLIENT_ID is not configured."
  );
}

if (!clientSecret) {
  throw new Error(
    "GOOGLE_OAUTH_CLIENT_SECRET is not configured."
  );
}

if (!redirectUri) {
  throw new Error(
    "GOOGLE_OAUTH_REDIRECT_URI is not configured."
  );
}

export const GOOGLE_DRIVE_SCOPE =
  "https://www.googleapis.com/auth/drive";

export function createGoogleOAuthClient() {
  return new google.auth.OAuth2(
    clientId,
    clientSecret,
    redirectUri
  );
}

export function getGoogleDriveClient() {
  const refreshToken =
    process.env.GOOGLE_DRIVE_REFRESH_TOKEN;

  if (!refreshToken) {
    throw new Error(
      "GOOGLE_DRIVE_REFRESH_TOKEN is not configured. Connect the TEJ Google Drive account first."
    );
  }

  const oauth2Client =
    createGoogleOAuthClient();

  oauth2Client.setCredentials({
    refresh_token: refreshToken,
  });

  return google.drive({
    version: "v3",
    auth: oauth2Client,
  });
}