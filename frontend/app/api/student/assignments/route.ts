import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // 1. Verify the logged-in user
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Please log in to view your assignments.",
        },
        { status: 401 }
      );
    }

    if (user.role !== "STUDENT") {
      return NextResponse.json(
        {
          success: false,
          message: "Only students can access this endpoint.",
        },
        { status: 403 }
      );
    }

    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        {
          success: false,
          message: "Your account is inactive.",
        },
        { status: 403 }
      );
    }

    // 2. Find the student's profile
    const student = await prisma.studentProfile.findUnique({
      where: {
        userId: user.id,
      },
      select: {
        id: true,
      },
    });

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          message: "Student profile not found.",
          assignments: [],
        },
        { status: 404 }
      );
    }

    // 3. Fetch assignments belonging to this student
    const studentAssignments =
      await prisma.studentAssignment.findMany({
        where: {
          studentId: student.id,
        },
        select: {
          id: true,
          studentId: true,
          assignmentId: true,
          status: true,
          submittedAt: true,
          marks: true,
          remarks: true,
          createdAt: true,
          updatedAt: true,

          assignment: {
            select: {
              id: true,
              title: true,
              description: true,
              dueDate: true,
              subjectId: true,

              subject: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

    // 4. Normalize the response so the frontend can safely read it
    const assignments = studentAssignments.map((item) => ({
      id: item.id,
      studentId: item.studentId,
      assignmentId: item.assignmentId,
      status: item.status,
      submittedAt: item.submittedAt,
      marks: item.marks,
      remarks: item.remarks,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,

      // The relation may be null if the assignment was deleted
      assignment: item.assignment
        ? {
            id: item.assignment.id,
            title: item.assignment.title,
            description: item.assignment.description,
            dueDate: item.assignment.dueDate,
            subjectId: item.assignment.subjectId,
            subject: item.assignment.subject
              ? {
                  id: item.assignment.subject.id,
                  name: item.assignment.subject.name,
                  slug: item.assignment.subject.slug,
                }
              : null,
          }
        : null,
    }));

    return NextResponse.json(
      {
        success: true,
        assignments,
        total: assignments.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "GET /api/student/assignments error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load assignments. Please try again.",
        assignments: [],
      },
      { status: 500 }
    );
  }
}