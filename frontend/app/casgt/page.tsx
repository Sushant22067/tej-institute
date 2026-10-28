// app/casgt/page.tsx

"use client";



import { useEffect, useMemo, useState } from "react";

import { questions } from "@/lib/casgt-questions";



type Candidate = {

  name: string;

  dob: string;

  className: string;

  school: string;

  board: string;

  email: string;

  phone: string;

  guardian: string;
  parentMobile: string;
  preferredStream: string;
  city: string;
  area: string;
  address: string;

};



type Answers = Record<number, string | string[]>;



type Stage =

  | "instructions"

  | "registration"

  | "test"

  | "review"

  | "submitted";



const initialCandidate: Candidate = {

  name: "",

  dob: "",

  className: "10",

  school: "",

  board: "SSC",

  email: "",

  phone: "",

  guardian: "",
  parentMobile: "",
  preferredStream: "",
  city: "",
  area: "",
  address: "",

};



const sections: Record<string, string> = {

  A: "Numerical & Quantitative Reasoning",

  B: "Logical & Analytical Reasoning",

  C: "Scientific Reasoning",

  D: "Verbal & Language Reasoning",

  E: "Spatial & Abstract Reasoning",

  F: "Business & Financial Reasoning",

  G: "Creative & Divergent Thinking",

  H: "Career Interests & Work Preferences",

  I: "Learning Habits",

  J: "Educational Aspirations",

};



const sectionColors: Record<string, string> = {

  A: "bg-blue-100 text-blue-800",

  B: "bg-violet-100 text-violet-800",

  C: "bg-emerald-100 text-emerald-800",

  D: "bg-amber-100 text-amber-800",

  E: "bg-cyan-100 text-cyan-800",

  F: "bg-orange-100 text-orange-800",

  G: "bg-pink-100 text-pink-800",

  H: "bg-indigo-100 text-indigo-800",

  I: "bg-teal-100 text-teal-800",

  J: "bg-purple-100 text-purple-800",

};



