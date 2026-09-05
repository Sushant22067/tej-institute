"use client";

import { FormEvent, useState } from "react";

type EnquiryModalProps = {
  open: boolean;
  onClose: () => void;
};

const PHONE_NUMBER = "9541877484";

export default function EnquiryModal({
  open,
  onClose,
}: EnquiryModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const whatsappUrl =
    `https://wa.me/91${PHONE_NUMBER}` +
    `?text=${encodeURIComponent(
      "Hello TEJ Institute, I would like to enquire about your courses."
    )}`;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const data = {
      name: String(formData.get("name") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      currentClass: String(
        formData.get("currentClass") ?? ""
      ).trim(),
      course: String(formData.get("course") ?? "").trim(),
      target: String(formData.get("target") ?? "").trim(),
    };

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to submit enquiry."
        );
      }

      setSubmitted(true);
      form.reset();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function closeModal() {
    setSubmitted(false);
    setError("");
    setLoading(false);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/60 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[28px] bg-white shadow-[0_30px_100px_rgba(15,23,42,0.30)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="enquiry-title"
      >
        <div className="h-1.5 bg-blue-600" />

        <button
          type="button"
          onClick={closeModal}
          aria-label="Close enquiry form"
          className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
        >
          ×
        </button>

        {!submitted ? (
          <>
            {/* HEADER */}

            <div className="px-6 pb-5 pt-8 sm:px-8">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">
                Admissions Open
              </p>

              <h2
                id="enquiry-title"
                className="mt-2 pr-10 text-3xl font-black tracking-tight text-slate-950"
              >
                Enquire about TEJ
              </h2>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                Share a few details and our team will get
                in touch with you.
              </p>
            </div>

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="px-6 pb-6 sm:px-8"
            >
              {/* NAME */}

              <div>
                <label
                  htmlFor="enquiry-name"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Full Name
                </label>

                <input
                  id="enquiry-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              {/* PHONE */}

              <div className="mt-4">
                <label
                  htmlFor="enquiry-phone"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Mobile Number
                </label>

                <div className="flex overflow-hidden rounded-xl border border-slate-200 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                  <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-500">
                    +91
                  </span>

                  <input
                    id="enquiry-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    required
                    placeholder="Enter mobile number"
                    className="min-w-0 flex-1 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* CLASS + COURSE */}

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enquiry-class"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Current Class
                  </label>

                  <select
                    id="enquiry-class"
                    name="currentClass"
                    required
                    defaultValue=""
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  >
                    <option value="" disabled>
                      Select class
                    </option>

                    <option value="8">Class 8</option>
                    <option value="9">Class 9</option>
                    <option value="10">Class 10</option>
                    <option value="11">Class 11</option>
                    <option value="12">Class 12</option>
                    <option value="12-pass">
                      12th Passed
                    </option>
                    <option value="dropper">
                      Dropper
                    </option>
                    <option value="other">
                      Other
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-course"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Interested Course
                  </label>

                  <select
                    id="enquiry-course"
                    name="course"
                    required
                    defaultValue=""
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  >
                    <option value="" disabled>
                      Select course
                    </option>

                    <option value="jee">JEE</option>
                    <option value="neet">NEET</option>
                    <option value="boards">Boards</option>
                    <option value="foundation">
                      Foundation
                    </option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              {/* TARGET */}

              <div className="mt-4">
                <label
                  htmlFor="enquiry-target"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Target / Goal
                  <span className="ml-1 font-normal text-slate-400">
                    (Optional)
                  </span>
                </label>

                <textarea
                  id="enquiry-target"
                  name="target"
                  rows={3}
                  placeholder="Tell us about your target, exam, score goal, or anything you'd like help with..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              {/* ERROR */}

              {error && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                  {error}
                </div>
              )}

              {/* SUBMIT */}

              <button
                type="submit"
                disabled={loading}
                className="mt-5 flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-4 text-sm font-black text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Submitting..." : "Submit Enquiry →"}
              </button>

              <p className="mt-3 text-center text-[11px] leading-5 text-slate-400">
                By submitting this form, you agree to be
                contacted by TEJ Institute regarding your
                enquiry.
              </p>
            </form>

            {/* DIRECT CONTACT */}

            <div className="border-t border-slate-100 bg-slate-50 px-6 py-5 sm:px-8">
              <p className="text-center text-xs font-black uppercase tracking-[0.16em] text-slate-400">
                Or reach us directly
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {/* WHATSAPP */}

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Contact TEJ Institute on WhatsApp"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3.5 text-sm font-black text-white transition hover:brightness-95"
                >
                  <span className="text-lg">◉</span>
                  WhatsApp
                </a>

                {/* PHONE */}

                <a
                  href={`tel:+91${PHONE_NUMBER}`}
                  aria-label="Call TEJ Institute"
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3.5 text-sm font-black text-white transition hover:bg-slate-800"
                >
                  <span className="text-lg">☎</span>
                  Call Us
                </a>
              </div>
            </div>
          </>
        ) : (
          /* SUCCESS */

          <div className="px-6 py-14 text-center sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <svg
                viewBox="0 0 24 24"
                className="h-8 w-8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 12l4 4L19 6"
                />
              </svg>
            </div>

            <p className="mt-6 text-xs font-black uppercase tracking-[0.2em] text-emerald-600">
              Enquiry Received
            </p>

            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950">
              Thank you!
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
              We've received your enquiry. Our team
              will contact you shortly.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-black text-white"
              >
                WhatsApp Us
              </a>

              <a
                href={`tel:+91${PHONE_NUMBER}`}
                aria-label="Call TEJ Institute"
                className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-black text-white"
              >
                <span>☎</span>
                Call Us
              </a>
            </div>

            <button
              type="button"
              onClick={closeModal}
              className="mt-4 text-sm font-bold text-slate-500 hover:text-slate-950"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}