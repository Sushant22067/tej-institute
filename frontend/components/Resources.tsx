"use client";

import { useState } from "react";

const exams = ["NEET", "JEE", "Foundation"];

const subjects = {
  NEET: ["Physics", "Chemistry", "Biology"],
  JEE: ["Physics", "Chemistry", "Mathematics"],
  Foundation: ["Science", "Mathematics", "English"],
};

const chapters = [
  {
    number: "01",
    title: "Units & Measurements",
    available: true,
  },
  {
    number: "02",
    title: "Motion in a Straight Line",
    available: false,
  },
  {
    number: "03",
    title: "Motion in a Plane",
    available: false,
  },
  {
    number: "04",
    title: "Laws of Motion",
    available: false,
  },
  {
    number: "05",
    title: "Work, Energy & Power",
    available: false,
  },
  {
    number: "06",
    title: "System of Particles",
    available: false,
  },
];

type ResourceType = "notes" | "video" | "dpp" | "pyq";

export default function LearningResources() {
  const [selectedExam, setSelectedExam] = useState("NEET");
  const [selectedSubject, setSelectedSubject] = useState("Physics");

  const [showLogin, setShowLogin] = useState(false);

  const [activeResource, setActiveResource] =
    useState<ResourceType | null>(null);

  const currentSubjects =
    subjects[selectedExam as keyof typeof subjects];

  function changeExam(exam: string) {
    setSelectedExam(exam);

    const firstSubject =
      subjects[exam as keyof typeof subjects][0];

    setSelectedSubject(firstSubject);
  }

  function openResource(type: ResourceType) {
    setActiveResource(type);
  }

  return (
    <>
      <section
        id="resources"
        className="scroll-mt-24 bg-slate-50"
      >

        <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">

          {/* ================================
              HEADER
          ================================= */}

          <div className="max-w-3xl">

            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">
              TEJ Learning Hub
            </p>

            <h2 className="mt-4 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
              Learn beyond
              <br />
              the classroom.
            </h2>

            <p className="mt-5 text-lg leading-8 text-slate-600">
              Access chapter-wise notes, video lectures, DPPs and
              previous year questions designed to support your
              preparation.
            </p>

          </div>

          {/* ================================
              EXAM SELECTOR
          ================================= */}

          <div className="mt-12">

            <p className="mb-4 text-sm font-black text-slate-900">
              Choose your preparation
            </p>

            <div className="flex flex-wrap gap-3">

              {exams.map((exam) => (
                <button
                  key={exam}
                  type="button"
                  onClick={() => changeExam(exam)}
                  className={`rounded-full px-6 py-3 text-sm font-black transition ${
                    selectedExam === exam
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                  }`}
                >
                  {exam}
                </button>
              ))}

            </div>

          </div>

          {/* ================================
              SUBJECT SELECTOR
          ================================= */}

          <div className="mt-10">

            <p className="mb-4 text-sm font-black text-slate-900">
              Select subject
            </p>

            <div className="flex flex-wrap gap-2">

              {currentSubjects.map((subject) => (
                <button
                  key={subject}
                  type="button"
                  onClick={() => setSelectedSubject(subject)}
                  className={`rounded-lg px-4 py-2.5 text-sm font-bold transition ${
                    selectedSubject === subject
                      ? "bg-slate-950 text-white"
                      : "bg-white text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {subject}
                </button>
              ))}

            </div>

          </div>

          {/* ================================
              CHAPTER LIST
          ================================= */}

          <div className="mt-12 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-100 bg-slate-950 px-6 py-7 text-white sm:px-8">

              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

                <div>

                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
                    {selectedExam}
                  </p>

                  <h3 className="mt-2 text-2xl font-black sm:text-3xl">
                    {selectedSubject}
                  </h3>

                </div>

                <p className="text-sm font-medium text-slate-400">
                  Chapter-wise resources
                </p>

              </div>

            </div>

            <div>

              {chapters.map((chapter, index) => (
                <div
                  key={chapter.number}
                  className={`border-b border-slate-100 px-6 py-6 last:border-b-0 sm:px-8 ${
                    !chapter.available
                      ? "bg-slate-50/70"
                      : ""
                  }`}
                >

                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                    {/* Chapter information */}

                    <div className="flex items-start gap-4">

                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                          chapter.available
                            ? "bg-blue-50 text-blue-600"
                            : "bg-slate-200 text-slate-500"
                        }`}
                      >
                        {chapter.number}
                      </div>

                      <div>

                        <h4 className="font-black text-slate-950">
                          {chapter.title}
                        </h4>

                        <p className="mt-1 text-sm text-slate-500">
                          Chapter {index + 1}
                        </p>

                      </div>

                    </div>

                    {/* Resource buttons */}

                    {chapter.available ? (
                      <div className="flex flex-wrap gap-2">

                        <ResourceButton
                          icon="📄"
                          label="Notes"
                          onClick={() => openResource("notes")}
                        />

                        <ResourceButton
                          icon="▶"
                          label="Video"
                          onClick={() => openResource("video")}
                        />

                        <ResourceButton
                          icon="📝"
                          label="DPP"
                          onClick={() => openResource("dpp")}
                        />

                        <ResourceButton
                          icon="📚"
                          label="PYQ"
                          onClick={() => openResource("pyq")}
                        />

                      </div>
                    ) : (

                      <button
                        type="button"
                        onClick={() => setShowLogin(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-600 transition hover:border-blue-300 hover:text-blue-600"
                      >
                        <span>🔒</span>
                        Login to Access
                      </button>

                    )}

                  </div>

                </div>
              ))}

            </div>

          </div>

          {/* ================================
              CTA
          ================================= */}

          <div className="mt-8 flex flex-col justify-between gap-5 rounded-2xl bg-blue-50 p-6 sm:flex-row sm:items-center">

            <div>

              <p className="font-black text-slate-950">
                Want access to all resources?
              </p>

              <p className="mt-1 text-sm text-slate-600">
                Create your free resource account using your mobile number.
              </p>

            </div>

            <button
              type="button"
              onClick={() => setShowLogin(true)}
              className="shrink-0 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-black text-white transition hover:bg-blue-700"
            >
              Get Free Access →
            </button>

          </div>

        </div>

      </section>

      {/* ================================
          RESOURCE POPUP
      ================================= */}

      {activeResource && (
        <ResourceModal
          type={activeResource}
          exam={selectedExam}
          subject={selectedSubject}
          chapter="Units & Measurements"
          onClose={() => setActiveResource(null)}
        />
      )}

      {/* ================================
          LOGIN POPUP
      ================================= */}

      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
        />
      )}
    </>
  );
}


