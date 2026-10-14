import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const shortcuts = [
  { title: "Video Notes", description: "Watch lesson videos", href: "/student/video-notes", icon: "▶", tone: "bg-rose-50 text-rose-600" },
  { title: "PDF Notes", description: "Read study material", href: "/student/pdf-notes", icon: "▤", tone: "bg-blue-50 text-blue-600" },
  { title: "Assignments", description: "Check your tasks", href: "/student/assignments", icon: "✓", tone: "bg-emerald-50 text-emerald-600" },
  { title: "Exams & Tests", description: "Practice and review", href: "/student/exams", icon: "▣", tone: "bg-violet-50 text-violet-600" },
  { title: "Schedules", description: "Upcoming classes", href: "/student/schedules", icon: "▦", tone: "bg-amber-50 text-amber-600" },
  { title: "Attendance", description: "Track your presence", href: "/student/attendance", icon: "◷", tone: "bg-teal-50 text-teal-600" },
  { title: "Fees", description: "View fee details", href: "/student/fees", icon: "₹", tone: "bg-indigo-50 text-indigo-600" },
  { title: "Announcements", description: "Institute updates", href: "/student/announcements", icon: "◉", tone: "bg-orange-50 text-orange-600" },
];

export default async function StudentDashboard() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect("/");

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: user.id },
    include: {
      enrollments: { include: { batch: { include: { course: true } } } },
      results: true,
    },
  });

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-rose-200 bg-rose-50 p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-600">TEJ Institute</p>
        <h1 className="mt-2 text-xl font-black text-rose-950">Student profile not found</h1>
        <p className="mt-2 text-sm leading-6 text-rose-800">Your student account exists, but the student profile is not linked correctly. Please contact the institute.</p>
      </div>
    );
  }

  const courses = profile.enrollments;
  const results = [...profile.results].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const scoreValues = results.map((result) => {
    const record = result as Record<string, unknown>;
    for (const value of [record.percentage, record.score, record.marks, record.totalScore]) {
      if (typeof value === "number" && Number.isFinite(value)) return value;
    }
    return null;
  }).filter((value): value is number => typeof value === "number");
  const averageScore = scoreValues.length ? Math.round(scoreValues.reduce((sum, value) => sum + value, 0) / scoreValues.length) : null;
  const currentEnrollment = courses[0] ?? null;
  const currentCourse = currentEnrollment?.batch.course ?? null;
  const currentBatch = currentEnrollment?.batch ?? null;
  const firstName = user.name?.trim().split(/\s+/)[0] || "Student";
  const recentResults = results.slice(0, 4).map((result) => {
    const record = result as Record<string, unknown>;
    const score = typeof record.percentage === "number" ? `${record.percentage}%` : typeof record.score === "number" ? `${record.score}` : typeof record.marks === "number" ? `${record.marks}` : "—";
    const name = typeof record.name === "string" ? record.name : typeof record.testName === "string" ? record.testName : "Test Result";
    return { id: result.id, name, score, date: new Date(result.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) };
  });

  return (
    <main className="mx-auto w-full max-w-7xl space-y-5 pb-8 sm:space-y-7">
      {/* Welcome header */}
      <section className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#075b9f] via-[#086bb7] to-[#5546d7] p-5 text-white shadow-lg shadow-blue-950/10 sm:rounded-[2rem] sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border-[28px] border-white/10 sm:h-64 sm:w-64" />
        <div className="pointer-events-none absolute bottom-[-4rem] right-24 h-36 w-36 rounded-full bg-white/5 blur-2xl" />
        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-blue-100">TEJ Institute · Student Portal</p>
            <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-4xl">Welcome back, {firstName} <span aria-hidden="true">👋</span></h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">Your learning, resources, and progress — all in one place.</p>
            <div className="mt-5 inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white/95 backdrop-blur">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-300" />
              <span className="truncate">Student ID: {profile.studentCode || "Not assigned"}</span>
            </div>
          </div>
          <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-2xl font-black sm:flex">T</div>
        </div>
      </section>

      {/* Snapshot cards */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-5">
          <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-slate-500 sm:text-sm">Average score</p><span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-50 text-sm text-violet-600">↗</span></div>
          <p className="mt-3 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{averageScore !== null ? `${averageScore}%` : "—"}</p>
          <p className="mt-1 text-[11px] text-slate-400 sm:text-xs">Across recorded results</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-5">
          <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-slate-500 sm:text-sm">My courses</p><span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-50 text-sm text-blue-600">▤</span></div>
          <p className="mt-3 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{courses.length}</p>
          <p className="mt-1 text-[11px] text-slate-400 sm:text-xs">Assigned to you</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-5">
          <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-slate-500 sm:text-sm">Tests completed</p><span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-50 text-sm text-emerald-600">✓</span></div>
          <p className="mt-3 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{results.length}</p>
          <p className="mt-1 text-[11px] text-slate-400 sm:text-xs">Results recorded</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-5">
          <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-slate-500 sm:text-sm">Account status</p><span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-50 text-sm text-teal-600">●</span></div>
          <p className="mt-3 truncate text-lg font-black tracking-tight text-slate-950 sm:text-2xl">{user.status}</p>
          <p className="mt-1 text-[11px] text-slate-400 sm:text-xs">Current account status</p>
        </div>
      </section>

      {/* Student feature shortcuts */}
      <section>
        <div className="mb-3 flex items-end justify-between gap-3 sm:mb-4">
          <div><h2 className="text-lg font-black tracking-tight text-slate-950 sm:text-xl">Learning hub</h2><p className="mt-1 text-xs text-slate-500 sm:text-sm">Everything you need for your studies.</p></div>
          <span className="hidden rounded-full bg-blue-50 px-3 py-1.5 text-[11px] font-bold text-[#075b9f] sm:inline-flex">8 student tools</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {shortcuts.map((item) => (
            <Link key={item.title} href={item.href} className="group flex min-h-[116px] items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md active:scale-[0.99] sm:min-h-[136px] sm:rounded-3xl sm:p-5">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-lg font-black ${item.tone} sm:h-12 sm:w-12 sm:text-xl`}>{item.icon}</span>
              <span className="min-w-0 pt-0.5"><span className="block text-sm font-extrabold leading-5 text-slate-900 sm:text-base">{item.title}</span><span className="mt-1 block text-[11px] leading-4 text-slate-500 sm:text-xs">{item.description}</span><span className="mt-2 hidden text-xs font-bold text-[#075b9f] group-hover:inline-block">Open →</span></span>
            </Link>
          ))}
        </div>
      </section>

      {/* Current course */}
      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6"><div><h2 className="font-black text-slate-950">Continue learning</h2><p className="mt-1 text-xs text-slate-500">Your current course at a glance</p></div><span className="rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-[#075b9f]">My course</span></div>
          {currentCourse ? <div className="p-5 sm:p-6"><div className="flex items-start gap-4"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-xl font-black text-white">{currentCourse.name.charAt(0).toUpperCase()}</div><div className="min-w-0 flex-1"><h3 className="text-lg font-black text-slate-950">{currentCourse.name}</h3><p className="mt-1 text-sm text-slate-500">{currentBatch?.name || "Current batch"}</p><p className="mt-3 text-sm leading-6 text-slate-500">{currentCourse.description || "Access your subjects, chapters, and learning resources from your course."}</p></div></div><Link href={`/student/courses/${currentCourse.id}`} className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#075b9f] px-4 text-sm font-extrabold text-white transition hover:bg-[#064a80] sm:w-auto">Open my course <span className="ml-2">→</span></Link></div> : <div className="p-6"><h3 className="font-bold text-slate-900">No course assigned yet</h3><p className="mt-1 text-sm leading-6 text-slate-500">Your course will appear here once the institute enrolls you.</p></div>}
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between"><div><h2 className="font-black text-slate-950">Performance</h2><p className="mt-1 text-xs text-slate-500">Your recent test scores</p></div><Link href="/student/results" className="text-xs font-extrabold text-[#075b9f]">All results →</Link></div>
          {scoreValues.length ? <div className="mt-6"><div className="flex h-28 items-end gap-2 border-b border-l border-slate-100 px-2 pb-0 pt-3 sm:h-32">{scoreValues.slice(-8).map((score, index) => <div key={`${score}-${index}`} className="flex h-full flex-1 items-end"><div title={`${score}%`} className="w-full rounded-t-lg bg-gradient-to-t from-[#075b9f] to-violet-400" style={{ height: `${Math.max(5, Math.min(100, score))}%` }} /></div>)}</div><div className="mt-2 flex justify-between text-[10px] font-semibold text-slate-400"><span>Older</span><span>Latest</span></div></div> : <div className="mt-5 rounded-2xl bg-slate-50 px-4 py-7 text-center"><span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-white text-lg text-slate-400 shadow-sm">↗</span><p className="mt-3 text-sm font-bold text-slate-700">Your progress starts here</p><p className="mt-1 text-xs leading-5 text-slate-500">Completed test results will appear here.</p></div>}
        </div>
      </section>

      {/* Enrolled courses and results */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5"><div><h2 className="font-black text-slate-950">Enrolled courses</h2><p className="mt-1 text-xs text-slate-500">Courses linked to your account</p></div><Link href="/student/courses" className="text-xs font-extrabold text-[#075b9f]">View all →</Link></div>
          {courses.length ? <div className="divide-y divide-slate-100">{courses.slice(0, 4).map((enrollment) => { const course = enrollment.batch.course; return <Link key={enrollment.id} href={`/student/courses/${course.id}`} className="flex items-center gap-3 p-4 transition hover:bg-slate-50 sm:px-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 font-black text-[#075b9f]">{course.name.charAt(0).toUpperCase()}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-slate-900">{course.name}</span><span className="mt-1 block truncate text-xs text-slate-500">{enrollment.batch.name}</span></span><span className="text-slate-400">→</span></Link>; })}</div> : <div className="p-5 text-sm text-slate-500">No enrolled courses found yet.</div>}
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5"><div><h2 className="font-black text-slate-950">Recent results</h2><p className="mt-1 text-xs text-slate-500">Your latest recorded tests</p></div><Link href="/student/results" className="text-xs font-extrabold text-[#075b9f]">View all →</Link></div>
          {recentResults.length ? <div className="divide-y divide-slate-100">{recentResults.map((result) => <div key={result.id} className="flex items-center gap-3 p-4 sm:px-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-50 font-black text-violet-600">✓</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-900">{result.name}</p><p className="mt-1 text-xs text-slate-500">{result.date}</p></div><span className="shrink-0 rounded-lg bg-slate-50 px-3 py-2 text-sm font-black text-slate-900">{result.score}</span></div>)}</div> : <div className="p-5 text-sm text-slate-500">No test results available yet. Your results will show up here after tests are recorded.</div>}
        </div>
      </section>
      <p className="px-1 text-center text-[11px] text-slate-400">TEJ Institute · Learn consistently. Improve every day.</p>
    </main>
  );
}