export default function CASGTPage() {

  const [stage, setStage] = useState<Stage>("instructions");



  const [candidate, setCandidate] =

    useState<Candidate>(initialCandidate);



  const [answers, setAnswers] = useState<Answers>({});

  const [index, setIndex] = useState(0);

  const [seconds, setSeconds] = useState(3600);



  const [attemptId, setAttemptId] = useState("");

  const [registrationLoading, setRegistrationLoading] = useState(false);

  const [registrationError, setRegistrationError] = useState("");



  const [submitting, setSubmitting] = useState(false);

  const [submissionError, setSubmissionError] = useState("");



  const [submittedAt, setSubmittedAt] = useState("");



  const current = questions[index];



  const answered = useMemo(() => {

    return questions.filter((question) => {

      const value = answers[question.id];



      if (Array.isArray(value)) {

        return value.length > 0;

      }



      return typeof value === "string" && value.trim().length > 0;

    }).length;

  }, [answers]);



  const unanswered = questions.length - answered;



  useEffect(() => {

    if (stage !== "test") return;



    const timer = window.setInterval(() => {

      setSeconds((remaining) => {

        if (remaining <= 1) {

          window.clearInterval(timer);

          setSeconds(0);

          setStage("review");

          return 0;

        }



        return remaining - 1;

      });

    }, 1000);



    return () => window.clearInterval(timer);

  }, [stage]);



  function updateCandidate<K extends keyof Candidate>(

    key: K,

    value: Candidate[K]

  ) {

    setCandidate((previous) => ({

      ...previous,

      [key]: value,

    }));

  }



  function updateAnswer(id: number, value: string | string[]) {

    setAnswers((previous) => ({

      ...previous,

      [id]: value,

    }));

  }



  function toggleMulti(id: number, option: string) {

    const currentValue = answers[id];



    const existing = Array.isArray(currentValue)

      ? currentValue

      : [];



    const updated = existing.includes(option)

      ? existing.filter((item) => item !== option)

      : [...existing, option];



    updateAnswer(id, updated);

  }



  function formatTime(value: number) {

    const minutes = Math.floor(value / 60);

    const remainingSeconds = value % 60;



    return `${String(minutes).padStart(2, "0")}:${String(

      remainingSeconds

    ).padStart(2, "0")}`;

  }



  async function startTest(event?: React.FormEvent<HTMLFormElement>) {

    event?.preventDefault();



    setRegistrationError("");



    if (

      !candidate.name.trim() ||

      !candidate.dob ||

      !candidate.school.trim() ||

      !candidate.phone.trim() ||

      !candidate.guardian.trim() ||

      !candidate.parentMobile.trim() ||

      !candidate.preferredStream ||

      !candidate.city.trim() ||

      !candidate.area.trim() ||

      !candidate.address.trim() ||

      !candidate.board

    ) {

      setRegistrationError(

        "Please complete all required registration fields."

      );

      return;

    }



    if (!/^[0-9+\-()\s]{7,25}$/.test(candidate.phone.trim())) {

      setRegistrationError(

        "Please enter a valid phone number."

      );

      return;

    }



    if (!/^[6-9][0-9]{9}$/.test(candidate.parentMobile.trim())) {
      setRegistrationError("Please enter a valid 10-digit parent / guardian mobile number.");
      return;
    }

    if (candidate.email.trim()) {

      const emailValid =

        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate.email.trim());



      if (!emailValid) {

        setRegistrationError("Please enter a valid email address.");

        return;

      }

    }



    setRegistrationLoading(true);



    try {

      const response = await fetch("/api/casgt/register", {

        method: "POST",

        headers: {

          "Content-Type": "application/json",

        },

        body: JSON.stringify({

          ...candidate,

          name: candidate.name.trim(),

          school: candidate.school.trim(),

          phone: candidate.phone.trim(),

          email: candidate.email.trim(),

          guardian: candidate.guardian.trim(),
          parentMobile: candidate.parentMobile.trim(),
          preferredStream: candidate.preferredStream,
          city: candidate.city.trim(),
          area: candidate.area.trim(),
          address: candidate.address.trim(),

        }),

      });



      const result = await response.json();



      if (!response.ok || !result.success) {

        throw new Error(

          result.message || "Unable to complete registration."

        );

      }



      if (!result.registrationId) {

        throw new Error(

          "Registration was not confirmed by the server."

        );

      }



      setAttemptId(String(result.registrationId));

      setAnswers({});

      setIndex(0);

      setSeconds(3600);

      setSubmissionError("");

      setStage("test");

    } catch (error) {

      setRegistrationError(

        error instanceof Error

          ? error.message

          : "Registration failed. Please try again."

      );

    } finally {

      setRegistrationLoading(false);

    }

  }



  async function submitTest() {

    if (!attemptId || submitting) return;



    setSubmitting(true);

    setSubmissionError("");



    try {

      /*

       * Registration currently uses the enquiry API.

       * This stores the final answers in the browser until a dedicated

       * server-side test-submission API is connected.

       */

      const submission = {

        attemptId,

        candidate,

        answers,

        totalQuestions: questions.length,

        answeredQuestions: answered,

        submittedAt: new Date().toISOString(),

        status: "submitted",

      };



      localStorage.setItem(

        `tej-casgt-submission-${attemptId}`,

        JSON.stringify(submission)

      );



      localStorage.removeItem("tej-casgt-draft");



      setSubmittedAt(new Date().toLocaleString("en-IN"));

      setStage("submitted");

    } catch {

      setSubmissionError(

        "Your submission could not be saved in this browser. Please try again."

      );

    } finally {

      setSubmitting(false);

    }

  }



  function renderAnswerControl() {

    if (!current) return null;



    const value = answers[current.id];



    if (current.type === "rating") {

      return (

        <div className="space-y-4">

          <p className="text-sm text-slate-500">

            1 = Low interest · 5 = High interest

          </p>



          <div className="grid grid-cols-5 gap-3">

            {[1, 2, 3, 4, 5].map((rating) => {

              const selected = value === String(rating);



              return (

                <button

                  key={rating}

                  type="button"

                  onClick={() =>

                    updateAnswer(current.id, String(rating))

                  }

                  className={`rounded-xl border py-4 text-lg font-bold transition ${

                    selected

                      ? "border-blue-700 bg-blue-700 text-white"

                      : "border-slate-200 bg-white hover:border-blue-400"

                  }`}

                >

                  {rating}

                </button>

              );

            })}

          </div>

        </div>

      );

    }



    if (current.type === "multi") {

      const selectedOptions = Array.isArray(value) ? value : [];



      return (

        <div className="space-y-3">

          <p className="text-sm text-slate-500">

            Select all options that apply.

          </p>



          {current.options?.map((option) => {

            const checked = selectedOptions.includes(option);



            return (

              <label

                key={option}

                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${

                  checked

                    ? "border-blue-600 bg-blue-50"

                    : "border-slate-200 hover:border-slate-400"

                }`}

              >

                <input

                  type="checkbox"

                  checked={checked}

                  onChange={() => toggleMulti(current.id, option)}

                  className="mt-1 h-4 w-4 accent-blue-700"

                />



                <span className="text-sm leading-6">{option}</span>

              </label>

            );

          })}

        </div>

      );

    }



    if (current.type === "text") {

      return (

        <div className="space-y-2">

          <textarea

            value={typeof value === "string" ? value : ""}

            onChange={(event) =>

              updateAnswer(current.id, event.target.value)

            }

            rows={6}

            maxLength={5000}

            placeholder="Enter your answer here..."

            className="w-full resize-y rounded-xl border border-slate-300 bg-white p-4 text-sm leading-7 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"

          />



          {current.id === 30 && (

            <p className="text-sm text-amber-700">

              This question is incomplete in the supplied PDF. Please

              have the question paper corrected before conducting the

              official assessment.

            </p>

          )}



          {current.id === 42 && (

            <p className="text-sm text-amber-700">

              The supplied PDF only shows two answer options for this

              question. Please verify the original paper.

            </p>

          )}

        </div>

      );

    }



    return (

      <div className="space-y-3">

        {current.options?.map((option, optionIndex) => {

          const letter = ["A", "B", "C", "D"][optionIndex];

          const selected = value === option;



          return (

            <label

              key={option}

              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${

                selected

                  ? "border-blue-700 bg-blue-50"

                  : "border-slate-200 hover:border-slate-400"

              }`}

            >

              <input

                type="radio"

                name={`question-${current.id}`}

                value={option}

                checked={selected}

                onChange={() =>

                  updateAnswer(current.id, option)

                }

                className="mt-1 accent-blue-700"

              />



              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold">

                {letter}

              </span>



              <span className="text-sm leading-6">{option}</span>

            </label>

          );

        })}

      </div>

    );

  }



  return (

    <main className="min-h-screen bg-slate-50 text-slate-900">

      <header className="border-b border-slate-200 bg-white">

        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-5 sm:px-6">

          <div>

            <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-700">

              TEJ Institute

            </p>



            <h1 className="mt-1 text-lg font-bold sm:text-xl">

              Career Aptitude & Stream Guidance Test

            </h1>



            <p className="mt-1 text-xs text-slate-500">

              TEJ-CASGT · Class 10

            </p>

          </div>



          <div className="hidden rounded-xl bg-slate-100 px-4 py-3 text-right sm:block">

            <p className="text-xs text-slate-500">Assessment duration</p>

            <p className="font-bold">60 minutes</p>

          </div>

        </div>

      </header>



      <div className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10">

        {stage === "instructions" && (

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="bg-slate-950 px-6 py-8 text-white sm:px-9 sm:py-10">

              <p className="text-sm font-semibold uppercase tracking-widest text-blue-300">

                Aptitude Assessment Division

              </p>



              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">

                Discover your strengths.

              </h2>



              <p className="mt-4 max-w-2xl leading-7 text-slate-300">

                Explore your reasoning skills, personal interests,

                learning preferences and possible academic pathways

                through the TEJ Career Aptitude & Stream Guidance Test.

              </p>



              <div className="mt-7 flex flex-wrap gap-3">

                <InfoPill>60 minutes</InfoPill>

                <InfoPill>52 numbered items</InfoPill>

                <InfoPill>No negative marking</InfoPill>

              </div>

            </div>



            <div className="p-6 sm:p-9">

              <h3 className="text-xl font-bold">

                Instructions for candidates

              </h3>



              <div className="mt-5 grid gap-4 sm:grid-cols-2">

                {[

                  {

                    number: "01",

                    title: "Register first",

                    detail:

                      "Enter your personal, school and contact details accurately.",

                  },

                  {

                    number: "02",

                    title: "Manage your time",

                    detail:

                      "The assessment has a 60-minute time limit.",

                  },

                  {

                    number: "03",

                    title: "Answer honestly",

                    detail:

                      "The assessment explores aptitude, interests and preferences.",

                  },

                  {

                    number: "04",

                    title: "Review before submitting",

                    detail:

                      "Use the question navigator and review screen to check your responses.",

                  },

                ].map((item) => (

                  <div

                    key={item.number}

                    className="rounded-xl border border-slate-200 p-5"

                  >

                    <p className="text-sm font-bold text-blue-700">

                      {item.number}

                    </p>



                    <h4 className="mt-2 font-bold">{item.title}</h4>



                    <p className="mt-2 text-sm leading-6 text-slate-600">

                      {item.detail}

                    </p>

                  </div>

                ))}

              </div>



              <h3 className="mt-8 font-bold">Assessment sections</h3>



              <div className="mt-4 grid gap-3 sm:grid-cols-2">

                {Object.entries(sections).map(([key, title]) => (

                  <div

                    key={key}

                    className="flex items-center gap-3 rounded-xl bg-slate-50 p-3"

                  >

                    <span

                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${

                        sectionColors[key]

                      }`}

                    >

                      {key}

                    </span>



                    <span className="text-sm font-medium">{title}</span>

                  </div>

                ))}

              </div>



              <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">

                <strong>Before the official exam:</strong> Question 30 is

                incomplete in the supplied PDF, and Question 42 has

                missing options. These source-paper issues should be

                corrected before the assessment is published.

              </div>



              <button

                type="button"

                onClick={() => setStage("registration")}

                className="mt-7 w-full rounded-xl bg-blue-700 px-5 py-4 font-bold text-white transition hover:bg-blue-800"

              >

                I Have Read the Instructions — Continue

              </button>

            </div>

          </section>

        )}



        {stage === "registration" && (

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">

            <div className="mb-7">

              <p className="text-sm font-bold uppercase tracking-widest text-blue-700">

                Step 1 of 2

              </p>



              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">

                Student Registration

              </h2>



              <p className="mt-2 text-sm leading-6 text-slate-500">

                Your registration is recorded in the TEJ enquiry system

                before the assessment begins.

              </p>

            </div>



            <form

              onSubmit={startTest}

              className="grid gap-5 sm:grid-cols-2"

            >

              <FormField label="Full name" required>

                <input

                  required

                  maxLength={120}

                  autoComplete="name"

                  value={candidate.name}

                  onChange={(event) =>

                    updateCandidate("name", event.target.value)

                  }

                  className="casgt-field"

                  placeholder="Enter full name"

                />

              </FormField>



              <FormField label="Date of birth" required>

                <input

                  required

                  type="date"

                  max={new Date().toISOString().slice(0, 10)}

                  value={candidate.dob}

                  onChange={(event) =>

                    updateCandidate("dob", event.target.value)

                  }

                  className="casgt-field"

                />

              </FormField>



              <FormField label="Class">

                <input

                  readOnly

                  value="Class 10"

                  className="casgt-field bg-slate-100"

                />

              </FormField>



              <FormField label="Education board" required>

                <select

                  required

                  value={candidate.board}

                  onChange={(event) =>

                    updateCandidate("board", event.target.value)

                  }

                  className="casgt-field"

                >

                  <option value="SSC">SSC / State Board</option>

                  <option value="CBSE">CBSE</option>

                  <option value="ICSE">ICSE</option>

                  <option value="Other">Other</option>

                </select>

              </FormField>



              <FormField label="School name" required>

                <input

                  required

                  maxLength={200}

                  autoComplete="organization"

                  value={candidate.school}

                  onChange={(event) =>

                    updateCandidate("school", event.target.value)

                  }

                  className="casgt-field"

                  placeholder="Enter school name"

                />

              </FormField>



              <FormField label="Student contact number" required>

                <input

                  required

                  type="tel"

                  maxLength={25}

                  autoComplete="tel"

                  value={candidate.phone}

                  onChange={(event) =>

                    updateCandidate("phone", event.target.value)

                  }

                  className="casgt-field"

                  placeholder="Enter mobile number"

                />

              </FormField>



              <FormField label="Email address">

                <input

                  type="email"

                  maxLength={254}

                  autoComplete="email"

                  value={candidate.email}

                  onChange={(event) =>

                    updateCandidate("email", event.target.value)

                  }

                  className="casgt-field"

                  placeholder="Optional"

                />

              </FormField>



              <FormField label="Parent / guardian name">

                <input

                  maxLength={120}

                  value={candidate.guardian}

                  onChange={(event) =>

                    updateCandidate("guardian", event.target.value)

                  }

                  className="casgt-field"

                  placeholder="Optional"

                />

              </FormField>

              <FormField label="Parent / guardian mobile number" required>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[6-9][0-9]{9}"
                  value={candidate.parentMobile}
                  onChange={(event) =>
                    updateCandidate("parentMobile", event.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  className="casgt-field"
                  placeholder="10-digit mobile number"
                />
              </FormField>

              <FormField label="Preferred stream" required>
                <select
                  required
                  value={candidate.preferredStream}
                  onChange={(event) => updateCandidate("preferredStream", event.target.value)}
                  className="casgt-field"
                >
                  <option value="">Select preferred stream</option>
                  <option value="Science">Science</option>
                  <option value="Commerce">Commerce</option>
                  <option value="Arts/Humanities">Arts / Humanities</option>
                  <option value="Undecided">Undecided — need guidance</option>
                </select>
              </FormField>

              <FormField label="City / town / village" required>
                <input required maxLength={100} value={candidate.city}
                  onChange={(event) => updateCandidate("city", event.target.value)}
                  className="casgt-field" placeholder="Enter city or town" />
              </FormField>

              <FormField label="Area / locality" required>
                <input required maxLength={150} value={candidate.area}
                  onChange={(event) => updateCandidate("area", event.target.value)}
                  className="casgt-field" placeholder="Enter area or locality" />
              </FormField>

              <div className="sm:col-span-2">
                <FormField label="Full residential address" required>
                  <textarea required rows={3} maxLength={500} autoComplete="street-address"
                    value={candidate.address}
                    onChange={(event) => updateCandidate("address", event.target.value)}
                    className="casgt-field" placeholder="Building, street, landmark and PIN code" />
                </FormField>
              </div>

              <div className="sm:col-span-2">
                <label className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">

                  <input

                    type="checkbox"

                    required

                    className="mt-1 accent-blue-700"

                  />



                  <span>

                    I confirm that the information entered is accurate

                    and agree to submit it to TEJ Institute for

                    registration and career-guidance purposes.

                  </span>

                </label>

              </div>



              {registrationError && (

                <div

                  role="alert"

                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:col-span-2"

                >

                  {registrationError}

                </div>

              )}



              <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">

                <button

                  type="button"

                  disabled={registrationLoading}

                  onClick={() => {

                    setRegistrationError("");

                    setStage("instructions");

                  }}

                  className="rounded-xl border border-slate-300 px-5 py-4 font-semibold disabled:opacity-50"

                >

                  Back

                </button>



                <button

                  type="submit"

                  disabled={registrationLoading}

                  className="flex-1 rounded-xl bg-blue-700 px-5 py-4 font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"

                >

                  {registrationLoading

                    ? "Registering Candidate..."

                    : "Register & Start Assessment"}

                </button>

              </div>



              <p className="text-xs leading-5 text-slate-500 sm:col-span-2">

                The test will begin only after the server confirms

                successful registration.

              </p>

            </form>

          </section>

        )}



        {stage === "test" && current && (

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

            <div className="flex flex-wrap items-center justify-between gap-4">

              <div>

                <p className="text-xs uppercase tracking-widest text-slate-500">

                  Candidate

                </p>



                <p className="mt-1 font-bold">{candidate.name}</p>



                <p className="mt-1 text-xs text-slate-500">

                  Registration: {attemptId}

                </p>

              </div>



              <div

                className={`rounded-xl px-4 py-3 ${

                  seconds < 300

                    ? "bg-red-50 text-red-700"

                    : "bg-blue-50 text-blue-800"

                }`}

              >

                <p className="text-xs">Time remaining</p>



                <p className="font-mono text-2xl font-bold">

                  {formatTime(seconds)}

                </p>

              </div>

            </div>



            <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100">

              <div

                className="h-full rounded-full bg-blue-700 transition-all"

                style={{

                  width: `${((index + 1) / questions.length) * 100}%`,

                }}

              />

            </div>



            <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm text-slate-500">

              <span>

                Question {index + 1} of {questions.length}

              </span>



              <span>{answered} answered</span>

            </div>



            <div className="mt-7">

              <span

                className={`inline-flex rounded-lg px-3 py-2 text-xs font-bold ${

                  sectionColors[current.section]

                }`}

              >

                SECTION {current.section}

              </span>



              <p className="mt-2 text-sm font-medium text-slate-500">

                {sections[current.section]}

              </p>



              <h2 className="mt-4 text-xl font-bold leading-8 sm:text-2xl">

                {current.id}. {current.text}

              </h2>

            </div>



            <div className="mt-7">{renderAnswerControl()}</div>



            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">

              <button

                type="button"

                disabled={index === 0}

                onClick={() => setIndex((previous) => previous - 1)}

                className="rounded-xl border border-slate-300 px-5 py-3 font-semibold disabled:cursor-not-allowed disabled:opacity-40"

              >

                Previous

              </button>



              {index < questions.length - 1 ? (

                <button

                  type="button"

                  onClick={() => setIndex((previous) => previous + 1)}

                  className="rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"

                >

                  Save & Next

                </button>

              ) : (

                <button

                  type="button"

                  onClick={() => setStage("review")}

                  className="rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"

                >

                  Review Answers

                </button>

              )}

            </div>



            <button

              type="button"

              onClick={() => setStage("review")}

              className="mt-4 w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold hover:bg-slate-50"

            >

              Go to Review & Submit

            </button>



            <div className="mt-7 border-t border-slate-200 pt-5">

              <div className="mb-3 flex items-center justify-between gap-3">

                <h3 className="font-bold">Question navigator</h3>



                <span className="text-xs text-slate-500">

                  Green = answered

                </span>

              </div>



              <div className="grid grid-cols-7 gap-2 sm:grid-cols-10">

                {questions.map((question, questionIndex) => {

                  const value = answers[question.id];



                  const hasAnswer = Array.isArray(value)

                    ? value.length > 0

                    : typeof value === "string" &&

                      value.trim().length > 0;



                  return (

                    <button

                      key={question.id}

                      type="button"

                      onClick={() => setIndex(questionIndex)}

                      aria-label={`Go to question ${question.id}`}

                      className={`rounded-lg border p-2 text-sm font-semibold ${

                        questionIndex === index

                          ? "border-blue-700 bg-blue-700 text-white"

                          : hasAnswer

                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"

                            : "border-slate-200 bg-white"

                      }`}

                    >

                      {question.id}

                    </button>

                  );

                })}

              </div>

            </div>

          </section>

        )}



        {stage === "review" && (

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

            <p className="text-sm font-bold uppercase tracking-widest text-blue-700">

              Final review

            </p>



            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">

              Review your assessment

            </h2>



            <p className="mt-2 text-sm leading-6 text-slate-500">

              Select any question to return to it before submission.

            </p>



            <div className="mt-6 grid grid-cols-3 gap-3">

              <ReviewStat

                label="Total"

                value={questions.length}

                color="bg-slate-100"

              />



              <ReviewStat

                label="Answered"

                value={answered}

                color="bg-emerald-50"

              />



              <ReviewStat

                label="Pending"

                value={unanswered}

                color="bg-amber-50"

              />

            </div>



            <div className="mt-7 space-y-3">

              {questions.map((question, questionIndex) => {

                const value = answers[question.id];



                const hasAnswer = Array.isArray(value)

                  ? value.length > 0

                  : typeof value === "string" &&

                    value.trim().length > 0;



                return (

                  <button

                    key={question.id}

                    type="button"

                    onClick={() => {

                      setIndex(questionIndex);

                      setStage("test");

                    }}

                    className="flex w-full items-start justify-between gap-3 rounded-xl border border-slate-200 p-4 text-left hover:bg-slate-50"

                  >

                    <span className="min-w-0">

                      <span className="font-bold">

                        Q{question.id}.

                      </span>{" "}



                      <span className="text-sm leading-6 text-slate-600">

                        {question.text.length > 110

                          ? `${question.text.slice(0, 110)}…`

                          : question.text}

                      </span>

                    </span>



                    <span

                      className={`shrink-0 text-xs font-bold ${

                        hasAnswer

                          ? "text-emerald-700"

                          : "text-amber-700"

                      }`}

                    >

                      {hasAnswer ? "Answered" : "Pending"}

                    </span>

                  </button>

                );

              })}

            </div>



            {submissionError && (

              <p

                role="alert"

                className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700"

              >

                {submissionError}

              </p>

            )}



            <div className="mt-7 flex flex-col gap-3 sm:flex-row">

              <button

                type="button"

                onClick={() => setStage("test")}

                disabled={submitting}

                className="flex-1 rounded-xl border border-slate-300 px-5 py-4 font-semibold disabled:opacity-50"

              >

                Return to Assessment

              </button>



              <button

                type="button"

                disabled={submitting}

                onClick={() => {

                  if (

                    unanswered > 0 &&

                    !window.confirm(

                      `You have ${unanswered} unanswered items. Submit anyway?`

                    )

                  ) {

                    return;

                  }



                  if (

                    window.confirm(

                      "Are you sure you want to submit your assessment? You will not be able to edit your answers on this page afterwards."

                    )

                  ) {

                    void submitTest();

                  }

                }}

                className="flex-1 rounded-xl bg-blue-700 px-5 py-4 font-bold text-white hover:bg-blue-800 disabled:opacity-50"

              >

                {submitting ? "Submitting..." : "Confirm & Submit"}

              </button>

            </div>

          </section>

        )}



        {stage === "submitted" && (

          <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-9">

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-3xl font-bold text-emerald-700">

              ✓

            </div>



            <p className="mt-6 text-sm font-bold uppercase tracking-widest text-emerald-700">

              Submission confirmation

            </p>



            <h2 className="mt-2 text-3xl font-bold">

              Thank you, {candidate.name}.

            </h2>



            <p className="mt-3 leading-7 text-slate-600">

              Your assessment has been marked as submitted in this

              browser. Your registration is recorded through the TEJ

              enquiry API.

            </p>



            <div className="mt-7 rounded-xl border border-slate-200 p-5">

              <SummaryRow label="Candidate" value={candidate.name} />

              <SummaryRow label="Date of birth" value={candidate.dob} />

              <SummaryRow label="Class" value="Class 10" />

              <SummaryRow label="School" value={candidate.school} />

              <SummaryRow label="Board" value={candidate.board} />

              <SummaryRow label="Phone" value={candidate.phone} />

              <SummaryRow

                label="Email"

                value={candidate.email || "Not provided"}

              />

              <SummaryRow

                label="Parent / guardian"

                value={candidate.guardian || "Not provided"}

              />
              <SummaryRow label="Parent / guardian mobile" value={candidate.parentMobile} />
              <SummaryRow label="Preferred stream" value={candidate.preferredStream} />
              <SummaryRow label="City / town / village" value={candidate.city} />
              <SummaryRow label="Area / locality" value={candidate.area} />
              <SummaryRow label="Residential address" value={candidate.address} />

              <SummaryRow

                label="Registration reference"

                value={attemptId}

              />

              <SummaryRow

                label="Responses answered"

                value={`${answered} / ${questions.length}`}

              />

              <SummaryRow

                label="Submission time"

                value={submittedAt}

              />

            </div>



            <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">

              <strong>Important:</strong> Registration is saved in the

              server database, but the answers are currently saved only

              in this browser. Do not treat the submission as a

              securely recorded examination until a server-side

              submission API is connected.

            </div>

          </section>

        )}



        <footer className="mt-8 pb-4 text-center text-xs leading-6 text-slate-500">

          TEJ Institute · Career Aptitude & Stream Guidance Test

          <br />

          Focused Learning. Strong Foundations.

        </footer>

      </div>

    </main>

  );

}



function InfoPill({ children }: { children: React.ReactNode }) {

  return (

    <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium">

      {children}

    </span>

  );

}



function FormField({

  label,

  required,

  children,

}: {

  label: string;

  required?: boolean;

  children: React.ReactNode;

}) {

  return (

    <label className="block">

      <span className="mb-2 block text-sm font-semibold">

        {label}

        {required && <span className="ml-1 text-red-600">*</span>}

      </span>



      {children}

    </label>

  );

}



function ReviewStat({

  label,

  value,

  color,

}: {

  label: string;

  value: number;

  color: string;

}) {

  return (

    <div className={`rounded-xl p-4 ${color}`}>

      <p className="text-xs text-slate-600">{label}</p>

      <p className="mt-1 text-2xl font-bold">{value}</p>

    </div>

  );

}



function SummaryRow({

  label,

  value,

}: {

  label: string;

  value: string;

}) {

  return (
    <div className="flex flex-wrap justify-between gap-2 border-b border-slate-100 py-3 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="break-all text-right text-sm font-semibold">
        {value}
      </span>
    </div>
  );
}