import { redirect } from "next/navigation";

import StudentProfileHub, {
  HubPulseItem,
  HubTimelineItem,
} from "@/components/student/StudentProfileHub";
import { getCurrentUser } from "@/lib/auth";
import { getStudentDashboardData } from "../api/student/_lib";

export const dynamic = "force-dynamic";

function splitDateParts(rawDate: string) {
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return {
      year: String(new Date().getFullYear()),
      day: "—",
      month: rawDate,
    };
  }

  return {
    year: String(parsed.getFullYear()),
    day: String(parsed.getDate()).padStart(2, "0"),
    month: parsed.toLocaleString("en-IN", { month: "long" }),
  };
}

export default async function StudentDashboard() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect("/");

  const data = await getStudentDashboardData(user.id);

  if (!data) {
    return (
      <div className="m-4 max-w-2xl rounded-md border border-rose-200 bg-rose-50 p-6">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-700">
          TEJ Institute
        </p>
        <h1 className="mt-2 text-lg font-black text-rose-950">
          Student profile not found
        </h1>
        <p className="mt-1.5 text-sm leading-6 text-rose-800">
          Your student account exists, but the student profile is not linked
          correctly. Please contact the institute.
        </p>
      </div>
    );
  }

  const courses = data.enrollments.map((enrollment) => ({
    id: enrollment.batch.course.id,
    name: enrollment.batch.course.name,
    batchName: enrollment.batch.name,
    description: enrollment.batch.course.description ?? null,
  }));

  const currentBatch = courses[0]?.batchName ?? null;
  const currentYear = String(new Date().getFullYear());

  const pulseItems: HubPulseItem[] = [
    {
      id: "pulse-lecture",
      kind: "LECTURE",
      title: currentBatch ? `${currentBatch} classes` : "Today's timetable",
      meta: "Check room, subject, and timing",
      href: "/student/schedules",
    },
    {
      id: "pulse-assignment",
      kind: "ASSIGNMENT",
      title: "Assignment reminders",
      meta: "Review due tasks before class",
      href: "/student/assignments",
    },
    {
      id: "pulse-test",
      kind: "TEST",
      title: "Upcoming tests & CBT",
      meta:
        data.averagePercentage !== null
          ? `Current average ${data.averagePercentage}%`
          : "Open active practice papers",
      href: "/student/exams",
    },
  ];

  const timeline: HubTimelineItem[] = [
    ...data.recentResults.map((result, index) => {
      const parts = splitDateParts(result.date);
      const tones: HubTimelineItem["tone"][] = ["amber", "emerald", "blue"];

      return {
        id: `res-${result.id}`,
        year: parts.year,
        day: parts.day,
        month: parts.month,
        tone: tones[index % tones.length],
        kind: "RESULT" as const,
        primaryLabel: "Test",
        primaryValue: result.name,
        secondaryLabel: "Score",
        secondaryValue: result.score,
        href: "/student/results",
      };
    }),
    ...courses.map((course) => ({
      id: `course-${course.id}`,
      year: currentYear,
      day: "Active",
      month: "Batch",
      tone: "blue" as const,
      kind: "COURSE" as const,
      primaryLabel: "Course",
      primaryValue: course.name,
      secondaryLabel: "Batch",
      secondaryValue: course.batchName,
      href: `/student/courses/${course.id}`,
    })),
  ];

  return (
    <StudentProfileHub
      studentName={user.name?.trim() || "Student"}
      studentCode={data.studentCode ?? null}
      avatarUrl={
        "avatarUrl" in user && typeof user.avatarUrl === "string"
          ? user.avatarUrl
          : null
      }
      batchName={currentBatch}
      status={String(user.status ?? "ACTIVE")}
      averagePercentage={data.averagePercentage}
      enrollmentCount={data.enrollmentCount}
      resultCount={data.resultCount}
      pulseItems={pulseItems}
      courses={courses}
      results={data.recentResults}
      timeline={timeline}
    />
  );
}