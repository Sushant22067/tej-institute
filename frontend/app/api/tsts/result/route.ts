import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    const rollNumber =
      typeof body?.rollNumber === "string"
        ? body.rollNumber.trim()
        : "";

    const dobText =
      typeof body?.dateOfBirth === "string"
        ? body.dateOfBirth.trim()
        : "";

    // Validate the 8-digit roll number and date format.
    if (!/^\d{8}$/.test(rollNumber)) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter a valid 8-digit numerical roll number.",
        },
        { status: 400 }
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dobText)) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter a valid date of birth.",
        },
        { status: 400 }
      );
    }

    // Validate that the supplied date actually exists.
    const dob = new Date(`${dobText}T00:00:00.000Z`);

    if (
      Number.isNaN(dob.getTime()) ||
      dob.toISOString().slice(0, 10) !== dobText
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter a valid date of birth.",
        },
        { status: 400 }
      );
    }

    // Match the roll number and date of birth together.
    // The range handles date fields that contain a time component.
    const nextDay = new Date(dob.getTime() + 24 * 60 * 60 * 1000);

    const candidate = await prisma.tSTSRegistration.findFirst({
      where: {
        rollNumber,
        dateOfBirth: {
          gte: dob,
          lt: nextDay,
        },
      },
      select: {
        studentName: true,
        rollNumber: true,
        registrationNo: true,
        currentClass: true,
        schoolName: true,
        resultMarks: true,
        resultStatus: true,
        resultPublished: true,
      },
    });

    // Do not reveal which individual field failed to match.
    if (!candidate) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The details do not match our records. Please check your roll number and date of birth.",
        },
        { status: 401 }
      );
    }

    // Do not return marks or status until the result is published.
    if (
      !candidate.resultPublished ||
      candidate.resultMarks === null ||
      candidate.resultStatus === null
    ) {
      return NextResponse.json({
        success: true,
        published: false,
        message: "Your result has not been published yet.",
      });
    }

    return NextResponse.json(
      {
        success: true,
        published: true,
        result: {
          studentName: candidate.studentName,
          rollNumber: candidate.rollNumber,
          registrationNo: candidate.registrationNo,
          currentClass: candidate.currentClass,
          schoolName: candidate.schoolName,
          marks: candidate.resultMarks,
          status: candidate.resultStatus,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("TSTS result lookup failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to check the result right now. Please try again later.",
      },
      { status: 500 }
    );
  }
}