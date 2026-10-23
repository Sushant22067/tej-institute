import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTSTSStaff } from "@/lib/tsts-auth";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: Context) {
  const auth = await requireTSTSStaff();
  if (auth.response) return auth.response;

  const { id } = await context.params;
  const registration = await prisma.tSTSRegistration.findUnique({ where: { id } });

  if (!registration) {
    return NextResponse.json({ success: false, message: "Registration not found." }, { status: 404 });
  }

  return NextResponse.json({ success: true, registration });
}

export async function PATCH(request: NextRequest, context: Context) {
  const auth = await requireTSTSStaff();
  if (auth.response) return auth.response;

  const { id } = await context.params;
  const body = await request.json();

  const existing = await prisma.tSTSRegistration.findUnique({ where: { id } });

  if (!existing) {
    return NextResponse.json({ success: false, message: "Registration not found." }, { status: 404 });
  }

  const allowedFields = [
    "studentName", "dateOfBirth", "gender", "currentClass",
    "schoolName", "schoolBoard", "previousPercentage",
    "studentEmail", "studentPhone", "parentName", "parentPhone",
    "address", "city", "status",
  ] as const;

  const data: Record<string, unknown> = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) data[field] = body[field];
  }

  if (typeof data.studentName === "string") {
    data.studentName = data.studentName.trim();
    if (!(data.studentName as string).length || (data.studentName as string).length > 100) {
      return NextResponse.json({ success: false, message: "Invalid student name." }, { status: 400 });
    }
  }

  if (typeof data.studentEmail === "string") {
    data.studentEmail = data.studentEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.studentEmail as string)) {
      return NextResponse.json({ success: false, message: "Invalid email address." }, { status: 400 });
    }
  }

  if (data.dateOfBirth !== undefined) {
    const dob = new Date(String(data.dateOfBirth));
    if (Number.isNaN(dob.getTime()) || dob > new Date()) {
      return NextResponse.json({ success: false, message: "Invalid date of birth." }, { status: 400 });
    }
    data.dateOfBirth = dob;
  }

  if (data.currentClass !== undefined &&
      !Array.from({ length: 10 }, (_, i) => String(i + 1)).includes(String(data.currentClass))) {
    return NextResponse.json({ success: false, message: "Invalid class." }, { status: 400 });
  }

  if (data.previousPercentage !== undefined && data.previousPercentage !== null && data.previousPercentage !== "") {
    const score = Number(data.previousPercentage);
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      return NextResponse.json({ success: false, message: "Invalid previous percentage." }, { status: 400 });
    }
    data.previousPercentage = score;
  } else if (data.previousPercentage === "") {
    data.previousPercentage = null;
  }

  if (data.status !== undefined &&
      !["REGISTERED", "APPROVED", "CANCELLED"].includes(String(data.status))) {
    return NextResponse.json({ success: false, message: "Invalid registration status." }, { status: 400 });
  }

  try {
    const registration = await prisma.tSTSRegistration.update({
      where: { id },
      data: data as Parameters<typeof prisma.tSTSRegistration.update>[0]["data"],
    });

    return NextResponse.json({ success: true, registration, message: "Registration updated." });
  } catch (error) {
    console.error("TSTS update failed:", error);
    return NextResponse.json({ success: false, message: "Unable to update registration." }, { status: 500 });
  }
}