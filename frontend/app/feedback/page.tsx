"use client";

import React, { useEffect, useState } from "react";

const EVALUATION_PARAMETERS = [
  { id: "param1", num: 1, label: "Clarity of concepts and explanation by faculty" },
  { id: "param2", num: 2, label: "Syllabus coverage and pace of teaching" },
  { id: "param3", num: 3, label: "Doubt-solving sessions and individual attention" },
  { id: "param4", num: 4, label: "Quality of study material, notes, and practice sheets" },
  { id: "param5", num: 5, label: "Regularity of tests, exam pattern, and result feedback" },
  { id: "param6", num: 6, label: "Classroom discipline, cleanliness, and seating comfort" },
  { id: "param7", num: 7, label: "Support and communication from office staff / management" },
  { id: "param8", num: 8, label: "Overall learning experience at Tej Science Career Institute" },
] as const;

const RATING_OPTIONS = [
  "Excellent",
  "Very Good",
  "Good",
  "Average",
  "Needs Improvement",
] as const;

interface OptionItem {
  id: string;
  name: string;
  city?: string;
  courseId?: string;
}

export default function StudentFeedbackPage() {
  const today = new Date().toISOString().split("T")[0];

  const [courses, setCourses] = useState<OptionItem[]>([]);
  const [batches, setBatches] = useState<OptionItem[]>([]);
  const [centres, setCentres] = useState<OptionItem[]>([]);

  const [studentName, setStudentName] = useState("");
  const [feedbackDate, setFeedbackDate] = useState(today);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [classCourse, setClassCourse] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [batchTiming, setBatchTiming] = useState("");
  const [selectedCentre, setSelectedCentre] = useState("");

  const [ratings, setRatings] = useState<Record<string, string>>({});
  const [appreciateMost, setAppreciateMost] = useState("");
  const [improvements, setImprovements] = useState("");
  const [recommend, setRecommend] = useState<"Yes" | "No" | "">("");
  const [signature, setSignature] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    fetch("/api/feedback")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setCourses(data.courses || []);
          setBatches(data.batches || []);
          setCentres(data.centres || []);
        }
      })
      .catch(() => {});
  }, []);

  const filteredBatches = selectedCourseId
    ? batches.filter((b) => b.courseId === selectedCourseId)
    : batches;

  const handleCourseChange = (id: string) => {
    setSelectedCourseId(id);
    setSelectedBatchId("");
    setBatchTiming("");
    const found = courses.find((c) => c.id === id);
    setClassCourse(found ? found.name : "");
  };

  const handleBatchChange = (id: string) => {
    setSelectedBatchId(id);
    const found = batches.find((b) => b.id === id);
    setBatchTiming(found ? found.name : "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (Object.keys(ratings).length < EVALUATION_PARAMETERS.length) {
      setStatus({
        type: "error",
        message: "Please select a rating for all 8 evaluation parameters.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const formattedBatch = selectedCentre
        ? `${batchTiming} (${selectedCentre})`
        : batchTiming;

      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: studentName.trim() || null,
          feedbackDate,
          classCourse,
          batchTiming: formattedBatch,
          ratings,
          appreciateMost: appreciateMost.trim() || null,
          improvements: improvements.trim() || null,
          recommend,
          signature: signature.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit feedback.");
      }

      setStatus({
        type: "success",
        message: "Thank you! Your feedback has been submitted to Tej Science Career Institute.",
      });

      // Reset form
      setStudentName("");
      setFeedbackDate(today);
      setSelectedCourseId("");
      setClassCourse("");
      setSelectedBatchId("");
      setBatchTiming("");
      setSelectedCentre("");
      setRatings({});
      setAppreciateMost("");
      setImprovements("");
      setRecommend("");
      setSignature("");
    } catch (err: unknown) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Something went wrong.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden border-t-8 border-[#114373]">
        {/* Header with TEJ Logo  */}
        <div className="text-center px-6 py-7 border-b-2 border-[#e66c1f] flex flex-col items-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center p-2 mb-3">
            <img
              src="/icons/icon-192.png"
              alt="Tej Science Career Institute Logo"
              className="w-full h-full object-contain"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.dataset.fallback) {
                  target.dataset.fallback = "true";
                  target.src = "/icon.png";
                }
              }}
            />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#114373] tracking-wide uppercase">
            Student Feedback Form
          </h1>
          <h2 className="text-lg sm:text-xl font-bold text-[#e66c1f] mt-1 uppercase">
            Tej Science Career Institute
          </h2>
          <p className="text-sm italic text-slate-500 mt-1">
            Awake your BRILLIANCE with TEJ
          </p>
        </div>

        {/* Intro */}
        <div className="bg-slate-50/80 px-6 sm:px-8 py-4 text-sm text-slate-700 border-b border-slate-200 leading-relaxed">
          Dear Student, your honest feedback helps us improve our teaching standards, study materials, and learning environment. Please complete this form thoughtfully. All responses are reviewed carefully by the academic management.
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-8">
          {/* Section 1: Student Details */}
          <section>
            <div className="bg-[#eef3f8] text-[#114373] font-bold text-sm px-4 py-2.5 border-l-4 border-[#114373] uppercase mb-5">
              1. Student Details
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Student Name <span className="font-normal text-slate-500 text-xs">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#114373]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={feedbackDate}
                  onChange={(e) => setFeedbackDate(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#114373]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Class / Course <span className="text-red-500">*</span>
                </label>
                {courses.length > 0 ? (
                  <select
                    required
                    value={selectedCourseId}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#114373]"
                  >
                    <option value="">Select Class / Course</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    value={classCourse}
                    onChange={(e) => setClassCourse(e.target.value)}
                    placeholder="e.g., 11th / 12th Science / JEE / NEET"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#114373]"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Batch / Timing <span className="text-red-500">*</span>
                </label>
                {filteredBatches.length > 0 ? (
                  <select
                    required
                    value={selectedBatchId}
                    onChange={(e) => handleBatchChange(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#114373]"
                  >
                    <option value="">Select Batch / Timing</option>
                    {filteredBatches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    value={batchTiming}
                    onChange={(e) => setBatchTiming(e.target.value)}
                    placeholder="e.g., Morning Batch / Evening Batch"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#114373]"
                  />
                )}
              </div>

              {centres.length > 0 && (
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Centre <span className="font-normal text-slate-500 text-xs">(Optional)</span>
                  </label>
                  <select
                    value={selectedCentre}
                    onChange={(e) => setSelectedCentre(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#114373]"
                  >
                    <option value="">Select Centre (Virar / Vasai)</option>
                    {centres.map((centre) => (
                      <option key={centre.id} value={centre.name}>
                        {centre.name} {centre.city ? `(${centre.city})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </section>

          {/* Section 2: Academic & Institute Evaluation */}
          <section>
            <div className="bg-[#eef3f8] text-[#114373] font-bold text-sm px-4 py-2.5 border-l-4 border-[#114373] uppercase mb-3">
              2. Academic &amp; Institute Evaluation
            </div>
            <p className="text-xs sm:text-sm italic text-slate-600 mb-4">
              Instructions: Please select the appropriate option for each parameter based on your experience at the institute.
            </p>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full min-w-[680px] border-collapse text-sm">
                <thead>
                  <tr className="bg-[#114373] text-white">
                    <th className="py-3 px-3 text-center w-12 border-r border-[#0d3358]">#</th>
                    <th className="py-3 px-4 text-left w-[42%] border-r border-[#0d3358]">
                      Evaluation Parameter
                    </th>
                    {RATING_OPTIONS.map((option) => (
                      <th
                        key={option}
                        className="py-3 px-2 text-center font-semibold border-r last:border-r-0 border-[#0d3358]"
                      >
                        {option}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {EVALUATION_PARAMETERS.map((param, idx) => (
                    <tr
                      key={param.id}
                      className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}
                    >
                      <td className="py-3.5 px-3 text-center font-bold text-[#114373] border-r border-slate-200">
                        {param.num}
                      </td>
                      <td className="py-3.5 px-4 text-slate-800 border-r border-slate-200">
                        {param.label}
                      </td>
                      {RATING_OPTIONS.map((option) => (
                        <td
                          key={option}
                          className="py-3.5 px-2 text-center border-r last:border-r-0 border-slate-200"
                        >
                          <input
                            type="radio"
                            name={param.id}
                            value={option}
                            checked={ratings[param.id] === option}
                            onChange={() =>
                              setRatings((prev) => ({ ...prev, [param.id]: option }))
                            }
                            required
                            className="w-4 h-4 accent-[#114373] cursor-pointer"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 3: Suggestions & Comments */}
          <section className="space-y-5">
            <div className="bg-[#eef3f8] text-[#114373] font-bold text-sm px-4 py-2.5 border-l-4 border-[#114373] uppercase">
              3. Suggestions &amp; Comments
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                A. What do you appreciate most about our teaching or institute?
              </label>
              <textarea
                rows={3}
                value={appreciateMost}
                onChange={(e) => setAppreciateMost(e.target.value)}
                placeholder="Write your response here..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#114373]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                B. What improvements or additional support would you like to suggest?
              </label>
              <textarea
                rows={3}
                value={improvements}
                onChange={(e) => setImprovements(e.target.value)}
                placeholder="Write your suggestions here..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#114373]"
              />
            </div>

            <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-800">
                <span>
                  Would you recommend this institute to others? <span className="text-red-500">*</span>
                </span>
                <label className="inline-flex items-center gap-1.5 font-medium cursor-pointer">
                  <input
                    type="radio"
                    name="recommend"
                    value="Yes"
                    checked={recommend === "Yes"}
                    onChange={() => setRecommend("Yes")}
                    required
                    className="w-4 h-4 accent-[#114373]"
                  />
                  Yes
                </label>
                <label className="inline-flex items-center gap-1.5 font-medium cursor-pointer">
                  <input
                    type="radio"
                    name="recommend"
                    value="No"
                    checked={recommend === "No"}
                    onChange={() => setRecommend("No")}
                    className="w-4 h-4 accent-[#114373]"
                  />
                  No
                </label>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <label className="font-semibold text-slate-800 whitespace-nowrap">
                  Student Signature:
                </label>
                <input
                  type="text"
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  placeholder="Type name (Optional)"
                  className="border-b-2 border-slate-400 focus:border-[#114373] px-2 py-1 text-sm focus:outline-none bg-transparent"
                />
              </div>
            </div>
          </section>

          {status && (
            <div
              className={`p-4 rounded-md text-sm font-medium text-center ${
                status.type === "success"
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}
            >
              {status.message}
            </div>
          )}

          <div className="text-center pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#e66c1f] hover:bg-[#cf5c14] disabled:opacity-60 text-white font-bold text-base px-9 py-3 rounded-md shadow-sm transition-colors cursor-pointer"
            >
              {isSubmitting ? "Submitting..." : "Submit Feedback"}
            </button>
          </div>
        </form>

        <div className="bg-slate-50 border-t border-slate-200 py-3.5 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
          <img
            src="/favicon.ico"
            alt="TEJ Logo"
            className="w-4 h-4 object-contain"
          />
          <span>Tej Science Career Institute &bull; Student Feedback Form</span>
        </div>
      </div>
    </div>
  );
}