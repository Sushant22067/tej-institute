"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  APTITUDE_GUIDES,
  APTITUDE_QUESTIONS,
  AptitudeDomainId,
  INTEREST_FIELDS,
  INTEREST_ITEMS,
  InterestFieldId,
  POST_10TH_PATHWAYS,
} from "./dishaData";

type Stage = "register" | "test" | "result";

interface StudentProfile {
  seatNo: string;
  // Student & Academic Details
  fullName: string;
  phone: string;
  email: string;
  dob: string;
  currentClass: string;
  schoolBoard: string;
  schoolName: string;
  course: string;
  assessmentTarget: string;
  // Parent / Guardian Details
  parentName: string;
  parentPhone: string;
  // Stream & Residential Details
  preferredStream: string;
  city: string;
  area: string;
  address: string;
}

const INITIAL_STUDENT: StudentProfile = {
  seatNo: "",
  fullName: "",
  phone: "",
  email: "",
  dob: "",
  currentClass: "Class 10",
  schoolBoard: "Maharashtra State Board (SSC)",
  schoolName: "",
  course: "TEJ Disha — Class 10 Career Assessment",
  assessmentTarget: "Stream Selection & Career Guidance",
  parentName: "",
  parentPhone: "",
  preferredStream: "Undecided (Seeking Guidance)",
  city: "Virar",
  area: "",
  address: "",
};

