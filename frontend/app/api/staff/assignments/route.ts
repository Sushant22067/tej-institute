
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireStaff() {
  const user = await getCurrentUser();

  if (!user || user.status !== "ACTIVE") {
    return {
      error: NextResponse.json(
        { success: false, message: "Please log in." },
        { status: 401 }
      ),
    };
  }

  if (!["ADMIN", "FACULTY"].includes(user.role)) {
    return {
      error: NextResponse.json(
        { success: false, message: "Access denied." },
        { status: 403 }
      ),
    };
  }

  return { user };
}

export async function GET() {
  try {
    const auth = await requireStaff();
    if (auth.error) return auth.error;

    const assignments = await prisma.studentAssignment.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        student: {
          include: {
            user: {
              select: { name: true, mobile: true },
            },
          },
        },
        assignment: {
          include: {
            subject: { select: { name: true } },
          },
        },
      },
    });

    return NextResponse.json({ success: true, assignments });
  } catch (error) {
    console.error("Staff assignments GET:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load assignments." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireStaff();
    if (auth.error) return auth.error;

    const body = await request.json();
    const title =
      typeof body.title === "string" ? body.title.trim() : "";
    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : null;
    const subjectId =
      typeof body.subjectId === "string" && body.subjectId
        ? body.subjectId
        : null;
    const dueDate =
      typeof body.dueDate === "string" && body.dueDate
        ? new Date(body.dueDate)
        : null;

    if (!title) {
      return NextResponse.json(
        { success: false, message: "Title is required." },
        { status: 400 }
      );
    }

    if (dueDate && Number.isNaN(dueDate.getTime())) {
      return NextResponse.json(
        { success: false, message: "Invalid due date." },
        { status: 400 }
      );
    }

    if (subjectId) {
      const subject = await prisma.subject.findUnique({
        where: { id: subjectId },
        select: { id: true },
      });

      if (!subject) {
        return NextResponse.json(
          { success: false, message: "Subject not found." },
          { status: 400 }
        );
      }
    }

    const assignment = await prisma.assignment.create({
      data: {
        title,
        description: description || null,
        subjectId,
        dueDate,
      },
      include: {
        subject: { select: { name: true } },
      },
    });

    // Create a submission record for each active student enrolled
    // in a batch belonging to the selected subject's course.
    // Without a subject, assign it to all active enrolled students.
    const enrollments = await prisma.enrollment.findMany({
      where: {
        status: "ACTIVE",
        student: {
          user: { status: "ACTIVE" },
        },
        ...(subjectId
          ? {
              batch: {
                course: {
                  subjects: { some: { id: subjectId } },
                },
              },
            }
          : {}),
      },
      select: { studentId: true },
      distinct: ["studentId"],
    });

    if (enrollments.length > 0) {
      await prisma.studentAssignment.createMany({
        data: enrollments.map((enrollment) => ({
          studentId: enrollment.studentId,
          assignmentId: assignment.id,
          status: "PENDING",
        })),
        skipDuplicates: true,
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Assignment created successfully.",
        assignment,
        assignedStudents: enrollments.length,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Staff assignments POST:", error);
    return NextResponse.json(
      { success: false, message: "Unable to create assignment." },
      { status: 500 }
    );
  }
}
