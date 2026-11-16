import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [courses, batches, centres] = await Promise.all([
      prisma.course.findMany({
        where: { active: true },
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      }),
      prisma.batch.findMany({
        where: { active: true },
        select: { id: true, name: true, courseId: true },
        orderBy: { name: "asc" },
      }),
      prisma.centre.findMany({
        where: { active: true },
        select: { id: true, name: true, city: true },
        orderBy: { name: "asc" },
      }),
    ]);

    return NextResponse.json({ courses, batches, centres });
  } catch (error) {
    console.error("Failed to fetch form options:", error);
    return NextResponse.json(
      { error: "Failed to load form options." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      studentName,
      feedbackDate,
      classCourse,
      batchTiming,
      ratings,
      appreciateMost,
      improvements,
      recommend,
      signature,
    } = body;

    if (
      !classCourse?.trim() ||
      !batchTiming?.trim() ||
      !ratings ||
      typeof ratings !== "object" ||
      Object.keys(ratings).length < 8 ||
      !recommend?.trim()
    ) {
      return NextResponse.json(
        { error: "Please complete all required fields and rate all 8 parameters." },
        { status: 400 }
      );
    }

    const feedback = await prisma.studentFeedback.create({
      data: {
        studentName: studentName?.trim() || null,
        feedbackDate: feedbackDate ? new Date(feedbackDate) : new Date(),
        classCourse: classCourse.trim(),
        batchTiming: batchTiming.trim(),
        ratings,
        appreciateMost: appreciateMost?.trim() || null,
        improvements: improvements?.trim() || null,
        recommend: recommend.trim(),
        signature: signature?.trim() || null,
      },
    });

    return NextResponse.json({ success: true, id: feedback.id }, { status: 201 });
  } catch (error) {
    console.error("StudentFeedback submission error:", error);
    return NextResponse.json(
      { error: "Unable to submit feedback right now. Please try again." },
      { status: 500 }
    );
  }
}