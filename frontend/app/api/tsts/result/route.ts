
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseDate(value: unknown): Date | null {
  if (typeof value !== "string") return null;

  const dateText = value.trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    return null;
  }

  const date = new Date(`${dateText}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== dateText
  ) {
    return null;
  }

  return date;
}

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

    const examDateText =
      typeof body?.examDate === "string"
        ? body.examDate.trim()
        : "";

    // Validate roll number
    if (!/^\d{8}$/.test(rollNumber)) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter a valid 8-digit roll number.",
        },
        { status: 400 }
      );
    }

    // Require exactly one verification date
    if (
      (!dobText && !examDateText) ||
      (dobText && examDateText)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Provide either your date of birth or your date of examination.",
        },
        { status: 400 }
      );
    }

    const isDOBVerification = Boolean(dobText);
    const verificationDate = parseDate(
      isDOBVerification ? dobText : examDateText
    );

    if (!verificationDate) {
      return NextResponse.json(
        {
          success: false,
          message: isDOBVerification
            ? "Enter a valid date of birth."
            : "Enter a valid date of examination.",
        },
        { status: 400 }
      );
    }

    const nextDay = new Date(
      verificationDate.getTime() + 24 * 60 * 60 * 1000
    );

    // Match the selected verification method against the database
    const dateCondition = isDOBVerification
      ? {
          dateOfBirth: {
            gte: verificationDate,
            lt: nextDay,
          },
        }
      : {
          examDate: {
            gte: verificationDate,
            lt: nextDay,
          },
        };

    const candidate = await prisma.tSTSRegistration.findFirst({
      where: {
        rollNumber,
        ...dateCondition,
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
        overallGrade: true,

        physicsMarks: true,
        physicsMaxMarks: true,
        physicsGrade: true,

        chemistryMarks: true,
        chemistryMaxMarks: true,
        chemistryGrade: true,

        biologyMarks: true,
        biologyMaxMarks: true,
        biologyGrade: true,

        mathematicsMarks: true,
        mathematicsMaxMarks: true,
        mathematicsGrade: true,

        englishMarks: true,
        englishMaxMarks: true,
        englishGrade: true,

        mentalAbilityMarks: true,
        mentalAbilityMaxMarks: true,
        mentalAbilityGrade: true,
      },
    });

    if (!candidate) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The details do not match our records. Please check your roll number and verification date.",
        },
        { status: 401 }
      );
    }

    // Do not disclose marks until the result is published
    if (
      !candidate.resultPublished ||
      candidate.resultMarks === null ||
      !candidate.resultStatus ||
      !candidate.overallGrade
    ) {
      return NextResponse.json({
        success: true,
        published: false,
        message: "Your result has not been published yet.",
      });
    }

    const subjects = [
      {
        name: "Physics",
        marksObtained: candidate.physicsMarks,
        maximumMarks: candidate.physicsMaxMarks,
        grade: candidate.physicsGrade,
      },
      {
        name: "Chemistry",
        marksObtained: candidate.chemistryMarks,
        maximumMarks: candidate.chemistryMaxMarks,
        grade: candidate.chemistryGrade,
      },
      {
        name: "Biology",
        marksObtained: candidate.biologyMarks,
        maximumMarks: candidate.biologyMaxMarks,
        grade: candidate.biologyGrade,
      },
      {
        name: "Mathematics",
        marksObtained: candidate.mathematicsMarks,
        maximumMarks: candidate.mathematicsMaxMarks,
        grade: candidate.mathematicsGrade,
      },
      {
        name: "English",
        marksObtained: candidate.englishMarks,
        maximumMarks: candidate.englishMaxMarks,
        grade: candidate.englishGrade,
      },
      {
        name: "Mental Ability",
        marksObtained: candidate.mentalAbilityMarks,
        maximumMarks: candidate.mentalAbilityMaxMarks,
        grade: candidate.mentalAbilityGrade,
      },
    ];

    const complete = subjects.every(
      (subject) =>
        subject.marksObtained !== null &&
        subject.maximumMarks !== null &&
        subject.grade
    );

    if (!complete) {
      return NextResponse.json({
        success: true,
        published: false,
        message:
          "Your result is being prepared. Please check again later.",
      });
    }

    const maximumTotal = subjects.reduce(
      (sum, subject) => sum + (subject.maximumMarks ?? 0),
      0
    );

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
          subjects,
          totalMarks: candidate.resultMarks,
          maximumTotal,
          overallGrade: candidate.overallGrade,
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
        message:
          "Unable to check the result right now. Please try again later.",
      },
      { status: 500 }
    );
  }
}
