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

const RESOURCE_TYPES = [
  "VIDEO",
  "NOTES",
  "DPP",
  "PYQ",
] as const;

const ACCESS_LEVELS = [
  "PUBLIC",
  "LOGIN_REQUIRED",
  "ENROLLED_ONLY",
] as const;

type ResourceType = (typeof RESOURCE_TYPES)[number];

type AccessLevel = (typeof ACCESS_LEVELS)[number];

function isStaffOrAdmin(role?: string) {
  return role === "FACULTY" || role === "ADMIN";
}

function validateFile(file: File) {
  if (!file || file.size <= 0) {
    throw new Error("Resource file is required.");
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
    throw new Error("This file type is not supported.");
  }
}

function parseStudentIds(formData: FormData) {
  const values = formData.getAll("studentIds");

  const ids = values
    .map((value) => String(value).trim())
    .filter(Boolean);

  return [...new Set(ids)];
}

async function verifyStudents(studentIds: string[]) {
  if (studentIds.length === 0) {
    return [];
  }

  const students =
    await prisma.studentProfile.findMany({
      where: {
        id: {
          in: studentIds,
        },
      },

      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            mobile: true,
            status: true,
          },
        },
      },
    });

  if (students.length !== studentIds.length) {
    throw new Error(
      "One or more selected students do not exist."
    );
  }

  return students;
}

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user || !isStaffOrAdmin(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Staff access required.",
        },
        { status: 403 }
      );
    }

    const url = new URL(request.url);

    const search =
      url.searchParams.get("search")?.trim();

    const type =
      url.searchParams.get("type");

    const courseId =
      url.searchParams.get("courseId");

    const chapterId =
      url.searchParams.get("chapterId");

    const activeParam =
      url.searchParams.get("active");

    const where: any = {};

    if (search) {
      where.OR = [
        {
          title: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    if (
      RESOURCE_TYPES.includes(
        type as ResourceType
      )
    ) {
      where.type = type;
    }

    if (courseId) {
      where.courseId = courseId;
    }

    if (chapterId) {
      where.chapterId = chapterId;
    }

    if (
      activeParam === "true" ||
      activeParam === "false"
    ) {
      where.active = activeParam === "true";
    }

    const resources =
      await prisma.resource.findMany({
        where,

        include: {
          course: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },

          chapter: {
            select: {
              id: true,
              number: true,
              title: true,

              subject: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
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

        orderBy: {
          createdAt: "desc",
        },
      });

    return NextResponse.json({
      success: true,
      resources,
    });
  } catch (error) {
    console.error(
      "GET resources error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load resources.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let uploadedDriveFileId: string | null = null;

  try {
    const user = await getCurrentUser();

    if (!user || !isStaffOrAdmin(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Staff access required.",
        },
        { status: 403 }
      );
    }

    const formData = await request.formData();

    const title = String(
      formData.get("title") || ""
    ).trim();

    const description = String(
      formData.get("description") || ""
    ).trim();

    const type =
      String(
        formData.get("type") || ""
      ) as ResourceType;

    const accessLevel =
      String(
        formData.get("accessLevel") ||
          "ENROLLED_ONLY"
      ) as AccessLevel;

    const courseId = String(
      formData.get("courseId") || ""
    );

    const chapterId = String(
      formData.get("chapterId") || ""
    );

    const studentIds =
      parseStudentIds(formData);

    const file = formData.get("file");

    if (!title) {
      return NextResponse.json(
        {
          success: false,
          message: "Resource title is required.",
        },
        { status: 400 }
      );
    }

    if (!RESOURCE_TYPES.includes(type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid resource type.",
        },
        { status: 400 }
      );
    }

    if (!ACCESS_LEVELS.includes(accessLevel)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid access level.",
        },
        { status: 400 }
      );
    }

    if (!courseId) {
      return NextResponse.json(
        {
          success: false,
          message: "Course is required.",
        },
        { status: 400 }
      );
    }

    if (!chapterId) {
      return NextResponse.json(
        {
          success: false,
          message: "Chapter is required.",
        },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "Resource file is required.",
        },
        { status: 400 }
      );
    }

    validateFile(file);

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
          message: "Selected chapter does not exist.",
        },
        { status: 400 }
      );
    }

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
          message: "Selected course does not exist.",
        },
        { status: 400 }
      );
    }

    if (
      chapter.subject.courseId !==
      course.id
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Selected chapter does not belong to the selected course.",
        },
        { status: 400 }
      );
    }

    await verifyStudents(studentIds);

    const driveFolder =
      await getResourceDriveFolder(
        course.name,
        chapter.subject.name,
        `Chapter ${chapter.number} - ${chapter.title}`,
        type
      );

    const uploaded =
      await uploadDriveFile(
        file,
        driveFolder.id!
      );

    uploadedDriveFileId =
      uploaded.id!;

    const resource =
      await prisma.resource.create({
        data: {
          title,

          description:
            description || null,

          type,

          accessLevel,

          courseId,

          chapterId,

          storageProvider:
            "GOOGLE_DRIVE",

          driveFileId:
            uploaded.id,

          driveFolderId:
            driveFolder.id,

          url: null,

          fileName:
            file.name,

          fileSize:
            file.size,

          mimeType:
            file.type || null,

          active: true,

          recipients:
            studentIds.length > 0
              ? {
                  create: studentIds.map(
                    (studentId) => ({
                      studentId,
                    })
                  ),
                }
              : undefined,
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

    uploadedDriveFileId = null;

    return NextResponse.json(
      {
        success: true,
        resource,
      },
      { status: 201 }
    );
  } catch (error) {
    if (uploadedDriveFileId) {
      try {
        await deleteDriveFile(
          uploadedDriveFileId
        );
      } catch (cleanupError) {
        console.error(
          "Drive cleanup failed:",
          cleanupError
        );
      }
    }

    console.error(
      "POST resources error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to create resource.",
      },
      { status: 500 }
    );
  }
}