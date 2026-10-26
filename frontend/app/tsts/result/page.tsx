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

type ResultApiResponse = {
  success?: boolean;
  published?: boolean;
  message?: string;
  result?: Result;
};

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

    const normalizedRollNumber = rollNumber.trim();

    if (!/^\d{8}$/.test(normalizedRollNumber)) {
      setMessage("Please enter a valid 8-digit numerical roll number.");
      return;
    }

    if (!dateOfBirth) {
      setMessage("Please enter your date of birth.");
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
          rollNumber: normalizedRollNumber,
          dateOfBirth,
        }),
      });

      const data: ResultApiResponse = await response.json();

      if (!response.ok || !data.success) {
        setMessage(
          data.message || "Unable to verify your details. Please try again."
        );
        return;
      }

      if (!data.published || !data.result) {
        setMessage(
          data.message || "Your result has not been published yet."
        );
        return;
      }

      setResult(data.result);
    } catch {
      setMessage("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setRollNumber("");
    setDateOfBirth("");
    setMessage("");
    setResult(null);
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:py-16 print:bg-white print:py-0">
      <div className="mx-auto max-w-3xl">
        {/* Institute header */}
        <header className="rounded-3xl bg-gradient-to-r from-blue-950 to-blue-800 p-6 text-white shadow-lg sm:p-10 print:rounded-none print:bg-white print:text-slate-900 print:shadow-none">
          <div className="flex items-center gap-4">
            <img
              src="/images/logo.png"
              alt="TEJ Institute logo"
              className="h-16 w-16 shrink-0 rounded-xl bg-white object-contain p-1 sm:h-20 sm:w-20"
            />

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200 print:text-blue-800 sm:text-sm">
                TEJ Institute
              </p>

              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                TSTS Result Portal
              </h1>

              <p className="mt-2 text-sm text-blue-100 print:text-slate-600">
                Awake Your Brilliance with TEJ
              </p>
            </div>
          </div>
        </header>

        {/* Candidate verification form */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 print:hidden">
          <h2 className="text-xl font-bold text-slate-900">
            Check Your Result
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Enter your 8-digit TSTS roll number and date of birth used during
            registration to view your examination result.
          </p>

          <form onSubmit={checkResult} className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700">
              Roll Number
              <input
                required
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={rollNumber}
                onChange={(event) => {
                  const value = event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 8);

                  setRollNumber(value);
                  setMessage("");
                }}
                pattern="[0-9]{8}"
                minLength={8}
                maxLength={8}
                title="Enter exactly 8 numerical digits."
                placeholder="Enter your 8-digit roll number"
                aria-describedby="roll-number-help"
                className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
              />

              <span
                id="roll-number-help"
                className="mt-1 block text-xs font-normal text-slate-500"
              >
                Enter exactly 8 digits.
              </span>
            </label>

            <label className="text-sm font-semibold text-slate-700">
              Date of Birth
              <input
                required
                type="date"
                autoComplete="bday"
                value={dateOfBirth}
                max={new Date().toLocaleDateString("en-CA")}
                onChange={(event) => {
                  setDateOfBirth(event.target.value);
                  setMessage("");
                }}
                className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-blue-950 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
            >
              {loading ? "Verifying Details..." : "Check Result"}
            </button>
          </form>

          {message && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-950"
            >
              {message}
            </p>
          )}
        </section>

        {/* Published result sheet */}
        {result && (
          <section
            id="result-sheet"
            className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 print:mt-0 print:rounded-none print:border-0 print:p-0 print:shadow-none"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
                  TEJ Institute
                </p>

                <h2 className="mt-2 text-2xl font-bold text-slate-900">
                  TSTS Examination Result
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  TEJ Institute Scholarship Cum Talent Search Exam
                </p>
              </div>

              <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-800 print:border print:border-green-700">
                Published
              </span>
            </div>

            <div className="mt-6 rounded-xl bg-slate-50 p-5 print:border print:border-slate-200 print:bg-white">
              <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                <Info
                  label="Candidate Name"
                  value={result.studentName}
                />

                <Info
                  label="Roll Number"
                  value={result.rollNumber || "Not assigned"}
                />

                <Info
                  label="Registration Number"
                  value={result.registrationNo}
                />

                <Info
                  label="Class"
                  value={`Standard ${result.currentClass}`}
                />

                <Info
                  label="School"
                  value={result.schoolName}
                />

                <Info
                  label="Marks Obtained"
                  value={String(result.marks)}
                />

                <div className="sm:col-span-2">
                  <Info
                    label="Result Status"
                    value={result.status}
                  />
                </div>
              </div>
            </div>

            <p className="mt-5 text-xs leading-5 text-slate-500">
              This result reflects the information published by TEJ Institute.
              Please contact the institute if any details appear incorrect.
            </p>

            <div className="mt-6 flex flex-wrap gap-3 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl bg-blue-950 px-5 py-3 font-semibold text-white transition hover:bg-blue-800"
              >
                Print / Save as PDF
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Check Another Result
              </button>
            </div>
          </section>
        )}
      </div>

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
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
          }

          @page {
            size: A4;
            margin: 16mm;
          }
        }
      `}</style>
    </main>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>

      <p className="mt-1 break-words font-semibold text-slate-900">
        {value}
      </p>
    </div>
  );
}