"use client";

import Image from "next/image";

export default function Faculty() {
  return (
    <section
      id="faculty"
      className="overflow-hidden bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">

        {/* Section Introduction */}
        <div className="mx-auto mb-14 max-w-3xl text-center sm:mb-20">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.24em] text-blue-700">
            The People Behind TEJ
          </p>

          <h2 className="text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
            Guided by Vision.
            <span className="block text-blue-700">
              Driven by Excellence.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            Strong education begins with strong mentors. At TEJ Institute,
            our focus is on building understanding, nurturing discipline,
            and helping every student move confidently towards their goals.
          </p>
        </div>

        {/* Director Profile */}
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">

          {/* Director Photo */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md">
              <div className="absolute -left-4 -top-4 h-28 w-28 rounded-tl-3xl border-l-2 border-t-2 border-blue-700 sm:-left-6 sm:-top-6" />

              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-slate-100 shadow-xl">
                <Image
                  src="/Faculty/faculty-1.jpeg"
                  alt="Prof. Prashant Tej Yadav, Director of TEJ Institute"
                  fill
                  priority
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 90vw, 42vw"
                />
              </div>

              <div className="absolute -bottom-5 left-4 right-4 rounded-xl border border-slate-100 bg-white p-4 shadow-lg sm:left-6 sm:right-6 sm:p-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                  Leadership & Academic Excellence
                </p>
                <p className="mt-1 text-lg font-bold text-slate-950">
                  12+ Years of Experience
                </p>
              </div>

              <div className="absolute -bottom-4 -right-4 -z-10 h-32 w-32 rounded-br-3xl bg-blue-100" />
            </div>
          </div>

          {/* Director Introduction */}
          <div className="pt-5 lg:col-span-7 lg:pt-0">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-blue-700">
              A Message from Our Director
            </p>

            <h3 className="text-3xl font-bold leading-tight text-slate-950 sm:text-4xl">
              Prof. Prashant Tej Yadav
            </h3>

            <p className="mt-3 text-base font-semibold text-slate-700">
              Director & Senior Faculty
            </p>

            <p className="mt-1 text-sm text-slate-500">
              M.Sc. in Physics
            </p>

            <div className="my-7 h-1 w-16 rounded-full bg-blue-700" />

            <p className="text-base leading-8 text-slate-600">
              With over 12 years of teaching experience and a strong
              foundation in Physics, Prof. Prashant Tej Yadav leads TEJ
              Institute with a commitment to meaningful learning and
              academic excellence.
            </p>

            <p className="mt-4 text-base leading-8 text-slate-600">
              His approach emphasizes understanding concepts from the
              ground up, developing analytical thinking, and preparing
              students to face academic challenges with confidence.
              The aim is not simply to help students score well, but
              to equip them with the knowledge and discipline needed
              for long-term success.
            </p>

            {/* Vision Statement */}
            <div className="mt-8 rounded-2xl border-l-4 border-blue-700 bg-slate-50 p-6 sm:p-7">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
                Our Director's Vision
              </p>

              <p className="mt-3 text-lg font-semibold leading-8 text-slate-900 sm:text-xl">
                "To build strong foundations, inspire independent
                thinking, and empower every student to achieve their
                full academic potential."
              </p>
            </div>
          </div>
        </div>

        {/* Faculty Team Introduction */}
        <div className="mt-24 border-t border-slate-200 pt-16 sm:mt-32 sm:pt-20">

          <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.22em] text-blue-700">
              One Team. One Purpose.
            </p>

            <h3 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Meet the TEJ Faculty Team
            </h3>

            <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
              Behind every student's progress is a team of dedicated
              educators who bring subject expertise, experience, and
              a shared commitment to teaching. Our faculty works
              together to make complex concepts easier to understand
              and learning more purposeful.
            </p>
          </div>

          {/* Replace faculty-group.jpeg with your actual group photo filename */}
          <div className="relative overflow-hidden rounded-2xl bg-slate-100 shadow-xl sm:rounded-3xl">
            <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9]">
              <Image
                src="/Faculty/faculty-group.jpeg"
                alt="The teaching faculty team of TEJ Institute"
                fill
                className="object-cover object-center"
                sizes="(max-width: 1280px) 100vw, 1280px"
              />
            </div>
          </div>

          {/* Collective Faculty Expertise */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                subject: "Physics",
                description: "Building conceptual clarity and scientific thinking.",
              },
              {
                subject: "Mathematics",
                description: "Developing logical reasoning and problem-solving skills.",
              },
              {
                subject: "Chemistry",
                description: "Connecting fundamental principles with applications.",
              },
              {
                subject: "Biology",
                description: "Strengthening subject understanding and fundamentals.",
              },
            ].map((department) => (
              <div
                key={department.subject}
                className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-blue-200 hover:bg-blue-50/40"
              >
                <h4 className="text-lg font-bold text-slate-950">
                  {department.subject}
                </h4>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {department.description}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-10 text-center text-sm leading-7 text-slate-500">
            At TEJ Institute, every educator shares one goal: helping
            students learn better, think deeper, and move forward with
            confidence.
          </p>

        </div>
      </div>
    </section>
  );
}