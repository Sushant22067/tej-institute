import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTSTSStaff } from "@/lib/tsts-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireTSTSStaff();
  if (auth.response) return auth.response;

  const q = request.nextUrl.searchParams.get("q")?.trim() || "";
  const page = Math.max(1, Number(request.nextUrl.searchParams.get("page")) || 1);
  const pageSize = 50;

  try {
    const where = q ? {
      OR: [
        { studentName: { contains: q, mode: "insensitive" as const } },
        { rollNumber: { contains: q } },
        { registrationNo: { contains: q, mode: "insensitive" as const } },
        { studentEmail: { contains: q, mode: "insensitive" as const } },
      ],
    } : {};

    const [registrations, total] = await Promise.all([
      prisma.tSTSRegistration.findMany({
        where,
        orderBy: { studentName: "asc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true, studentName: true, rollNumber: true, registrationNo: true,
          studentEmail: true, dateOfBirth: true, currentClass: true,
          resultMarks: true, resultStatus: true, resultPublished: true,
        },
      }),
      prisma.tSTSRegistration.count({ where }),
    ]);

    return NextResponse.json({ success: true, registrations, total, page, pageSize });
  } catch (error) {
    console.error("TSTS result list failed:", error);
    return NextResponse.json({ success: false, message: "Unable to load results." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireTSTSStaff();
  if (auth.response) return auth.response;

  try {
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id : "";
    const marks = body.marks === null || body.marks === "" ? null : Number(body.marks);
    const status = typeof body.status === "string" ? body.status.trim() : "";
    const published = body.published === true;

    if (!id) return NextResponse.json({ success: false, message: "Candidate ID is required." }, { status: 400 });
    if (marks !== null && (!Number.isFinite(marks) || marks < 0 || marks > 100000)) {
      return NextResponse.json({ success: false, message: "Marks must be a valid non-negative number." }, { status: 400 });
    }
    if (status.length > 80) return NextResponse.json({ success: false, message: "Result status is too long." }, { status: 400 });
    if (published && (marks === null || !status)) {
      return NextResponse.json({ success: false, message: "Enter marks and result status before publishing." }, { status: 400 });
    }

    const exists = await prisma.tSTSRegistration.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return NextResponse.json({ success: false, message: "Candidate not found." }, { status: 404 });

    const updated = await prisma.tSTSRegistration.update({
      where: { id },
      data: { resultMarks: marks, resultStatus: status || null, resultPublished: published },
      select: { id: true, studentName: true, rollNumber: true, resultMarks: true, resultStatus: true, resultPublished: true },
    });

    return NextResponse.json({ success: true, registration: updated, message: published ? "Result published." : "Result saved as unpublished." });
  } catch (error) {
    console.error("TSTS result update failed:", error);
    return NextResponse.json({ success: false, message: "Unable to save result." }, { status: 500 });
  }
}
