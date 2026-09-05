import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function formatDate(date: Date | null) {
  if (!date) {
    return "Not provided";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getInitials(name: string | null) {
  const value = name?.trim();

  if (!value) {
    return "ST";
  }

  const parts = value.split(/\s+/);

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return (
    parts[0].charAt(0) +
    parts[parts.length - 1].charAt(0)
  ).toUpperCase();
}

function displayValue(value: string | null | undefined) {
  if (!value || !value.trim()) {
    return "Not provided";
  }

  return value;
}

export default async function StudentProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "STUDENT") {
    redirect("/");
  }

  const profile = await prisma.studentProfile.findUnique({
    where: {
      userId: user.id,
    },

    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          mobile: true,
          city: true,
          className: true,
          examGoal: true,
          status: true,
        },
      },

      centre: {
        select: {
          id: true,
          name: true,
          city: true,
          address: true,
          phone: true,
        },
      },

      enrollments: {
        where: {
          status: "ACTIVE",
        },

        orderBy: {
          joinedAt: "desc",
        },

        include: {
          batch: {
            include: {
              course: true,
            },
          },
        },
      },
    },
  });

  if (!profile) {
    return (
      <div className="space-y-6">
        <section>
          <p className="text-sm font-bold text-[#075b9f]">
            Account
          </p>

          <h1 className="mt-1 text-3xl font-black tracking-tight">
            Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Your TEJ student account information.
          </p>
        </section>

        <section className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <div className="flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
              !
            </div>

            <div>
              <h2 className="font-black text-red-900">
                Student profile not found
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-red-700">
                Your student login is valid, but your student
                profile is not linked to this account. Please
                contact the institute administrator.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const name =
    profile.user.name?.trim() || "Student";

  const initials = getInitials(profile.user.name);

  const activeEnrollment =
    profile.enrollments[0] ?? null;

  const course =
    activeEnrollment?.batch.course ?? null;

  const batch =
    activeEnrollment?.batch ?? null;

  const statusLabel =
    profile.user.status === "ACTIVE"
      ? "Active Student"
      : profile.user.status;

  return (
    <div className="space-y-6">
      {/* =====================================================
          HEADER
      ====================================================== */}

      <section>
        <p className="text-sm font-bold text-[#075b9f]">
          Account
        </p>

        <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">
          My Profile
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Your registered TEJ student information.
        </p>
      </section>

      {/* =====================================================
          PROFILE HERO
      ====================================================== */}

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-[#075b9f] to-[#0b78c9] px-6 py-7 text-white md:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl font-black ring-1 ring-white/20">
                {initials}
              </div>

              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-white/65">
                  Student Account
                </p>

                <h2 className="mt-1 text-2xl font-black">
                  {name}
                </h2>

                <p className="mt-1 text-sm font-semibold text-white/75">
                  {profile.studentCode ||
                    "Student ID not assigned"}
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit rounded-full bg-white/15 px-4 py-2 text-xs font-black uppercase tracking-wider ring-1 ring-white/20">
              {statusLabel}
            </span>
          </div>
        </div>

        <div className="grid gap-4 border-t border-slate-100 bg-slate-50/70 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Student ID
            </p>

            <p className="mt-1 text-sm font-black text-slate-900">
              {profile.studentCode || "Not assigned"}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Class
            </p>

            <p className="mt-1 text-sm font-black text-slate-900">
              {displayValue(profile.user.className)}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Target Exam
            </p>

            <p className="mt-1 text-sm font-black text-slate-900">
              {displayValue(profile.user.examGoal)}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Joined
            </p>

            <p className="mt-1 text-sm font-black text-slate-900">
              {formatDate(profile.createdAt)}
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          PERSONAL INFORMATION
      ====================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#075b9f]">
            Personal
          </p>

          <h2 className="mt-1 text-xl font-black text-slate-950">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Information registered by the institute.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Full Name
            </p>

            <p className="mt-2 text-sm font-black text-slate-900">
              {name}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Mobile
            </p>

            <p className="mt-2 text-sm font-black text-slate-900">
              {displayValue(profile.user.mobile)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Email
            </p>

            <p className="mt-2 break-all text-sm font-black text-slate-900">
              {displayValue(profile.user.email)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Date of Birth
            </p>

            <p className="mt-2 text-sm font-black text-slate-900">
              {formatDate(profile.dateOfBirth)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Gender
            </p>

            <p className="mt-2 text-sm font-black text-slate-900">
              {displayValue(profile.gender)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              City
            </p>

            <p className="mt-2 text-sm font-black text-slate-900">
              {displayValue(profile.user.city)}
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          ACADEMIC INFORMATION
      ====================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#075b9f]">
            Academics
          </p>

          <h2 className="mt-1 text-xl font-black text-slate-950">
            Current Academic Information
          </h2>
        </div>

        {activeEnrollment ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Course
              </p>

              <p className="mt-2 text-sm font-black text-slate-900">
                {course?.name || "Not assigned"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Batch
              </p>

              <p className="mt-2 text-sm font-black text-slate-900">
                {batch?.name || "Not assigned"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Enrollment Status
              </p>

              <p className="mt-2 text-sm font-black text-emerald-700">
                {activeEnrollment.status}
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Joined Course
              </p>

              <p className="mt-2 text-sm font-black text-slate-900">
                {formatDate(activeEnrollment.joinedAt)}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <p className="font-black text-amber-900">
              No active enrollment
            </p>

            <p className="mt-1 text-sm text-amber-700">
              Your student account exists, but no active
              course enrollment is currently linked to it.
            </p>
          </div>
        )}
      </section>

      {/* =====================================================
          CENTRE
      ====================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#075b9f]">
            Institute
          </p>

          <h2 className="mt-1 text-xl font-black text-slate-950">
            Centre Information
          </h2>
        </div>

        {profile.centre ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Centre
              </p>

              <p className="mt-2 text-sm font-black text-slate-900">
                {profile.centre.name}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                City
              </p>

              <p className="mt-2 text-sm font-black text-slate-900">
                {profile.centre.city}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Centre Phone
              </p>

              <p className="mt-2 text-sm font-black text-slate-900">
                {displayValue(profile.centre.phone)}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2 lg:col-span-3">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Address
              </p>

              <p className="mt-2 text-sm font-black text-slate-900">
                {displayValue(profile.centre.address)}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <p className="font-black text-slate-900">
              Centre not assigned
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Your centre has not been assigned yet.
            </p>
          </div>
        )}
      </section>

      {/* =====================================================
          ACCOUNT NOTICE
      ====================================================== */}

      <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white font-black text-[#075b9f]">
            i
          </div>

          <div>
            <p className="text-sm font-black text-blue-900">
              Profile information is managed by TEJ staff
            </p>

            <p className="mt-1 text-xs leading-5 text-blue-700">
              If any personal, academic, course, batch or centre
              information is incorrect, please contact the institute
              administration.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