/* ============================================================
   RESOURCE BUTTON
============================================================ */

function ResourceButton({
  icon,
  label,
  onClick,
}: {
  icon: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 transition hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-600"
    >
      <span>{icon}</span>
      {label}
    </button>
  );
}


/* ============================================================
   RESOURCE MODAL
============================================================ */

function ResourceModal({
  type,
  exam,
  subject,
  chapter,
  onClose,
}: {
  type: ResourceType;
  exam: string;
  subject: string;
  chapter: string;
  onClose: () => void;
}) {
  const titles = {
    notes: "Chapter Notes",
    video: "Video Lecture",
    dpp: "Daily Practice Problems",
    pyq: "Previous Year Questions",
  };

  const icons = {
    notes: "📄",
    video: "▶",
    dpp: "📝",
    pyq: "📚",
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 px-4 py-6 backdrop-blur-sm"
      onMouseDown={onClose}
    >

      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >

        {/* =========================================
            MODAL HEADER
        ========================================== */}

        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white px-6 py-5 sm:px-8">

          <div className="flex items-center gap-4">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
              {icons[type]}
            </div>

            <div>

              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-blue-600">
                {exam} • {subject}
              </p>

              <h3 className="mt-1 text-lg font-black text-slate-950 sm:text-xl">
                {titles[type]}
              </h3>

            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xl font-medium text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
          >
            ×
          </button>

        </div>

        {/* =========================================
            MODAL CONTENT
        ========================================== */}

        <div className="min-h-0 overflow-y-auto bg-slate-100 p-4 sm:p-7">

          {type === "notes" && (
            <NotesContent chapter={chapter} />
          )}

          {type === "video" && (
            <VideoContent chapter={chapter} />
          )}

          {type === "dpp" && (
            <DppContent chapter={chapter} />
          )}

          {type === "pyq" && (
            <PyqContent chapter={chapter} />
          )}

        </div>

      </div>

    </div>
  );
}


