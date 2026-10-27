
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTSTSStaff } from "@/lib/tsts-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const subjects = [
  { marks: "physicsMarks", max: "physicsMaxMarks", grade: "physicsGrade" },
  { marks: "chemistryMarks", max: "chemistryMaxMarks", grade: "chemistryGrade" },
  { marks: "biologyMarks", max: "biologyMaxMarks", grade: "biologyGrade" },
  { marks: "mathematicsMarks", max: "mathematicsMaxMarks", grade: "mathematicsGrade" },
  { marks: "englishMarks", max: "englishMaxMarks", grade: "englishGrade" },
  { marks: "mentalAbilityMarks", max: "mentalAbilityMaxMarks", grade: "mentalAbilityGrade" },
] as const;

const selectFields = {
  id: true,
  studentName: true,
  rollNumber: true,
  registrationNo: true,
  studentEmail: true,
  dateOfBirth: true,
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
};

export async function GET(request: NextRequest) {
  const auth = await requireTSTSStaff();
  if (auth.response) return auth.response;

  const q = request.nextUrl.searchParams.get("q")?.trim() || "";
  const page = Math.max(
    1,
    Number(request.nextUrl.searchParams.get("page")) || 1
  );
  const pageSize = 50;

  try {
    const where = q
      ? {
          OR: [
            { studentName: { contains: q, mode: "insensitive" as const } },
            { rollNumber: { contains: q } },
            { registrationNo: { contains: q, mode: "insensitive" as const } },
            { studentEmail: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [registrations, total] = await Promise.all([
      prisma.tSTSRegistration.findMany({
        where,
        orderBy: { studentName: "asc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: selectFields,
      }),
      prisma.tSTSRegistration.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      registrations,
      total,
      page,
      pageSize,
    });
  } catch (error) {
    console.error("TSTS results GET failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load results." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireTSTSStaff();
  if (auth.response) return auth.response;

  try {
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id.trim() : "";
    const status =
      typeof body.status === "string" ? body.status.trim() : "";
    const overallGrade =
      typeof body.overallGrade === "string"
        ? body.overallGrade.trim()
        : "";
    const published = body.published === true;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Candidate ID is required." },
        { status: 400 }
      );
    }

    if (status.length > 80 || overallGrade.length > 20) {
      return NextResponse.json(
        { success: false, message: "Status or grade is too long." },
        { status: 400 }
      );
    }

    const dataToSave: Record<string, string | number | boolean | null> = {};
    let totalMarks = 0;
    let complete = true;

    for (const subject of subjects) {
      const rawMarks = body.subjectMarks?.[subject.marks];
      const rawMax = body.subjectMaxMarks?.[subject.max];
      const rawGrade = body.subjectGrades?.[subject.grade];

      const marks =
        rawMarks === "" || rawMarks == null ? null : Number(rawMarks);
      const max =
        rawMax === "" || rawMax == null ? null : Number(rawMax);
      const grade =
        typeof rawGrade === "string" ? rawGrade.trim() : "";

      if (
        (marks !== null && (!Number.isFinite(marks) || marks < 0)) ||
        (max !== null && (!Number.isFinite(max) || max <= 0))
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Marks must be valid numbers and maximum marks must be above zero.",
          },
          { status: 400 }
        );
      }

      if (marks !== null && max !== null && marks > max) {
        return NextResponse.json(
          {
            success: false,
            message: "Obtained marks cannot exceed maximum marks.",
          },
          { status: 400 }
        );
      }

      if (grade.length > 20) {
        return NextResponse.json(
          { success: false, message: "A subject grade is too long." },
          { status: 400 }
        );
      }

      dataToSave[subject.marks] = marks;
      dataToSave[subject.max] = max;
      dataToSave[subject.grade] = grade || null;

      if (marks === null || max === null || !grade) {
        complete = false;
      } else {
        totalMarks += marks;
      }
    }

    if (published && (!complete || !overallGrade || !status)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Before publishing, enter obtained marks, maximum marks and a grade for all six subjects, plus the overall grade and result status.",
        },
        { status: 400 }
      );
    }

    const candidate = await prisma.tSTSRegistration.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!candidate) {
      return NextResponse.json(
        { success: false, message: "Candidate not found." },
        { status: 404 }
      );
    }

    dataToSave.overallGrade = overallGrade || null;
    dataToSave.resultStatus = status || null;
    dataToSave.resultMarks = complete ? totalMarks : null;
    dataToSave.resultPublished = published;

    const registration = await prisma.tSTSRegistration.update({
      where: { id },
      data: dataToSave,
      select: selectFields,
    });

    return NextResponse.json({
      success: true,
      registration,
      message: published
        ? "Result published successfully."
        : "Result saved as an unpublished draft.",
    });
  } catch (error) {
    console.error("TSTS results PATCH failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to save result." },
      { status: 500 }
    );
  }
}
