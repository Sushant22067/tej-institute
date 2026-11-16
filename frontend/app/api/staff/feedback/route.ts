import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const feedbacks = await prisma.studentFeedback.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ feedbacks });
  } catch (error) {
    console.error("Failed to fetch student feedbacks:", error);
    return NextResponse.json(
      { error: "Failed to load feedback responses." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const { id } = await req.json();

    const item = await prisma.studentFeedback.findUnique({
      where: { id },
    });

    if (!item || !item.appreciateMost) {
      return NextResponse.json(
        { error: "Feedback entry not found or has no appreciation text." },
        { status: 400 }
      );
    }

    const testimonial = await prisma.testimonial.create({
      data: {
        name: item.studentName || "TEJ Student",
        category: item.classCourse,
        text: item.appreciateMost,
        published: true,
      },
    });

    return NextResponse.json({ success: true, testimonialId: testimonial.id });
  } catch (error) {
    console.error("Failed to publish testimonial:", error);
    return NextResponse.json(
      { error: "Failed to publish as testimonial." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing feedback ID." }, { status: 400 });
    }

    await prisma.studentFeedback.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete feedback:", error);
    return NextResponse.json(
      { error: "Failed to delete feedback." },
      { status: 500 }
    );
  }
}