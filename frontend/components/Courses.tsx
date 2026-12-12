import { courses } from "@/lib/data";

export default function Courses() {
  // Pure Christmas Red, Evergreen & Pine palette with guaranteed contrast
  const cardThemes: Array<{
    headerBg: string;
    badgeBg: string;
    accentText: string;
    pillBg: string;
    borderHover: string;
  }> = [
    {
      // Card 1 (Medical / NEET): Classic Christmas Red
      headerBg: "bg-gradient-to-br from-[#c81e1e] via-[#b91c1c] to-[#7f1d1d]",
      badgeBg: "bg-white/20 text-white border border-white/30",
      accentText: "text-[#c81e1e]",
      pillBg: "bg-red-50 text-[#991b1b] border border-red-100",
      borderHover: "hover:border-[#c81e1e]/50",
    },
    {
      // Card 2 (Engineering / JEE): Rich Evergreen
      headerBg: "bg-gradient-to-br from-[#15803d] via-[#166534] to-[#0f5132]",
      badgeBg: "bg-white/20 text-white border border-white/30",
      accentText: "text-[#15803d]",
      pillBg: "bg-emerald-50 text-[#0f5132] border border-emerald-100",
      borderHover: "hover:border-[#15803d]/50",
    },
    {
      // Card 3 (Foundation / Classes 8-10): Deep Spruce & Cranberry Blend
      headerBg: "bg-gradient-to-br from-[#0f5132] via-[#14532d] to-[#991b1b]",
      badgeBg: "bg-white/20 text-white border border-white/30",
      accentText: "text-[#0f5132]",
      pillBg: "bg-green-50 text-[#14532d] border border-green-200",
      borderHover: "hover:border-[#0f5132]/50",
    },
  ];

  return (
    <section
      id="courses"
      className="relative scroll-mt-24 bg-gradient-to-b from-white via-[#f7fbf8] to-white"
    >
      <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3.5 py-1 text-xs font-black uppercase tracking-[0.2em] text-[#c81e1e]">
            <span>🎄</span>
            <span>Our Programs</span>
          </div>

          <h2 className="mt-4 text-4xl font-black tracking-[-0.03em] text-[#14261c] sm:text-5xl">
            One institute.
            <br />
            <span className="text-[#15803d]">Multiple paths</span> to{" "}
            <span className="text-[#c81e1e]">success.</span>
          </h2>

          <p className="mt-5 text-lg leading-8 text-slate-600">
            Programs designed around the student&apos;s academic stage,
            target examination and preparation journey.
          </p>
        </div>

        <div className="mt-12 grid gap-7 lg:grid-cols-3">
          {courses.map((course, idx) => {
            const theme = cardThemes[idx % cardThemes.length];

            return (
              <article
                key={course.title}
                className={`group relative flex flex-col overflow-hidden rounded-[28px] border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_24px_48px_-12px_rgba(15,81,50,0.18)] ${theme.borderHover}`}
              >
                {/* Festive Top Header Banner with Decorative Snowflake & Ornament Art */}
                <div
                  className={`relative overflow-hidden ${theme.headerBg} p-7 text-white`}
                >
                  {/* Subtle Crisp Snowflake & Pine SVG Watermark (Zero external stock image load delay) */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 200 200"
                    className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 text-white/10 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                  >
                    <line x1="100" y1="15" x2="100" y2="185" />
                    <line x1="15" y1="100" x2="185" y2="100" />
                    <line x1="40" y1="40" x2="160" y2="160" />
                    <line x1="160" y1="40" x2="40" y2="160" />
                    <polyline points="80,35 100,55 120,35" />
                    <polyline points="80,165 100,145 120,165" />
                    <polyline points="35,80 55,100 35,120" />
                    <polyline points="165,80 145,100 165,120" />
                  </svg>

                  {/* Soft Top Light Sheen */}
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.18),transparent_60%)]" />

                  <div className="relative z-10 flex items-start justify-between">
                    <span
                      className={`rounded-full px-3.5 py-1.5 text-[10px] font-black tracking-widest uppercase ${theme.badgeBg}`}
                    >
                      {course.tag}
                    </span>

                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-lg font-bold text-white backdrop-blur-sm transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-white group-hover:text-[#c81e1e]">
                      ↗
                    </span>
                  </div>

                  <h3 className="relative z-10 mt-14 text-3xl font-black tracking-tight text-white">
                    {course.title}
                  </h3>

                  <p className="relative z-10 mt-2 text-sm font-semibold text-white/90">
                    Comprehensive preparation
                  </p>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-7">
                  <div>
                    <p className="leading-7 text-slate-600">
                      {course.description}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {course.subjects.map((subject) => (
                        <span
                          key={subject}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${theme.pillBg}`}
                        >
                          {subject}
                        </span>
                      ))}
                    </div>
                  </div>

                  <a
                    href="#contact"
                    className={`mt-8 flex items-center justify-between border-t border-slate-100 pt-5 text-sm font-black transition-colors ${theme.accentText} hover:text-[#c81e1e]`}
                  >
                    <span>Explore Program</span>

                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-50 transition-transform duration-300 group-hover:translate-x-1.5 group-hover:bg-red-50 group-hover:text-[#c81e1e]">
                      →
                    </span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
