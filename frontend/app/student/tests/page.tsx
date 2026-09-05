import Link from "next/link";

const tests = [
  {
    title: "NEET Physics Unit Test",
    subject: "Physics",
    date: "Tomorrow, 10:00 AM",
    duration: "60 min",
    status: "UPCOMING",
  },
  {
    title: "Chemistry Chapter Test",
    subject: "Chemistry",
    date: "22 Aug 2026, 11:00 AM",
    duration: "45 min",
    status: "UPCOMING",
  },
  {
    title: "Biology Chapter Test",
    subject: "Biology",
    date: "03 Aug 2026",
    duration: "45 min",
    status: "COMPLETED",
    score: "91%",
  },
];

export default function TestsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-bold text-[#075b9f]">
          Examinations
        </p>

        <h1 className="mt-1 text-3xl font-black tracking-tight">
          My Tests
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          View upcoming tests and your completed examinations.
        </p>
      </div>

      <div className="grid gap-4">
        {tests.map((test) => (
          <div
            key={test.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
          >
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-black ${
                      test.status === "UPCOMING"
                        ? "bg-blue-50 text-blue-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {test.status}
                  </span>

                  <span className="text-xs font-bold text-slate-400">
                    {test.subject}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-black">
                  {test.title}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {test.date} • {test.duration}
                </p>
              </div>

              {test.status === "UPCOMING" ? (
                <Link
                  href="/student/tests"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#075b9f] px-5 text-sm font-black text-white hover:bg-[#06477d]"
                >
                  View Test
                </Link>
              ) : (
                <div className="text-left md:text-right">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Score
                  </p>

                  <p className="mt-1 text-2xl font-black text-slate-950">
                    {test.score}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}