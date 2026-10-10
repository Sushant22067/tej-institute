"use client";

import Link from "next/link";
import {
  FormEvent,
  useState,
} from "react";
import { useRouter } from "next/navigation";

type Mode =
  | "login"
  | "register"
  | "forgot";

type RegisterStep =
  | "details"
  | "otp";

type ForgotStep =
  | "email"
  | "otp"
  | "password";

type Role =
  | "STUDENT"
  | "PARENT";

export default function LoginPage() {
  const router =
    useRouter();

  const [mode, setMode] =
    useState<Mode>("login");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  /*
   * LOGIN
   */

  const [loginEmail, setLoginEmail] =
    useState("");

  const [loginPassword, setLoginPassword] =
    useState("");

  /*
   * REGISTRATION
   */

  const [registerStep, setRegisterStep] =
    useState<RegisterStep>(
      "details"
    );

  const [registerRole, setRegisterRole] =
    useState<Role>("STUDENT");

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [mobile, setMobile] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [otp, setOtp] =
    useState("");

  const [challengeId, setChallengeId] =
    useState("");

  /*
   * FORGOT PASSWORD
   */

  const [forgotStep, setForgotStep] =
    useState<ForgotStep>("email");

  const [forgotEmail, setForgotEmail] =
    useState("");

  const [forgotOtp, setForgotOtp] =
    useState("");

  const [forgotChallengeId, setForgotChallengeId] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmNewPassword, setConfirmNewPassword] =
    useState("");

  function clearMessages() {
    setError("");
    setMessage("");
  }

  function switchMode(
    nextMode: Mode
  ) {
    clearMessages();

    setMode(nextMode);

    setRegisterStep(
      "details"
    );

    setForgotStep("email");

    setOtp("");

    setChallengeId("");

    setForgotOtp("");

    setForgotChallengeId("");
  }

  async function handleLogin(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    clearMessages();

    setLoading(true);

    try {
      const response =
        await fetch(
          "/api/auth/login",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              email:
                loginEmail
                  .trim()
                  .toLowerCase(),
              password:
                loginPassword,
            }),
          }
        );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Unable to log in."
        );
      }

      router.replace(
        data.redirectTo || "/"
      );

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to log in."
      );
    } finally {
      setLoading(false);
    }
  }

  async function sendRegistrationOtp(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    clearMessages();

    if (
      password.length < 8
    ) {
      setError(
        "Password must contain at least 8 characters."
      );

      return;
    }

    if (
      password !==
      confirmPassword
    ) {
      setError(
        "Passwords do not match."
      );

      return;
    }

    setLoading(true);

    try {
      const response =
        await fetch(
          "/api/auth/request-otp",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              email:
                email
                  .trim()
                  .toLowerCase(),
              purpose:
                "REGISTRATION",
            }),
          }
        );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Unable to send verification code."
        );
      }

      setChallengeId(
        data.challengeId
      );

      setRegisterStep(
        "otp"
      );

      setMessage(
        "Verification code sent to your email."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to send verification code."
      );
    } finally {
      setLoading(false);
    }
  }

  async function verifyRegistrationOtp(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    clearMessages();

    setLoading(true);

    try {
      const response =
        await fetch(
          "/api/auth/verify-otp",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              email:
                email
                  .trim()
                  .toLowerCase(),
              otp,
              challengeId,
            }),
          }
        );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Invalid verification code."
        );
      }

      /*
       * Registration API creates the actual
       * User and profile only after OTP verification.
       */

      const registerResponse =
        await fetch(
          "/api/auth/register",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              name,
              email:
                email
                  .trim()
                  .toLowerCase(),
              mobile:
                mobile.replace(
                  /\D/g,
                  ""
                ),
              password,
              role: registerRole,
              challengeId:
                data.challengeId,
            }),
          }
        );

      const registerData =
        await registerResponse.json();

      if (
        !registerResponse.ok ||
        !registerData.success
      ) {
        throw new Error(
          registerData.message ||
            "Unable to create your account."
        );
      }

      setMessage(
        "Account created successfully."
      );

      router.replace(
        registerData.redirectTo ||
          "/student"
      );

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to complete registration."
      );
    } finally {
      setLoading(false);
    }
  }

  async function sendResetOtp(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    clearMessages();

    setLoading(true);

    try {
      const response =
        await fetch(
          "/api/auth/forgot-password",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              email:
                forgotEmail
                  .trim()
                  .toLowerCase(),
            }),
          }
        );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Unable to process password reset."
        );
      }

      if (
        data.challengeId
      ) {
        setForgotChallengeId(
          data.challengeId
        );

        setForgotStep("otp");
      }

      setMessage(
        data.message ||
          "If an account exists for this email, a verification code has been sent."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to process password reset."
      );
    } finally {
      setLoading(false);
    }
  }

  async function verifyResetOtp(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    clearMessages();

    setLoading(true);

    try {
      const response =
        await fetch(
          "/api/auth/verify-otp",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              email:
                forgotEmail
                  .trim()
                  .toLowerCase(),
              otp: forgotOtp,
              challengeId:
                forgotChallengeId,
            }),
          }
        );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Invalid verification code."
        );
      }

      setForgotStep(
        "password"
      );

      setMessage(
        "Email verified. Set your new password."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to verify the code."
      );
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    clearMessages();

    if (
      newPassword.length < 8
    ) {
      setError(
        "Password must contain at least 8 characters."
      );

      return;
    }

    if (
      newPassword !==
      confirmNewPassword
    ) {
      setError(
        "Passwords do not match."
      );

      return;
    }

    setLoading(true);

    try {
      const response =
        await fetch(
          "/api/auth/reset-password",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              email:
                forgotEmail
                  .trim()
                  .toLowerCase(),
              challengeId:
                forgotChallengeId,
              newPassword,
            }),
          }
        );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Unable to reset password."
        );
      }

      setMessage(
        "Password reset successfully. You can now log in."
      );

      setMode("login");

      setLoginEmail(
        forgotEmail
      );

      setLoginPassword("");

      setForgotStep("email");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to reset password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto flex min-h-screen max-w-md items-center px-5 py-10">
        <div className="w-full">

          <div className="mb-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-xl font-black text-white shadow-lg shadow-blue-600/20">
              TEJ
            </div>

            <h1 className="mt-5 text-3xl font-black tracking-tight text-slate-950">
              TEJ Institute
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Secure access to your TEJ account
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
            <div className="mb-6">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-blue-600"
              >
                <span aria-hidden="true">←</span>
                Back to Website
              </Link>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </div>
            )}

            {message && (
              <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                {message}
              </div>
            )}

            {mode === "login" && (
              <>
                <div className="mb-7">
                  <p className="text-xs font-black uppercase tracking-widest text-blue-600">
                    Welcome back
                  </p>

                  <h2 className="mt-2 text-2xl font-black text-slate-950">
                    Sign in
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Use your registered email and password.
                  </p>
                </div>

                <form
                  onSubmit={handleLogin}
                  className="space-y-5"
                >
                  <Input
                    label="Email"
                    placeholder="you@example.com"
                    type="email"
                    value={loginEmail}
                    onChange={setLoginEmail}
                  />

                  <Input
                    label="Password"
                    placeholder="Enter your password"
                    type="password"
                    value={loginPassword}
                    onChange={setLoginPassword}
                  />

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-slate-950 py-3.5 text-sm font-black text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading
                      ? "Signing in..."
                      : "Sign in"}
                  </button>
                </form>

                <div className="mt-5 flex justify-between gap-4 text-sm">
                  <button
                    type="button"
                    onClick={() =>
                      switchMode("forgot")
                    }
                    className="font-semibold text-slate-500 hover:text-slate-950"
                  >
                    Forgot password?
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      switchMode("register")
                    }
                    className="font-black text-blue-600 hover:text-blue-700"
                  >
                    Create account
                  </button>
                </div>
              </>
            )}

            {mode === "register" && (
              <>
                <div className="mb-7">
                  <p className="text-xs font-black uppercase tracking-widest text-blue-600">
                    New account
                  </p>

                  <h2 className="mt-2 text-2xl font-black text-slate-950">
                    Create your account
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Verify your email and create your secure TEJ account.
                  </p>
                </div>

                {registerStep === "details" && (
                  <form
                    onSubmit={sendRegistrationOtp}
                    className="space-y-5"
                  >
                    <div>
                      <p className="mb-3 text-sm font-bold text-slate-700">
                        Account type
                      </p>

                      <div className="grid grid-cols-2 gap-3">
                        <RoleButton
                          selected={
                            registerRole ===
                            "STUDENT"
                          }
                          title="Student"
                          description="Student dashboard"
                          onClick={() =>
                            setRegisterRole(
                              "STUDENT"
                            )
                          }
                        />

                        <RoleButton
                          selected={
                            registerRole ===
                            "PARENT"
                          }
                          title="Parent"
                          description="Parent dashboard"
                          onClick={() =>
                            setRegisterRole(
                              "PARENT"
                            )
                          }
                        />
                      </div>
                    </div>

                    <Input
                      label="Full name"
                      placeholder="Your full name"
                      value={name}
                      onChange={setName}
                    />

                    <Input
                      label="Email"
                      placeholder="you@example.com"
                      type="email"
                      value={email}
                      onChange={setEmail}
                    />

                    <Input
                      label="Mobile number"
                      placeholder="10-digit mobile number"
                      type="tel"
                      value={mobile}
                      onChange={setMobile}
                    />

                    <Input
                      label="Password"
                      placeholder="At least 8 characters"
                      type="password"
                      value={password}
                      onChange={setPassword}
                    />

                    <Input
                      label="Confirm password"
                      placeholder="Repeat your password"
                      type="password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                    />

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl bg-slate-950 py-3.5 text-sm font-black text-white transition hover:bg-slate-800 disabled:opacity-60"
                    >
                      {loading
                        ? "Sending code..."
                        : "Verify email"}
                    </button>
                  </form>
                )}

                {registerStep === "otp" && (
                  <form
                    onSubmit={
                      verifyRegistrationOtp
                    }
                    className="space-y-5"
                  >
                    <div className="rounded-2xl bg-blue-50 p-4">
                      <p className="text-sm font-bold text-blue-900">
                        Verification code sent
                      </p>

                      <p className="mt-1 text-xs leading-5 text-blue-700">
                        Enter the 6-digit code sent to{" "}
                        <strong>
                          {email}
                        </strong>
                      </p>
                    </div>

                    <Input
                      label="Verification code"
                      placeholder="000000"
                      inputMode="numeric"
                      value={otp}
                      onChange={setOtp}
                    />

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl bg-slate-950 py-3.5 text-sm font-black text-white transition hover:bg-slate-800 disabled:opacity-60"
                    >
                      {loading
                        ? "Creating account..."
                        : "Verify & create account"}
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setRegisterStep(
                          "details"
                        );
                        setOtp("");
                        clearMessages();
                      }}
                      className="w-full text-sm font-semibold text-slate-500 hover:text-slate-950"
                    >
                      Change details
                    </button>
                  </form>
                )}

                <BackButton
                  onClick={() =>
                    switchMode("login")
                  }
                />
              </>
            )}

            {mode === "forgot" && (
              <>
                <div className="mb-7">
                  <p className="text-xs font-black uppercase tracking-widest text-blue-600">
                    Account recovery
                  </p>

                  <h2 className="mt-2 text-2xl font-black text-slate-950">
                    Reset password
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    OTP verification is required to create a new password.
                  </p>
                </div>

                {forgotStep === "email" && (
                  <form
                    onSubmit={sendResetOtp}
                    className="space-y-5"
                  >
                    <Input
                      label="Registered email"
                      placeholder="you@example.com"
                      type="email"
                      value={forgotEmail}
                      onChange={setForgotEmail}
                    />

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl bg-slate-950 py-3.5 text-sm font-black text-white transition hover:bg-slate-800 disabled:opacity-60"
                    >
                      {loading
                        ? "Sending code..."
                        : "Send verification code"}
                    </button>
                  </form>
                )}

                {forgotStep === "otp" && (
                  <form
                    onSubmit={verifyResetOtp}
                    className="space-y-5"
                  >
                    <Input
                      label="Verification code"
                      placeholder="000000"
                      inputMode="numeric"
                      value={forgotOtp}
                      onChange={setForgotOtp}
                    />

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl bg-slate-950 py-3.5 text-sm font-black text-white transition hover:bg-slate-800 disabled:opacity-60"
                    >
                      {loading
                        ? "Verifying..."
                        : "Verify code"}
                    </button>
                  </form>
                )}

                {forgotStep === "password" && (
                  <form
                    onSubmit={resetPassword}
                    className="space-y-5"
                  >
                    <Input
                      label="New password"
                      placeholder="At least 8 characters"
                      type="password"
                      value={newPassword}
                      onChange={
                        setNewPassword
                      }
                    />

                    <Input
                      label="Confirm new password"
                      placeholder="Repeat your password"
                      type="password"
                      value={
                        confirmNewPassword
                      }
                      onChange={
                        setConfirmNewPassword
                      }
                    />

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl bg-slate-950 py-3.5 text-sm font-black text-white transition hover:bg-slate-800 disabled:opacity-60"
                    >
                      {loading
                        ? "Updating..."
                        : "Set new password"}
                    </button>
                  </form>
                )}

                <BackButton
                  onClick={() =>
                    switchMode("login")
                  }
                />
              </>
            )}
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} TEJ Institute. All rights reserved.
          </p>
        </div>
      </div>
    </main>
  );
}

function Input({
  label,
  placeholder,
  type = "text",
  value,
  onChange,
  inputMode,
}: {
  label: string;
  placeholder: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  inputMode?:
    | "text"
    | "numeric"
    | "decimal"
    | "email"
    | "tel"
    | "url"
    | "search"
    | "none";
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </label>

      <input
        type={type}
        inputMode={inputMode}
        placeholder={placeholder}
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value
          )
        }
        autoComplete={
          type === "password"
            ? "new-password"
            : undefined
        }
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
      />
    </div>
  );
}

function RoleButton({
  selected,
  title,
  description,
  onClick,
}: {
  selected: boolean;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left transition ${
        selected
          ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500/10"
          : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      <p className="text-sm font-black text-slate-900">
        {title}
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {description}
      </p>
    </button>
  );
}

function BackButton({
  onClick,
}: {
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-6 w-full text-center text-sm font-semibold text-slate-500 hover:text-slate-950"
    >
      ← Back to login
    </button>
  );
}