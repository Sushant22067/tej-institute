import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  hashPassword,
  isValidPassword,
} from "@/lib/password";

export const runtime = "nodejs";

function isStaff(role: string) {
  return role === "FACULTY" || role === "ADMIN";
}

function clean(value: unknown) {
  return String(value ?? "").trim();
}

function createStudentCode() {
  const year = new Date().getFullYear();
  const random = Math.floor(
    100000 + Math.random() * 900000
  );

  return `TEJ${year}-${random}`;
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
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    if (!isStaff(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Staff access required.",
        },
        { status: 403 }
      );
    }

    const [students, courses, batches] =
      await Promise.all([
        prisma.studentProfile.findMany({
          orderBy: {
            createdAt: "desc",
          },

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
              where: {
                status: "ACTIVE",
              },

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
          where: {
            active: true,
          },

          orderBy: {
            name: "asc",
          },

          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
          },
        }),

        prisma.batch.findMany({
          where: {
            active: true,
          },

          orderBy: {
            name: "asc",
          },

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
    console.error(
      "GET staff students error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load students.",
      },
      { status: 500 }
    );
  }
}

/**
 * POST
 *
 * Create student account + profile + enrollment.
 *
 * Required:
 * - name
 * - mobile
 * - password
 * - batchId
 */
export async function POST(
  request: Request
) {
  try {
    const staff = await getCurrentUser();

    if (!staff) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    if (!isStaff(staff.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Staff access required.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();

    const name = clean(body.name);

    const mobile = clean(body.mobile).replace(
      /\s+/g,
      ""
    );

    const email = clean(body.email).toLowerCase();

    const password = String(
      body.password ?? ""
    );

    const city = clean(body.city);
    const className = clean(body.className);
    const examGoal = clean(body.examGoal);
    const gender = clean(body.gender);
    const dateOfBirth = clean(
      body.dateOfBirth
    );
    const centreId = clean(body.centreId);
    const batchId = clean(body.batchId);

    /*
     * -------------------------
     * VALIDATION
     * -------------------------
     */

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Student name is required.",
        },
        { status: 400 }
      );
    }

    if (!mobile) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Mobile number is required.",
        },
        { status: 400 }
      );
    }

    if (!/^[0-9]{10,15}$/.test(mobile)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Enter a valid mobile number.",
        },
        { status: 400 }
      );
    }

    if (!password) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Student password is required.",
        },
        { status: 400 }
      );
    }

    if (!isValidPassword(password)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password must be between 8 and 128 characters.",
        },
        { status: 400 }
      );
    }

    if (!batchId) {
      return NextResponse.json(
        {
          success: false,
          message: "Batch is required.",
        },
        { status: 400 }
      );
    }

    if (dateOfBirth) {
      const parsed =
        new Date(dateOfBirth);

      if (
        Number.isNaN(
          parsed.getTime()
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid date of birth.",
          },
          { status: 400 }
        );
      }
    }

    /*
     * -------------------------
     * VERIFY BATCH
     * -------------------------
     */

    const batch =
      await prisma.batch.findUnique({
        where: {
          id: batchId,
        },

        include: {
          course: true,
        },
      });

    if (!batch || !batch.active) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Selected batch was not found or is inactive.",
        },
        { status: 404 }
      );
    }

    /*
     * -------------------------
     * VERIFY CENTRE
     * -------------------------
     */

    if (centreId) {
      const centre =
        await prisma.centre.findUnique({
          where: {
            id: centreId,
          },
        });

      if (
        !centre ||
        !centre.active
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Selected centre was not found or is inactive.",
          },
          { status: 404 }
        );
      }
    }

    /*
     * -------------------------
     * CHECK EXISTING MOBILE
     * -------------------------
     */

    const existingUser =
      await prisma.user.findUnique({
        where: {
          mobile,
        },

        include: {
          studentProfile: true,
        },
      });

    /*
     * -------------------------
     * EXISTING STUDENT
     * -------------------------
     *
     * If student already exists,
     * don't create another account.
     *
     * We DO NOT overwrite their
     * existing password here.
     */

    if (existingUser) {
      if (
        existingUser.role !==
        "STUDENT"
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "This mobile number already belongs to another TEJ account.",
          },
          { status: 409 }
        );
      }

      if (
        !existingUser.studentProfile
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "A student account exists but its student profile is missing.",
          },
          { status: 409 }
        );
      }

      const alreadyEnrolled =
        await prisma.enrollment.findUnique(
          {
            where: {
              studentId_batchId: {
                studentId:
                  existingUser
                    .studentProfile
                    .id,
                batchId,
              },
            },
          }
        );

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

      const enrollment =
        await prisma.enrollment.create({
          data: {
            studentId:
              existingUser
                .studentProfile
                .id,

            batchId,

            status: "ACTIVE",
          },

          include: {
            batch: {
              include: {
                course: true,
              },
            },
          },
        });

      return NextResponse.json({
        success: true,
        existingStudent: true,

        message:
          "Student enrolled successfully.",

        student: {
          id: existingUser
            .studentProfile.id,

          userId: existingUser.id,

          name: existingUser.name,

          mobile:
            existingUser.mobile,

          email:
            existingUser.email,

          studentCode:
            existingUser
              .studentProfile
              .studentCode,
        },

        enrollment,
      });
    }

    /*
     * -------------------------
     * CHECK EMAIL
     * -------------------------
     */

    if (email) {
      const existingEmail =
        await prisma.user.findUnique({
          where: {
            email,
          },
        });

      if (existingEmail) {
        return NextResponse.json(
          {
            success: false,
            message:
              "This email address is already registered.",
          },
          { status: 409 }
        );
      }
    }

    /*
     * -------------------------
     * STUDENT CODE
     * -------------------------
     */

    let studentCode =
      createStudentCode();

    while (
      await prisma.studentProfile.findUnique(
        {
          where: {
            studentCode,
          },
        }
      )
    ) {
      studentCode =
        createStudentCode();
    }

    /*
     * -------------------------
     * HASH PASSWORD
     * -------------------------
     *
     * Plain password never goes
     * into the database.
     */

    const passwordHash =
      await hashPassword(
        password
      );

    /*
     * -------------------------
     * CREATE EVERYTHING
     * -------------------------
     */

    const result =
      await prisma.$transaction(
        async (tx) => {
          const user =
            await tx.user.create({
              data: {
                name,

                mobile,

                email:
                  email || null,

                passwordHash,

                role: "STUDENT",

                status: "ACTIVE",

                city:
                  city || null,

                className:
                  className || null,

                examGoal:
                  examGoal || null,
              },
            });

          const profile =
            await tx.studentProfile.create(
              {
                data: {
                  userId: user.id,

                  studentCode,

                  gender:
                    gender || null,

                  dateOfBirth:
                    dateOfBirth
                      ? new Date(
                          dateOfBirth
                        )
                      : null,

                  centreId:
                    centreId || null,
                },
              }
            );

          const enrollment =
            await tx.enrollment.create(
              {
                data: {
                  studentId:
                    profile.id,

                  batchId,

                  status: "ACTIVE",
                },

                include: {
                  batch: {
                    include: {
                      course: true,
                    },
                  },
                },
              }
            );

          return {
            user,
            profile,
            enrollment,
          };
        }
      );

    /*
     * -------------------------
     * RESPONSE
     * -------------------------
     *
     * Return the password once
     * so staff can give it to the
     * student.
     *
     * It is NOT stored in plaintext.
     */

    return NextResponse.json(
      {
        success: true,

        existingStudent: false,

        message:
          "Student account created and enrolled successfully.",

        student: {
          id: result.profile.id,

          userId: result.user.id,

          name: result.user.name,

          mobile:
            result.user.mobile,

          email:
            result.user.email,

          studentCode:
            result.profile
              .studentCode,

          course:
            result.enrollment
              .batch.course.name,

          batch:
            result.enrollment
              .batch.name,

          /*
           * This is returned only
           * immediately after creation
           * so staff can provide the
           * initial login credentials.
           */
          initialPassword:
            password,
        },

        enrollment:
          result.enrollment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "POST staff student error:",
      error
    );

    /*
     * Prisma unique constraint
     */
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string })
        .code === "P2002"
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

    const body = await request.json();
    const studentId = clean(body.studentId);
    const name = clean(body.name);
    const mobile = clean(body.mobile).replace(/\s+/g, "");
    const email = clean(body.email).toLowerCase();
    const city = clean(body.city);
    const className = clean(body.className);
    const examGoal = clean(body.examGoal);
    const gender = clean(body.gender);
    const dateOfBirth = clean(body.dateOfBirth);
    const centreId = clean(body.centreId);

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

    if (gender && !["MALE", "FEMALE", "OTHER"].includes(gender)) {
      return NextResponse.json(
        { success: false, message: "Invalid gender." },
        { status: 400 }
      );
    }

    let parsedDob: Date | null = null;

    if (dateOfBirth) {
      parsedDob = new Date(`${dateOfBirth}T00:00:00.000Z`);

      if (
        Number.isNaN(parsedDob.getTime()) ||
        parsedDob.toISOString().slice(0, 10) !== dateOfBirth
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid date of birth." },
          { status: 400 }
        );
      }

      if (parsedDob > new Date()) {
        return NextResponse.json(
          { success: false, message: "Date of birth cannot be in the future." },
          { status: 400 }
        );
      }
    }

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

    if (centreId) {
      const centre = await prisma.centre.findFirst({
        where: { id: centreId, active: true },
        select: { id: true },
      });

      if (!centre) {
        return NextResponse.json(
          { success: false, message: "Selected centre was not found or is inactive." },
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
          city: city || null,
          className: className || null,
          examGoal: examGoal || null,
        },
      });

      const updatedProfile = await tx.studentProfile.update({
        where: { id: studentId },
        data: {
          gender: gender || null,
          dateOfBirth: parsedDob,
          centreId: centreId || null,
        },
      });

      return {
        id: updatedProfile.id,
        studentCode: updatedProfile.studentCode,
        name: updatedUser.name,
        mobile: updatedUser.mobile,
        email: updatedUser.email,
        status: updatedUser.status,
        city: updatedUser.city,
        className: updatedUser.className,
        examGoal: updatedUser.examGoal,
        gender: updatedProfile.gender,
        dateOfBirth: updatedProfile.dateOfBirth,
        centreId: updatedProfile.centreId,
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
        { success: false, message: "This mobile number or email is already registered." },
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