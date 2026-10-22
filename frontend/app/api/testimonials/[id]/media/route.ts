import { NextResponse } from "next/server";
import { Readable } from "node:stream";
import { prisma } from "@/lib/prisma";
import { getDriveFileMetadata, getDriveFileStream } from "@/lib/google-drive";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const testimonial = await prisma.testimonial.findFirst({
      where: { id, published: true },
      select: { driveFileId: true, mimeType: true, fileName: true },
    });

    if (!testimonial?.driveFileId) {
      return NextResponse.json({ success: false, message: "Media not found." }, { status: 404 });
    }

    const metadata = await getDriveFileMetadata(testimonial.driveFileId);
    const size = Number(metadata.size ?? 0);
    const range = request.headers.get("range");
    let status = 200;
    let start = 0;
    let end = Math.max(0, size - 1);

    if (range && size > 0) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match || (!match[1] && !match[2])) {
        return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
      }
      if (!match[1]) {
        const suffixLength = Number(match[2]);
        start = Math.max(0, size - suffixLength);
      } else {
        start = Number(match[1]);
        if (match[2]) end = Math.min(Number(match[2]), size - 1);
      }
      if (start >= size || end < start) {
        return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
      }
      status = 206;
    }

    const driveRange = status === 206 ? `bytes=${start}-${end}` : undefined;
    const driveStream = await getDriveFileStream(testimonial.driveFileId, driveRange);
    const headers = new Headers({
      "Content-Type": testimonial.mimeType || metadata.mimeType || "application/octet-stream",
      "Content-Disposition": "inline",
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
    });
    if (size > 0) headers.set("Content-Length", String(status === 206 ? end - start + 1 : size));
    if (status === 206) headers.set("Content-Range", `bytes ${start}-${end}/${size}`);

    return new NextResponse(Readable.toWeb(driveStream) as ReadableStream, { status, headers });
  } catch (error) {
    console.error("Testimonial media GET error:", error);
    return NextResponse.json({ success: false, message: "Unable to stream testimonial media." }, { status: 500 });
  }
}
