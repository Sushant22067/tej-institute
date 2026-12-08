import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export { NextResponse, prisma };

export async function requireStudent() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      response: NextResponse.json(
        { success: false, error: "Unauthorized", message: "Unauthorized" },
        { status: 401 },
      ),
    };
  }

  if (user.role !== "STUDENT") {
    return {
      response: NextResponse.json(
        { success: false, error: "Forbidden", message: "Forbidden" },
        { status: 403 },
      ),
    };
  }

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: user.id },
    include: {
      enrollments: {
        orderBy: { id: "desc" },
        include: {
          batch: {
            include: { course: true },
          },
        },
      },
    },
  });

  if (!profile) {
    return {
      response: NextResponse.json(
        {
          success: false,
          error: "Student profile not found",
          message: "Student profile not found",
        },
        { status: 404 },
      ),
    };
  }

  const batchIds = profile.enrollments.map((enrollment) => enrollment.batchId);
  const courseIds = Array.from(
    new Set(profile.enrollments.map((enrollment) => enrollment.batch.courseId)),
  );

  return {
    user,
    profile,
    student: profile,
    batchIds,
    courseIds,
  };
}

export function errorResponse(
  first: unknown,
  second?: unknown,
  status = 500,
) {
  const fallback =
    typeof first === "string"
      ? first
      : typeof second === "string"
        ? second
        : "Request failed";
  const error = typeof first === "string" ? second : first;

  console.error("[api/student]", error ?? fallback);

  const message =
    typeof first === "string"
      ? first
      : error instanceof Error && error.message
        ? error.message
        : fallback;

  return NextResponse.json(
    { success: false, error: message, message },
    { status },
  );
}

type RawResult = Record<string, unknown> & {
  id: string;
  createdAt: Date;
};

function readNumber(
  record: Record<string, unknown>,
  keys: string[],
): number | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
  }
  return null;
}

function readString(
  record: Record<string, unknown>,
  keys: string[],
): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function extractPercentage(record: Record<string, unknown>): number | null {
  const pct = readNumber(record, ["percentage"]);
  if (pct !== null) return Math.max(0, Math.min(100, pct));

  const obtained = readNumber(record, ["score", "marks", "totalScore"]);
  const max = readNumber(record, ["maxMarks", "totalMarks", "outOf"]);
  if (obtained !== null && max !== null && max > 0) {
    return Math.max(0, Math.min(100, (obtained / max) * 100));
  }
  return null;
}

function formatResultBadge(record: Record<string, unknown>): string {
  const pct = extractPercentage(record);
  if (pct !== null) return `${Math.round(pct)}%`;

  const raw = readNumber(record, ["score", "marks", "totalScore"]);
  if (raw !== null) return `${raw}`;

  return "—";
}

export async function getStudentDashboardData(userId: string) {
  const profile = await prisma.studentProfile.findUnique({
    where: { userId },
    select: {
      id: true,
      studentCode: true,
      enrollments: {
        orderBy: { id: "desc" },
        select: {
          id: true,
          batch: {
            select: {
              id: true,
              name: true,
              course: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                },
              },
            },
          },
        },
      },
      results: {
        orderBy: { createdAt: "desc" },
        take: 12,
      },
      _count: {
        select: {
          results: true,
          enrollments: true,
        },
      },
    },
  });

  if (!profile) return null;

  const rawResults = profile.results as RawResult[];

  const comparableNewestFirst = rawResults
    .map((r) => ({
      id: r.id,
      name: readString(r, ["name", "testName", "title"]) ?? "Test Result",
      pct: extractPercentage(r),
      createdAt: r.createdAt,
    }))
    .filter((item): item is typeof item & { pct: number } => item.pct !== null);

  const averagePercentage = comparableNewestFirst.length
    ? Math.round(
        comparableNewestFirst.reduce((sum, item) => sum + item.pct, 0) /
          comparableNewestFirst.length,
      )
    : null;

  const trendBars = comparableNewestFirst
    .slice(0, 8)
    .reverse()
    .map((item) => ({
      id: item.id,
      name: item.name,
      pct: Math.round(item.pct),
    }));

  const recentResults = rawResults.slice(0, 4).map((r) => ({
    id: r.id,
    name: readString(r, ["name", "testName", "title"]) ?? "Test Result",
    score: formatResultBadge(r),
    date: new Date(r.createdAt).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
  }));

  return {
    studentCode: profile.studentCode,
    enrollments: profile.enrollments,
    enrollmentCount: profile._count.enrollments,
    resultCount: profile._count.results,
    averagePercentage,
    trendBars,
    recentResults,
  };
}

export async function getStudentExamsPageData(userId: string) {
  const profile = await prisma.studentProfile.findUnique({
    where: { userId },
    select: {
      studentCode: true,
      enrollments: {
        orderBy: { id: "desc" },
        select: {
          batch: {
            select: {
              name: true,
              course: { select: { name: true } },
            },
          },
        },
      },
      results: {
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });

  if (!profile) return null;

  const completedTests = (profile.results as RawResult[]).map((r) => ({
    id: r.id,
    title: readString(r, ["name", "testName", "title"]) ?? "Recorded Test",
    subject: readString(r, ["subject", "courseName"]) ?? "General",
    duration: readString(r, ["duration"]) ?? null,
    date: new Date(r.createdAt).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    score: formatResultBadge(r),
  }));

  return {
    studentCode: profile.studentCode,
    activeBatch: profile.enrollments[0]?.batch.name ?? null,
    activeCourse: profile.enrollments[0]?.batch.course.name ?? null,
    completedTests,
  };
}

export async function getStudentProfilePageData(userId: string) {
  return prisma.studentProfile.findUnique({
    where: { userId },
    select: {
      id: true,
      studentCode: true,
      dateOfBirth: true,
      gender: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          mobile: true,
          city: true,
          className: true,
          examGoal: true,
          status: true,
        },
      },
      centre: {
        select: {
          id: true,
          name: true,
          city: true,
          address: true,
          phone: true,
        },
      },
      enrollments: {
        where: { status: "ACTIVE" },
        orderBy: { joinedAt: "desc" },
        select: {
          id: true,
          status: true,
          joinedAt: true,
          batch: {
            select: {
              id: true,
              name: true,
              course: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      },
    },
  });
}