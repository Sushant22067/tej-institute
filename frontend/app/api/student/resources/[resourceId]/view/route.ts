import { NextResponse } from "next/server";
import { Readable } from "stream";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { drive } from "@/lib/google-drive";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    resourceId: string;
  }>;
};

function contentDisposition(fileName: string) {
  const safeName =
    fileName.replace(/[\r\n"]/g, "").trim() ||
    "resource";

  return `inline; filename="${encodeURIComponent(
    safeName
  )}"`;
}

async function nodeStreamToWebStream(
  stream: NodeJS.ReadableStream
): Promise<ReadableStream<Uint8Array>> {
  return Readable.toWeb(
    stream as NodeJS.ReadableStream & {
      [Symbol.asyncIterator](): AsyncIterator<Buffer>;
    }
  ) as unknown as ReadableStream<Uint8Array>;
}

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    /*
     * =====================================================
     * 1. AUTHENTICATE STUDENT
     * =====================================================
     */

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        {
          status: 401,
        }
      );
    }

    if (user.role !== "STUDENT") {
      return NextResponse.json(
        {
          success: false,
          message: "Student access required.",
        },
        {
          status: 403,
        }
      );
    }

    /*
     * =====================================================
     * 2. GET RESOURCE ID
     * =====================================================
     */

    const { resourceId } = await context.params;

    if (!resourceId?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Resource ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * =====================================================
     * 3. GET CURRENT STUDENT PROFILE
     * =====================================================
     */

    const student =
      await prisma.studentProfile.findUnique({
        where: {
          userId: user.id,
        },

        select: {
          id: true,
        },
      });

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          message: "Student profile not found.",
        },
        {
          status: 403,
        }
      );
    }

    /*
     * =====================================================
     * 4. LOAD RESOURCE
     * =====================================================
     */

    const resource =
      await prisma.resource.findUnique({
        where: {
          id: resourceId,
        },

        include: {
          recipients: {
            where: {
              studentId: student.id,
            },

            select: {
              id: true,
            },
          },
        },
      });

    if (!resource || !resource.active) {
      return NextResponse.json(
        {
          success: false,
          message: "Resource not found.",
        },
        {
          status: 404,
        }
      );
    }

    /*
     * =====================================================
     * 5. CHECK RESOURCE ACCESS
     * =====================================================
     */

    const explicitlyAssigned =
      resource.recipients.length > 0;

    /*
     * Explicitly assigned student.
     */
    if (explicitlyAssigned) {
      // Access granted.
    }

    /*
     * Enrolled students.
     */
    else if (
      resource.accessLevel === "ENROLLED_ONLY"
    ) {
      const enrollment =
        await prisma.enrollment.findFirst({
          where: {
            studentId: student.id,

            batch: {
              courseId: resource.courseId,
            },

            status: "ACTIVE",
          },
        });

      if (!enrollment) {
        return NextResponse.json(
          {
            success: false,
            message:
              "You are not enrolled in this course.",
          },
          {
            status: 403,
          }
        );
      }
    }

    /*
     * Authenticated students can access these.
     */
    else if (
      resource.accessLevel === "PUBLIC" ||
      resource.accessLevel === "LOGIN_REQUIRED"
    ) {
      // Access granted.
    }

    /*
     * Selected students only.
     */
    else if (
      resource.accessLevel ===
      "SELECTED_STUDENTS"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This resource has not been assigned to you.",
        },
        {
          status: 403,
        }
      );
    }

    /*
     * Unknown access level.
     */
    else {
      return NextResponse.json(
        {
          success: false,
          message:
            "This resource is not available.",
        },
        {
          status: 404,
        }
      );
    }

    /*
     * =====================================================
     * 6. VERIFY GOOGLE DRIVE FILE
     * =====================================================
     */

    if (!resource.driveFileId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This resource does not have a Drive file.",
        },
        {
          status: 404,
        }
      );
    }

    /*
     * =====================================================
     * 7. GET DRIVE FILE METADATA
     * =====================================================
     */

    const metadata =
      await drive.files.get({
        fileId: resource.driveFileId,

        fields:
          "id,name,mimeType,size",
      });

    const mimeType =
      resource.mimeType ||
      metadata.data.mimeType ||
      "application/octet-stream";

    const fileName =
      resource.fileName ||
      metadata.data.name ||
      "resource";

    /*
     * =====================================================
     * 8. LOG RESOURCE ACCESS
     * =====================================================
     */

    try {
      await prisma.resourceActivity.create({
        data: {
          userId: user.id,
          resourceId: resource.id,
        },
      });
    } catch (error) {
      console.error(
        "Resource activity logging failed:",
        error
      );
    }

    /*
     * =====================================================
     * 9. DOWNLOAD FILE FROM GOOGLE DRIVE
     * =====================================================
     */

    const driveResponse =
      await drive.files.get(
        {
          fileId: resource.driveFileId,
          alt: "media",
        },

        {
          responseType: "stream",
        }
      );

    const driveStream =
      driveResponse.data;

    if (!driveStream) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Google Drive returned an empty file.",
        },
        {
          status: 502,
        }
      );
    }

    /*
     * =====================================================
     * 10. CONVERT NODE STREAM TO WEB STREAM
     * =====================================================
     */

    const webStream =
      await nodeStreamToWebStream(
        driveStream
      );

    /*
     * =====================================================
     * 11. RETURN FILE TO STUDENT
     * =====================================================
     */

    return new NextResponse(
      webStream,
      {
        status: 200,

        headers: {
          "Content-Type": mimeType,

          "Content-Disposition":
            contentDisposition(fileName),

          "Cache-Control":
            "private, no-cache, no-store, must-revalidate",

          Pragma: "no-cache",

          Expires: "0",

          "X-Content-Type-Options":
            "nosniff",
        },
      }
    );
  } catch (error: any) {
    console.error(
      "Student resource view error:",
      error
    );

    /*
     * =====================================================
     * GOOGLE DRIVE ERRORS
     * =====================================================
     */

    const status =
      error?.response?.status ??
      error?.code;

    if (status === 404) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The resource file no longer exists in Google Drive.",
        },
        {
          status: 404,
        }
      );
    }

    if (status === 403) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The server does not have permission to read this Google Drive file.",
        },
        {
          status: 502,
        }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to open resource.",
      },
      {
        status: 500,
      }
    );
  }
}
