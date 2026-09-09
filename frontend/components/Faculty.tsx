"use client";

import Image from "next/image";

type FacultyMember = {
  name: string;
  subject: string;
  designation: string;
  qualification: string;
  photo: string;
  experience?: string;
};

const faculty: FacultyMember[] = [
  {
    name: "Prof. Prashant Tej Yadav",
    subject: "PHYSICS",
    designation: "Director & Senior Faculty",
    qualification: "(MSc in Physics)",
    experience: "12+ Years Experience",
    photo: "/Faculty/faculty-1.jpeg",
  },
  {
    name: "Er. Sushant Tej Yadav",
    subject: "MATHEMATICS",
    designation: "Faculty of Mathematics",
    qualification: "B.Tech (NIT Srinagar)",
    experience: "3+ Years Experience",
    photo: "/Faculty/faculty-2.jpeg",
  },
  
  {
    name: "Prof Narendra Khandelwal",
    subject: "CHEMISTRY",
    designation: "Co-Director & Senior Faculty",
    qualification: "(IIT Bombay)",
    experience: "10+ Years Experience",
    photo: "/Faculty/faculty-3.jpeg",
  },
  {
    name: "Dr. Ravindra pratap Yadav (BRP SIR)",
    subject: "BIOLOGY",
    designation: "HOD Biology & Senior Faculty",
    qualification: "(BAMS - Lucknow)",
    experience: "15+ Years Experience",
    photo: "/Faculty/faculty-4.jpeg",
  },
];

export default function Faculty() {
  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-6">

        {/* Section Heading */}
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
            Our Faculty
          </p>

          <h2 className="text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
            Learn from experienced educators
          </h2>

          <p className="mt-4 text-base leading-7 text-slate-600">
            Meet the dedicated faculty members who guide our students
            throughout their learning journey.
          </p>
        </div>

        {/* Faculty Cards */}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {faculty.map((member) => (
            <div
              key={member.name}
              className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg"
            >
              {/* Photo */}
              <div className="relative aspect-[4/5] bg-slate-100">
                <Image
                  src={member.photo}
                  alt={member.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              </div>

              {/* Details */}
              <div className="p-5">
                <p className="text-sm font-semibold text-blue-600">
                  {member.subject}
                </p>

                <h3 className="mt-1 text-xl font-bold text-slate-950">
                  {member.name}
                </h3>

                <p className="mt-2 text-sm font-medium text-slate-700">
                  {member.designation}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {member.qualification}
                </p>

                {member.experience && (
                  <p className="mt-3 text-sm text-slate-500">
                    {member.experience}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}