"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

type Step = "details" | "otp";

export default function FreeResourcesPage() {
  const [step, setStep] = useState<Step>("details");

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [currentClass, setCurrentClass] = useState("");
  const [goal, setGoal] = useState("");

  const [otp, setOtp] = useState("");
  const [challengeId, setChallengeId] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // ==========================================================
  // SEND OTP
  // ==========================================================

  async function sendOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!mobile.trim()) {
      setError("Please enter your mobile number.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!location.trim()) {
      setError("Please enter your location.");
      return;
    }

    if (!currentClass) {
      setError("Please select your current class.");
      return;
    }

    if (!goal) {
      setError("Please select your academic goal.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          purpose: "FREE_RESOURCE",
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(
          data.message ||
            "Unable to send verification code."
        );
        return;
      }

      setChallengeId(data.challengeId);
      setMessage(
        "Verification code sent to your email."
      );
      setStep("otp");
    } catch (error) {
      console.error(error);

      setError(
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================================
  // VERIFY OTP
  // ==========================================================

  async function verifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (otp.length !== 6) {
      setError(
        "Please enter the 6-digit verification code."
      );
      return;
    }

    if (!challengeId) {
      setError(
        "Verification session expired. Please request a new code."
      );
      setStep("details");
      return;
    }

    try {
      setLoading(true);

      // First verify the OTP using the existing verification API.
      const verifyResponse = await fetch(
        "/api/auth/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            otp,
            challengeId,
          }),
        }
      );

      const verifyData =
        await verifyResponse.json();

      if (
        !verifyResponse.ok ||
        !verifyData.success
      ) {
        setError(
          verifyData.message ||
            "Invalid verification code."
        );
        return;
      }

      // Register the verified visitor.
      const registerResponse = await fetch(
        "/api/free-resources/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            mobile,
            email,
            location,
            currentClass,
            goal,
            challengeId,
          }),
        }
      );

      const registerData =
        await registerResponse.json();

      if (
        !registerResponse.ok ||
        !registerData.success
      ) {
        setError(
          registerData.message ||
            "Unable to activate free resource access."
        );
        return;
      }

      // Redirect to the existing resource page.
      window.location.href = "/free-resources/library";
    } catch (error) {
      console.error(error);

      setError(
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-12 text-white sm:py-16">

      <div className="mx-auto max-w-6xl">

        {/* Back */}

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 transition hover:text-white"
        >
          ← Back to TEJ Institute
        </Link>

        <div className="mt-10 grid overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.04] shadow-2xl lg:grid-cols-[0.85fr_1.15fr]">

          {/* ==================================================
              LEFT SIDE
          ================================================== */}

          <div className="bg-gradient-to-br from-violet-700 to-blue-600 p-8 sm:p-12 lg:p-14">

            <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-widest text-white">
              TEJ Digital
            </span>

            <h1 className="mt-7 text-4xl font-black tracking-tight sm:text-5xl">
              Learn beyond
              <br />
              the classroom.
            </h1>

            <p className="mt-6 text-base leading-7 text-blue-100">
              Access free TEJ study resources designed to
              help you learn, practise and revise anytime.
            </p>

            <div className="mt-10 space-y-4">

              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm">
                  ✓
                </div>

                <div>
                  <p className="font-bold">
                    Chapter-wise Notes
                  </p>

                  <p className="mt-1 text-sm text-blue-100">
                    Access organised study material.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm">
                  ✓
                </div>

                <div>
                  <p className="font-bold">
                    Video Lectures
                  </p>

                  <p className="mt-1 text-sm text-blue-100">
                    Learn important concepts online.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm">
                  ✓
                </div>

                <div>
                  <p className="font-bold">
                    DPP & PYQ
                  </p>

                  <p className="mt-1 text-sm text-blue-100">
                    Practise with useful question material.
                  </p>
                </div>
              </div>

            </div>

            <div className="mt-10 rounded-2xl border border-white/10 bg-white/10 p-5">

              <p className="text-xs font-black uppercase tracking-widest text-blue-100">
                Completely Free
              </p>

              <p className="mt-2 text-sm leading-6 text-white/90">
                Register once with your details and verify
                your email to access the available TEJ Digital
                resources.
              </p>

            </div>

          </div>

          {/* ==================================================
              RIGHT SIDE — FORM
          ================================================== */}

          <div className="bg-slate-900 p-8 sm:p-12 lg:p-14">

            {step === "details" ? (
              <>
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">
                    Free Resource Access
                  </p>

                  <h2 className="mt-3 text-3xl font-black tracking-tight">
                    Tell us about yourself.
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    Enter your details to receive an email
                    verification code.
                  </p>
                </div>

                <form
                  onSubmit={sendOtp}
                  className="mt-8 space-y-5"
                >

                  {/* Name */}

                  <div>
                    <label
                      htmlFor="name"
                      className="mb-2 block text-sm font-bold text-slate-200"
                    >
                      Full Name
                    </label>

                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) =>
                        setName(e.target.value)
                      }
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
                    />
                  </div>

                  {/* Mobile */}

                  <div>
                    <label
                      htmlFor="mobile"
                      className="mb-2 block text-sm font-bold text-slate-200"
                    >
                      Mobile Number
                    </label>

                    <input
                      id="mobile"
                      type="tel"
                      value={mobile}
                      onChange={(e) =>
                        setMobile(e.target.value)
                      }
                      placeholder="Enter your mobile number"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
                    />
                  </div>

                  {/* Email */}

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-bold text-slate-200"
                    >
                      Email Address
                    </label>

                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) =>
                        setEmail(e.target.value)
                      }
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
                    />
                  </div>

                  {/* Location */}

                  <div>
                    <label
                      htmlFor="location"
                      className="mb-2 block text-sm font-bold text-slate-200"
                    >
                      Location
                    </label>

                    <input
                      id="location"
                      type="text"
                      value={location}
                      onChange={(e) =>
                        setLocation(e.target.value)
                      }
                      placeholder="City / Area"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
                    />
                  </div>

                  {/* Class + Goal */}

                  <div className="grid gap-5 sm:grid-cols-2">

                    <div>
                      <label
                        htmlFor="currentClass"
                        className="mb-2 block text-sm font-bold text-slate-200"
                      >
                        Current Class
                      </label>

                      <select
                        id="currentClass"
                        value={currentClass}
                        onChange={(e) =>
                          setCurrentClass(
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3.5 text-white outline-none focus:border-cyan-400"
                      >
                        <option value="">
                          Select class
                        </option>

                        <option value="Class 8">
                          Class 8
                        </option>

                        <option value="Class 9">
                          Class 9
                        </option>

                        <option value="Class 10">
                          Class 10
                        </option>

                        <option value="Class 11">
                          Class 11
                        </option>

                        <option value="Class 12">
                          Class 12
                        </option>

                        <option value="12th Pass">
                          12th Pass
                        </option>

                        <option value="Other">
                          Other
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="goal"
                        className="mb-2 block text-sm font-bold text-slate-200"
                      >
                        Academic Goal
                      </label>

                      <select
                        id="goal"
                        value={goal}
                        onChange={(e) =>
                          setGoal(e.target.value)
                        }
                        className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3.5 text-white outline-none focus:border-cyan-400"
                      >
                        <option value="">
                          Select goal
                        </option>

                        <option value="NEET">
                          NEET
                        </option>

                        <option value="JEE">
                          JEE
                        </option>

                        <option value="Foundation">
                          Foundation
                        </option>

                        <option value="Board Examination">
                          Board Examination
                        </option>

                        <option value="Competitive Examination">
                          Competitive Examination
                        </option>

                        <option value="Other">
                          Other
                        </option>
                      </select>
                    </div>

                  </div>

                  {/* Error */}

                  {error && (
                    <div className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm font-semibold text-red-300">
                      {error}
                    </div>
                  )}

                  {/* Success */}

                  {message && (
                    <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-300">
                      {message}
                    </div>
                  )}

                  {/* Button */}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-cyan-400 px-6 py-4 font-black text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading
                      ? "Sending Code..."
                      : "Send Email Verification Code →"}
                  </button>

                  <p className="text-center text-xs leading-5 text-slate-500">
                    We'll send a verification code to your
                    email address.
                  </p>

                </form>
              </>
            ) : (
              <>
                {/* OTP HEADER */}

                <button
                  type="button"
                  onClick={() => {
                    setStep("details");
                    setError("");
                    setMessage("");
                  }}
                  className="text-sm font-bold text-slate-400 transition hover:text-white"
                >
                  ← Change details
                </button>

                <div className="mt-8">

                  <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">
                    Email Verification
                  </p>

                  <h2 className="mt-3 text-3xl font-black tracking-tight">
                    Check your email.
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    We sent a 6-digit verification code to:
                  </p>

                  <p className="mt-2 font-bold text-white">
                    {email}
                  </p>

                </div>

                <form
                  onSubmit={verifyOtp}
                  className="mt-8 space-y-6"
                >

                  <div>
                    <label
                      htmlFor="otp"
                      className="mb-2 block text-sm font-bold text-slate-200"
                    >
                      Verification Code
                    </label>

                    <input
                      id="otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otp}
                      onChange={(e) =>
                        setOtp(
                          e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 6)
                        )
                      }
                      placeholder="000000"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-4 text-center text-2xl font-black tracking-[0.5em] text-white outline-none placeholder:text-slate-600 focus:border-cyan-400"
                    />
                  </div>

                  {error && (
                    <div className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm font-semibold text-red-300">
                      {error}
                    </div>
                  )}

                  {message && (
                    <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-300">
                      {message}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-cyan-400 px-6 py-4 font-black text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading
                      ? "Verifying..."
                      : "Verify & Access Free Resources →"}
                  </button>

                  <p className="text-center text-xs leading-5 text-slate-500">
                    The verification code is valid for a
                    limited time.
                  </p>

                </form>

              </>
            )}

          </div>

        </div>

      </div>
    </main>
  );
}