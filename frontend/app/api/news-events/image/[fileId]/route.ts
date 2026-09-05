import { NextResponse } from "next/server";

import { drive } from "@/lib/google-drive";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    fileId: string;
  }>;
};

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const { fileId } = await context.params;

    if (!fileId) {
      return new NextResponse(
        "Missing file ID.",
        { status: 400 }
      );
    }

    const response = await drive.files.get(
      {
        fileId,
        alt: "media",
      },
      {
        responseType: "arraybuffer",
      }
    );

    const contentType =
      response.headers["content-type"] ||
      "image/jpeg";

    const data = response.data;

    return new NextResponse(
      new Uint8Array(data as ArrayBuffer),
      {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control":
            "public, max-age=31536000, immutable",
        },
      }
    );
  } catch (error) {
    console.error(
      "News event image proxy error:",
      error
    );

    return new NextResponse(
      "Unable to load image.",
      { status: 404 }
    );
  }
}