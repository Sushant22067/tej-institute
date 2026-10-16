import {
  requireStudent,
  errorResponse,
  prisma,
  NextResponse,
} from "../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
      attendance,
      totalResults,
    ] = await Promise.all([
      prisma.result.findMany({
        where: {
          studentId: profile.id,
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
        include: {
          test: {
            include: {
              subject: true,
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

      prisma.attendance.findMany({
        where: {
          studentId: profile.id,
        },
        select: {
          present: true,
        },
      }),

      prisma.result.count({
        where: {
          studentId: profile.id,
        },
      }),
    ]);

    const scores = results
      .map((result) => result.percentage)
      .filter(
        (value): value is number =>
          typeof value === "number" &&
          Number.isFinite(value)
      );

    return NextResponse.json({
      success: true,

      student: {
        name: user.name,
        studentCode: profile.studentCode,
        accountStatus: user.status,
      },

      courses: profile.enrollments.map(
        (enrollment) => ({
          enrollmentId: enrollment.id,
          batchId: enrollment.batch.id,
          batchName: enrollment.batch.name,
          courseId: enrollment.batch.course.id,
          courseName: enrollment.batch.course.name,
          description:
            enrollment.batch.course.description,
        })
      ),

      stats: {
        enrolledCourses:
          profile.enrollments.length,

        testsRecorded: totalResults,

        averageScore: scores.length
          ? Math.round(
              scores.reduce(
                (total, score) => total + score,
                0
              ) / scores.length
            )
          : null,

        pendingAssignments,

        attendancePresent:
          attendance.filter(
            (record) => record.present
          ).length,

        attendanceTotal: attendance.length,
      },

      recentResults: results.map((result) => ({
        id: result.id,
        testName: result.test.title,
        subject:
          result.test.subject?.name ?? null,
        marks: result.marks,
        totalMarks: result.totalMarks,
        percentage: result.percentage,
        rank: result.rank,
        date: result.createdAt,
      })),
    });
  } catch (error) {
    return errorResponse(
      "Unable to load student overview.",
      error
    );
  }
}
