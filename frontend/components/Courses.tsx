import { courses } from "@/lib/data";

export default function Courses() {
  const colors: Record<string, string> = {
    blue: "from-blue-600 to-cyan-500",
    violet: "from-violet-600 to-indigo-500",
    emerald: "from-emerald-600 to-teal-500",
  };

  return (
    <section
      id="courses"
      className="scroll-mt-24 bg-slate-50"
    >
      <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">

        <div className="max-w-3xl">

          <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">
            Our Programs
          </p>

          <h2 className="mt-4 text-4xl font-black tracking-[-0.03em] sm:text-5xl">
            One institute.
            <br />
            Multiple paths to success.
          </h2>

          <p className="mt-5 text-lg leading-8 text-slate-600">
            Programs designed around the student's academic stage,
            target examination and preparation journey.
          </p>

        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">

          {courses.map((course) => (
            <article
              key={course.title}
              className="group overflow-hidden rounded-[28px] border border-slate-200 bg-white transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
            >

              <div
                className={`bg-gradient-to-br ${colors[course.color]} p-7 text-white`}
              >

                <div className="flex items-start justify-between">

                  <span className="rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-black tracking-widest">
                    {course.tag}
                  </span>

                  <span className="text-2xl">
                    ↗
                  </span>

                </div>

                <h3 className="mt-16 text-3xl font-black">
                  {course.title}
                </h3>

                <p className="mt-2 font-semibold text-white/80">
                  Comprehensive preparation
                </p>

              </div>

              <div className="p-7">

                <p className="leading-7 text-slate-600">
                  {course.description}
                </p>

                <div className="mt-7 flex flex-wrap gap-2">

                  {course.subjects.map((subject) => (
                    <span
                      key={subject}
                      className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600"
                    >
                      {subject}
                    </span>
                  ))}

                </div>

                <a
                  href="#contact"
                  className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 font-black text-blue-600"
                >
                  Explore Program

                  <span className="transition group-hover:translate-x-1">
                    →
                  </span>
                </a>

              </div>

            </article>
          ))}

        </div>

      </div>
    </section>
  );
}