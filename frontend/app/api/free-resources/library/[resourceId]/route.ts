import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    resourceId: string;
  }>;
};

export async function GET(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { resourceId } = await params;

    if (!resourceId) {
      return NextResponse.json(
        {
          success: false,
          message: "Resource ID is required.",
        },
        { status: 400 }
      );
    }

    /*
     * ---------------------------------------------------------
     * FIND PUBLIC RESOURCE
     * ---------------------------------------------------------
     *
     * Only resources marked PUBLIC by staff
     * can be accessed from the free-resource section.
     *
     * ENROLLED_ONLY resources will NOT be returned.
     */

    const resource = await prisma.resource.findFirst({
      where: {
        id: resourceId,
        active: true,
        accessLevel: "PUBLIC",
      },
      select: {
        id: true,
        title: true,
        description: true,
        type: true,
        accessLevel: true,

        url: true,
        driveFileId: true,
        driveFolderId: true,

        fileName: true,
        fileSize: true,
        mimeType: true,
        thumbnailUrl: true,

        displayOrder: true,
        createdAt: true,

        course: {
          select: {
            id: true,
            name: true,
          },
        },

        chapter: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!resource) {
      return NextResponse.json(
        {
          success: false,
          message: "Free resource not found.",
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
      "Free resource viewer API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load this resource.",
      },
      { status: 500 }
    );
  }
}