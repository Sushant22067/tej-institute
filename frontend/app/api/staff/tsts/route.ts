
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTSTSStaff } from "@/lib/tsts-auth";

export const runtime = "nodejs";

function validDate(value: string | null): value is string {
  return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime());
}

function getDateRange(fromDate: string | null, toDate: string | null) {
  const createdAt: { gte?: Date; lt?: Date } = {};

  // Interpret selected dates in India Standard Time (UTC+05:30).
  if (validDate(fromDate)) {
    createdAt.gte = new Date(`${fromDate}T00:00:00+05:30`);
  }

  if (validDate(toDate)) {
    const nextDay = new Date(`${toDate}T00:00:00+05:30`);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    createdAt.lt = nextDay;
  }

  return createdAt;
}

export async function GET(request: NextRequest) {
  const auth = await requireTSTSStaff();
  if (auth.response) return auth.response;

  const params = request.nextUrl.searchParams;
  const search = params.get("q")?.trim() || "";
  const status = params.get("status") || "";
  const fromDate = params.get("fromDate");
  const toDate = params.get("toDate");
  const page = Math.max(1, Number(params.get("page")) || 1);
  const pageSize = 25;

  if (
    validDate(fromDate) &&
    validDate(toDate) &&
    fromDate > toDate
  ) {
    return NextResponse.json(
      { success: false, message: "From date cannot be after To date." },
      { status: 400 },
    );
  }

  try {
    const where = {
      ...(search
        ? {
            OR: [
              { studentName: { contains: search, mode: "insensitive" as const } },
              { registrationNo: { contains: search, mode: "insensitive" as const } },
              { rollNumber: { contains: search, mode: "insensitive" as const } },
              { studentEmail: { contains: search, mode: "insensitive" as const } },
              { studentPhone: { contains: search, mode: "insensitive" as const } },
              { schoolName: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
      ...(status === "REGISTERED" ? { status: "REGISTERED" } : {}),
      ...(status === "EMAIL_FAILED" ? { emailSent: false } : {}),
      ...(Object.keys(getDateRange(fromDate, toDate)).length
        ? { createdAt: getDateRange(fromDate, toDate) }
        : {}),
    };

    const [registrations, total] = await Promise.all([
      prisma.tSTSRegistration.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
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
    console.error("TSTS list failed:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load registrations." },
      { status: 500 },
    );
  }
}
