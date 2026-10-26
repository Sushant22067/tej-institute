"use client";

import { FormEvent, useState } from "react";

type Result = {
  studentName: string;
  rollNumber: string | null;
  registrationNo: string;
  currentClass: string;
  schoolName: string;
  marks: number;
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

const mentorImage =
  "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85";

export default function TSTSResultPage() {
  const [rollNumber, setRollNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  async function checkResult(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setResult(null);

    const roll = rollNumber.trim();

    if (!/^\d{8}$/.test(roll)) {
      setMessage("Please enter your complete 8-digit roll number.");
      return;
    }

    if (!dateOfBirth) {
      setMessage("Please select your date of birth.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/tsts/result", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
        body: JSON.stringify({
          rollNumber: roll,
          dateOfBirth,
        }),
      });

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        setMessage(
          data.message ||
            "The details do not match our records. Please check and try again."
        );
        return;
      }

      if (!data.published || !data.result) {
        setMessage(
          data.message || "Your result has not been published yet."
        );
        return;
      }

      // Only successful verification reveals the result and counselling.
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
    setDateOfBirth("");
    setMessage("");
    setResult(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <main className="min-h-screen overflow-x-clip bg-slate-50 text-slate-900">
      {/* =========================================
          COMMON INSTITUTE HEADER
      ========================================== */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6 sm:py-4">
          <img
            src="/images/logo.png"
            alt="TEJ Institute"
            className="h-12 w-12 shrink-0 object-contain sm:h-16 sm:w-16"
          />

          <div className="min-w-0">
            <h1 className="text-base font-extrabold tracking-tight text-blue-950 sm:text-xl">
              TEJ INSTITUTE
            </h1>
            <p className="text-[9px] font-medium tracking-[0.12em] text-slate-500 sm:text-xs sm:tracking-[0.16em]">
              EMPOWERING ASPIRATIONS
            </p>
          </div>

          <div className="ml-auto hidden text-right sm:block">
            <p className="text-sm font-bold text-blue-950">
              TSTS Result Portal
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Awake Your Brilliance with TEJ
            </p>
          </div>
        </div>
      </header>

      {/* =========================================
          BEFORE VERIFICATION:
          SHOW ONLY THE VERIFICATION EXPERIENCE
      ========================================== */}
      {!result && (
        <div className="mx-auto flex min-h-[calc(100vh-170px)] max-w-6xl flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
          <section className="mx-auto w-full max-w-2xl">
            <div className="mb-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-3xl">
                🎓
              </div>

              <p className="mt-5 text-[10px] font-extrabold uppercase leading-5 tracking-[0.16em] text-blue-700 sm:text-xs sm:tracking-[0.22em]">
                TEJ Institute Scholarship Cum Talent Search Exam
              </p>

              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-blue-950 sm:text-4xl">
                Your Result Awaits.
              </h2>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base">
                Every journey is different, and every student has potential.
                Verify your details to view your TSTS examination result and
                discover how TEJ Institute can help you plan your next step.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg sm:rounded-3xl sm:p-9">
              <div className="border-b border-slate-100 pb-5">
                <h3 className="text-xl font-extrabold text-blue-950">
                  Verify Your Details
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Enter the roll number assigned by TEJ Institute and your
                  registered date of birth.
                </p>
              </div>

              <form
                onSubmit={checkResult}
                className="mt-6 grid grid-cols-1 gap-5"
              >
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
                    className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
                  />
                  <span className="mt-1 block text-xs font-normal text-slate-500">
                    Enter all 8 numerical digits.
                  </span>
                </label>

                <label className="block text-sm font-semibold text-slate-700">
                  Date of Birth
                  <input
                    required
                    type="date"
                    autoComplete="bday"
                    max={new Date().toLocaleDateString("en-CA")}
                    value={dateOfBirth}
                    onChange={(event) => {
                      setDateOfBirth(event.target.value);
                      setMessage("");
                    }}
                    className="mt-2 min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-base outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
                  />
                </label>

                {message && (
                  <p
                    role="alert"
                    className="break-words rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"
                  >
                    {message}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-950 px-5 py-4 font-bold text-white shadow-md transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.99]"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Verifying Your Details...
                    </>
                  ) : (
                    <>
                      Verify & View My Result
                      <span aria-hidden="true">→</span>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-5 flex items-start gap-3 rounded-xl bg-blue-50 p-4">
                <span aria-hidden="true" className="text-lg">
                  🔒
                </span>
                <p className="text-xs leading-5 text-slate-600">
                  Your details are checked against TEJ Institute records.
                  Results are displayed only after successful verification
                  and publication.
                </p>
              </div>
            </div>

            <p className="mt-6 text-center text-xs leading-5 text-slate-500">
              TEJ Institute · Awake Your Brilliance with TEJ
            </p>
          </section>
        </div>
      )}

      {/* =========================================
          AFTER SUCCESSFUL VERIFICATION ONLY:
          RESULT + ALL COUNSELLING CONTENT
      ========================================== */}
      {result && (
        <div className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-12">
          {/* Result heading */}
          <section className="mb-7 text-center sm:mb-9">
            <p className="text-[10px] font-bold uppercase leading-5 tracking-[0.14em] text-blue-700 sm:text-xs sm:tracking-[0.2em]">
              TEJ Institute Scholarship Cum Talent Search Exam
            </p>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-blue-950 sm:text-4xl">
              Your Result. Your Future.
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Congratulations on completing your TSTS examination,{" "}
              <span className="font-bold text-blue-950">
                {result.studentName}
              </span>
              .
            </p>
          </section>

          {/* OFFICIAL RESULT SHEET */}
          <section
            id="result-sheet"
            className="scroll-mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg sm:rounded-3xl sm:shadow-xl"
          >
            <div className="bg-gradient-to-r from-blue-950 to-blue-800 px-4 py-5 text-white sm:px-9 sm:py-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-200 sm:text-xs">
                    TEJ INSTITUTE
                  </p>

                  <h3 className="mt-2 text-xl font-extrabold sm:text-3xl">
                    Examination Result
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-blue-100 sm:text-sm">
                    Scholarship Cum Talent Search Exam
                  </p>
                </div>

                <span className="shrink-0 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold sm:px-4 sm:text-sm">
                  ✓ Published
                </span>
              </div>
            </div>

            <div className="grid gap-6 p-4 sm:gap-8 sm:p-9 md:grid-cols-[1fr_210px]">
              <div className="min-w-0">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-950 sm:text-sm">
                  Candidate Details
                </h4>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-5">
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

              <div className="border-t border-slate-200 pt-5 md:border-l md:border-t-0 md:pl-7 md:pt-0">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-950 sm:text-sm">
                  Score Summary
                </h4>

                <div className="mt-5 flex justify-center">
                  <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full border-[7px] border-blue-100 sm:h-36 sm:w-36 sm:border-[8px]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Marks Obtained
                    </span>
                    <span className="mt-1 break-all text-4xl font-extrabold text-blue-950">
                      {result.marks}
                    </span>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-blue-50 p-4 text-center">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    Result Status
                  </p>
                  <p className="mt-2 break-words font-extrabold text-blue-950">
                    {result.status}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 p-4 sm:flex-row sm:flex-wrap sm:px-9 sm:py-5 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-12 w-full rounded-xl bg-blue-950 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 sm:w-auto"
              >
                Print / Save Result as PDF
              </button>
            </div>
          </section>

          {/* COUNSELLING HERO */}
          <section
            id="tej-counselling"
            className="mt-8 scroll-mt-4 overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-slate-200 sm:mt-14 sm:rounded-[2rem] sm:shadow-xl"
          >
            <div className="relative isolate min-h-[530px] overflow-hidden bg-blue-950 sm:min-h-[460px]">
              <img
                src={counsellingImage}
                alt="Students learning together and exploring their future"
                className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
                loading="lazy"
              />

              <div className="absolute inset-0 -z-10 bg-gradient-to-b from-blue-950/90 via-blue-950/85 to-blue-950/65 sm:bg-gradient-to-r sm:from-blue-950/95 sm:via-blue-950/85 sm:to-blue-950/35" />

              <div className="flex min-h-[530px] items-center px-5 py-10 sm:min-h-[460px] sm:px-10 sm:py-12 lg:px-16">
                <div className="max-w-2xl text-white">
                  <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-2 text-[10px] font-bold uppercase leading-4 tracking-wider text-blue-100 backdrop-blur-sm sm:px-4 sm:text-xs">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" />
                    Your next chapter starts here
                  </span>

                  <h3 className="mt-5 text-3xl font-extrabold leading-[1.15] tracking-tight sm:mt-6 sm:text-5xl sm:leading-tight">
                    Dear {result.studentName.split(" ")[0]},
                    <br />
                    <span className="text-amber-300">
                      your future is bigger than one result.
                    </span>
                  </h3>

                  <p className="mt-4 max-w-xl text-sm leading-6 text-blue-50 sm:mt-5 sm:text-lg sm:leading-8">
                    Maybe you know what you want to become. Maybe you have
                    doubts or too many choices. Whatever your situation,
                    you deserve guidance that starts by listening to you.
                  </p>

                  <div className="mt-6 border-l-4 border-amber-400 pl-3 sm:mt-8 sm:pl-4">
                    <p className="text-base font-semibold italic leading-6 text-white sm:text-xl sm:leading-7">
                      "You don't need to have your whole future figured out
                      today. Start with one conversation."
                    </p>
                    <p className="mt-2 text-xs text-blue-200">
                      A message from TEJ Institute
                    </p>
                  </div>

                  <a
                    href="#tej-mentorship"
                    className="mt-7 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-center text-sm font-extrabold leading-5 text-blue-950 shadow-lg transition hover:bg-amber-300 sm:mt-8 sm:inline-flex sm:w-auto sm:px-7 sm:py-4 sm:text-base"
                  >
                    Let's Talk About Your Future →
                  </a>

                  <p className="mt-3 text-xs leading-5 text-blue-100">
                    No pressure. Just a conversation about your possibilities.
                  </p>
                </div>
              </div>
            </div>

            {/* EMOTIONAL CONNECTION */}
            <div className="grid min-w-0 gap-7 p-5 sm:gap-10 sm:p-9 lg:grid-cols-2 lg:gap-12 lg:p-14">
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase leading-5 tracking-[0.16em] text-amber-700 sm:text-xs">
                  We see the person behind the marks
                </p>

                <h3 className="mt-3 text-2xl font-extrabold leading-tight text-blue-950 sm:mt-4 sm:text-4xl">
                  Your dreams matter.
                  <br />
                  Your questions matter.
                  <br />
                  <span className="text-blue-700">You matter.</span>
                </h3>

                <p className="mt-4 text-sm leading-7 text-slate-600 sm:mt-5 sm:text-base">
                  Choosing a stream, preparing for entrance exams, or
                  thinking about your career can feel overwhelming.
                  Sometimes you need more than a list of courses.
                </p>

                <p className="mt-3 text-sm leading-7 text-slate-600 sm:mt-4 sm:text-base">
                  You need someone to understand your interests, strengths,
                  concerns, and the future you want to build.
                </p>

                <blockquote className="mt-5 rounded-r-2xl border-l-4 border-amber-400 bg-amber-50 p-4 sm:mt-6 sm:p-5">
                  <p className="text-sm font-bold leading-6 text-blue-950 sm:text-base sm:leading-7">
                    "The right path is one that fits your strengths,
                    interests, and aspirations."
                  </p>
                </blockquote>
              </div>

              <div className="min-w-0">
                <img
                  src={studentImage}
                  alt="Students learning and supporting each other"
                  className="h-56 w-full rounded-2xl object-cover shadow-md sm:h-80 sm:rounded-3xl lg:h-[350px]"
                  loading="lazy"
                />

                <div className="relative mx-3 -mt-7 rounded-2xl border border-slate-100 bg-white p-4 shadow-lg sm:mx-5 sm:p-6">
                  <p className="text-sm font-extrabold text-blue-950 sm:text-base">
                    At TEJ, the conversation starts with you.
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Your interests. Your concerns. Your ambitions. Your next step.
                  </p>
                </div>
              </div>
            </div>

            {/* COUNSELLING OPTIONS */}
            <div className="bg-slate-50 px-5 py-9 sm:px-9 sm:py-12 lg:px-14 lg:py-14">
              <div className="mx-auto max-w-3xl text-center">
                <p className="text-[10px] font-extrabold uppercase leading-5 tracking-[0.15em] text-blue-700 sm:text-xs sm:tracking-[0.2em]">
                  One conversation can open new possibilities
                </p>

                <h3 className="mt-3 text-2xl font-extrabold leading-tight text-blue-950 sm:text-3xl">
                  What would you like help figuring out?
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
                  Bring the questions on your mind. We can explore them together.
                </p>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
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

            {/* FINAL MENTOR INVITATION */}
            <div
              id="tej-mentorship"
              className="scroll-mt-4 bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 px-5 py-10 text-center text-white sm:px-9 sm:py-14 lg:px-14 lg:py-16"
            >
              <div className="mx-auto max-w-3xl">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-2xl sm:h-14 sm:w-14">
                  ✦
                </div>

                <p className="mt-4 text-[10px] font-bold uppercase leading-5 tracking-[0.16em] text-amber-300 sm:mt-5 sm:text-xs sm:tracking-[0.2em]">
                  Your journey. Your potential. Your choice.
                </p>

                <h3 className="mt-3 text-2xl font-extrabold leading-tight sm:mt-4 sm:text-4xl">
                  Let's shape your future,
                  <br className="hidden sm:block" /> together.
                </h3>

                <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-blue-100 sm:mt-5 sm:text-base">
                  You don't need all the answers before asking for guidance.
                  Start with one question and explore your options with TEJ Institute.
                </p>

                <a
                  href="https://wa.me/918333333928?text=Hello%20TEJ%20Institute%2C%20I%20would%20like%20to%20discuss%20academic%20and%20career%20counselling."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-4 text-center text-sm font-extrabold text-blue-950 shadow-xl transition hover:bg-amber-300 sm:mt-8 sm:inline-flex sm:w-auto sm:px-7 sm:text-base"
                >
                  Talk to a TEJ Mentor →
                </a>

                <p className="mt-4 text-xs leading-5 text-blue-200">
                  Contact TEJ Institute to discuss counselling availability.
                </p>
              </div>
            </div>
          </section>

          <div className="mt-6 text-center print:hidden">
            <button
              type="button"
              onClick={resetPage}
              className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100 sm:w-auto"
            >
              ← Back to Result Verification
            </button>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white px-4 py-5 text-center">
        <p className="text-sm font-bold text-blue-950">TEJ Institute</p>
        <p className="mt-1 text-xs text-slate-500">
          Awake Your Brilliance with TEJ
        </p>
        <p className="mt-3 text-xs text-slate-400">
          © {new Date().getFullYear()} TEJ Institute. All rights reserved.
        </p>
      </footer>

      {/* PRINT ONLY THE RESULT SHEET */}
      <style jsx global>{`
        @media print {
          body {
            background: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          body * {
            visibility: hidden;
          }

          #result-sheet,
          #result-sheet * {
            visibility: visible;
          }

          #result-sheet {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            margin: 0;
            border: none;
            border-radius: 0;
            box-shadow: none;
          }

          @page {
            size: A4;
            margin: 12mm;
          }
        }
      `}</style>
    </main>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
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
    <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 transition hover:shadow-lg sm:p-5">
      <span className="text-sm font-extrabold text-amber-600">
        {number}
      </span>

      <h4 className="mt-3 break-words text-base font-extrabold text-blue-950">
        {title}
      </h4>

      <p className="mt-3 text-sm leading-6 text-slate-600">
        {description}
      </p>
    </article>
  );
}