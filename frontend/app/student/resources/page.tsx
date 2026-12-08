import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { StudentResourcesClient } from "./StudentResourcesClient";

export const dynamic = "force-dynamic";

export default async function StudentResourcesPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "STUDENT") {
    if (user.role === "ADMIN" || user.role === "FACULTY") {
      redirect("/staff");
    }
    if (user.role === "PARENT") {
      redirect("/parent");
    }
    redirect("/");
  }

  const student = await prisma.studentProfile.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });

  if (!student) {
    return (
      <div className="min-h-screen bg-[#f4f6fb] p-4 sm:p-6">
        <div className="mx-auto max-w-2xl rounded-md border border-rose-200 bg-rose-50 p-6">
          <h1 className="text-lg font-black text-rose-950">
            Student profile not found
          </h1>
          <p className="mt-1.5 text-sm text-rose-800">
            Your student account has not been configured correctly. Please
            contact TEJ Institute administration.
          </p>
        </div>
      </div>
    );
  }

  const enrollments = await prisma.enrollment.findMany({
    where: {
      studentId: student.id,
      status: "ACTIVE",
      batch: {
        active: true,
        course: { active: true },
      },
    },
    select: {
      batch: {
        select: {
          courseId: true,
        },
      },
    },
  });

  const courseIds = Array.from(
    new Set(enrollments.map((enrollment) => enrollment.batch.courseId)),
  );

  const rawResources = await prisma.resource.findMany({
    where: {
      active: true,
      OR: [
        {
          recipients: {
            some: { studentId: student.id },
          },
        },
        ...(courseIds.length > 0
          ? [
              {
                courseId: { in: courseIds },
                recipients: { none: {} },
              },
            ]
          : []),
      ],
    },
    orderBy: [
      { course: { name: "asc" } },
      { chapter: { subject: { name: "asc" } } },
      { chapter: { number: "asc" } },
      { createdAt: "desc" },
    ],
    select: {
      id: true,
      title: true,
      description: true,
      type: true,
      fileName: true,
      course: {
        select: {
          id: true,
          name: true,
        },
      },
      chapter: {
        select: {
          id: true,
          number: true,
          title: true,
          subject: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  const resources = rawResources.map((resource) => ({
    id: resource.id,
    title: resource.title,
    description: resource.description,
    type: resource.type,
    fileName: resource.fileName,
    courseId: resource.course.id,
    courseName: resource.course.name,
    subjectName: resource.chapter.subject.name,
    chapterNumber: resource.chapter.number,
    chapterTitle: resource.chapter.title,
  }));

  return <StudentResourcesClient resources={resources} />;
}