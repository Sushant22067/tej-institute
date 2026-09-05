export default function DigitalLearning() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
      <div className="overflow-hidden rounded-[32px] bg-gradient-to-br from-violet-700 to-blue-600">

        <div className="grid items-center gap-12 px-7 py-14 sm:px-12 lg:grid-cols-[1fr_.8fr] lg:px-16 lg:py-20">

          {/* ==================================================
              LEFT — TEJ DIGITAL CONTENT
          ================================================== */}

          <div>

            {/* Small Label */}

            <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-widest text-white">
              TEJ Digital
            </span>

            {/* Heading */}

            <h2 className="mt-6 text-4xl font-black tracking-tight text-white sm:text-5xl">
              Learn beyond
              <br />
              the classroom.
            </h2>

            {/* Description */}

            <p className="mt-6 max-w-xl text-lg leading-8 text-blue-100">
              Access free TEJ study resources designed to support
              your preparation beyond the classroom. Learn, practise,
              revise and strengthen your concepts anytime.
            </p>

            {/* Free Resources */}

            <div className="mt-8 grid gap-3 sm:grid-cols-2">

              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-sm font-black text-white">
                  📄 Chapter Notes
                </p>

                <p className="mt-1 text-xs leading-5 text-blue-100">
                  Study important concepts chapter by chapter.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-sm font-black text-white">
                  ▶ Video Lectures
                </p>

                <p className="mt-1 text-xs leading-5 text-blue-100">
                  Learn concepts through focused lectures.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-sm font-black text-white">
                  📝 Practice Problems
                </p>

                <p className="mt-1 text-xs leading-5 text-blue-100">
                  Practise regularly and improve your preparation.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-sm font-black text-white">
                  📚 Previous Year Questions
                </p>

                <p className="mt-1 text-xs leading-5 text-blue-100">
                  Practise questions from previous examinations.
                </p>
              </div>

            </div>

            {/* Buttons */}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">

              <a
                href="/free-resources"
                className="rounded-xl bg-white px-6 py-4 text-center font-black text-blue-700 shadow-xl transition hover:-translate-y-0.5 hover:bg-slate-100"
              >
                Explore Free Resources →
              </a>

              <a
                href="/login"
                className="rounded-xl border border-white/20 bg-white/10 px-6 py-4 text-center font-bold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/15"
              >
                Student Login
              </a>

            </div>

            {/* Trust Line */}

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-white/75">

              <span>✓ Free Resources</span>

              <span>✓ Chapter-wise Learning</span>

              <span>✓ Learn Anytime</span>

            </div>

          </div>

          {/* ==================================================
              RIGHT — DIGITAL LEARNING PREVIEW
          ================================================== */}

          <div className="mx-auto w-full max-w-[280px]">

            <div className="rounded-[36px] border-[7px] border-white/20 bg-[#07111f] p-3 shadow-2xl">

              <div className="rounded-[28px] bg-white p-5">

                {/* Phone Header */}

                <div className="mx-auto h-1.5 w-16 rounded-full bg-slate-200" />

                <p className="mt-7 text-xs font-bold text-slate-400">
                  TEJ DIGITAL
                </p>

                <h3 className="mt-1 text-xl font-black text-slate-950">
                  Free Resources
                </h3>

                {/* Notes */}

                <div className="mt-6 rounded-2xl bg-blue-50 p-4">

                  <div className="flex items-center justify-between">

                    <p className="text-xs font-bold text-blue-600">
                      NOTES
                    </p>

                    <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-black text-emerald-600">
                      FREE
                    </span>

                  </div>

                  <p className="mt-2 font-black text-slate-950">
                    Chapter Notes
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Learn important concepts chapter-wise.
                  </p>

                </div>

                {/* Video */}

                <div className="mt-3 rounded-2xl bg-slate-50 p-4">

                  <div className="flex items-center justify-between">

                    <div>

                      <p className="text-xs font-bold text-slate-400">
                        VIDEO
                      </p>

                      <p className="mt-1 font-black text-slate-950">
                        Video Lectures
                      </p>

                    </div>

                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm text-white">
                      ▶
                    </div>

                  </div>

                </div>

                {/* Practice */}

                <div className="mt-3 rounded-2xl bg-slate-50 p-4">

                  <p className="text-xs font-bold text-slate-400">
                    PRACTICE
                  </p>

                  <p className="mt-1 font-black text-slate-950">
                    DPP & PYQ
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Practise and improve.
                  </p>

                </div>

                {/* Bottom CTA */}

                <a
                  href="/free-resources"
                  className="mt-4 block rounded-xl bg-blue-600 px-4 py-3 text-center text-xs font-black text-white transition hover:bg-blue-700"
                >
                  Explore Resources →
                </a>

              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}