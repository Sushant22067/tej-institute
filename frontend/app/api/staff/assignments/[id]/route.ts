
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function authorize() {
  const user = await getCurrentUser();

  if (!user || user.status !== "ACTIVE") {
    return NextResponse.json(
      { success: false, message: "Please log in." },
      { status: 401 }
    );
  }

  if (!["ADMIN", "FACULTY"].includes(user.role)) {
    return NextResponse.json(
      { success: false, message: "Access denied." },
      { status: 403 }
    );
  }

  return null;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const denied = await authorize();
    if (denied) return denied;

    const { id } = await params;
    const body = await request.json();

    // Editing assignment details
    if (body.action === "edit-assignment") {
      const data: {
        title?: string;
        description?: string | null;
        subjectId?: string | null;
        dueDate?: Date | null;
      } = {};

      if (typeof body.title === "string") {
        const title = body.title.trim();
        if (!title) {
          return NextResponse.json(
            { success: false, message: "Title is required." },
            { status: 400 }
          );
        }
        data.title = title;
      }

      if (typeof body.description === "string" || body.description === null) {
        data.description =
          typeof body.description === "string"
            ? body.description.trim() || null
            : null;
      }

      if (typeof body.subjectId === "string" || body.subjectId === null) {
        if (body.subjectId) {
          const subject = await prisma.subject.findUnique({
            where: { id: body.subjectId },
            select: { id: true },
          });

          if (!subject) {
            return NextResponse.json(
              { success: false, message: "Subject not found." },
              { status: 400 }
            );
          }
        }
        data.subjectId = body.subjectId || null;
      }

      if (typeof body.dueDate === "string" || body.dueDate === null) {
        if (body.dueDate) {
          const dueDate = new Date(body.dueDate);
          if (Number.isNaN(dueDate.getTime())) {
            return NextResponse.json(
              { success: false, message: "Invalid due date." },
              { status: 400 }
            );
          }
          data.dueDate = dueDate;
        } else {
          data.dueDate = null;
        }
      }

      const assignment = await prisma.assignment.update({
        where: { id },
        data,
        include: { subject: { select: { name: true } } },
      });

      return NextResponse.json({ success: true, assignment });
    }

    // Evaluating one student's submission
    if (body.action === "evaluate") {
      const submissionId =
        typeof body.submissionId === "string" ? body.submissionId : "";

      const marks =
        body.marks === null || body.marks === ""
          ? null
          : Number(body.marks);

      if (
        !submissionId ||
        (marks !== null && (!Number.isFinite(marks) || marks < 0))
      ) {
        return NextResponse.json(
          { success: false, message: "Valid submission and marks are required." },
          { status: 400 }
        );
      }

      const submission = await prisma.studentAssignment.findFirst({
        where: { id: submissionId, assignmentId: id },
        select: { id: true },
      });

      if (!submission) {
        return NextResponse.json(
          { success: false, message: "Submission not found." },
          { status: 404 }
        );
      }

      const updated = await prisma.studentAssignment.update({
        where: { id: submissionId },
        data: {
          marks,
          remarks:
            typeof body.remarks === "string"
              ? body.remarks.trim() || null
              : null,
          status: "EVALUATED",
        },
      });

      return NextResponse.json({ success: true, submission: updated });
    }

    return NextResponse.json(
      { success: false, message: "Unknown action." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Staff assignment PATCH:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update assignment." },
      { status: 500 }
    );
  }
}
