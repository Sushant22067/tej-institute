import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTSTSStaff } from "@/lib/tsts-auth";
import * as XLSX from "xlsx";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const auth = await requireTSTSStaff();
  if (auth.response) return auth.response;

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, message: "Choose a CSV or Excel file." }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ success: false, message: "File must be 5 MB or smaller." }, { status: 413 });
    }

    const ext = file.name.toLowerCase().split(".").pop();
    if (!["csv", "xlsx", "xls"].includes(ext || "")) {
      return NextResponse.json({ success: false, message: "Upload a .csv, .xlsx, or .xls file." }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(bytes, { type: "buffer", cellDates: false });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!firstSheet) return NextResponse.json({ success: false, message: "The file has no worksheet." }, { status: 400 });

    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, { defval: "" });
    if (!rows.length || rows.length > 10000) {
      return NextResponse.json({ success: false, message: "The file must contain between 1 and 10,000 data rows." }, { status: 400 });
    }

    const normalized = (row: Record<string, unknown>) => {
      const result: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(row)) result[key.trim().toLowerCase().replace(/[\s_-]+/g, "")] = value;
      return result;
    };

    let updated = 0;
    const errors: string[] = [];

    for (let i = 0; i < rows.length; i++) {
      const row = normalized(rows[i]);
      const roll = String(row.rollnumber ?? "").trim();
      const registrationNo = String(row.registrationno ?? "").trim();
      const marksRaw = row.marks;
      const status = String(row.status ?? "").trim();
      const marks = marksRaw === "" || marksRaw === undefined ? NaN : Number(marksRaw);

      if ((!roll && !registrationNo) || !Number.isFinite(marks) || marks < 0 || marks > 100000 || !status || status.length > 80) {
        errors.push(`Row ${i + 2}: provide rollNumber or registrationNo, valid marks, and status.`);
        continue;
      }

      const where = roll ? { rollNumber: roll } : { registrationNo };
      const candidate = await prisma.tSTSRegistration.findFirst({ where, select: { id: true } });
      if (!candidate) {
        errors.push(`Row ${i + 2}: candidate not found (${roll || registrationNo}).`);
        continue;
      }

      await prisma.tSTSRegistration.update({
        where: { id: candidate.id },
        data: { resultMarks: marks, resultStatus: status, resultPublished: false },
      });
      updated++;
    }

    return NextResponse.json({
      success: errors.length === 0,
      message: `${updated} result(s) imported and saved as unpublished.`,
      updated,
      errors: errors.slice(0, 100),
      omittedErrors: Math.max(0, errors.length - 100),
    }, { status: errors.length ? 207 : 200 });
  } catch (error) {
    console.error("TSTS result import failed:", error);
    return NextResponse.json({ success: false, message: "Unable to import file. Check the file format and headers." }, { status: 500 });
  }
}
