import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

const navigation = [
  {
    label: "Overview",
    href: "/staff",
    icon: "⌂",
  },
  {
    label: "Students",
    href: "/staff/students",
    icon: "◉",
  },
  {
    label: "Faculty",
    href: "/staff/faculty",
    icon: "👨‍🏫",
  },
  {
    label: "Courses",
    href: "/staff/courses",
    icon: "📚",
  },
  {
    label: "Resources",
    href: "/staff/resources",
    icon: "📁",
  },
  {
    label: "News & Events",
    href: "/staff/news-events",
    icon: "📰",
  },
  {
    label: "Attendance",
    href: "/staff/attendance",
    icon: "✓",
  },
  {
    label: "Enquiries",
    href: "/staff/enquiries",
    icon: "✦",
  },
  {
    label: "Results",
    href: "/staff/results",
    icon: "▣",
  },
  {
    label: "Assignments",
    href: "/staff/assignments",
    icon: "□",
  },
];

const secondaryNavigation = [
  {
    label: "Settings",
    href: "/staff/settings",
    icon: "⚙",
  },
];

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  /*
  ============================================================
  AUTHENTICATION
  ============================================================
  */

  if (!user) {
    redirect("/login");
  }

  /*
  ============================================================
  STAFF ACCESS
  ============================================================
  */

  if (user.role !== "FACULTY" && user.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">

      {/* =====================================================
          DESKTOP SIDEBAR
      ====================================================== */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-slate-200 bg-white lg:flex lg:flex-col">

        {/* LOGO */}

        <div className="flex h-20 items-center border-b border-slate-100 px-6">
          <Link
            href="/staff"
            className="flex items-center"
          >
            <img
              src="/images/logo.png"
              alt="TEJ Institute"
              className="h-11 w-auto max-w-[165px] object-contain"
            />
          </Link>
        </div>

        {/* PORTAL LABEL */}

        <div className="px-6 pt-6">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            Management
          </p>

          <p className="mt-1 text-sm font-bold text-slate-900">
            Staff Portal
          </p>
        </div>

        {/* MAIN NAVIGATION */}

        <nav className="mt-5 flex-1 overflow-y-auto px-3 pb-4">

          <p className="mb-2 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">
            Main
          </p>

          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm transition group-hover:bg-blue-100">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </Link>
          ))}

          {/* SECONDARY */}

          <div className="my-5 border-t border-slate-100" />

          <p className="mb-2 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400">
            Account
          </p>

          {secondaryNavigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm transition group-hover:bg-blue-100">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </Link>
          ))}

        </nav>

        {/* BOTTOM AREA */}

        <div className="border-t border-slate-100 p-4">

          {/* USER CARD */}

          <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white">
              {user.name
                ? user.name.charAt(0).toUpperCase()
                : "S"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-black text-slate-900">
                {user.name || "Staff"}
              </p>

              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                {user.role}
              </p>
            </div>

          </div>

          {/* BACK TO WEBSITE */}

          <Link
            href="/"
            className="mb-1 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
              ←
            </span>

            Back to website
          </Link>

          {/* LOGOUT */}

          <Link
            href="/api/auth/logout"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50">
              🚪
            </span>

            Logout
          </Link>

        </div>

      </aside>

      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="min-h-screen lg:pl-72">

        {/* TOP BAR */}

        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur-xl lg:px-8">

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              TEJ Institute
            </p>

            <h1 className="text-lg font-black text-slate-950">
              Staff Portal
            </h1>
          </div>

          {/* DESKTOP USER */}

          <div className="flex items-center gap-3">

            <div className="hidden rounded-xl border border-slate-200 bg-white px-4 py-2 sm:block">
              <p className="text-xs font-black text-slate-900">
                {user.name || "Staff"}
              </p>

              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                {user.role}
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white">
              {user.name
                ? user.name.charAt(0).toUpperCase()
                : "S"}
            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}

        <div className="p-5 lg:p-8">
          {children}
        </div>

      </main>

    </div>
  );
}