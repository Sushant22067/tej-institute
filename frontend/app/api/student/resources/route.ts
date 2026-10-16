import {
  requireStudent,
  errorResponse,
  prisma,
  NextResponse,
} from "../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await requireStudent();

    if ("response" in auth) {
      return auth.response;
    }

    const { profile } = auth;

    const type = new URL(request.url)
      .searchParams.get("type")
      ?.toUpperCase();

    const allowedTypes = [
      "VIDEO",
      "NOTES",
      "DPP",
      "PYQ",
    ];

    if (type && !allowedTypes.includes(type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid resource type.",
        },
        { status: 400 }
      );
    }

    const courseIds = profile.enrollments.map(
      (enrollment) => enrollment.batch.courseId
    );

    const resources = await prisma.resource.findMany({
      where: {
        active: true,
        courseId: {
          in: courseIds,
        },

        ...(type
          ? {
              type: type as
                | "VIDEO"
                | "NOTES"
                | "DPP"
                | "PYQ",
            }
          : {}),

        OR: [
          { accessLevel: "PUBLIC" },
          { accessLevel: "LOGIN_REQUIRED" },
          { accessLevel: "ENROLLED_ONLY" },
          {
            accessLevel: "SELECTED_STUDENTS",
            recipients: {
              some: {
                studentId: profile.id,
              },
            },
          },
        ],
      },

      orderBy: [
        { displayOrder: "asc" },
        { createdAt: "desc" },
      ],

      include: {
        chapter: {
          include: {
            subject: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      success: true,

      resources: resources.map((resource) => ({
        id: resource.id,
        title: resource.title,
        description: resource.description,
        type: resource.type,
        url: resource.url,
        thumbnailUrl: resource.thumbnailUrl,
        fileName: resource.fileName,
        mimeType: resource.mimeType,

        chapter: {
          id: resource.chapter.id,
          number: resource.chapter.number,
          title: resource.chapter.title,
        },

        subject: resource.chapter.subject,
        courseId: resource.courseId,
        createdAt: resource.createdAt,
      })),
    });
  } catch (error) {
    return errorResponse(
      "Unable to load learning resources.",
      error
    );
  }
}