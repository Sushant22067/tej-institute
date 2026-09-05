import { NextResponse } from "next/server";
import {
  drive,
  TEJ_DRIVE_ROOT_FOLDER_ID,
} from "@/lib/google-drive";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user =
      await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Authentication required.",
        },
        {
          status: 401,
        }
      );
    }

    if (
      user.role !== "ADMIN" &&
      user.role !== "FACULTY"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Staff access required.",
        },
        {
          status: 403,
        }
      );
    }

    const response =
      await drive.files.get({
        fileId:
          TEJ_DRIVE_ROOT_FOLDER_ID,

        fields:
          "id,name,mimeType,parents",
      });

    const file =
      response.data;

    if (
      file.mimeType !==
      "application/vnd.google-apps.folder"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "TEJ_DRIVE_ROOT_FOLDER_ID is not a Google Drive folder.",
        },
        {
          status: 500,
        }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Google Drive connection successful.",
      folder: {
        id: file.id,
        name: file.name,
        mimeType:
          file.mimeType,
      },
    });
  } catch (error) {
    console.error(
      "Google Drive test error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to connect to Google Drive.",
        error:
          error instanceof Error
            ? error.message
            : String(error),
      },
      {
        status: 500,
      }
    );
  }
}