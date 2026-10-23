import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTSTSStaff } from "@/lib/tsts-auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const auth = await requireTSTSStaff();
  if (auth.response) return auth.response;

  const search = request.nextUrl.searchParams.get("q")?.trim() || "";
  const status = request.nextUrl.searchParams.get("status") || "";
  const page = Math.max(1, Number(request.nextUrl.searchParams.get("page")) || 1);
  const pageSize = 25;

  try {
    const where = {
      ...(search ? {
        OR: [
          { studentName: { contains: search, mode: "insensitive" as const } },
          { registrationNo: { contains: search, mode: "insensitive" as const } },
          { studentEmail: { contains: search, mode: "insensitive" as const } },
          { studentPhone: { contains: search } },
          { schoolName: { contains: search, mode: "insensitive" as const } },
        ],
      } : {}),
      ...(status === "REGISTERED" ? { status: "REGISTERED" } : {}),
      ...(status === "EMAIL_FAILED" ? { emailSent: false } : {}),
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