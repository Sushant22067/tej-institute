import { google } from "googleapis";
import { Readable } from "stream";

const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
const redirectUri = process.env.GOOGLE_OAUTH_REDIRECT_URI;
const refreshToken = process.env.GOOGLE_DRIVE_REFRESH_TOKEN;
const rootFolderId = process.env.TEJ_DRIVE_ROOT_FOLDER_ID;

if (!clientId) {
  throw new Error("GOOGLE_OAUTH_CLIENT_ID is not configured.");
}

if (!clientSecret) {
  throw new Error("GOOGLE_OAUTH_CLIENT_SECRET is not configured.");
}

if (!redirectUri) {
  throw new Error("GOOGLE_OAUTH_REDIRECT_URI is not configured.");
}

if (!refreshToken) {
  throw new Error("GOOGLE_DRIVE_REFRESH_TOKEN is not configured.");
}

if (!rootFolderId) {
  throw new Error("TEJ_DRIVE_ROOT_FOLDER_ID is not configured.");
}

const auth = new google.auth.OAuth2(
  clientId,
  clientSecret,
  redirectUri
);

auth.setCredentials({
  refresh_token: refreshToken,
});

export const drive = google.drive({
  version: "v3",
  auth,
});

export const TEJ_DRIVE_ROOT_FOLDER_ID =
  rootFolderId;

const FOLDER_MIME =
  "application/vnd.google-apps.folder";

function escapeQueryValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'");
}

export async function findDriveFolder(
  name: string,
  parentId: string
) {
  const response = await drive.files.list({
    q: [
      `'${parentId}' in parents`,
      `name = '${escapeQueryValue(name)}'`,
      `mimeType = '${FOLDER_MIME}'`,
      "trashed = false",
    ].join(" and "),
    fields: "files(id,name,mimeType,parents)",
    spaces: "drive",
    pageSize: 1,
  });

  return response.data.files?.[0] ?? null;
}

export async function getOrCreateDriveFolder(
  name: string,
  parentId: string
) {
  const existing = await findDriveFolder(
    name,
    parentId
  );

  if (existing?.id) {
    return existing;
  }

  const created = await drive.files.create({
    requestBody: {
      name,
      mimeType: FOLDER_MIME,
      parents: [parentId],
    },
    fields: "id,name,mimeType,parents",
  });

  if (!created.data.id) {
    throw new Error(
      `Unable to create Google Drive folder "${name}".`
    );
  }

  return created.data;
}

export async function getResourceDriveFolder(
  courseName: string,
  subjectName: string,
  chapterName: string,
  resourceType: string
) {
  const courseFolder =
    await getOrCreateDriveFolder(
      courseName,
      TEJ_DRIVE_ROOT_FOLDER_ID
    );

  const subjectFolder =
    await getOrCreateDriveFolder(
      subjectName,
      courseFolder.id!
    );

  const chapterFolder =
    await getOrCreateDriveFolder(
      chapterName,
      subjectFolder.id!
    );

  return getOrCreateDriveFolder(
    resourceType,
    chapterFolder.id!
  );
}

export async function uploadDriveFile(
  file: File,
  folderId: string
) {
  const buffer = Buffer.from(
    await file.arrayBuffer()
  );

  const stream = Readable.from(buffer);

  const mimeType =
    file.type ||
    "application/octet-stream";

  const response = await drive.files.create({
    requestBody: {
      name: file.name,
      parents: [folderId],
      mimeType,
    },
    media: {
      mimeType,
      body: stream,
    },
    fields:
      "id,name,size,mimeType,parents,webViewLink",
  });

  if (!response.data.id) {
    throw new Error(
      "Google Drive did not return a file ID."
    );
  }

  return response.data;
}

export async function deleteDriveFile(
  fileId: string
): Promise<void> {
  try {
    await drive.files.delete({
      fileId,
    });
  } catch (error: unknown) {
    const status =
      typeof error === "object" &&
      error !== null &&
      "code" in error
        ? (error as { code?: number }).code
        : undefined;

    if (status === 404) {
      return;
    }

    throw error;
  }
}

export async function getDriveFileMetadata(
  fileId: string
) {
  const response =
    await drive.files.get({
      fileId,
      fields:
        "id,name,mimeType,size,parents,webViewLink",
    });

  return response.data;
}

export async function getDriveFileStream(
  fileId: string
) {
  const response =
    await drive.files.get(
      {
        fileId,
        alt: "media",
      },
      {
        responseType: "stream",
      }
    );

  return response.data;
}