const LIKERT_OPTIONS = [
  { value: 1, label: "Strongly Dislike" },
  { value: 2, label: "Dislike" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Like" },
  { value: 5, label: "Strongly Like" },
];

function getAptitudeCategory(score: number) {
  if (score <= 33) {
    return {
      label: "Needs Improvement",
      badgeClass: "bg-red-50 text-red-700 border-red-200",
      barColor: "#dc2626",
    };
  }
  if (score <= 66) {
    return {
      label: "Average",
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      barColor: "#d97706",
    };
  }
  return {
    label: "Above Average",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    barColor: "#059669",
  };
}

export default function TejDishaPage() {
  const [stage, setStage] = useState<Stage>("register");
  const [activePart, setActivePart] = useState<"A" | "B">("A");
  const [showAnswerKey, setShowAnswerKey] = useState(false);

  const [enquiryId, setEnquiryId] = useState<string | null>(null);
  const [isSubmittingReg, setIsSubmittingReg] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  const [student, setStudent] = useState<StudentProfile>(INITIAL_STUDENT);

  const [interestAnswers, setInterestAnswers] = useState<Record<string, number>>({});
  const [aptitudeAnswers, setAptitudeAnswers] = useState<Record<number, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(45 * 60);

  useEffect(() => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setStudent((prev) => ({ ...prev, seatNo: `TD26-${randomNum}` }));
  }, []);

  useEffect(() => {
    if (stage !== "test") return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  const interestScores = useMemo(() => {
    const totals: Record<InterestFieldId, number> = {
      agriculture: 0,
      arts: 0,
      commerce: 0,
      fineArts: 0,
      health: 0,
      technical: 0,
      uniformed: 0,
    };
    for (const item of INTEREST_ITEMS) {
      const val = interestAnswers[item.id] ?? 3;
      totals[item.field] += val * 5;
    }
    return totals;
  }, [interestAnswers]);

  const aptitudeScores = useMemo(() => {
    const counts: Record<AptitudeDomainId, number> = {
      verbal: 0,
      logical: 0,
      spatial: 0,
      numerical: 0,
    };
    for (const q of APTITUDE_QUESTIONS) {
      if (aptitudeAnswers[q.id] === q.correctIndex) {
        counts[q.domain] += 1;
      }
    }
    return {
      verbal: Math.round(counts.verbal * 16.5),
      logical: Math.round(counts.logical * 16.5),
      spatial: Math.round(counts.spatial * 16.5),
      numerical: Math.round(counts.numerical * 16.5),
    };
  }, [aptitudeAnswers]);

  const topCareerFields = useMemo(() => {
    return [...INTEREST_FIELDS]
      .map((f) => ({ ...f, score: interestScores[f.id] }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);
  }, [interestScores]);

  const handleStartTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    if (!student.fullName.trim()) {
      setRegError("Please enter the student's full name.");
      return;
    }
    if (!/^\d{10}$/.test(student.phone.trim())) {
      setRegError("Please enter a valid 10-digit student mobile number.");
      return;
    }
    if (student.parentPhone.trim() && !/^\d{10}$/.test(student.parentPhone.trim())) {
      setRegError("Parent / guardian mobile number must be 10 digits.");
      return;
    }

    try {
      setIsSubmittingReg(true);
      const res = await fetch("/api/staff/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REGISTER",
          ...student,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Registration failed. Please try again.");
      }

      if (data.enquiryId) {
        setEnquiryId(String(data.enquiryId));
      }

      setSecondsLeft(45 * 60);
      setActivePart("A");
      setStage("test");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      setRegError(
        err instanceof Error ? err.message : "Network error while saving registration."
      );
    } finally {
      setIsSubmittingReg(false);
    }
  };

  const handleSubmitTest = async () => {
    if (enquiryId) {
      const topCareersText = topCareerFields
        .map((f) => `${f.title} (${f.score}/100)`)
        .join(", ");

      const aptitudeText = `Verbal: ${aptitudeScores.verbal}, Logical: ${aptitudeScores.logical}, Spatial: ${aptitudeScores.spatial}, Numerical: ${aptitudeScores.numerical}`;

      const completedNotes = [
        `[TEJ DISHA COMPLETED]`,
        `Seat No: ${student.seatNo}`,
        `Class/Board: ${student.currentClass} (${student.schoolBoard})`,
        `School: ${student.schoolName || "—"}`,
        `Preferred Stream: ${student.preferredStream}`,
        `Parent: ${student.parentName || "—"} (${student.parentPhone || "—"})`,
        `Location: ${student.area || "—"}, ${student.city || "—"}`,
        `Top Interests: ${topCareersText}`,
        `Aptitude Scores: ${aptitudeText}`,
      ].join(" | ");

      fetch("/api/staff/enquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "COMPLETE_DISHA",
          enquiryId,
          notes: completedNotes,
        }),
      }).catch((err) => console.error("Score sync error:", err));
    }

    setStage("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLoadSampleReport = () => {
    setEnquiryId(null);
    setStudent({
      ...INITIAL_STUDENT,
      seatNo: "TD26-3514",
      fullName: "YADAV SUSHANT TEJU",
      phone: "9876543210",
      email: "sushant.yadav@example.com",
      dob: "2010-05-14",
      currentClass: "Class 10",
      schoolBoard: "Maharashtra State Board (SSC)",
      schoolName: "1808218 — St. Xavier's High School, Virar",
      assessmentTarget: "JEE / MHT-CET / Stream Guidance",
      parentName: "TEJU YADAV",
      parentPhone: "9876543211",
      preferredStream: "Science (PCM)",
      city: "Virar",
      area: "Virar West",
      address: "Station Road, Virar West, Dist. Palghar",
    });

    const sampleInterest: Record<string, number> = {};
    const targetRatings: Record<InterestFieldId, number[]> = {
      agriculture: [3, 3, 3, 3],
      arts: [3, 4, 3, 3],
      commerce: [4, 5, 4, 4],
      fineArts: [3, 3, 3, 3],
      health: [4, 4, 4, 4],
      technical: [4, 3, 4, 3],
      uniformed: [4, 4, 4, 4],
    };
    INTEREST_ITEMS.forEach((item, idx) => {
      sampleInterest[item.id] = targetRatings[item.field][idx % 4];
    });
    setInterestAnswers(sampleInterest);

    const sampleApt: Record<number, number> = {};
    APTITUDE_QUESTIONS.forEach((q) => {
      if (q.domain === "spatial" && q.id <= 17) {
        sampleApt[q.id] = q.correctIndex;
      } else if (q.id === 1 || q.id === 7 || q.id === 19) {
        sampleApt[q.id] = q.correctIndex;
      } else {
        sampleApt[q.id] = (q.correctIndex + 1) % 4;
      }
    });
    setAptitudeAnswers(sampleApt);
    setStage("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetNewAssessment = () => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setEnquiryId(null);
    setRegError(null);
    setInterestAnswers({});
    setAptitudeAnswers({});
    setShowAnswerKey(false);
    setStudent({
      ...INITIAL_STUDENT,
      seatNo: `TD26-${randomNum}`,
    });
    setStage("register");
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const partACompleted = Object.keys(interestAnswers).length;
  const partBCompleted = Object.keys(aptitudeAnswers).length;

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-slate-900">
      {/* =========================================================
          DEDICATED TEJ DISHA PORTAL HEADER (Hidden on PDF Print)
         ========================================================= */}
      <header className="border-b border-slate-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-sm font-extrabold tracking-tight text-white shadow-xs">
              TEJ
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight text-slate-900">
                  TEJ DISHA
                </span>
                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 ring-1 ring-blue-200">
                  Career &amp; Aptitude Portal
                </span>
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                An Initiative by TEJ Institute • Virar &amp; Vasai
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {stage !== "register" && (
              <span className="hidden rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 sm:inline-block">
                Seat: {student.seatNo}
              </span>
            )}
            <Link
              href="/"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ← Back to TEJ Institute
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* =========================================================
            STAGE 1: FULL CANDIDATE REGISTRATION & PORTAL LANDING
           ========================================================= */}
        {stage === "register" && (
          <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
            {/* Compact Portal Hero Card */}
            <div className="mb-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    Career Inclination & Aptitude Assessment (Class 10 Stream Guidance)
                  </div>
                  <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    Discover Your Right Stream After 10th with{" "}
                    <span className="text-blue-600">TEJ Disha</span>
                  </h1>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Evaluate your career inclination across <strong>7 fields</strong> and
                    cognitive strengths across <strong>4 aptitude domains</strong>.
                    Complete the assessment to generate and download your official 2-page
                    PDF scorecard immediately.
                  </p>
                </div>

                {/* Inline Key Metrics */}
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:shrink-0">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center">
                    <div className="text-lg font-extrabold text-slate-900">52</div>
                    <div className="text-[11px] font-medium text-slate-500">Questions</div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center">
                    <div className="text-lg font-extrabold text-blue-600">45m</div>
                    <div className="text-[11px] font-medium text-slate-500">Duration</div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center">
                    <div className="text-lg font-extrabold text-emerald-600">PDF</div>
                    <div className="text-[11px] font-medium text-slate-500">Scorecard</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 12-Column Grid: Registration Form (8 cols) + Test Structure (4 cols) */}
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Comprehensive Candidate Registration Card */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Candidate Registration Form
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Complete all sections below to register for TEJ Disha and generate
                      your personalized scorecard.
                    </p>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-3 py-1 font-mono text-xs font-bold text-slate-800">
                    Seat No: {student.seatNo}
                  </span>
                </div>

                <form onSubmit={handleStartTest} className="mt-5 space-y-6">
                  {regError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                      {regError}
                    </div>
                  )}

                  {/* SECTION 1: STUDENT & ACADEMIC DETAILS */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">
                      1. Student &amp; Academic Details
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Student Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="SURNAME FIRSTNAME FATHERNAME"
                          value={student.fullName}
                          onChange={(e) =>
                            setStudent({
                              ...student,
                              fullName: e.target.value.toUpperCase(),
                            })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium uppercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Student Mobile <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          pattern="[0-9]{10}"
                          placeholder="10-digit mobile number"
                          value={student.phone}
                          onChange={(e) =>
                            setStudent({
                              ...student,
                              phone: e.target.value.replace(/\D/g, ""),
                            })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Email Address
                        </label>
                        <input
                          type="email"
                          placeholder="student@example.com"
                          value={student.email}
                          onChange={(e) =>
                            setStudent({ ...student, email: e.target.value })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Date of Birth
                        </label>
                        <input
                          type="date"
                          value={student.dob}
                          onChange={(e) =>
                            setStudent({ ...student, dob: e.target.value })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Current Class
                        </label>
                        <select
                          value={student.currentClass}
                          onChange={(e) =>
                            setStudent({ ...student, currentClass: e.target.value })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                        >
                          <option value="Class 9">Class 9</option>
                          <option value="Class 10">Class 10</option>
                          <option value="Class 10 Appeared / Passed">
                            Class 10 Appeared / Passed
                          </option>
                          <option value="Class 11">Class 11</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          School Board
                        </label>
                        <select
                          value={student.schoolBoard}
                          onChange={(e) =>
                            setStudent({ ...student, schoolBoard: e.target.value })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                        >
                          <option value="Maharashtra State Board (SSC)">
                            Maharashtra State Board (SSC)
                          </option>
                          <option value="CBSE">CBSE</option>
                          <option value="ICSE">ICSE</option>
                          <option value="IGCSE / IB">IGCSE / IB</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        School Name
                      </label>
                      <input
                        type="text"
                        placeholder="Enter your school name (or School Index No.)"
                        value={student.schoolName}
                        onChange={(e) =>
                          setStudent({ ...student, schoolName: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Course
                        </label>
                        <input
                          type="text"
                          readOnly
                          value={student.course}
                          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm font-semibold text-slate-700 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Assessment / Target
                        </label>
                        <select
                          value={student.assessmentTarget}
                          onChange={(e) =>
                            setStudent({ ...student, assessmentTarget: e.target.value })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                        >
                          <option value="Stream Selection & Career Guidance">
                            Stream Selection &amp; Career Guidance
                          </option>
                          <option value="JEE Main / Advanced">
                            JEE Main / Advanced
                          </option>
                          <option value="NEET UG (Medical)">NEET UG (Medical)</option>
                          <option value="MHT-CET (Engineering / Pharmacy)">
                            MHT-CET (Engineering / Pharmacy)
                          </option>
                          <option value="Class 11–12 HSC Boards">
                            Class 11–12 HSC Boards
                          </option>
                          <option value="NDA / Uniformed Services">
                            NDA / Uniformed Services
                          </option>
                          <option value="CA / Commerce Foundation">
                            CA / Commerce Foundation
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: PARENT / GUARDIAN DETAILS */}
                  <div className="space-y-4 border-t border-slate-100 pt-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">
                      2. Parent / Guardian Details
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Parent / Guardian Name
                        </label>
                        <input
                          type="text"
                          placeholder="Father / Mother / Guardian full name"
                          value={student.parentName}
                          onChange={(e) =>
                            setStudent({
                              ...student,
                              parentName: e.target.value.toUpperCase(),
                            })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm uppercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Parent / Guardian Mobile
                        </label>
                        <input
                          type="tel"
                          maxLength={10}
                          placeholder="10-digit parent mobile number"
                          value={student.parentPhone}
                          onChange={(e) =>
                            setStudent({
                              ...student,
                              parentPhone: e.target.value.replace(/\D/g, ""),
                            })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SECTION 3: STREAM & RESIDENTIAL DETAILS */}
                  <div className="space-y-4 border-t border-slate-100 pt-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">
                      3. Stream &amp; Residential Details
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Preferred Stream
                        </label>
                        <select
                          value={student.preferredStream}
                          onChange={(e) =>
                            setStudent({ ...student, preferredStream: e.target.value })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                        >
                          <option value="Undecided (Seeking Guidance)">
                            Undecided (Seeking Guidance)
                          </option>
                          <option value="Science (PCM)">Science (PCM)</option>
                          <option value="Science (PCB)">Science (PCB)</option>
                          <option value="Science (PCMB)">Science (PCMB)</option>
                          <option value="Commerce">Commerce</option>
                          <option value="Arts / Humanities">Arts / Humanities</option>
                          <option value="Polytechnic / Vocational">
                            Polytechnic / Vocational
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          City / Town / Village
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Virar / Vasai / Nalasopara"
                          value={student.city}
                          onChange={(e) =>
                            setStudent({ ...student, city: e.target.value })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Area / Locality
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Virar West / Vasai East"
                          value={student.area}
                          onChange={(e) =>
                            setStudent({ ...student, area: e.target.value })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Full Residential Address
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Building / Flat No., Street, Landmark, Pincode"
                        value={student.address}
                        onChange={(e) =>
                          setStudent({ ...student, address: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                      />
                    </div>
                  </div>

                  {/* Form Submit Actions */}
                  <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                    <button
                      type="submit"
                      disabled={isSubmittingReg}
                      className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-600/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmittingReg
                        ? "Saving & Starting..."
                        : "Start TEJ Disha Assessment →"}
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadSampleReport}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Preview Sample PDF Scorecard
                    </button>
                  </div>
                </form>
              </div>

              {/* Assessment Structure Card (4 cols) */}
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7 lg:col-span-4">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                    Assessment Structure
                  </h3>

                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-blue-700">
                          PART A • CAREER INCLINATION
                        </span>
                        <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                          28 Items • 15 Mins
                        </span>
                      </div>
                      <div className="mt-1 text-sm font-bold text-slate-900">
                        Career Interest Inventory
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        Measures interest inclination across Agriculture, Arts &amp;
                        Humanities, Commerce, Fine Arts, Health Sciences, Technical, and
                        Uniformed Services.
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-blue-700">
                          PART B • APTITUDE EVALUATION
                        </span>
                        <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                          24 MCQs • 30 Mins
                        </span>
                      </div>
                      <div className="mt-1 text-sm font-bold text-slate-900">
                        Cognitive Aptitude Test
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        Tests Verbal, Logical, Spatial, and Numerical reasoning through
                        timed multiple-choice questions.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Official Score Bands */}
                <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                  <div className="text-xs font-bold text-slate-900">
                    Official Aptitude Evaluation Bands (0–99)
                  </div>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="rounded-lg border border-red-200 bg-white px-2 py-1.5">
                      <div className="font-bold text-red-700">0 – 33</div>
                      <div className="text-[10px] text-slate-600">Needs Work</div>
                    </div>
                    <div className="rounded-lg border border-amber-200 bg-white px-2 py-1.5">
                      <div className="font-bold text-amber-700">34 – 66</div>
                      <div className="text-[10px] text-slate-600">Average</div>
                    </div>
                    <div className="rounded-lg border border-emerald-200 bg-white px-2 py-1.5">
                      <div className="font-bold text-emerald-700">67 – 99</div>
                      <div className="text-[10px] text-slate-600">Above Avg</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* =========================================================
            STAGE 2: INTERACTIVE TEST ENGINE (PART A & PART B)
           ========================================================= */}
        {stage === "test" && (
          <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
            {/* Sticky Exam Status Bar */}
            <div className="sticky top-2 z-20 mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
              <div>
                <div className="text-sm font-bold text-slate-900">{student.fullName}</div>
                <div className="text-xs text-slate-500">
                  Seat No: <span className="font-mono font-semibold">{student.seatNo}</span> •{" "}
                  {student.currentClass} ({student.schoolBoard})
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="hidden text-right text-xs sm:block">
                  <div className="text-slate-500">Attempted</div>
                  <div className="font-bold text-slate-900">
                    Part A: <span className="text-blue-600">{partACompleted}/28</span> •
                    Part B: <span className="text-blue-600">{partBCompleted}/24</span>
                  </div>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 font-mono text-sm font-bold text-amber-800">
                  ⏱ {formatTimer(secondsLeft)}
                </div>
              </div>
            </div>

            {/* Section Switcher Tabs */}
            <div className="mb-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setActivePart("A")}
                className={`rounded-xl border px-4 py-3 text-left transition ${
                  activePart === "A"
                    ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <div className="text-[11px] font-semibold uppercase opacity-80">
                  Section 1 • Interest Inventory
                </div>
                <div className="text-sm font-bold">
                  Part A: Career Inclination ({partACompleted}/28)
                </div>
              </button>
              <button
                type="button"
                onClick={() => setActivePart("B")}
                className={`rounded-xl border px-4 py-3 text-left transition ${
                  activePart === "B"
                    ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <div className="text-[11px] font-semibold uppercase opacity-80">
                  Section 2 • Cognitive Reasoning
                </div>
                <div className="text-sm font-bold">
                  Part B: Aptitude Evaluation ({partBCompleted}/24)
                </div>
              </button>
            </div>

            {/* PART A: INTEREST INVENTORY */}
            {activePart === "A" && (
              <div className="space-y-4">
                <div className="rounded-xl border border-blue-200 bg-blue-50/80 px-5 py-3 text-xs text-blue-950">
                  <strong>Instructions:</strong> Rate how much you enjoy or would like to
                  perform each activity from <strong>1 (Strongly Dislike)</strong> to{" "}
                  <strong>5 (Strongly Like)</strong>.
                </div>

                {INTEREST_ITEMS.map((item, index) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                  >
                    <p className="text-sm font-semibold text-slate-900">
                      <span className="mr-2 inline-block rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                        {index + 1}. {item.id}
                      </span>
                      {item.text}
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {LIKERT_OPTIONS.map((opt) => {
                        const selected = interestAnswers[item.id] === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              setInterestAnswers((prev) => ({
                                ...prev,
                                [item.id]: opt.value,
                              }))
                            }
                            className={`rounded-xl border px-3 py-2 text-center text-xs font-medium transition ${
                              selected
                                ? "border-blue-600 bg-blue-600 text-white shadow-2xs"
                                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-white"
                            }`}
                          >
                            <div className="text-sm font-bold">{opt.value}</div>
                            <div className="mt-0.5 text-[11px] opacity-90">{opt.label}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActivePart("B");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                  >
                    Save &amp; Proceed to Part B (Aptitude Test) →
                  </button>
                </div>
              </div>
            )}

            {/* PART B: COGNITIVE APTITUDE */}
            {activePart === "B" && (
              <div className="space-y-4">
                <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-5 py-3 text-xs text-amber-950">
                  <strong>Instructions:</strong> Answer all 24 multiple-choice questions
                  across Verbal (Q1–Q6), Logical (Q7–Q12), Spatial (Q13–Q18), and
                  Numerical (Q19–Q24).
                </div>

                {APTITUDE_QUESTIONS.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <span className="rounded-md bg-blue-600 px-2 py-0.5 font-mono text-xs font-bold text-white">
                        Q{q.id}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                        {q.domain} Aptitude
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-slate-900">{q.question}</p>

                    <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = aptitudeAnswers[q.id] === optIdx;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setAptitudeAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className={`flex items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-xs font-medium transition ${
                              selected
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-200 bg-slate-50 text-slate-800 hover:border-blue-300 hover:bg-white"
                            }`}
                          >
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                selected
                                  ? "bg-white text-blue-700"
                                  : "bg-white text-slate-700 ring-1 ring-slate-300"
                              }`}
                            >
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActivePart("A");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    ← Back to Part A
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitTest}
                    className="rounded-xl bg-emerald-600 px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
                  >
                    Submit Assessment &amp; Generate Scorecard ✓
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* =========================================================
            STAGE 3: DIGITAL SCORECARD & PRINTABLE A4 REPORT
           ========================================================= */}
        {stage === "result" && (
          <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 print:max-w-none print:p-0">
            {/* Action Toolbar (Hidden on PDF Print) */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs print:hidden">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Official TEJ Disha Digital Scorecard Ready
                </h2>
                <p className="text-xs text-slate-500">
                  Click &ldquo;Download / Print PDF Scorecard&rdquo; and choose &ldquo;Save
                  as PDF&rdquo; (A4 Portrait) for a 2-page certificate.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAnswerKey((prev) => !prev)}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  {showAnswerKey ? "Hide Answer Key" : "View Part B Answer Key"}
                </button>
                <button
                  type="button"
                  onClick={handleResetNewAssessment}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  New Assessment
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700"
                >
                  ⬇ Download / Print PDF Scorecard
                </button>
              </div>
            </div>

            {/* Optional Part B Answer Key Review Drawer (Hidden on PDF Print) */}
            {showAnswerKey && (
              <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs print:hidden">
                <h3 className="text-sm font-bold text-slate-900">
                  Part B — Cognitive Aptitude Answer Key &amp; Explanations
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {APTITUDE_QUESTIONS.map((q) => {
                    const userAns = aptitudeAnswers[q.id];
                    const isCorrect = userAns === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className={`rounded-xl border p-3 text-xs ${
                          isCorrect
                            ? "border-emerald-200 bg-emerald-50/60"
                            : "border-red-200 bg-red-50/60"
                        }`}
                      >
                        <div className="font-bold text-slate-900">
                          Q{q.id} ({q.domain.toUpperCase()}):{" "}
                          {isCorrect ? "✓ Correct" : "✗ Incorrect"}
                        </div>
                        <div className="mt-1 text-slate-700">
                          Correct Answer:{" "}
                          <strong>
                            {String.fromCharCode(65 + q.correctIndex)}){" "}
                            {q.options[q.correctIndex]}
                          </strong>
                        </div>
                        <div className="mt-0.5 text-slate-600">{q.explanation}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* =====================================================
                SCORECARD PAGE 1
               ===================================================== */}
            <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm sm:p-8 print:rounded-none print:border-none print:p-4 print:shadow-none">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-blue-700 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-lg font-extrabold text-white">
                    TEJ
                  </div>
                  <div>
                    <div className="text-lg font-extrabold tracking-tight text-slate-950">
                      TEJ INSTITUTE
                    </div>
                    <div className="text-xs font-medium text-slate-600">
                      Virar &amp; Vasai | www.tejinstitute.in
                    </div>
                  </div>
                </div>

                <div className="border-l-2 border-blue-700 pl-4 text-right">
                  <div className="text-base font-extrabold uppercase tracking-wide text-slate-950 sm:text-lg">
                    TEJ DISHA — CAREER INCLINATION & APTITUDE ASSESSMENT
                  </div>
                  <div className="text-xs text-slate-600">
                    Career Inclination &amp; Cognitive Aptitude Assessment Report
                  </div>
                </div>
              </div>

              {/* Candidate Identity Bar */}
              <div className="mt-3 grid grid-cols-1 gap-1.5 rounded-lg bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-900 sm:grid-cols-3">
                <div>
                  Seat No.: <span className="font-mono font-bold">{student.seatNo}</span>
                </div>
                <div>
                  School / Board:{" "}
                  <span className="font-bold">
                    {student.schoolName || student.schoolBoard}
                  </span>
                </div>
                <div className="sm:text-right">
                  Name: <span className="font-bold uppercase">{student.fullName}</span>
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-slate-700">
                Students appeared for the <strong>TEJ Disha</strong> (Career Inclination & Aptitude Assessment) conducted by <strong>TEJ Institute</strong>. These
                assessments evaluate your inclination towards <strong>7 career fields</strong>{" "}
                and your cognitive abilities across <strong>4 aptitude areas</strong> to guide
                informed stream selection after 10th standard.
              </p>

              {/* Side-by-Side Bar Charts */}
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {/* Interest Test Result */}
                <div className="rounded-lg border border-slate-300 p-3.5">
                  <div className="text-xs font-bold text-slate-900">
                    Interest Test Result
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-600">
                    Graph represents your interest inclination (out of 100) across 7 career
                    fields:
                  </p>

                  <div className="mt-4 flex h-44 items-end justify-between gap-2 border-b border-l border-slate-400 px-2 pt-5">
                    {INTEREST_FIELDS.map((field, i) => {
                      const val = interestScores[field.id];
                      const colors = [
                        "bg-emerald-600",
                        "bg-indigo-600",
                        "bg-rose-600",
                        "bg-sky-600",
                        "bg-amber-600",
                        "bg-teal-600",
                        "bg-lime-600",
                      ];
                      return (
                        <div
                          key={field.id}
                          className="flex flex-1 flex-col items-center justify-end"
                        >
                          <span className="mb-1 text-[10px] font-bold text-slate-800">
                            {val}
                          </span>
                          <div
                            style={{ height: `${Math.max(val * 1.25, 8)}px` }}
                            className={`w-full max-w-[26px] rounded-t ${colors[i % colors.length]}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-1.5 flex justify-between gap-1 px-1 text-center text-[8px] font-bold uppercase text-slate-700">
                    {INTEREST_FIELDS.map((f) => (
                      <div key={f.id} className="flex-1 truncate">
                        {f.shortLabel}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Aptitude Test Result */}
                <div className="rounded-lg border border-slate-300 p-3.5">
                  <div className="text-xs font-bold text-slate-900">
                    Aptitude Test Result
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-600">
                    Scores across 4 aptitude domains mapped to official performance bands:
                  </p>

                  <div className="mt-3 grid grid-cols-12 items-end gap-2">
                    <div className="col-span-7">
                      <div className="flex h-40 items-end justify-between gap-2 border-b border-l border-slate-400 px-2 pt-5">
                        {(
                          [
                            { key: "verbal", label: "VERBAL" },
                            { key: "logical", label: "LOGICAL" },
                            { key: "spatial", label: "SPATIAL" },
                            { key: "numerical", label: "NUMERICAL" },
                          ] as { key: AptitudeDomainId; label: string }[]
                        ).map((dom) => {
                          const score = aptitudeScores[dom.key];
                          const cat = getAptitudeCategory(score);
                          return (
                            <div
                              key={dom.key}
                              className="flex flex-1 flex-col items-center justify-end"
                            >
                              <span className="mb-1 text-[10px] font-bold text-slate-900">
                                {score}
                              </span>
                              <div
                                style={{
                                  height: `${Math.max(score * 1.15, 8)}px`,
                                  backgroundColor: cat.barColor,
                                }}
                                className="w-full max-w-[26px] rounded-t"
                              />
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-1.5 flex justify-between text-center text-[8px] font-bold text-slate-700">
                        <span className="flex-1">VERBAL</span>
                        <span className="flex-1">LOGICAL</span>
                        <span className="flex-1">SPATIAL</span>
                        <span className="flex-1">NUMERICAL</span>
                      </div>
                    </div>

                    <div className="col-span-5">
                      <table className="w-full border-collapse border border-slate-300 text-[9px]">
                        <thead>
                          <tr className="bg-slate-100 text-left">
                            <th className="border border-slate-300 px-1.5 py-1">Range</th>
                            <th className="border border-slate-300 px-1.5 py-1">
                              Category
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="border border-slate-300 px-1.5 py-1 font-semibold">
                              0–33
                            </td>
                            <td className="border border-slate-300 px-1.5 py-1 text-red-700">
                              Needs Improvement
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-slate-300 px-1.5 py-1 font-semibold">
                              34–66
                            </td>
                            <td className="border border-slate-300 px-1.5 py-1 text-amber-700">
                              Average
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-slate-300 px-1.5 py-1 font-semibold">
                              67–99
                            </td>
                            <td className="border border-slate-300 px-1.5 py-1 text-emerald-700">
                              Above Average
                            </td>
                          </tr>
                        </tbody>
                      </table>

                      <div className="mt-2 rounded bg-blue-50 p-1.5 text-[9px] text-blue-950">
                        <strong>Top Inclinations:</strong>
                        <br />
                        1. {topCareerFields[0]?.title} ({topCareerFields[0]?.score})
                        <br />
                        2. {topCareerFields[1]?.title} ({topCareerFields[1]?.score})
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Career Fields & Required Aptitudes Matrix */}
              <div className="mt-4">
                <h3 className="text-center text-xs font-extrabold uppercase tracking-wide text-slate-900">
                  About the Interest Fields and Required Aptitudes
                </h3>
                <table className="mt-2 w-full border-collapse border border-slate-300 text-[10px]">
                  <thead>
                    <tr className="bg-amber-100/80 text-slate-900">
                      <th className="w-3/5 border border-slate-300 px-2.5 py-1.5 text-left">
                        Introduction to the Interest Field
                      </th>
                      <th className="w-2/5 border border-slate-300 bg-emerald-100/70 px-2.5 py-1.5 text-left">
                        Required Aptitudes in Order of Importance
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {INTEREST_FIELDS.map((field) => (
                      <tr key={field.id} className="even:bg-slate-50/70">
                        <td className="border border-slate-300 px-2.5 py-1.5 align-top leading-snug text-slate-800">
                          <strong className="text-slate-950">{field.title}:</strong>{" "}
                          {field.description}
                        </td>
                        <td className="border border-slate-300 px-2.5 py-1.5 align-top leading-snug text-slate-800">
                          {field.requiredAptitudes.map((req, idx) => (
                            <div key={idx} className="font-medium">
                              {req}
                            </div>
                          ))}
                          {field.note && (
                            <div className="mt-0.5 text-[9px] italic text-slate-600">
                              {field.note}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-300 pt-2 text-[9px] text-slate-500">
                <span>
                  TEJ Institute Career Guidance Cell • Virar &amp; Vasai •
                  www.tejinstitute.in
                </span>
                <span className="font-bold text-slate-800">Page 1 of 2</span>
              </div>
            </div>

            {/* =====================================================
                SCORECARD PAGE 2
               ===================================================== */}
            <div className="mt-6 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm sm:p-8 print:mt-0 print:break-before-page print:rounded-none print:border-none print:p-4 print:shadow-none">
              <h3 className="text-center text-sm font-extrabold uppercase tracking-wide text-slate-950">
                Understanding Your Aptitude &amp; How to Improve It
              </h3>

              <div className="mt-3 space-y-2.5">
                {APTITUDE_GUIDES.map((g) => (
                  <div
                    key={g.domain}
                    className="overflow-hidden rounded-lg border border-slate-300 text-[10px]"
                  >
                    <div className="bg-blue-700 px-3 py-1 font-bold text-white">
                      {g.domain}
                    </div>
                    <div className="grid sm:grid-cols-2">
                      <div className="border-b border-slate-200 bg-emerald-50/50 p-2.5 sm:border-b-0 sm:border-r">
                        <div className="font-bold text-slate-900">What is it?</div>
                        <p className="mt-0.5 leading-snug text-slate-700">{g.what}</p>
                      </div>
                      <div className="bg-slate-50 p-2.5">
                        <div className="font-bold text-slate-900">How to improve it?</div>
                        <p className="mt-0.5 leading-snug text-slate-700">{g.improve}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <div className="rounded-t-lg bg-amber-200/80 px-3 py-1.5 text-center text-xs font-extrabold text-slate-950">
                  Higher Education Options Available After 10th Standard
                </div>
                <p className="border-x border-slate-300 bg-slate-50 px-3 py-2 text-[10px] text-slate-700">
                  Multiple academic and skill pathways exist after Class 10. Book a 1-on-1
                  counseling session with <strong>TEJ Institute</strong> faculty in Virar or
                  Vasai to map your TEJ Disha scorecard to Class 11–12 streams (JEE, NEET,
                  MHT-CET, Commerce, or Arts).
                </p>

                <div className="grid gap-2.5 border border-slate-300 p-3 sm:grid-cols-2">
                  {POST_10TH_PATHWAYS.map((p) => (
                    <div
                      key={p.code}
                      className="rounded-lg border border-slate-200 bg-white p-2.5 text-[10px]"
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                          {p.code}
                        </span>
                        <span className="font-bold text-slate-950">{p.title}</span>
                      </div>
                      <div className="mt-1 font-semibold text-blue-800">{p.meta}</div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                        {p.points.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                    </div>
                  ))}

                  <div className="flex flex-col justify-between rounded-lg border border-blue-200 bg-blue-50 p-3 text-slate-900">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                        Next Step: Career Counseling
                      </div>
                      <div className="mt-1 text-xs font-bold text-slate-950">
                        Get Personalized Stream Guidance at TEJ Institute
                      </div>
                      <p className="mt-1 text-[10px] leading-snug text-slate-700">
                        Bring this printed TEJ Disha Scorecard to our Virar or Vasai
                        center for a free 1-on-1 stream selection &amp; entrance roadmap
                        consultation.
                      </p>
                    </div>
                    <div className="mt-2 border-t border-blue-200 pt-1.5 text-[10px] font-bold text-blue-800">
                      Portal: www.tejinstitute.in/disha
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-300 pt-2 text-[9px] text-slate-500">
                <span>
                  © {new Date().getFullYear()} TEJ Institute • Career &amp; Academic
                  Guidance Initiative
                </span>
                <span className="font-bold text-slate-800">Page 2 of 2</span>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* =========================================================
          DEDICATED PORTAL FOOTER (Hidden on PDF Print)
         ========================================================= */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 print:hidden">
        TEJ Disha Career &amp; Aptitude Portal • Conducted by{" "}
        <strong className="text-slate-700">TEJ Institute</strong> (Virar &amp; Vasai)
      </footer>
    </div>
  );
}