import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  deleteDriveFile,
  getResourceDriveFolder,
  uploadDriveFile,
} from "@/lib/google-drive";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 250 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

function isStaffOrAdmin(role: string | undefined) {
  return (
    role === "FACULTY" ||
    role === "ADMIN"
  );
}

function validateFile(file: File) {
  if (!file || file.size <= 0) {
    throw new Error(
      "Resource file is required."
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(
      "File is too large. Maximum allowed size is 250 MB."
    );
  }

  if (
    file.type &&
    !ALLOWED_MIME_TYPES.has(file.type)
  ) {
    throw new Error(
      "This file type is not supported."
    );
  }
}

function getStudentIds(
  formData: FormData
): string[] {
  const ids: string[] = [];

  for (
    const value of formData.getAll(
      "studentIds"
    )
  ) {
    const id = String(value).trim();

    if (id) {
      ids.push(id);
    }
  }

  const json =
    formData.get("studentIdsJson");

  if (
    typeof json === "string" &&
    json.trim()
  ) {
    try {
      const parsed = JSON.parse(json);

      if (Array.isArray(parsed)) {
        for (const value of parsed) {
          const id =
            String(value).trim();

          if (id) {
            ids.push(id);
          }
        }
      }
    } catch {
      throw new Error(
        "Invalid student IDs."
      );
    }
  }

  return [...new Set(ids)];
}

function getErrorMessage(
  error: unknown
) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unable to process resource.";
}

/*
|--------------------------------------------------------------------------
| GET
|--------------------------------------------------------------------------
*/

