import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { getStudentProfilePageData } from "../../api/student/_lib";
import { ProfileFolio } from "./ProfileFolio";

export const dynamic = "force-dynamic";

function formatDate(date: Date | null | undefined): string {
  if (!date) return "Not provided";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatTenure(createdAt: Date): string {
  const months = Math.max(
    0,
    (new Date().getFullYear() - createdAt.getFullYear()) * 12 +
      (new Date().getMonth() - createdAt.getMonth()),
  );
  if (months < 1) return "Joined this month";
  if (months === 1) return "1 month at TEJ";
  if (months < 12) return `${months} months at TEJ`;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (rem === 0) return `${years} ${years === 1 ? "year" : "years"} at TEJ`;
  return `${years}y ${rem}m at TEJ`;
}

function getInitials(name: string | null | undefined): string {
  const value = name?.trim();
  if (!value) return "ST";
  const parts = value.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (
    parts[0].charAt(0) + parts[parts.length - 1].charAt(0)
  ).toUpperCase();
}

function displayValue(value: string | null | undefined): string {
  return value?.trim() || "Not provided";
}

function telHref(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const cleaned = phone.replace(/[^\d+]/g, "");
  return cleaned.length >= 7 ? `tel:${cleaned}` : null;
}

function mailHref(email: string | null | undefined): string | null {
  const cleaned = email?.trim();
  return cleaned && cleaned.includes("@") ? `mailto:${cleaned}` : null;
}

function mapsHref(
  name: string,
  address: string | null | undefined,
  city: string,
): string {
  const query = [name, address, city].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export default async function StudentProfilePage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect("/");

  const profile = await getStudentProfilePageData(user.id);

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#f4f6fb] p-4 sm:p-6">
        <div className="mx-auto max-w-2xl rounded-md border border-rose-200 bg-rose-50 p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-rose-700">
            TEJ Institute
          </p>
          <h1 className="mt-1.5 text-lg font-black text-rose-950">
            Student profile not found
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-rose-800">
            Your student login is valid, but your student profile is not linked
            to this account. Please contact the institute administrator.
          </p>
          <Link
            href="/student"
            className="mt-4 inline-flex text-xs font-bold text-rose-900 underline"
          >
            Back to overview
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ProfileFolio
      name={profile.user.name?.trim() || "Student"}
      initials={getInitials(profile.user.name)}
      studentCode={profile.studentCode?.trim() || null}
      status={profile.user.status}
      className={displayValue(profile.user.className)}
      examGoal={displayValue(profile.user.examGoal)}
      joinedLabel={formatDate(profile.createdAt)}
      tenureLabel={formatTenure(profile.createdAt)}
      mobile={displayValue(profile.user.mobile)}
      mobileHref={telHref(profile.user.mobile)}
      email={displayValue(profile.user.email)}
      emailHref={mailHref(profile.user.email)}
      dateOfBirth={formatDate(profile.dateOfBirth)}
      gender={displayValue(profile.gender)}
      city={displayValue(profile.user.city)}
      enrollments={profile.enrollments.map((enrollment) => ({
        id: enrollment.id,
        status: enrollment.status,
        joinedLabel: formatDate(enrollment.joinedAt),
        batchName: enrollment.batch.name,
        courseId: enrollment.batch.course.id,
        courseName: enrollment.batch.course.name,
      }))}
      centre={
        profile.centre
          ? {
              name: profile.centre.name,
              city: profile.centre.city,
              phone: displayValue(profile.centre.phone),
              phoneHref: telHref(profile.centre.phone),
              address: displayValue(profile.centre.address),
              mapsHref: mapsHref(
                profile.centre.name,
                profile.centre.address,
                profile.centre.city,
              ),
            }
          : null
      }
    />
  );
}