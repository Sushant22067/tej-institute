"use client";

import { FormEvent, useState } from "react";

type ApiResponse = {
  success: boolean;
  message: string;
  registrationNo?: string;
  registrationSaved?: boolean;
};

const initialForm = {
  studentName: "",
  dateOfBirth: "",
  gender: "",
  currentClass: "",
  schoolName: "",
  schoolBoard: "",
  previousPercentage: "",
  studentEmail: "",
  studentPhone: "",
  parentName: "",
  parentPhone: "",
  address: "",
  city: "",
};

export default function TSTSRegistrationPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [form, setForm] = useState(initialForm);
  const [guardianConsent, setGuardianConsent] = useState(false);

  function updateField(name: string, value: string) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/tsts/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, guardianConsent }),
      });

      const data = (await response.json()) as ApiResponse;
      setResult(data);

      if (data.success) {
        setForm(initialForm);
        setGuardianConsent(false);
      }
    } catch {
      setResult({
        success: false,
        message: "Unable to connect to the server. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100";

  const labelClass = "block text-sm font-medium text-slate-700";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <header className="overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 px-6 py-9 text-white shadow-xl sm:px-10 sm:py-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
            TEJ Institute
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            TSTS Scholarship Examination
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
            Register for the TEJ Institute Scholarship Test Series.
            Complete the form carefully to receive your registration
            confirmation and admit card by email.
          </p>

          <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-white/15 px-4 py-2">
              Classes 1–10
            </span>
            <span className="rounded-full bg-white/15 px-4 py-2">
              Online Registration
            </span>
            <span className="rounded-full bg-white/15 px-4 py-2">
              PDF Admit Card
            </span>
          </div>
        </header>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-9">
          {result && (
            <div
              role="status"
              aria-live="polite"
              className={`mb-6 rounded-xl border p-4 text-sm ${
                result.success
                  ? "border-green-200 bg-green-50 text-green-900"
                  : "border-amber-200 bg-amber-50 text-amber-900"
              }`}
            >
              <p className="font-semibold">
                {result.success
                  ? "Registration completed"
                  : "Registration update"}
              </p>

              <p className="mt-1">{result.message}</p>

              {result.registrationNo && (
                <p className="mt-2 break-all font-bold">
                  Registration number: {result.registrationNo}
                </p>
              )}
            </div>
          )}

          <div className="mb-8">
            <h2 className="text-xl font-bold text-slate-900">
              Student Registration Form
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Fields marked with * are required. Enter an email address
              that you or your parent can access.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <section>
              <h3 className="mb-4 border-b border-slate-100 pb-3 font-semibold text-slate-900">
                01. Student Details
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Student's Full Name *
                    <input
                      className={inputClass}
                      name="studentName"
                      value={form.studentName}
                      onChange={(e) =>
                        updateField("studentName", e.target.value)
                      }
                      autoComplete="name"
                      maxLength={100}
                      required
                      placeholder="Enter full name as per school records"
                    />
                  </label>
                </div>

                <div>
                  <label className={labelClass}>
                    Date of Birth *
                    <input
                      className={inputClass}
                      type="date"
                      name="dateOfBirth"
                      value={form.dateOfBirth}
                      onChange={(e) =>
                        updateField("dateOfBirth", e.target.value)
                      }
                      max={new Date().toISOString().slice(0, 10)}
                      required
                    />
                  </label>
                </div>

                <div>
                  <label className={labelClass}>
                    Gender *
                    <select
                      className={inputClass}
                      name="gender"
                      value={form.gender}
                      onChange={(e) =>
                        updateField("gender", e.target.value)
                      }
                      required
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">
                        Prefer not to say
                      </option>
                    </select>
                  </label>
                </div>

                <div>
                  <label className={labelClass}>
                    Current Standard / Class *
                    <select
                      className={inputClass}
                      name="currentClass"
                      value={form.currentClass}
                      onChange={(e) =>
                        updateField("currentClass", e.target.value)
                      }
                      required
                    >
                      <option value="">Select class</option>
                      {Array.from({ length: 10 }, (_, i) => i + 1).map(
                        (grade) => (
                          <option key={grade} value={String(grade)}>
                            Standard {grade}
                          </option>
                        ),
                      )}
                    </select>
                  </label>
                </div>

                <div>
                  <label className={labelClass}>
                    Previous Exam Percentage
                    <input
                      className={inputClass}
                      type="number"
                      name="previousPercentage"
                      value={form.previousPercentage}
                      onChange={(e) =>
                        updateField("previousPercentage", e.target.value)
                      }
                      min="0"
                      max="100"
                      step="0.01"
                      placeholder="e.g. 85.5"
                    />
                  </label>
                </div>
              </div>
            </section>

            <section>
              <h3 className="mb-4 border-b border-slate-100 pb-3 font-semibold text-slate-900">
                02. School Details
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    School Name *
                    <input
                      className={inputClass}
                      name="schoolName"
                      value={form.schoolName}
                      onChange={(e) =>
                        updateField("schoolName", e.target.value)
                      }
                      maxLength={150}
                      required
                      placeholder="Enter your school's name"
                    />
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    School Board
                    <select
                      className={inputClass}
                      name="schoolBoard"
                      value={form.schoolBoard}
                      onChange={(e) =>
                        updateField("schoolBoard", e.target.value)
                      }
                    >
                      <option value="">Select board (optional)</option>
                      <option value="State Board">State Board</option>
                      <option value="CBSE">CBSE</option>
                      <option value="ICSE">ICSE</option>
                      <option value="IB">IB</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>
                </div>
              </div>
            </section>

            <section>
              <h3 className="mb-4 border-b border-slate-100 pb-3 font-semibold text-slate-900">
                03. Contact Details
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Student Email Address *
                    <input
                      className={inputClass}
                      type="email"
                      name="studentEmail"
                      value={form.studentEmail}
                      onChange={(e) =>
                        updateField("studentEmail", e.target.value)
                      }
                      autoComplete="email"
                      maxLength={254}
                      required
                      placeholder="student@example.com"
                    />
                  </label>
                  <p className="mt-1 text-xs text-slate-500">
                    The admit card will be emailed to this address.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>
                    Student Contact Number *
                    <input
                      className={inputClass}
                      type="tel"
                      name="studentPhone"
                      value={form.studentPhone}
                      onChange={(e) =>
                        updateField("studentPhone", e.target.value)
                      }
                      autoComplete="tel"
                      maxLength={20}
                      required
                    />
                  </label>
                </div>

                <div>
                  <label className={labelClass}>
                    Parent / Guardian Name *
                    <input
                      className={inputClass}
                      name="parentName"
                      value={form.parentName}
                      onChange={(e) =>
                        updateField("parentName", e.target.value)
                      }
                      maxLength={100}
                      required
                    />
                  </label>
                </div>

                <div>
                  <label className={labelClass}>
                    Parent / Guardian Phone *
                    <input
                      className={inputClass}
                      type="tel"
                      name="parentPhone"
                      value={form.parentPhone}
                      onChange={(e) =>
                        updateField("parentPhone", e.target.value)
                      }
                      autoComplete="tel"
                      maxLength={20}
                      required
                    />
                  </label>
                </div>

                <div>
                  <label className={labelClass}>
                    City / Town *
                    <input
                      className={inputClass}
                      name="city"
                      value={form.city}
                      onChange={(e) =>
                        updateField("city", e.target.value)
                      }
                      maxLength={100}
                      required
                      placeholder="e.g. Virar"
                    />
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Full Address *
                    <textarea
                      className={inputClass}
                      name="address"
                      value={form.address}
                      onChange={(e) =>
                        updateField("address", e.target.value)
                      }
                      maxLength={500}
                      required
                      rows={3}
                      placeholder="House / building, area and locality"
                    />
                  </label>
                </div>
              </div>
            </section>

            <section className="rounded-2xl bg-slate-50 p-4 sm:p-5">
              <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-700">
                <input
                  type="checkbox"
                  checked={guardianConsent}
                  onChange={(e) => setGuardianConsent(e.target.checked)}
                  required
                  className="mt-1 h-4 w-4 shrink-0 accent-blue-800"
                />
                <span>
                  I confirm that the information provided is accurate.
                  I am the student's parent or legal guardian, or have
                  their authorization to submit this registration. I
                  consent to TEJ Institute processing the information
                  needed for examination registration and communication.
                </span>
              </label>
            </section>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-950 px-6 py-4 font-semibold text-white shadow-md transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Submitting Registration..." : "Register for TSTS"}
            </button>

            <p className="text-center text-xs leading-5 text-slate-500">
              Please check your email after registration. If you do not
              receive your admit card, contact TEJ Institute and provide
              your registration details if available.
            </p>
          </form>
        </section>

        <footer className="py-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} TEJ Institute. All rights reserved.
        </footer>
      </div>
    </main>
  );
}