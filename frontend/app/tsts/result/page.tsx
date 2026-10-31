
"use client";

import { FormEvent, useState } from "react";

type Subject = {
  name: string;
  marksObtained: number;
  maximumMarks: number;
  grade: string;
};

type Result = {
  studentName: string;
  rollNumber: string | null;
  registrationNo: string;
  currentClass: string;
  schoolName: string;
  subjects: Subject[];
  totalMarks: number;
  maximumTotal: number;
  overallGrade: string;
  status: string;
};

type ApiResponse = {
  success?: boolean;
  published?: boolean;
  message?: string;
  result?: Result;
};

const counsellingImage =
  "https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1600&q=85";
const studentImage =
  "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=85";

const input =
  "mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100";

export default function TSTSResultPage() {
  const [rollNumber, setRollNumber] = useState("");
  const [verificationMethod, setVerificationMethod] = useState<
    "dob" | "examDate"
  >("dob");
  const [verificationDate, setVerificationDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  async function checkResult(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setResult(null);

    if (!/^\d{8}$/.test(rollNumber)) {
      setMessage("Please enter your complete 8-digit roll number.");
      return;
    }

    if (!verificationDate) {
      setMessage(
        verificationMethod === "dob"
          ? "Please select your date of birth."
          : "Please select your date of examination."
      );
      return;
    }

    setLoading(true);

    try {
      const verificationPayload =
        verificationMethod === "dob"
          ? { dateOfBirth: verificationDate }
          : { examDate: verificationDate };

      const response = await fetch("/api/tsts/result", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          rollNumber,
          ...verificationPayload,
        }),
      });

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Please verify your details and try again.");
        return;
      }

      if (!data.published || !data.result) {
        setMessage(data.message || "Your result has not been published yet.");
        return;
      }

      setResult(data.result);

      setTimeout(() => {
        document
          .getElementById("result-sheet")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } catch {
      setMessage("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function resetPage() {
    setRollNumber("");
    setVerificationDate("");
    setVerificationMethod("dob");
    setMessage("");
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="min-h-screen overflow-x-clip bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6 sm:py-4">
          <img
            src="/images/logo.png"
            alt="TEJ Institute"
            className="h-12 w-12 shrink-0 object-contain sm:h-16 sm:w-16"
          />
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-blue-950 sm:text-xl">
              TEJ INSTITUTE
            </h1>
            <p className="text-[9px] font-medium tracking-[0.12em] text-slate-500 sm:text-xs">
              EMPOWERING ASPIRATIONS
            </p>
          </div>
          <div className="ml-auto hidden text-right sm:block">
            <p className="text-sm font-bold text-blue-950">TSTS Result Portal</p>
            <p className="mt-1 text-xs text-slate-500">
              Awake Your Brilliance with TEJ
            </p>
          </div>
        </div>
      </header>

      {!result && (
        <div className="mx-auto flex min-h-[calc(100vh-170px)] max-w-6xl flex-col justify-center px-4 py-10 sm:px-6">
          <section className="mx-auto w-full max-w-2xl">
            <div className="mb-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-3xl">
                🎓
              </div>
              <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.16em] text-blue-700">
                TEJ Institute Scholarship Cum Talent Search Exam
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-blue-950 sm:text-4xl">
                Your Result Awaits.
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base">
                Every journey is different, and every student has potential.
                Verify your details to view your TSTS result and discover how
                TEJ Institute can help you plan your next step.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg sm:rounded-3xl sm:p-9">
              <h3 className="text-xl font-extrabold text-blue-950">
                Verify Your Details
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Enter the roll number assigned by TEJ Institute and verify
                your identity using either your registered date of birth or
                your date of examination.
              </p>

              <form onSubmit={checkResult} className="mt-6 space-y-5">
                <label className="block text-sm font-semibold text-slate-700">
                  8-Digit Roll Number
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    minLength={8}
                    maxLength={8}
                    pattern="[0-9]{8}"
                    value={rollNumber}
                    onChange={(event) => {
                      setRollNumber(
                        event.target.value.replace(/\D/g, "").slice(0, 8)
                      );
                      setMessage("");
                    }}
                    placeholder="Enter your roll number"
                    className={input}
                  />
                </label>

                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    Choose Verification Method
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setVerificationMethod("dob");
                        setVerificationDate("");
                        setMessage("");
                      }}
                      className={`min-h-12 rounded-xl border px-3 py-3 text-sm font-bold transition ${
                        verificationMethod === "dob"
                          ? "border-blue-950 bg-blue-950 text-white shadow-md"
                          : "border-slate-300 bg-white text-slate-700 hover:border-blue-700 hover:bg-blue-50"
                      }`}
                    >
                      Date of Birth
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setVerificationMethod("examDate");
                        setVerificationDate("");
                        setMessage("");
                      }}
                      className={`min-h-12 rounded-xl border px-3 py-3 text-sm font-bold transition ${
                        verificationMethod === "examDate"
                          ? "border-blue-950 bg-blue-950 text-white shadow-md"
                          : "border-slate-300 bg-white text-slate-700 hover:border-blue-700 hover:bg-blue-50"
                      }`}
                    >
                      Date of Examination
                    </button>
                  </div>
                </div>

                <label className="block text-sm font-semibold text-slate-700">
                  {verificationMethod === "dob"
                    ? "Registered Date of Birth"
                    : "Date of Examination"}
                  <input
                    required
                    type="date"
                    autoComplete={
                      verificationMethod === "dob" ? "bday" : "off"
                    }
                    max={new Date().toLocaleDateString("en-CA")}
                    value={verificationDate}
                    onChange={(event) => {
                      setVerificationDate(event.target.value);
                      setMessage("");
                    }}
                    className={input}
                  />
                </label>

                <p className="text-xs leading-5 text-slate-500">
                  {verificationMethod === "dob"
                    ? "Select the date of birth you provided during registration."
                    : "Select the actual date on which you appeared for the TSTS examination."}
                </p>

                {message && (
                  <p
                    role="alert"
                    className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"
                  >
                    {message}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-950 px-5 py-4 font-bold text-white shadow-md transition hover:bg-blue-800 disabled:opacity-60"
                >
                  {loading
                    ? "Verifying your details..."
                    : "Verify & View My Result →"}
                </button>
              </form>

              <div className="mt-5 rounded-xl bg-blue-50 p-4 text-xs leading-5 text-slate-600">
                🔒 Your result is displayed only after successful verification
                and publication.
              </div>
            </div>
          </section>
        </div>
      )}

      {result && (
        <div className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-12">
          <section className="mb-7 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
              TEJ Institute Scholarship Cum Talent Search Exam
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-blue-950 sm:text-4xl">
              Your Result. Your Future.
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Congratulations on completing your TSTS examination,{" "}
              <strong className="text-blue-950">{result.studentName}</strong>.
            </p>
          </section>

          {/* OFFICIAL SCORECARD */}
          <section
            id="result-sheet"
            className="scroll-mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg sm:rounded-3xl"
          >
            <div className="result-print-header bg-gradient-to-r from-blue-950 to-blue-800 px-4 py-5 text-white sm:px-9 sm:py-7">
              <div className="flex items-center gap-3 sm:gap-5">
                <img
                  src="/images/logo.png"
                  alt="TEJ Institute"
                  className="h-16 w-16 shrink-0 rounded-xl bg-white p-1 object-contain sm:h-20 sm:w-20"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-widest text-blue-200">
                    TEJ INSTITUTE
                  </p>
                  <h3 className="mt-2 text-xl font-extrabold sm:text-3xl">
                    Examination Result
                  </h3>
                  <p className="mt-2 text-xs text-blue-100 sm:text-sm">
                    Scholarship Cum Talent Search Exam
                  </p>
                </div>
                <span className="result-badge shrink-0 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold">
                  ✓ Published
                </span>
              </div>
            </div>

            <div className="space-y-7 p-4 sm:p-9">
              <div>
                <h4 className="text-sm font-extrabold uppercase tracking-wider text-blue-950">
                  Candidate Details
                </h4>
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  <Detail label="Candidate Name" value={result.studentName} />
                  <Detail
                    label="Roll Number"
                    value={result.rollNumber || "Not assigned"}
                  />
                  <Detail
                    label="Registration Number"
                    value={result.registrationNo}
                  />
                  <Detail
                    label="Class"
                    value={`Standard ${result.currentClass}`}
                  />
                  <div className="sm:col-span-2">
                    <Detail label="School" value={result.schoolName} />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-extrabold uppercase tracking-wider text-blue-950">
                  Subject-wise Grades
                </h4>
                <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                      <tr>
                        <th className="p-3">Subject</th>
                        <th className="p-3">Marks Obtained</th>
                        <th className="p-3">Maximum Marks</th>
                        <th className="p-3">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {result.subjects.map((subject) => (
                        <tr key={subject.name}>
                          <td className="p-3 font-semibold">{subject.name}</td>
                          <td className="p-3">{subject.marksObtained}</td>
                          <td className="p-3">{subject.maximumMarks}</td>
                          <td className="p-3">
                            <span className="inline-flex min-w-10 justify-center rounded-lg bg-blue-50 px-3 py-2 font-extrabold text-blue-950">
                              {subject.grade}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-50 font-bold">
                      <tr>
                        <td className="p-3">Total</td>
                        <td className="p-3">{result.totalMarks}</td>
                        <td className="p-3">{result.maximumTotal}</td>
                        <td className="p-3">—</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    Overall Grade
                  </p>
                  <p className="mt-2 text-4xl font-extrabold text-blue-950">
                    {result.overallGrade}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Result Status
                  </p>
                  <p className="mt-2 text-xl font-extrabold text-blue-950">
                    {result.status}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 p-4 sm:px-9 sm:py-5 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-12 w-full rounded-xl bg-blue-950 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 sm:w-auto"
              >
                Print / Save Result as PDF
              </button>
            </div>
          </section>

          {/* RESTORED TEJ COUNSELLING SECTION */}
          <section
            id="tej-counselling"
            className="mt-8 overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-slate-200 sm:mt-14 sm:rounded-[2rem]"
          >
            {/* Counselling hero */}
            <div className="relative isolate flex min-h-[530px] items-center overflow-hidden bg-blue-950 px-5 py-10 sm:min-h-[460px] sm:px-10 sm:py-12 lg:px-16">
              <img
                src={counsellingImage}
                alt="Students learning together and exploring their future"
                className="absolute inset-0 -z-20 h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 -z-10 bg-gradient-to-b from-blue-950/90 via-blue-950/85 to-blue-950/65 sm:bg-gradient-to-r sm:from-blue-950/95 sm:via-blue-950/85 sm:to-blue-950/35" />

              <div className="max-w-2xl text-white">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-100">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  Your next chapter starts here
                </span>
                <h3 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                  Dear {result.studentName.split(" ")[0]},
                  <br />
                  <span className="text-amber-300">
                    your future is bigger than one result.
                  </span>
                </h3>
                <p className="mt-5 max-w-xl text-sm leading-7 text-blue-50 sm:text-lg sm:leading-8">
                  Maybe you know what you want to become. Maybe you have doubts
                  or too many choices. Whatever your situation, you deserve
                  guidance that starts by listening to you.
                </p>
                <div className="mt-8 border-l-4 border-amber-400 pl-4">
                  <p className="text-base font-semibold italic leading-7 sm:text-xl">
                    “You don't need to have your whole future figured out today.
                    Start with one conversation.”
                  </p>
                  <p className="mt-2 text-xs text-blue-200">
                    A message from TEJ Institute
                  </p>
                </div>
                <a
                  href="#tej-mentorship"
                  className="mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-amber-400 px-7 py-4 text-center font-extrabold text-blue-950 shadow-lg transition hover:bg-amber-300 sm:w-auto"
                >
                  Let's Talk About Your Future →
                </a>
                <p className="mt-3 text-xs text-blue-100">
                  No pressure. Just a conversation about your possibilities.
                </p>
              </div>
            </div>

            {/* Emotional connection */}
            <div className="grid gap-7 p-5 sm:gap-10 sm:p-9 lg:grid-cols-2 lg:gap-12 lg:p-14">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-amber-700">
                  We see the person behind the marks
                </p>
                <h3 className="mt-4 text-2xl font-extrabold leading-tight text-blue-950 sm:text-4xl">
                  Your dreams matter.
                  <br />
                  Your questions matter.
                  <br />
                  <span className="text-blue-700">You matter.</span>
                </h3>
                <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base">
                  Choosing a stream, preparing for entrance exams, or thinking
                  about your career can feel overwhelming. Sometimes you need
                  more than a list of courses.
                </p>
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  You need someone to understand your interests, strengths,
                  concerns, and the future you want to build.
                </p>
                <blockquote className="mt-6 rounded-r-2xl border-l-4 border-amber-400 bg-amber-50 p-5">
                  <p className="text-sm font-bold leading-7 text-blue-950 sm:text-base">
                    “The right path is one that fits your strengths, interests,
                    and aspirations.”
                  </p>
                </blockquote>
              </div>
              <div>
                <img
                  src={studentImage}
                  alt="Students learning and supporting each other"
                  className="h-56 w-full rounded-2xl object-cover shadow-md sm:h-80 sm:rounded-3xl"
                  loading="lazy"
                />
                <div className="relative mx-3 -mt-7 rounded-2xl border border-slate-100 bg-white p-5 shadow-lg sm:mx-5">
                  <p className="font-extrabold text-blue-950">
                    At TEJ, the conversation starts with you.
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Your interests. Your concerns. Your ambitions. Your next step.
                  </p>
                </div>
              </div>
            </div>

            {/* Counselling options */}
            <div className="bg-slate-50 px-5 py-9 sm:px-9 sm:py-12 lg:px-14 lg:py-14">
              <div className="mx-auto max-w-3xl text-center">
                <p className="text-xs font-extrabold uppercase tracking-widest text-blue-700">
                  One conversation can open new possibilities
                </p>
                <h3 className="mt-3 text-2xl font-extrabold text-blue-950 sm:text-3xl">
                  What would you like help figuring out?
                </h3>
                <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
                  Bring the questions on your mind. We can explore them together.
                </p>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <CounsellingCard
                  number="01"
                  title="Choose Your Stream"
                  description="Explore Science, Commerce, Arts, and other pathways based on your interests and goals."
                />
                <CounsellingCard
                  number="02"
                  title="Understand Your Strengths"
                  description="Reflect on your interests, abilities, and areas to develop."
                />
                <CounsellingCard
                  number="03"
                  title="Explore Careers"
                  description="Learn about career options, qualifications, and entrance exams."
                />
                <CounsellingCard
                  number="04"
                  title="Plan Your Next Step"
                  description="Discuss your academic goals and practical next steps."
                />
              </div>
            </div>

            {/* Mentor invitation */}
            <div
              id="tej-mentorship"
              className="scroll-mt-4 bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 px-5 py-10 text-center text-white sm:px-9 sm:py-14 lg:px-14 lg:py-16"
            >
              <div className="mx-auto max-w-3xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl">
                  ✦
                </div>
                <p className="mt-5 text-xs font-bold uppercase tracking-widest text-amber-300">
                  Your journey. Your potential. Your choice.
                </p>
                <h3 className="mt-4 text-2xl font-extrabold sm:text-4xl">
                  Let's shape your future,
                  <br className="hidden sm:block" /> together.
                </h3>
                <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base">
                  You don't need all the answers before asking for guidance.
                  Start with one question and explore your options with TEJ Institute.
                </p>
                <a
                  href="https://wa.me/919270730055?text=Hello%20TEJ%20Institute%2C%20I%20would%20like%20to%20discuss%20academic%20and%20career%20counselling."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-amber-400 px-7 py-4 font-extrabold text-blue-950 shadow-xl transition hover:bg-amber-300 sm:w-auto"
                >
                  Talk to a TEJ Mentor →
                </a>
                <p className="mt-4 text-xs text-blue-200">
                  Contact TEJ Institute to discuss counselling availability.
                </p>
              </div>
            </div>
          </section>

          <div className="mt-6 text-center print:hidden">
            <button
              type="button"
              onClick={resetPage}
              className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 sm:w-auto"
            >
              ← Back to Result Verification
            </button>
          </div>
        </div>
      )}

      <footer className="border-t border-slate-200 bg-white px-4 py-5 text-center">
        <p className="text-sm font-bold text-blue-950">TEJ Institute</p>
        <p className="mt-1 text-xs text-slate-500">
          Awake Your Brilliance with TEJ
        </p>
        <p className="mt-3 text-xs text-slate-400">
          © {new Date().getFullYear()} TEJ Institute. All rights reserved.
        </p>
      </footer>

      <style jsx global>{`
        @page {
          size: A4 portrait;
          margin: 10mm;
        }

        @media print {
          body {
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          body * {
            visibility: hidden !important;
          }

          #result-sheet,
          #result-sheet * {
            visibility: visible !important;
          }

          #result-sheet {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            background: white !important;
          }

          #result-sheet .result-print-header {
            background: #172554 !important;
            color: white !important;
          }

          #result-sheet .result-print-header * {
            color: white !important;
          }

          #result-sheet button,
          #result-sheet .print\\:hidden {
            display: none !important;
          }

          #result-sheet section,
          #result-sheet table,
          #result-sheet tr {
            break-inside: avoid-page !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>
    </main>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function CounsellingCard({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-lg">
      <span className="text-sm font-extrabold text-amber-600">{number}</span>
      <h4 className="mt-3 text-base font-extrabold text-blue-950">{title}</h4>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </article>
  );
}
