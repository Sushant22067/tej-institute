import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  hashPassword,
  isValidPassword,
} from "@/lib/password";

export const runtime = "nodejs";

const GENDERS = new Set(["MALE", "FEMALE", "OTHER"]);
const BLOOD_GROUPS = new Set(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]);
const BOARDS = new Set(["CBSE", "HSC", "SSC", "ICSE", "OTHER"]);
const STREAMS = new Set(["PCM", "PCB", "PCMB", "FOUNDATION", "OTHER"]);
const MEDIUMS = new Set(["ENGLISH", "SEMI_ENGLISH", "MARATHI", "HINDI"]);

function isStaff(role: string) {
  return role === "FACULTY" || role === "ADMIN";
}

function clean(value: unknown) {
  return String(value ?? "").trim();
}

function cleanPhone(value: unknown) {
  return clean(value).replace(/\s+/g, "");
}

function createStudentCode() {
  const year = new Date().getFullYear();
  const random = Math.floor(100000 + Math.random() * 900000);
  return `TEJ${year}-${random}`;
}

type ParsedDetails = {
  city: string;
  className: string;
  examGoal: string;
  gender: string;
  dateOfBirth: string;
  parsedDob: Date | null;
  centreId: string;

  bloodGroup: string;
  alternateMobile: string;
  address: string;
  state: string;
  pincode: string;

  board: string;
  stream: string;
  schoolName: string;
  medium: string;
  previousScore: string;

  fatherName: string;
  fatherMobile: string;
  fatherOccupation: string;
  motherName: string;
  motherMobile: string;
  guardianName: string;
  guardianRelation: string;
  guardianMobile: string;
  parentEmail: string;
};

