"use client";

import React, { useEffect, useState } from "react";

interface FeedbackRatings {
  param1?: string;
  param2?: string;
  param3?: string;
  param4?: string;
  param5?: string;
  param6?: string;
  param7?: string;
  param8?: string;
}

interface FeedbackItem {
  id: string;
  studentName: string | null;
  feedbackDate: string;
  classCourse: string;
  batchTiming: string;
  ratings: FeedbackRatings;
  appreciateMost: string | null;
  improvements: string | null;
  recommend: string;
  signature: string | null;
  createdAt: string;
}

const BADGE_STYLES: Record<string, string> = {
  Excellent: "bg-emerald-100 text-emerald-800",
  "Very Good": "bg-blue-100 text-blue-800",
  Good: "bg-sky-100 text-sky-800",
  Average: "bg-amber-100 text-amber-800",
  "Needs Improvement": "bg-red-100 text-red-800",
};

export default function StaffFeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishedIds, setPublishedIds] = useState<Record<string, boolean>>({});

  const loadFeedbacks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/staff/feedback");
      if (!res.ok) return;
      const data = await res.json();
      if (data.feedbacks) setFeedbacks(data.feedbacks);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeedbacks();
  }, []);

  const handlePublishTestimonial = async (id: string) => {
    const res = await fetch("/api/staff/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setPublishedIds((prev) => ({ ...prev, [id]: true }));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this feedback entry?")) return;
    const res = await fetch(`/api/staff/feedback?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFeedbacks((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const recommendCount = feedbacks.filter(
    (f) => f.recommend?.toLowerCase() === "yes"
  ).length;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#114373]">
            Student Feedback Responses
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Total Submissions: <strong>{feedbacks.length}</strong> &bull; Would Recommend:{" "}
            <strong>
              {feedbacks.length
                ? Math.round((recommendCount / feedbacks.length) * 100)
                : 0}
              %
            </strong>
          </p>
        </div>

        <button
          onClick={loadFeedbacks}
          className="px-4 py-2 text-sm font-semibold rounded-md bg-[#114373] hover:bg-[#0d3358] text-white cursor-pointer"
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading feedback responses...</p>
      ) : feedbacks.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-500">
          No feedback responses submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {feedbacks.map((item) => {
            const r = item.ratings || {};
            const overallRating = r.param8 || "N/A";
            const badgeClass =
              BADGE_STYLES[overallRating] || "bg-slate-100 text-slate-800";
            const isYes = item.recommend?.toLowerCase() === "yes";

            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-bold text-slate-900 text-base">
                        {item.studentName || "Anonymous Student"}
                      </h2>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${badgeClass}`}
                      >
                        Overall: {overallRating}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          isYes
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        Recommend: {item.recommend}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      <strong>Course:</strong> {item.classCourse} &bull;{" "}
                      <strong>Batch:</strong> {item.batchTiming} &bull;{" "}
                      <strong>Date:</strong>{" "}
                      {new Date(item.feedbackDate).toLocaleDateString("en-IN")}
                      {item.signature ? ` • Signed: ${item.signature}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.appreciateMost && (
                      <button
                        onClick={() => handlePublishTestimonial(item.id)}
                        disabled={publishedIds[item.id]}
                        className="text-xs font-semibold px-3 py-1.5 rounded bg-[#114373] hover:bg-[#0d3358] disabled:bg-emerald-600 text-white cursor-pointer"
                      >
                        {publishedIds[item.id]
                          ? "Published to Testimonials"
                          : "Publish as Testimonial"}
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-xs font-semibold px-3 py-1.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* 8 Parameters Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-50 p-3 rounded-md border border-slate-100">
                  <div>
                    <strong>1. Concept Clarity:</strong> {r.param1 || "-"}
                  </div>
                  <div>
                    <strong>2. Syllabus Pace:</strong> {r.param2 || "-"}
                  </div>
                  <div>
                    <strong>3. Doubt Solving:</strong> {r.param3 || "-"}
                  </div>
                  <div>
                    <strong>4. Study Material:</strong> {r.param4 || "-"}
                  </div>
                  <div>
                    <strong>5. Test Regularity:</strong> {r.param5 || "-"}
                  </div>
                  <div>
                    <strong>6. Classroom:</strong> {r.param6 || "-"}
                  </div>
                  <div>
                    <strong>7. Office Support:</strong> {r.param7 || "-"}
                  </div>
                  <div>
                    <strong>8. Overall Exp:</strong> {r.param8 || "-"}
                  </div>
                </div>

                {/* Written Comments */}
                {(item.appreciateMost || item.improvements) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    {item.appreciateMost && (
                      <div className="bg-emerald-50/50 border border-emerald-100 p-3 rounded">
                        <span className="block text-xs font-bold text-emerald-900 uppercase mb-1">
                          Appreciated Most
                        </span>
                        <p className="text-slate-700">{item.appreciateMost}</p>
                      </div>
                    )}
                    {item.improvements && (
                      <div className="bg-amber-50/50 border border-amber-100 p-3 rounded">
                        <span className="block text-xs font-bold text-amber-900 uppercase mb-1">
                          Suggested Improvements
                        </span>
                        <p className="text-slate-700">{item.improvements}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}