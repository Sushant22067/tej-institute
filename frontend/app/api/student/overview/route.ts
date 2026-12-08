import {
  requireStudent,
  errorResponse,
  prisma,
  NextResponse,
} from "@/app/api/student/_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function computePercentage(
  percentage: number | null,
  marks: number | null,
  totalMarks: number | null,
): number | null {
  if (typeof percentage === "number" && Number.isFinite(percentage)) {
    return Math.max(0, Math.min(100, percentage));
  }
  if (
    typeof marks === "number" &&
    Number.isFinite(marks) &&
    typeof totalMarks === "number" &&
    Number.isFinite(totalMarks) &&
    totalMarks > 0
  ) {
    return Math.max(0, Math.min(100, (marks / totalMarks) * 100));
  }
  return null;
}

export async function GET() {
  try {
    const auth = await requireStudent();

    if ("response" in auth) {
      return auth.response;
    }

    const { user, profile } = auth;

    const [
      results,
      pendingAssignments,
      attendancePresent,
      attendanceTotal,
      totalResults,
    ] = await Promise.all([
      prisma.result.findMany({
        where: { studentId: profile.id },
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          id: true,
          marks: true,
          totalMarks: true,
          percentage: true,
          rank: true,
          createdAt: true,
          test: {
            select: {
              title: true,
              subject: {
                select: { name: true },
              },
            },
          },
        },
      }),

      prisma.studentAssignment.count({
        where: {
          studentId: profile.id,
          status: "PENDING",
        },
      }),

      prisma.attendance.count({
        where: {
          studentId: profile.id,
          present: true,
        },
      }),

      prisma.attendance.count({
        where: {
          studentId: profile.id,
        },
      }),

      prisma.result.count({
        where: {
          studentId: profile.id,
        },
      }),
    ]);

    const normalizedResults = results.map((result) => ({
      ...result,
      computedPercentage: computePercentage(
        result.percentage,
        result.marks,
        result.totalMarks,
      ),
    }));

    const scores = normalizedResults
      .map((result) => result.computedPercentage)
      .filter((value): value is number => value !== null);

    const activeEnrollments = profile.enrollments.filter((enrollment) => {
      const status = (enrollment as { status?: string }).status;
      return !status || status === "ACTIVE";
    });

    const attendancePercentage = attendanceTotal
      ? Math.round((attendancePresent / attendanceTotal) * 100)
      : null;

    return NextResponse.json({
      success: true,

      student: {
        name: user.name,
        studentCode: profile.studentCode,
        accountStatus: user.status,
      },

      courses: activeEnrollments.map((enrollment) => ({
        enrollmentId: enrollment.id,
        batchId: enrollment.batch.id,
        batchName: enrollment.batch.name,
        courseId: enrollment.batch.course.id,
        courseName: enrollment.batch.course.name,
        description: enrollment.batch.course.description,
      })),

      stats: {
        enrolledCourses: activeEnrollments.length,
        testsRecorded: totalResults,
        averageScore: scores.length
          ? Math.round(
              scores.reduce((total, score) => total + score, 0) / scores.length,
            )
          : null,
        pendingAssignments,
        attendancePresent,
        attendanceTotal,
        attendancePercentage,
      },

      recentResults: normalizedResults.slice(0, 5).map((result) => ({
        id: result.id,
        testName: result.test?.title ?? "Test Result",
        subject: result.test?.subject?.name ?? null,
        marks: result.marks,
        totalMarks: result.totalMarks,
        percentage:
          result.computedPercentage !== null
            ? Math.round(result.computedPercentage)
            : null,
        rank: result.rank,
        date: result.createdAt,
      })),
    });
  } catch (error) {
    return errorResponse("Unable to load student overview.", error);
  }
}