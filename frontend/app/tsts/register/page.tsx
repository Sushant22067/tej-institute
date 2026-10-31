
"use client";

import { FormEvent, useState } from "react";

type Result = {
  success: boolean;
  message: string;
  registrationNo?: string;
  rollNumber?: string;
  emailSent?: boolean;
};

const initialForm = {
  studentName: "",
  dateOfBirth: "",
  examDate: "",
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

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100";

export default function TSTSRegistrationPage() {
  const [form, setForm] = useState(initialForm);
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const update = (key: keyof typeof initialForm, value: string) =>
    setForm((old) => ({ ...old, [key]: value }));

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

      const data = (await response.json()) as Result;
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

  const textField = (
    key: keyof typeof initialForm,
    label: string,
    opts: {
      type?: string;
      required?: boolean;
      maxLength?: number;
      placeholder?: string;
    } = {}
  ) => (
    <label key={key} className="block text-sm font-medium text-slate-700">
      {label}
      {opts.required ? " *" : ""}
      <input
        className={inputClass}
        type={opts.type || "text"}
        value={form[key]}
        onChange={(e) => update(key, e.target.value)}
        required={opts.required}
        maxLength={opts.maxLength}
        placeholder={opts.placeholder}
        min={key === "previousPercentage" ? 0 : undefined}
        max={key === "previousPercentage" ? 100 : undefined}
        step={key === "previousPercentage" ? "0.01" : undefined}
      />
    </label>
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <header className="overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 px-6 py-9 text-white shadow-xl sm:px-10 sm:py-12">
          <div className="flex items-center gap-4">
            <img
              src="/images/logo.png"
              alt="TEJ Institute"
              className="h-16 w-16 rounded-xl bg-white object-contain p-1"
            />
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
                TEJ Institute
              </p>
              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                Scholarship Cum Talent Search Exam
              </h1>
              <p className="mt-2 italic text-blue-100">
                Awake Your Brilliance with TEJ
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-white/15 px-4 py-2">
              Classes 1–10
            </span>
            <span className="rounded-full bg-white/15 px-4 py-2">
              Offline Examination
            </span>
            <span className="rounded-full bg-white/15 px-4 py-2">
              TEJ Institute Centre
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
                <p className="mt-2 font-bold">
                  Registration number: {result.registrationNo}
                </p>
              )}

              {result.rollNumber && (
                <p className="mt-1 font-bold">
                  Student roll number: {result.rollNumber}
                </p>
              )}

              {result.success && (
                <p className="mt-2">
                  Mode: Offline · Examination centre: TEJ Institute Centre
                </p>
              )}
            </div>
          )}

          <h2 className="text-xl font-bold text-slate-900">
            Student Registration Form
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Enter accurate details. Your unique 8-digit roll number will be
            assigned automatically.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-8">
            <section>
              <h3 className="mb-4 border-b border-slate-100 pb-3 font-semibold">
                01. Student Details
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                {textField("studentName", "Student's Full Name", {
                  required: true,
                  maxLength: 100,
                  placeholder: "As per school records",
                })}

                {textField("dateOfBirth", "Date of Birth", {
                  type: "date",
                  required: true,
                })}

                {textField("examDate", "Date of Examination", {
                  type: "date",
                  required: true,
                })}

                <label className="block text-sm font-medium text-slate-700">
                  Gender *
                  <select
                    className={inputClass}
                    required
                    value={form.gender}
                    onChange={(e) => update("gender", e.target.value)}
                  >
                    <option value="">Select gender</option>
                    {["Male", "Female", "Other", "Prefer not to say"].map(
                      (x) => (
                        <option key={x}>{x}</option>
                      )
                    )}
                  </select>
                </label>

                <label className="block text-sm font-medium text-slate-700">
                  Current Standard / Class *
                  <select
                    className={inputClass}
                    required
                    value={form.currentClass}
                    onChange={(e) => update("currentClass", e.target.value)}
                  >
                    <option value="">Select class</option>
                    {Array.from({ length: 10 }, (_, i) =>
                      String(i + 1)
                    ).map((x) => (
                      <option key={x} value={x}>
                        Standard {x}
                      </option>
                    ))}
                  </select>
                </label>

                {textField(
                  "previousPercentage",
                  "Previous Exam Percentage",
                  {
                    type: "number",
                    placeholder: "e.g. 85.5",
                  }
                )}
              </div>
            </section>

            <section>
              <h3 className="mb-4 border-b border-slate-100 pb-3 font-semibold">
                02. School Details
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                {textField("schoolName", "School Name", {
                  required: true,
                  maxLength: 150,
                })}

                <label className="block text-sm font-medium text-slate-700">
                  School Board
                  <select
                    className={inputClass}
                    value={form.schoolBoard}
                    onChange={(e) => update("schoolBoard", e.target.value)}
                  >
                    <option value="">Select board (optional)</option>
                    {["State Board", "CBSE", "ICSE", "IB", "Other"].map(
                      (x) => (
                        <option key={x}>{x}</option>
                      )
                    )}
                  </select>
                </label>
              </div>
            </section>

            <section>
              <h3 className="mb-4 border-b border-slate-100 pb-3 font-semibold">
                03. Contact Details
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                {textField("studentEmail", "Student Email Address", {
                  type: "email",
                  required: true,
                  maxLength: 254,
                  placeholder: "student@example.com",
                })}

                {textField("studentPhone", "Student Contact Number", {
                  type: "tel",
                  required: true,
                  maxLength: 20,
                })}

                {textField("parentName", "Parent / Guardian Name", {
                  required: true,
                  maxLength: 100,
                })}

                {textField("parentPhone", "Parent / Guardian Phone", {
                  type: "tel",
                  required: true,
                  maxLength: 20,
                })}

                {textField("city", "City / Town", {
                  required: true,
                  maxLength: 100,
                })}

                <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
                  Full Address *
                  <textarea
                    className={inputClass}
                    rows={3}
                    maxLength={500}
                    required
                    value={form.address}
                    onChange={(e) => update("address", e.target.value)}
                  />
                </label>
              </div>
            </section>

            <section className="rounded-2xl bg-slate-50 p-4 sm:p-5">
              <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-700">
                <input
                  type="checkbox"
                  checked={guardianConsent}
                  onChange={(e) => setGuardianConsent(e.target.checked)}
                  required
                  className="mt-1 h-4 w-4 accent-blue-800"
                />
                <span>
                  I confirm that the information provided is accurate and
                  consent to TEJ Institute processing the information needed
                  for examination registration and communication as a
                  parent/legal guardian or authorised applicant.
                </span>
              </label>
            </section>

            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-950">
              <b>Examination date:</b>{" "}
              {form.examDate || "Select your examination date above"}
              <br />
              <b>Examination mode:</b> Offline
              <br />
              <b>Examination centre:</b> TEJ Institute Centre
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-950 px-6 py-4 font-semibold text-white shadow-md transition hover:bg-blue-800 disabled:opacity-60"
            >
              {loading ? "Submitting Registration..." : "Register for TSTS"}
            </button>
          </form>
        </section>

        <footer className="py-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} TEJ Institute · Awake Your Brilliance
          with TEJ
        </footer>
      </div>
    </main>
  );
}