function parseAndValidateDetails(
  body: Record<string, unknown>
): { data: ParsedDetails } | { error: string } {
  const city = clean(body.city);
  const className = clean(body.className);
  const examGoal = clean(body.examGoal);
  const gender = clean(body.gender);
  const dateOfBirth = clean(body.dateOfBirth);
  const centreId = clean(body.centreId);

  const bloodGroup = clean(body.bloodGroup);
  const alternateMobile = cleanPhone(body.alternateMobile);
  const address = clean(body.address);
  const state = clean(body.state);
  const pincode = clean(body.pincode);

  const board = clean(body.board);
  const stream = clean(body.stream);
  const schoolName = clean(body.schoolName);
  const medium = clean(body.medium);
  const previousScore = clean(body.previousScore);

  const fatherName = clean(body.fatherName);
  const fatherMobile = cleanPhone(body.fatherMobile);
  const fatherOccupation = clean(body.fatherOccupation);
  const motherName = clean(body.motherName);
  const motherMobile = cleanPhone(body.motherMobile);
  const guardianName = clean(body.guardianName);
  const guardianRelation = clean(body.guardianRelation);
  const guardianMobile = cleanPhone(body.guardianMobile);
  const parentEmail = clean(body.parentEmail).toLowerCase();

  if (gender && !GENDERS.has(gender)) {
    return { error: "Invalid gender." };
  }

  if (bloodGroup && !BLOOD_GROUPS.has(bloodGroup)) {
    return { error: "Invalid blood group." };
  }

  if (board && !BOARDS.has(board)) {
    return { error: "Invalid board." };
  }

  if (stream && !STREAMS.has(stream)) {
    return { error: "Invalid stream." };
  }

  if (medium && !MEDIUMS.has(medium)) {
    return { error: "Invalid medium." };
  }

  const optionalPhones: [string, string][] = [
    ["alternate mobile", alternateMobile],
    ["father mobile", fatherMobile],
    ["mother mobile", motherMobile],
    ["guardian mobile", guardianMobile],
  ];

  for (const [label, value] of optionalPhones) {
    if (value && !/^[0-9]{10,15}$/.test(value)) {
      return { error: `Enter a valid ${label} number.` };
    }
  }

  if (pincode && !/^[0-9]{6}$/.test(pincode)) {
    return { error: "Enter a valid 6-digit PIN code." };
  }

  if (parentEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parentEmail)) {
    return { error: "Enter a valid parent email address." };
  }

  let parsedDob: Date | null = null;

  if (dateOfBirth) {
    parsedDob = new Date(`${dateOfBirth}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedDob.getTime()) ||
      parsedDob.toISOString().slice(0, 10) !== dateOfBirth
    ) {
      return { error: "Invalid date of birth." };
    }

    if (parsedDob > new Date()) {
      return { error: "Date of birth cannot be in the future." };
    }
  }

  return {
    data: {
      city,
      className,
      examGoal,
      gender,
      dateOfBirth,
      parsedDob,
      centreId,
      bloodGroup,
      alternateMobile,
      address,
      state,
      pincode,
      board,
      stream,
      schoolName,
      medium,
      previousScore,
      fatherName,
      fatherMobile,
      fatherOccupation,
      motherName,
      motherMobile,
      guardianName,
      guardianRelation,
      guardianMobile,
      parentEmail,
    },
  };
}

function profileDetailsData(details: ParsedDetails) {
  return {
    gender: details.gender || null,
    dateOfBirth: details.parsedDob,
    centreId: details.centreId || null,

    bloodGroup: details.bloodGroup || null,
    alternateMobile: details.alternateMobile || null,
    address: details.address || null,
    state: details.state || null,
    pincode: details.pincode || null,

    board: details.board || null,
    stream: details.stream || null,
    schoolName: details.schoolName || null,
    medium: details.medium || null,
    previousScore: details.previousScore || null,

    fatherName: details.fatherName || null,
    fatherMobile: details.fatherMobile || null,
    fatherOccupation: details.fatherOccupation || null,
    motherName: details.motherName || null,
    motherMobile: details.motherMobile || null,
    guardianName: details.guardianName || null,
    guardianRelation: details.guardianRelation || null,
    guardianMobile: details.guardianMobile || null,
    parentEmail: details.parentEmail || null,
  };
}

/**
 * GET
 * Staff student list + active courses + active batches.
 */
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (!isStaff(user.role)) {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403 }
      );
    }

    const [students, courses, batches] = await Promise.all([
      prisma.studentProfile.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              mobile: true,
              email: true,
              status: true,
              city: true,
              className: true,
              examGoal: true,
              createdAt: true,
            },
          },
          centre: {
            select: {
              id: true,
              name: true,
              city: true,
            },
          },
          enrollments: {
            where: { status: "ACTIVE" },
            include: {
              batch: {
                include: {
                  course: {
                    select: {
                      id: true,
                      name: true,
                      slug: true,
                    },
                  },
                },
              },
            },
          },
        },
      }),

      prisma.course.findMany({
        where: { active: true },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
        },
      }),

      prisma.batch.findMany({
        where: { active: true },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          courseId: true,
          startDate: true,
          endDate: true,
          course: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      students,
      courses,
      batches,
    });
  } catch (error) {
    console.error("GET staff students error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load students." },
      { status: 500 }
    );
  }
}

/**
 * POST
 * Create student account + profile + enrollment.
 */
export async function POST(request: Request) {
  try {
    const staff = await getCurrentUser();

    if (!staff) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (!isStaff(staff.role)) {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;

    const name = clean(body.name);
    const mobile = cleanPhone(body.mobile);
    const email = clean(body.email).toLowerCase();
    const password = String(body.password ?? "");
    const batchId = clean(body.batchId);

    if (!name) {
      return NextResponse.json(
        { success: false, message: "Student name is required." },
        { status: 400 }
      );
    }

    if (!mobile) {
      return NextResponse.json(
        { success: false, message: "Mobile number is required." },
        { status: 400 }
      );
    }

    if (!/^[0-9]{10,15}$/.test(mobile)) {
      return NextResponse.json(
        { success: false, message: "Enter a valid mobile number." },
        { status: 400 }
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (!password) {
      return NextResponse.json(
        { success: false, message: "Student password is required." },
        { status: 400 }
      );
    }

    if (!isValidPassword(password)) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be between 8 and 128 characters.",
        },
        { status: 400 }
      );
    }

    if (!batchId) {
      return NextResponse.json(
        { success: false, message: "Batch is required." },
        { status: 400 }
      );
    }

    const parsedDetails = parseAndValidateDetails(body);
    if ("error" in parsedDetails) {
      return NextResponse.json(
        { success: false, message: parsedDetails.error },
        { status: 400 }
      );
    }

    const details = parsedDetails.data;

    const batch = await prisma.batch.findUnique({
      where: { id: batchId },
      include: { course: true },
    });

    if (!batch || !batch.active) {
      return NextResponse.json(
        {
          success: false,
          message: "Selected batch was not found or is inactive.",
        },
        { status: 404 }
      );
    }

    if (details.centreId) {
      const centre = await prisma.centre.findUnique({
        where: { id: details.centreId },
      });

      if (!centre || !centre.active) {
        return NextResponse.json(
          {
            success: false,
            message: "Selected centre was not found or is inactive.",
          },
          { status: 404 }
        );
      }
    }

    const existingUser = await prisma.user.findUnique({
      where: { mobile },
      include: { studentProfile: true },
    });

    if (existingUser) {
      if (existingUser.role !== "STUDENT") {
        return NextResponse.json(
          {
            success: false,
            message:
              "This mobile number already belongs to another TEJ account.",
          },
          { status: 409 }
        );
      }

      if (!existingUser.studentProfile) {
        return NextResponse.json(
          {
            success: false,
            message:
              "A student account exists but its student profile is missing.",
          },
          { status: 409 }
        );
      }

      const alreadyEnrolled = await prisma.enrollment.findUnique({
        where: {
          studentId_batchId: {
            studentId: existingUser.studentProfile.id,
            batchId,
          },
        },
      });

      if (alreadyEnrolled) {
        return NextResponse.json(
          {
            success: false,
            message:
              "This student is already enrolled in the selected batch.",
          },
          { status: 409 }
        );
      }

      const enrollment = await prisma.enrollment.create({
        data: {
          studentId: existingUser.studentProfile.id,
          batchId,
          status: "ACTIVE",
        },
        include: {
          batch: {
            include: { course: true },
          },
        },
      });

      return NextResponse.json({
        success: true,
        existingStudent: true,
        message: "Student enrolled successfully.",
        student: {
          id: existingUser.studentProfile.id,
          userId: existingUser.id,
          name: existingUser.name,
          mobile: existingUser.mobile,
          email: existingUser.email,
          studentCode: existingUser.studentProfile.studentCode,
        },
        enrollment,
      });
    }

    if (email) {
      const existingEmail = await prisma.user.findUnique({
        where: { email },
      });

      if (existingEmail) {
        return NextResponse.json(
          {
            success: false,
            message: "This email address is already registered.",
          },
          { status: 409 }
        );
      }
    }

    let studentCode = createStudentCode();

    while (await prisma.studentProfile.findUnique({ where: { studentCode } })) {
      studentCode = createStudentCode();
    }

    const passwordHash = await hashPassword(password);

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          mobile,
          email: email || null,
          passwordHash,
          role: "STUDENT",
          status: "ACTIVE",
          city: details.city || null,
          className: details.className || null,
          examGoal: details.examGoal || null,
        },
      });

      const profile = await tx.studentProfile.create({
        data: {
          userId: user.id,
          studentCode,
          ...profileDetailsData(details),
        },
      });

      const enrollment = await tx.enrollment.create({
        data: {
          studentId: profile.id,
          batchId,
          status: "ACTIVE",
        },
        include: {
          batch: {
            include: { course: true },
          },
        },
      });

      return { user, profile, enrollment };
    });

    return NextResponse.json(
      {
        success: true,
        existingStudent: false,
        message: "Student account created and enrolled successfully.",
        student: {
          id: result.profile.id,
          userId: result.user.id,
          name: result.user.name,
          mobile: result.user.mobile,
          email: result.user.email,
          studentCode: result.profile.studentCode,
          course: result.enrollment.batch.course.name,
          batch: result.enrollment.batch.name,
          initialPassword: password,
        },
        enrollment: result.enrollment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST staff student error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A student with this email or mobile number already exists.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to create student.",
      },
      { status: 500 }
    );
  }
}

/**
 * PATCH: edit a student's User and StudentProfile details.
 * Accepts StudentProfile.id as studentId.
 */
export async function PATCH(request: Request) {
  try {
    const staff = await getCurrentUser();

    if (!staff) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (!isStaff(staff.role)) {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const studentId = clean(body.studentId);
    const name = clean(body.name);
    const mobile = cleanPhone(body.mobile);
    const email = clean(body.email).toLowerCase();

    if (!studentId || !name) {
      return NextResponse.json(
        { success: false, message: "Student ID and name are required." },
        { status: 400 }
      );
    }

    if (!/^[0-9]{10,15}$/.test(mobile)) {
      return NextResponse.json(
        { success: false, message: "Enter a valid mobile number." },
        { status: 400 }
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Enter a valid email address." },
        { status: 400 }
      );
    }

    const parsedDetails = parseAndValidateDetails(body);
    if ("error" in parsedDetails) {
      return NextResponse.json(
        { success: false, message: parsedDetails.error },
        { status: 400 }
      );
    }

    const details = parsedDetails.data;

    const student = await prisma.studentProfile.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        userId: true,
        user: { select: { role: true } },
      },
    });

    if (!student || student.user.role !== "STUDENT") {
      return NextResponse.json(
        { success: false, message: "Student not found." },
        { status: 404 }
      );
    }

    const duplicate = await prisma.user.findFirst({
      where: {
        id: { not: student.userId },
        OR: [{ mobile }, { email }],
      },
      select: { mobile: true, email: true },
    });

    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          message:
            duplicate.mobile === mobile
              ? "This mobile number is already registered."
              : "This email address is already registered.",
        },
        { status: 409 }
      );
    }

    if (details.centreId) {
      const centre = await prisma.centre.findFirst({
        where: { id: details.centreId, active: true },
        select: { id: true },
      });

      if (!centre) {
        return NextResponse.json(
          {
            success: false,
            message: "Selected centre was not found or is inactive.",
          },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: student.userId },
        data: {
          name,
          mobile,
          email,
          city: details.city || null,
          className: details.className || null,
          examGoal: details.examGoal || null,
        },
      });

      const updatedProfile = await tx.studentProfile.update({
        where: { id: studentId },
        data: profileDetailsData(details),
      });

      return {
        ...updatedProfile,
        name: updatedUser.name,
        mobile: updatedUser.mobile,
        email: updatedUser.email,
        status: updatedUser.status,
        city: updatedUser.city,
        className: updatedUser.className,
        examGoal: updatedUser.examGoal,
      };
    });

    return NextResponse.json({
      success: true,
      message: "Student updated successfully.",
      student: updated,
    });
  } catch (error) {
    console.error("PATCH staff student error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This mobile number or email is already registered.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to update student." },
      { status: 500 }
    );
  }
}

/**
 * DELETE: deactivate the account instead of erasing academic history.
 * Existing sessions are removed so the student must authenticate again.
 */
export async function DELETE(request: Request) {
  try {
    const staff = await getCurrentUser();

    if (!staff) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (!isStaff(staff.role)) {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const studentId = clean(searchParams.get("studentId"));

    if (!studentId) {
      return NextResponse.json(
        { success: false, message: "Student ID is required." },
        { status: 400 }
      );
    }

    const student = await prisma.studentProfile.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        userId: true,
        user: { select: { role: true, status: true } },
      },
    });

    if (!student || student.user.role !== "STUDENT") {
      return NextResponse.json(
        { success: false, message: "Student not found." },
        { status: 404 }
      );
    }

    if (student.user.status === "INACTIVE") {
      return NextResponse.json({
        success: true,
        message: "Student is already deactivated.",
      });
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: student.userId },
        data: { status: "INACTIVE" },
      }),
      prisma.session.deleteMany({
        where: { userId: student.userId },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Student deactivated. Academic records have been preserved.",
    });
  } catch (error) {
    console.error("DELETE staff student error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to deactivate student." },
      { status: 500 }
    );
  }
}