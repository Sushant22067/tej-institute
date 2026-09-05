import { NextResponse } from "next/server";

import {
  drive,
  TEJ_DRIVE_ROOT_FOLDER_ID,
  uploadDriveFile,
} from "@/lib/google-drive";

import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

const NEWS_EVENTS_FOLDER_NAME = "NEWS_EVENTS";

async function getOrCreateNewsEventsFolder() {
  const escapedName = NEWS_EVENTS_FOLDER_NAME
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'");

  const response = await drive.files.list({
    q: [
      `'${TEJ_DRIVE_ROOT_FOLDER_ID}' in parents`,
      `name = '${escapedName}'`,
      "mimeType = 'application/vnd.google-apps.folder'",
      "trashed = false",
    ].join(" and "),
    fields: "files(id,name,mimeType,parents)",
    spaces: "drive",
    pageSize: 1,
  });

  const existing = response.data.files?.[0];

  if (existing?.id) {
    return existing;
  }

  const created = await drive.files.create({
    requestBody: {
      name: NEWS_EVENTS_FOLDER_NAME,
      mimeType: "application/vnd.google-apps.folder",
      parents: [TEJ_DRIVE_ROOT_FOLDER_ID],
    },
    fields: "id,name,mimeType,parents",
  });

  if (!created.data.id) {
    throw new Error("Unable to create NEWS_EVENTS folder.");
  }

  return created.data;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (
      !user ||
      (user.role !== "FACULTY" &&
        user.role !== "ADMIN")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized.",
        },
        { status: 401 }
      );
    }

    const formData = await request.formData();

    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "No image file was uploaded.",
        },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        {
          success: false,
          message: "Only image files are allowed.",
        },
        { status: 400 }
      );
    }

    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {
      return NextResponse.json(
        {
          success: false,
          message: "Image must be smaller than 10 MB.",
        },
        { status: 400 }
      );
    }

    const folder =
      await getOrCreateNewsEventsFolder();

    if (!folder.id) {
      throw new Error(
        "NEWS_EVENTS folder ID is missing."
      );
    }

    const uploaded = await uploadDriveFile(
      file,
      folder.id
    );

    if (!uploaded.id) {
      throw new Error(
        "Google Drive upload failed."
      );
    }

    // Make the Google Drive file publicly readable.
    try {
      await drive.permissions.create({
        fileId: uploaded.id,
        requestBody: {
          type: "anyone",
          role: "reader",
        },
      });
    } catch (permissionError) {
      console.warn(
        "Unable to create public Drive permission:",
        permissionError
      );
    }

    /*
     * IMPORTANT:
     * Do NOT save the Google Drive URL directly.
     *
     * The website will request the image through
     * our own Next.js image proxy.
     */
    const imageUrl =
      `/api/news-events/image/${uploaded.id}`;

    return NextResponse.json({
      success: true,
      imageUrl,
      fileId: uploaded.id,
      fileName: uploaded.name,
    });
  } catch (error) {
    console.error(
      "News event image upload error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to upload image.",
      },
      { status: 500 }
    );
  }
}