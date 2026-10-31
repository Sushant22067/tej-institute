import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTSTSStaff } from "@/lib/tsts-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const subjects = [
  { marks: "physicsMarks", max: "physicsMaxMarks", grade: "physicsGrade" },
  { marks: "chemistryMarks", max: "chemistryMaxMarks", grade: "chemistryGrade" },
  { marks: "biologyMarks", max: "biologyMaxMarks", grade: "biologyGrade" },
  {
    marks: "mathematicsMarks",
    max: "mathematicsMaxMarks",
    grade: "mathematicsGrade",
  },
  { marks: "englishMarks", max: "englishMaxMarks", grade: "englishGrade" },
  {
    marks: "mentalAbilityMarks",
    max: "mentalAbilityMaxMarks",
    grade: "mentalAbilityGrade",
  },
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
  createdAt: true,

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

const PAGE_SIZE = 50;

/**
 * Creates the common candidate filter used by:
 * - Results listing
 * - Date filtering
 * - Bulk publishing
 */
function buildWhere(params: {
  q?: string;
  fromDate?: string;
  toDate?: string;
}) {
  const where: any = {};

  const q = params.q?.trim() || "";

  if (q) {
    where.OR = [
      {
        studentName: {
          contains: q,
          mode: "insensitive",
        },
      },
      {
        rollNumber: {
          contains: q,
        },
      },
      {
        registrationNo: {
          contains: q,
          mode: "insensitive",
        },
      },
      {
        studentEmail: {
          contains: q,
          mode: "insensitive",
        },
      },
    ];
  }

  // Date filters use India Standard Time (UTC +05:30).
  if (params.fromDate || params.toDate) {
    where.createdAt = {};

    if (params.fromDate) {
      const start = new Date(`${params.fromDate}T00:00:00.000+05:30`);

      if (Number.isNaN(start.getTime())) {
        throw new Error("Invalid From Date.");
      }

      where.createdAt.gte = start;
    }

    if (params.toDate) {
      const endExclusive = new Date(`${params.toDate}T00:00:00.000+05:30`);

      if (Number.isNaN(endExclusive.getTime())) {
        throw new Error("Invalid To Date.");
      }

      // Include the entire selected To Date.
      endExclusive.setDate(endExclusive.getDate() + 1);
      where.createdAt.lt = endExclusive;
    }
  }

  return where;
}

function getOrderBy(sort: string) {
  switch (sort) {
    case "name":
      return { studentName: "asc" as const };

    case "oldest":
      return { createdAt: "asc" as const };

    case "newest":
    case "date":
    default:
      return { createdAt: "desc" as const };
  }
}

/* ============================================================
   GET: LOAD RESULTS WITH SEARCH, DATE FILTER AND SORTING
   ============================================================ */

export async function GET(request: NextRequest) {
  const auth = await requireTSTSStaff();

  if (auth.response) return auth.response;

  const params = request.nextUrl.searchParams;

  const q = params.get("q")?.trim() || "";
  const fromDate = params.get("fromDate") || "";
  const toDate = params.get("toDate") || "";
  const sort = params.get("sort") || "date";

  const page = Math.max(1, Number(params.get("page")) || 1);

  try {
    if (fromDate && toDate && fromDate > toDate) {
      return NextResponse.json(
        {
          success: false,
          message: "From Date cannot be later than To Date.",
        },
        { status: 400 }
      );
    }

    const where = buildWhere({
      q,
      fromDate,
      toDate,
    });

    const [registrations, total] = await Promise.all([
      prisma.tSTSRegistration.findMany({
        where,
        orderBy: getOrderBy(sort),
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: selectFields,
      }),

      prisma.tSTSRegistration.count({
        where,
      }),
    ]);

    return NextResponse.json({
      success: true,
      registrations,
      total,
      page,
      pageSize: PAGE_SIZE,
    });
  } catch (error) {
    console.error("TSTS results GET failed:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load results.",
      },
      { status: 500 }
    );
  }
}

