
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTSTSStaff } from "@/lib/tsts-auth";
import { ensureTSTSRollNumber } from "@/lib/tsts-roll-number";

export const runtime = "nodejs";

type Context = {
  params: Promise<{ id: string }>;
};

function parseDate(value: unknown): Date | null {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  const dateText = value.trim();

  // Accept YYYY-MM-DD from HTML date inputs
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    return null;
  }

  const date = new Date(`${dateText}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== dateText
  ) {
    return null;
  }

  return date;
}

export async function GET(
  _request: NextRequest,
  context: Context
) {
  const auth = await requireTSTSStaff();

  if (auth.response) return auth.response;

  const { id } = await context.params;

  try {
    const registration = await ensureTSTSRollNumber(id);

    return NextResponse.json({
      success: true,
      registration,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Registration not found.",
      },
      { status: 404 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: Context
) {
  const auth = await requireTSTSStaff();

  if (auth.response) return auth.response;

  const { id } = await context.params;

  let body: Record<string, unknown>;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid request body.",
      },
      { status: 400 }
    );
  }

  const existing = await prisma.tSTSRegistration.findUnique({
    where: { id },
  });

  if (!existing) {
    return NextResponse.json(
      {
        success: false,
        message: "Registration not found.",
      },
      { status: 404 }
    );
  }

  // Only these fields can be updated through this endpoint.
  const allowedFields = [
    "studentName",
    "dateOfBirth",
    "examDate",
    "gender",
    "currentClass",
    "interestedStream",
    "interestedStreamOther",
    "schoolName",
    "schoolBoard",
    "previousPercentage",
    "studentEmail",
    "studentPhone",
    "parentName",
    "parentPhone",
    "address",
    "city",
    "status",
  ] as const;

  const data: Record<string, unknown> = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  // Student name validation
  if (typeof data.studentName === "string") {
    data.studentName = data.studentName.trim();

    if (
      !data.studentName ||
      data.studentName.length > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid student name.",
        },
        { status: 400 }
      );
    }
  }

  // Email validation
  if (typeof data.studentEmail === "string") {
    data.studentEmail = data.studentEmail.trim().toLowerCase();

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        data.studentEmail as string
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email address.",
        },
        { status: 400 }
      );
    }
  }

  // Date of birth validation
  if (data.dateOfBirth !== undefined) {
    const dob = parseDate(data.dateOfBirth);

    if (!dob || dob > new Date()) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid date of birth.",
        },
        { status: 400 }
      );
    }

    data.dateOfBirth = dob;
  }

  // Date of examination validation
  // An empty value or null clears the examination date.
  if (data.examDate !== undefined) {
    if (
      data.examDate === null ||
      data.examDate === ""
    ) {
      data.examDate = null;
    } else {
      const examDate = parseDate(data.examDate);

      if (!examDate) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid date of examination.",
          },
          { status: 400 }
        );
      }

      data.examDate = examDate;
    }
  }

  // Class validation
  if (
    data.currentClass !== undefined &&
    !Array.from(
      { length: 10 },
      (_, i) => String(i + 1)
    ).includes(String(data.currentClass))
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid class.",
      },
      { status: 400 }
    );
  }

  // Interested stream validation
  const allowedStreams = [
    "Science (PCM)",
    "Science (PCB)",
    "Commerce",
    "Arts",
    "Other",
  ];

  if (data.interestedStream !== undefined) {
    if (
      data.interestedStream !== null &&
      data.interestedStream !== "" &&
      !allowedStreams.includes(String(data.interestedStream))
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid interested stream.",
        },
        { status: 400 }
      );
    }

    if (
      data.interestedStream === null ||
      data.interestedStream === ""
    ) {
      data.interestedStream = null;
      data.interestedStreamOther = null;
    }
  }

  if (data.interestedStreamOther !== undefined) {
    if (typeof data.interestedStreamOther !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid other stream value.",
        },
        { status: 400 }
      );
    }

    data.interestedStreamOther = data.interestedStreamOther.trim();

    if (data.interestedStreamOther === "") {
      data.interestedStreamOther = null;
    }

    if (
      typeof data.interestedStreamOther === "string" &&
      data.interestedStreamOther.length > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Other stream must be 100 characters or fewer.",
        },
        { status: 400 }
      );
    }
  }

  if (data.interestedStream !== undefined) {
    if (data.interestedStream === "Other") {
      const otherStream =
        typeof data.interestedStreamOther === "string"
          ? data.interestedStreamOther
          : existing.interestedStreamOther ?? "";

      if (!otherStream.trim()) {
        return NextResponse.json(
          {
            success: false,
            message: "Please specify the other interested stream.",
          },
          { status: 400 }
        );
      }
      data.interestedStreamOther = otherStream.trim();
    } else if (data.interestedStream !== null) {
      data.interestedStreamOther = null;
    }
  }

  // Previous percentage validation
  if (
    data.previousPercentage !== undefined &&
    data.previousPercentage !== null &&
    data.previousPercentage !== ""
  ) {
    const score = Number(data.previousPercentage);

    if (
      !Number.isFinite(score) ||
      score < 0 ||
      score > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid previous percentage.",
        },
        { status: 400 }
      );
    }

    data.previousPercentage = score;
  } else if (data.previousPercentage === "") {
    data.previousPercentage = null;
  }

  // Registration status validation
  if (
    data.status !== undefined &&
    !["REGISTERED", "APPROVED", "CANCELLED"].includes(
      String(data.status)
    )
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid registration status.",
      },
      { status: 400 }
    );
  }

  try {
    const registration = await prisma.tSTSRegistration.update({
      where: { id },
      data: data as Parameters<
        typeof prisma.tSTSRegistration.update
      >[0]["data"],
    });

    return NextResponse.json({
      success: true,
      registration,
      message: "Registration updated.",
    });
  } catch (error) {
    console.error("TSTS update failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update registration.",
      },
      { status: 500 }
    );
  }
}
