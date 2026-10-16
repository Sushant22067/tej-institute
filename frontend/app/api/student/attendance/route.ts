import {
  requireStudent,
  errorResponse,
  prisma,
  NextResponse,
} from "../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await requireStudent();

    if ("response" in auth) {
      return auth.response;
    }

    const url = new URL(request.url);

    const month = Number(
      url.searchParams.get("month")
    );

    const year = Number(
      url.searchParams.get("year")
    );

    const where: {
      studentId: string;
      date?: {
        gte: Date;
        lt: Date;
      };
    } = {
      studentId: auth.profile.id,
    };

    if (
      Number.isInteger(month) &&
      month >= 1 &&
      month <= 12 &&
      Number.isInteger(year) &&
      year >= 2000 &&
      year <= 2200
    ) {
      where.date = {
        gte: new Date(year, month - 1, 1),
        lt: new Date(year, month, 1),
      };
    }

    const records = await prisma.attendance.findMany({
      where,
      orderBy: {
        date: "asc",
      },
    });

    const present = records.filter(
      (record) => record.present
    ).length;

    const total = records.length;

    return NextResponse.json({
      success: true,

      summary: {
        totalMarkedDays: total,
        present,
        absent: total - present,

        percentage: total
          ? Math.round((present / total) * 100)
          : null,
      },

      records: records.map((record) => ({
        id: record.id,
        date: record.date,
        present: record.present,

        status: record.present
          ? "PRESENT"
          : "ABSENT",

        remarks: record.remarks,
      })),
    });
  } catch (error) {
    return errorResponse(
      "Unable to load attendance.",
      error
    );
  }
}