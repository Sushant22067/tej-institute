import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  try {
    const records = await prisma.testimonial.findMany({
      where: { published: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        category: true,
        text: true,
        mediaType: true,
        thumbnailUrl: true,
      },
    });

    const testimonials = records.map((record) => ({
      ...record,
      mediaUrl: record.mediaType === "TEXT" ? null : `/api/testimonials/${record.id}/media`,
    }));

    return NextResponse.json({ success: true, testimonials }, {
      headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" },
    });
  } catch (error) {
    console.error("Public testimonials GET error:", error);
    return NextResponse.json({ success: false, message: "Unable to load testimonials." }, { status: 500 });
  }
}
