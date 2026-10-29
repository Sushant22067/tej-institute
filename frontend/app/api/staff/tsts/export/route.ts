
import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";
import { requireTSTSStaff } from "@/lib/tsts-auth";

export const runtime = "nodejs";

function validDate(value: string | null): value is string {
  return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime());
}

export async function GET(request: NextRequest) {
  const auth = await requireTSTSStaff();
  if (auth.response) return auth.response;

  const params = request.nextUrl.searchParams;
  const search = params.get("q")?.trim() || "";
  const status = params.get("status") || "";
  const fromDate = params.get("fromDate");
  const toDate = params.get("toDate");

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
    const createdAt: { gte?: Date; lt?: Date } = {};

    if (validDate(fromDate)) {
      createdAt.gte = new Date(`${fromDate}T00:00:00+05:30`);
    }

    if (validDate(toDate)) {
      const nextDay = new Date(`${toDate}T00:00:00+05:30`);
      nextDay.setUTCDate(nextDay.getUTCDate() + 1);
      createdAt.lt = nextDay;
    }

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
      ...(Object.keys(createdAt).length ? { createdAt } : {}),
    };

    const registrations = await prisma.tSTSRegistration.findMany({
      where,
      orderBy: [{ createdAt: "asc" }, { studentName: "asc" }],
      select: {
        rollNumber: true,
        studentName: true,
        currentClass: true,
        studentPhone: true,
      },
    });

    const worksheet = XLSX.utils.aoa_to_sheet([
      ["Sr. No.", "Roll Number", "Student Name", "Standard", "Contact Number"],
      ...registrations.map((student, index) => [
        index + 1,
        student.rollNumber || "",
        student.studentName,
        student.currentClass,
        student.studentPhone,
      ]),
    ]);

    worksheet["!cols"] = [
      { wch: 10 },
      { wch: 18 },
      { wch: 30 },
      { wch: 14 },
      { wch: 20 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "TSTS Registrations");

    const file = XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
    });

    return new NextResponse(file, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition":
          'attachment; filename="TSTS-Registrations.xlsx"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("TSTS Excel export failed:", error);

    return NextResponse.json(
      { success: false, message: "Unable to export registrations." },
      { status: 500 },
    );
  }
}