/* ============================================================
   NOTES CONTENT
============================================================ */

function NotesContent({
  chapter,
}: {
  chapter: string;
}) {
  return (
    <div className="mx-auto max-w-4xl">

      <div className="rounded-2xl bg-white p-7 shadow-sm sm:p-10">

        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start">

          <div>

            <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-600">
              Study Notes
            </p>

            <h4 className="mt-2 text-2xl font-black text-slate-950">
              {chapter}
            </h4>

          </div>

          <span className="w-fit rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-600">
            FREE
          </span>

        </div>

        {/* Document */}

        <div className="mt-8 rounded-xl border border-slate-200 p-6 sm:p-10">

          <div className="mx-auto max-w-3xl">

            <h5 className="text-2xl font-black text-slate-950">
              Units & Measurements
            </h5>

            <p className="mt-2 text-sm text-slate-500">
              TEJ Institute • NEET Physics
            </p>

            <div className="mt-8 space-y-6">

              <div>

                <h6 className="font-black text-slate-950">
                  Introduction
                </h6>

                <p className="mt-2 text-sm leading-7 text-slate-600">
                  Study material for this chapter will be
                  displayed here. Your actual TEJ notes can
                  later be loaded from a secure PDF resource.
                </p>

              </div>

              <div>

                <h6 className="font-black text-slate-950">
                  Important Concepts
                </h6>

                <ul className="mt-3 space-y-2 text-sm leading-7 text-slate-600">

                  <li>• Physical quantities</li>

                  <li>• SI units</li>

                  <li>• Dimensions</li>

                  <li>• Significant figures</li>

                  <li>• Measurement errors</li>

                </ul>

              </div>

              <div className="rounded-xl bg-blue-50 p-5">

                <p className="text-sm font-bold text-blue-900">
                  TEJ Learning Tip
                </p>

                <p className="mt-1 text-sm leading-6 text-blue-800">
                  Read the concepts first and then practise
                  the DPP for better retention.
                </p>

              </div>

            </div>

          </div>

        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">

          <button
            type="button"
            className="rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-black text-white transition hover:bg-blue-700"
          >
            Download Notes
          </button>

          <button
            type="button"
            className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-black text-slate-700"
          >
            Print Notes
          </button>

        </div>

      </div>

    </div>
  );
}


/* ============================================================
   VIDEO CONTENT
============================================================ */