export async function GET(
  request: Request,
  context: {
    params: Promise<{
      resourceId: string;
    }>;
  }
) {
  try {
    const user =
      await getCurrentUser();

    if (
      !user ||
      !isStaffOrAdmin(user.role)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Staff access required.",
        },
        { status: 403 }
      );
    }

    const {
      resourceId,
    } = await context.params;

    if (!resourceId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Resource ID is required.",
        },
        { status: 400 }
      );
    }

    const resource =
      await prisma.resource.findUnique({
        where: {
          id: resourceId,
        },

        include: {
          course: true,

          chapter: {
            include: {
              subject: true,
            },
          },

          recipients: {
            include: {
              student: {
                include: {
                  user: {
                    select: {
                      id: true,
                      name: true,
                      email: true,
                      mobile: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

    if (!resource) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Resource not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      resource,
    });
  } catch (error) {
    console.error(
      "GET resource error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          getErrorMessage(error),
      },
      { status: 500 }
    );
  }
}

/*
|--------------------------------------------------------------------------
| PATCH
|--------------------------------------------------------------------------
*/

export async function PATCH(
  request: Request,
  context: {
    params: Promise<{
      resourceId: string;
    }>;
  }
) {
  let newDriveFileId:
    | string
    | null = null;

  try {
    const user =
      await getCurrentUser();

    if (
      !user ||
      !isStaffOrAdmin(user.role)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Staff access required.",
        },
        { status: 403 }
      );
    }

    const {
      resourceId,
    } = await context.params;

    if (!resourceId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Resource ID is required.",
        },
        { status: 400 }
      );
    }

    const existing =
      await prisma.resource.findUnique({
        where: {
          id: resourceId,
        },

        include: {
          course: true,

          chapter: {
            include: {
              subject: true,
            },
          },
        },
      });

    if (!existing) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Resource not found.",
        },
        { status: 404 }
      );
    }

    const formData =
      await request.formData();

    const title = String(
      formData.get("title") ??
        existing.title
    ).trim();

    const description =
      String(
        formData.get("description") ??
          existing.description ??
          ""
      ).trim();

    const type = String(
      formData.get("type") ??
        existing.type
    );

    const accessLevel =
      String(
        formData.get("accessLevel") ??
          existing.accessLevel
      );

    const courseId = String(
      formData.get("courseId") ??
        existing.courseId
    ).trim();

    const chapterId = String(
      formData.get("chapterId") ??
        existing.chapterId
    ).trim();

    const studentIds =
      getStudentIds(formData);

    const fileValue =
      formData.get("file");

    const file =
      fileValue instanceof File &&
      fileValue.size > 0
        ? fileValue
        : null;

    /*
    |--------------------------------------------------------------------------
    | Basic validation
    |--------------------------------------------------------------------------
    */

    if (!title) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Resource title is required.",
        },
        { status: 400 }
      );
    }

    if (!courseId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Course is required.",
        },
        { status: 400 }
      );
    }

    if (!chapterId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Chapter is required.",
        },
        { status: 400 }
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Validate course
    |--------------------------------------------------------------------------
    */

    const course =
      await prisma.course.findUnique({
        where: {
          id: courseId,
        },
      });

    if (!course) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Selected course does not exist.",
        },
        { status: 400 }
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Validate chapter
    |--------------------------------------------------------------------------
    */

    const chapter =
      await prisma.chapter.findUnique({
        where: {
          id: chapterId,
        },

        include: {
          subject: true,
        },
      });

    if (!chapter) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Selected chapter does not exist.",
        },
        { status: 400 }
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Make sure chapter belongs to course
    |--------------------------------------------------------------------------
    |
    | Your schema connects:
    |
    | Course -> Batch
    | Subject -> Chapter
    |
    | There is no direct Subject.courseId in
    | the schema version you supplied.
    |
    | Therefore do NOT use:
    |
    | chapter.subject.courseId
    |
    */

    if (
      accessLevel ===
        "SELECTED_STUDENTS" &&
      studentIds.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Select at least one student.",
        },
        { status: 400 }
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Validate students
    |--------------------------------------------------------------------------
    */

    if (studentIds.length > 0) {
      const students =
        await prisma.studentProfile.findMany({
          where: {
            id: {
              in: studentIds,
            },
          },

          select: {
            id: true,
          },
        });

      const validIds = new Set(
        students.map(
          (student) => student.id
        )
      );

      const invalidIds =
        studentIds.filter(
          (id) => !validIds.has(id)
        );

      if (invalidIds.length > 0) {
        return NextResponse.json(
          {
            success: false,
            message:
              "One or more selected students do not exist.",
          },
          { status: 400 }
        );
      }
    }

    /*
    |--------------------------------------------------------------------------
    | Optional replacement file
    |--------------------------------------------------------------------------
    */

    let driveData: {
      driveFileId?: string | null;
      driveFolderId?: string | null;
      fileName?: string | null;
      fileSize?: number | null;
      mimeType?: string | null;
    } = {};

    if (file) {
      validateFile(file);

      const folder =
        await getResourceDriveFolder(
          course.name,
          chapter.subject.name,
          `Chapter ${chapter.number} - ${chapter.title}`,
          type
        );

      const uploaded =
        await uploadDriveFile(
          file,
          folder.id!
        );

      if (!uploaded.id) {
        throw new Error(
          "Google Drive upload failed."
        );
      }

      newDriveFileId =
        uploaded.id;

      driveData = {
        driveFileId:
          uploaded.id,

        driveFolderId:
          folder.id,

        fileName:
          file.name,

        fileSize:
          file.size,

        mimeType:
          file.type || null,
      };
    }

    /*
    |--------------------------------------------------------------------------
    | Update resource
    |--------------------------------------------------------------------------
    */

    const updated =
      await prisma.$transaction(
        async (tx) => {
          /*
          |------------------------------------------------------------------
          | Remove old recipients
          |------------------------------------------------------------------
          */

          await tx.resourceRecipient.deleteMany({
            where: {
              resourceId,
            },
          });

          /*
          |------------------------------------------------------------------
          | Update resource
          |------------------------------------------------------------------
          */

          const resource =
            await tx.resource.update({
              where: {
                id: resourceId,
              },

              data: {
                title,

                description:
                  description || null,

                type: type as any,

                accessLevel:
                  accessLevel as any,

                courseId,

                chapterId,

                ...driveData,
              },
            });

          /*
          |------------------------------------------------------------------
          | Add selected students
          |------------------------------------------------------------------
          */

          if (
            accessLevel ===
              "SELECTED_STUDENTS" &&
            studentIds.length > 0
          ) {
            await tx.resourceRecipient.createMany({
              data: studentIds.map(
                (studentId) => ({
                  resourceId:
                    resource.id,

                  studentId,
                })
              ),

              skipDuplicates: true,
            });
          }

          /*
          |------------------------------------------------------------------
          | Return complete resource
          |------------------------------------------------------------------
          */

          return tx.resource.findUnique({
            where: {
              id: resource.id,
            },

            include: {
              course: true,

              chapter: {
                include: {
                  subject: true,
                },
              },

              recipients: {
                include: {
                  student: {
                    include: {
                      user: {
                        select: {
                          id: true,
                          name: true,
                          email: true,
                          mobile: true,
                        },
                      },
                    },
                  },
                },
              },
            },
          });
        }
      );

    /*
    |--------------------------------------------------------------------------
    | Delete old Drive file
    |--------------------------------------------------------------------------
    */

    if (
      newDriveFileId &&
      existing.driveFileId &&
      existing.driveFileId !==
        newDriveFileId
    ) {
      try {
        await deleteDriveFile(
          existing.driveFileId
        );
      } catch (error) {
        console.error(
          "Old Drive file deletion failed:",
          error
        );
      }
    }

    newDriveFileId = null;

    return NextResponse.json({
      success: true,
      resource: updated,
    });
  } catch (error) {
    /*
    |--------------------------------------------------------------------------
    | Cleanup newly uploaded Drive file
    |--------------------------------------------------------------------------
    */

    if (newDriveFileId) {
      try {
        await deleteDriveFile(
          newDriveFileId
        );
      } catch (cleanupError) {
        console.error(
          "Drive cleanup failed:",
          cleanupError
        );
      }
    }

    console.error(
      "PATCH resource error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          getErrorMessage(error),
      },
      { status: 500 }
    );
  }
}

