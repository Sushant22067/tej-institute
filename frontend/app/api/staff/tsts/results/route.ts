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
  examDate: true,
  interestedStream: true,
  interestedStreamOther: true,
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
// Limit concurrent individual writes to keep database load controlled.
const PUBLISH_CONCURRENCY = 10;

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

const exportFieldLabels: Record<string, string> = {
  id: "Database Record ID",
  registrationNo: "Registration Number",
  studentName: "Student Name",
  dateOfBirth: "Date of Birth",
  examDate: "Date of Examination",
  gender: "Gender",
  interestedStream: "Interested Stream",
  interestedStreamOther: "Interested Stream (Other — Custom Answer)",
  currentClass: "Standard / Class",
  schoolName: "School Name",
  schoolBoard: "School Board",
  previousPercentage: "Previous Exam Percentage",
  studentEmail: "Student Email",
  studentPhone: "Student Phone",
  parentName: "Parent / Guardian Name",
  parentPhone: "Parent / Guardian Phone",
  address: "Address",
  city: "City",
  rollNumber: "Roll Number",
  resultMarks: "Total Marks Obtained",
  resultStatus: "Result Status",
  resultPublished: "Result Published",
  guardianConsent: "Guardian Consent",
  emailSent: "Admit Card Email Sent",
  emailSentAt: "Admit Card Email Sent At",
  status: "Registration Status",
  physicsMarks: "Physics Marks", physicsMaxMarks: "Physics Maximum Marks", physicsGrade: "Physics Grade",
  chemistryMarks: "Chemistry Marks", chemistryMaxMarks: "Chemistry Maximum Marks", chemistryGrade: "Chemistry Grade",
  biologyMarks: "Biology Marks", biologyMaxMarks: "Biology Maximum Marks", biologyGrade: "Biology Grade",
  mathematicsMarks: "Mathematics Marks", mathematicsMaxMarks: "Mathematics Maximum Marks", mathematicsGrade: "Mathematics Grade",
  englishMarks: "English Marks", englishMaxMarks: "English Maximum Marks", englishGrade: "English Grade",
  mentalAbilityMarks: "Mental Ability Marks", mentalAbilityMaxMarks: "Mental Ability Maximum Marks", mentalAbilityGrade: "Mental Ability Grade",
  overallGrade: "Overall Grade",
  createdAt: "Registration Date",
  updatedAt: "Last Updated",
};

function csvCell(value: unknown) {
  let text = value == null ? "" : value instanceof Date ? value.toISOString() : String(value);
  // Prevent spreadsheet formula injection from user-entered text without
  // altering legitimate negative numeric values.
  if (typeof value === "string" && /^[\s]*[=+@\-]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function toCsv(rows: any[], fields: string[]) {
  const header = fields.map((field) => csvCell(exportFieldLabels[field])).join(",");
  const lines = rows.map((row) => fields.map((field) => csvCell(row[field])).join(","));
  return "\uFEFF" + [header, ...lines].join("\r\n");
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

    if (params.get("export") === "csv") {
      const requestedFields = (params.get("fields") || "")
        .split(",")
        .map((field) => field.trim())
        .filter(Boolean);
      const fields = [...new Set(requestedFields)].filter(
        (field) => Object.prototype.hasOwnProperty.call(exportFieldLabels, field)
      );

      if (fields.length === 0 || fields.length !== new Set(requestedFields).size) {
        return NextResponse.json(
          { success: false, message: "Select valid export fields." },
          { status: 400 }
        );
      }

      const registrations = await prisma.tSTSRegistration.findMany({
        where,
        orderBy: getOrderBy(sort),
      });
      const csv = toCsv(registrations, fields);
      const filename = `TSTS_Results_${new Date().toISOString().slice(0, 10)}.csv`;

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "no-store, max-age=0",
        },
      });
    }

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

  let publishedCount = 0;

  try {
    const body = await request.json();

    if (body.action !== "publish-all") {
      return NextResponse.json(
        { success: false, message: "Invalid action." },
        { status: 400 }
      );
    }

    const q = typeof body.q === "string" ? body.q.trim() : "";
    const fromDate = typeof body.fromDate === "string" ? body.fromDate : "";
    const toDate = typeof body.toDate === "string" ? body.toDate : "";

    if (fromDate && toDate && fromDate > toDate) {
      return NextResponse.json(
        { success: false, message: "From Date cannot be later than To Date." },
        { status: 400 }
      );
    }

    const where = buildWhere({ q, fromDate, toDate });

    // Fetch all matching candidates, not only the current page.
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
        { success: false, message: "No candidates match the current filters." },
        { status: 404 }
      );
    }

    const incompleteCandidates: {
      studentName: string;
      registrationNo: string;
      reasons: string[];
    }[] = [];

    const totals = new Map<string, number>();

    // Validate every candidate before updating anyone.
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

    // All-or-nothing validation: no records are published if any candidate
    // has incomplete marks, grades, overall grade, or result status.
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

    /*
     * Do not use prisma.$transaction() for bulk publishing.
     * Each student is updated independently, with at most 10 simultaneous
     * database writes. This avoids the interactive/array transaction timeout.
     */
    const failedCandidates: {
      studentName: string;
      registrationNo: string;
      id: string;
      error: string;
    }[] = [];

    for (
      let start = 0;
      start < candidates.length;
      start += PUBLISH_CONCURRENCY
    ) {
      const batch = candidates.slice(start, start + PUBLISH_CONCURRENCY);

      const results = await Promise.allSettled(
        batch.map((candidate) =>
          prisma.tSTSRegistration.update({
            where: { id: candidate.id },
            data: {
              resultPublished: true,
              resultMarks: totals.get(candidate.id)!,
            },
            select: { id: true },
          })
        )
      );

      results.forEach((result, index) => {
        const candidate = batch[index];

        if (result.status === "fulfilled") {
          publishedCount += 1;
        } else {
          const reason = result.reason;
          failedCandidates.push({
            id: candidate.id,
            studentName: candidate.studentName,
            registrationNo: candidate.registrationNo,
            error:
              reason instanceof Error
                ? reason.message
                : "Unknown database error.",
          });
        }
      });
    }

    if (failedCandidates.length > 0) {
      console.error("Some TSTS results could not be published:", failedCandidates);

      return NextResponse.json(
        {
          success: false,
          publishedCount,
          failedCount: failedCandidates.length,
          totalCandidates: candidates.length,
          failedCandidates,
          message:
            `${publishedCount} of ${candidates.length} results were published. ` +
            `${failedCandidates.length} could not be published. ` +
            "Please review the failed candidates and retry.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      publishedCount,
      totalCandidates: candidates.length,
      message: `Successfully published results for all ${publishedCount} matching candidates.`,
    });
  } catch (error) {
    console.error("TSTS publish-all failed:", error);

    return NextResponse.json(
      {
        success: false,
        publishedCount,
        message:
          publishedCount > 0
            ? `Publishing stopped because of a database error. ${publishedCount} results were already published. Please retry for the remaining candidates.`
            : error instanceof Error
              ? error.message
              : "Unable to publish all results.",
      },
      { status: 500 }
    );
  }
}