/* ============================================================
   PATCH: SAVE ONE CANDIDATE'S RESULT
   ============================================================ */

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
        {
          success: false,
          message: "Candidate ID is required.",
        },
        { status: 400 }
      );
    }

    if (status.length > 80 || overallGrade.length > 20) {
      return NextResponse.json(
        {
          success: false,
          message: "Status or grade is too long.",
        },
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
            message:
              "Marks must be valid numbers and maximum marks must be above zero.",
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
          {
            success: false,
            message: "A subject grade is too long.",
          },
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
        {
          success: false,
          message: "Candidate not found.",
        },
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
      {
        success: false,
        message: "Unable to save result.",
      },
      { status: 500 }
    );
  }
}

/* ============================================================
   POST: PUBLISH ALL RESULTS MATCHING CURRENT FILTERS
   ============================================================ */

export async function POST(request: NextRequest) {
  const auth = await requireTSTSStaff();

  if (auth.response) return auth.response;

  try {
    const body = await request.json();

    if (body.action !== "publish-all") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid action.",
        },
        { status: 400 }
      );
    }

    const q = typeof body.q === "string" ? body.q.trim() : "";
    const fromDate =
      typeof body.fromDate === "string" ? body.fromDate : "";
    const toDate = typeof body.toDate === "string" ? body.toDate : "";

    if (fromDate && toDate && fromDate > toDate) {
      return NextResponse.json(
        {
          success: false,
          message: "From Date cannot be later than To Date.",
        },
        { status: 400 }
      );
    }

    const where = buildWhere({
      q,
      fromDate,
      toDate,
    });

    // Fetch ALL matching candidates, not just the current page.
    const candidates = await prisma.tSTSRegistration.findMany({
      where,
      select: {
        id: true,
        studentName: true,
        registrationNo: true,
        overallGrade: true,
        resultStatus: true,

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

    if (candidates.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "No candidates match the current filters.",
        },
        { status: 404 }
      );
    }

    const incompleteCandidates: {
      studentName: string;
      registrationNo: string;
      reasons: string[];
    }[] = [];

    const totals = new Map<string, number>();

    // Validate every matching candidate before publishing anyone.
    for (const candidate of candidates) {
      const reasons: string[] = [];
      let totalMarks = 0;

      for (const subject of subjects) {
        const marks = candidate[subject.marks];
        const max = candidate[subject.max];
        const grade = candidate[subject.grade];

        if (marks === null || marks === undefined) {
          reasons.push(`${subject.marks} missing`);
        }

        if (max === null || max === undefined || max <= 0) {
          reasons.push(`${subject.max} missing or invalid`);
        }

        if (
          marks !== null &&
          marks !== undefined &&
          max !== null &&
          max !== undefined &&
          (marks < 0 || marks > max)
        ) {
          reasons.push(`${subject.marks} is invalid`);
        }

        if (typeof grade !== "string" || !grade.trim()) {
          reasons.push(`${subject.grade} missing`);
        }

        if (
          typeof marks === "number" &&
          Number.isFinite(marks) &&
          typeof max === "number" &&
          Number.isFinite(max) &&
          max > 0 &&
          marks >= 0 &&
          marks <= max
        ) {
          totalMarks += marks;
        }
      }

      if (!candidate.overallGrade?.trim()) {
        reasons.push("Overall grade missing");
      }

      if (!candidate.resultStatus?.trim()) {
        reasons.push("Result status missing");
      }

      if (reasons.length > 0) {
        incompleteCandidates.push({
          studentName: candidate.studentName,
          registrationNo: candidate.registrationNo,
          reasons,
        });
      } else {
        totals.set(candidate.id, totalMarks);
      }
    }

    // All-or-nothing: do not publish any result if one candidate is incomplete.
    if (incompleteCandidates.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            `${incompleteCandidates.length} of ${candidates.length} matching candidates have incomplete result details. ` +
            "No results were published. Complete the missing details and try again.",
          incompleteCount: incompleteCandidates.length,
          incompleteCandidates,
        },
        { status: 400 }
      );
    }

    // Publish the validated batch in a database transaction.
    await prisma.$transaction(
      candidates.map((candidate) =>
        prisma.tSTSRegistration.update({
          where: { id: candidate.id },
          data: {
            resultPublished: true,
            resultMarks: totals.get(candidate.id)!,
          },
        })
      )
    );

    return NextResponse.json({
      success: true,
      publishedCount: candidates.length,
      message: `Successfully published results for all ${candidates.length} matching candidates.`,
    });
  } catch (error) {
    console.error("TSTS publish-all failed:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to publish all results.",
      },
      { status: 500 }
    );
  }
}