/*
|--------------------------------------------------------------------------
| DELETE
|--------------------------------------------------------------------------
*/

export async function DELETE(
  request: Request,
  context: {
    params: Promise<{
      resourceId: string;
    }>;
  }
) {
  try {
    const user =
      await getCurrentUser();

    if (
      !user ||
      !isStaffOrAdmin(user.role)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Staff access required.",
        },
        { status: 403 }
      );
    }

    const {
      resourceId,
    } = await context.params;

    if (!resourceId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Resource ID is required.",
        },
        { status: 400 }
      );
    }

    const resource =
      await prisma.resource.findUnique({
        where: {
          id: resourceId,
        },
      });

    if (!resource) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Resource not found.",
        },
        { status: 404 }
      );
    }

    /*
    |--------------------------------------------------------------------------
    | ResourceRecipient rows are deleted automatically
    | because your schema uses onDelete: Cascade.
    |--------------------------------------------------------------------------
    */

    await prisma.resource.delete({
      where: {
        id: resourceId,
      },
    });

    /*
    |--------------------------------------------------------------------------
    | Delete Google Drive file
    |--------------------------------------------------------------------------
    */

    if (resource.driveFileId) {
      try {
        await deleteDriveFile(
          resource.driveFileId
        );
      } catch (error) {
        console.error(
          "Drive file deletion failed:",
          error
        );
      }
    }

    return NextResponse.json({
      success: true,
      message:
        "Resource deleted successfully.",
    });
  } catch (error) {
    console.error(
      "DELETE resource error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          getErrorMessage(error),
      },
      { status: 500 }
    );
  }
}