import { redirect } from "next/navigation";

import StudentShell from "@/components/student/StudentShell";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "STUDENT") {
    if (user.role === "FACULTY" || user.role === "ADMIN") {
      redirect("/staff");
    }

    redirect("/");
  }

  const studentProfile = await prisma.studentProfile.findUnique({
    where: {
      userId: user.id,
    },
    select: {
      studentCode: true,
    },
  });

  return (
    <StudentShell
      studentName={user.name}
      studentCode={studentProfile?.studentCode ?? null}
      className={user.className}
      examGoal={user.examGoal}
    >
      {children}
    </StudentShell>
  );
}