function VideoContent({
  chapter,
}: {
  chapter: string;
}) {
  return (
    <div className="mx-auto max-w-4xl">

      <div className="overflow-hidden rounded-2xl bg-[#07111f] shadow-sm">

        <div className="aspect-video">

          <iframe
            className="h-full w-full"
            src="https://www.youtube.com/embed/QiUpp6lrdG8?si=bc3Us_G35blJwX9y"
            title={`${chapter} video lecture`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />

        </div>

      </div>

      <div className="mt-5 rounded-2xl bg-white p-6 shadow-sm">

        <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-600">
          Video Lecture
        </p>

        <h4 className="mt-2 text-xl font-black text-slate-950">
          {chapter}
        </h4>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          The actual TEJ YouTube lecture link can be connected
          here later.
        </p>

      </div>

    </div>
  );
}


/* ============================================================
   DPP CONTENT
============================================================ */

function DppContent({
  chapter,
}: {
  chapter: string;
}) {
  return (
    <div className="mx-auto max-w-4xl">

      <div className="rounded-2xl bg-white shadow-sm">

        <div className="border-b border-slate-100 p-6 sm:p-8">

          <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-600">
            Daily Practice Problems
          </p>

          <h4 className="mt-2 text-2xl font-black text-slate-950">
            DPP — {chapter}
          </h4>

        </div>

        <div className="space-y-4 p-6 sm:p-8">

          {[1, 2, 3, 4, 5].map((question) => (

            <div
              key={question}
              className="rounded-xl border border-slate-200 p-5"
            >

              <p className="text-sm font-black text-slate-950">
                Question {question}
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Your actual DPP question will be placed here.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">

                {["A", "B", "C", "D"].map((option) => (
                  <button
                    key={option}
                    type="button"
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600"
                  >
                    {option}
                  </button>
                ))}

              </div>

            </div>

          ))}

        </div>

        <div className="border-t border-slate-100 p-6 sm:p-8">

          <button
            type="button"
            className="rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-black text-white transition hover:bg-blue-700"
          >
            Download DPP
          </button>

        </div>

      </div>

    </div>
  );
}


/* ============================================================
   PYQ CONTENT
============================================================ */

function PyqContent({
  chapter,
}: {
  chapter: string;
}) {
  const exams = ["NEET", "JEE Main", "JEE Advanced"];

  return (
    <div className="mx-auto max-w-4xl">

      <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">

        <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-600">
          Previous Year Questions
        </p>

        <h4 className="mt-2 text-2xl font-black text-slate-950">
          {chapter}
        </h4>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Select the examination whose previous year questions
          you want to practise.
        </p>

        <div className="mt-7 grid gap-3 sm:grid-cols-3">

          {exams.map((exam) => (

            <button
              key={exam}
              type="button"
              className="rounded-2xl border border-slate-200 p-6 text-left transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-lg">
                📚
              </div>

              <p className="mt-4 font-black text-slate-950">
                {exam}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Previous year questions
              </p>

            </button>

          ))}

        </div>

        <div className="mt-7 rounded-xl bg-slate-50 p-5">

          <p className="text-sm font-black text-slate-900">
            PYQ Collection
          </p>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Actual PYQs can be connected to this viewer later
            through the TEJ resource database.
          </p>

        </div>

      </div>

    </div>
  );
}


/* ============================================================
   LOGIN MODAL
============================================================ */

function LoginModal({
  onClose,
}: {
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/75 px-5 backdrop-blur-sm"
      onMouseDown={onClose}
    >

      <div
        className="w-full max-w-md rounded-[28px] bg-white p-7 shadow-2xl sm:p-9"
        onMouseDown={(event) => event.stopPropagation()}
      >

        <div className="flex justify-end">

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
          >
            ×
          </button>

        </div>

        <div className="mt-2">

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-xl">
            🔐
          </div>

          <h3 className="mt-5 text-2xl font-black text-slate-950">
            Access TEJ Resources
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Enter your mobile number to continue. We will
            verify your account using an OTP.
          </p>

        </div>

        <div className="mt-7">

          <label className="text-sm font-black text-slate-800">
            Mobile Number
          </label>

          <div className="mt-2 flex overflow-hidden rounded-xl border border-slate-200">

            <span className="flex items-center border-r border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-500">
              +91
            </span>

            <input
              type="tel"
              placeholder="Enter mobile number"
              className="min-w-0 flex-1 px-4 py-3.5 text-sm font-semibold outline-none"
            />

          </div>

          <button
            type="button"
            className="mt-4 w-full rounded-xl bg-blue-600 py-4 text-sm font-black text-white transition hover:bg-blue-700"
          >
            Send OTP
          </button>

        </div>

        <p className="mt-5 text-center text-xs leading-5 text-slate-400">
          By continuing, you agree to TEJ Institute&apos;s
          terms and privacy policy.
        </p>

      </div>

    </div>
  );
}