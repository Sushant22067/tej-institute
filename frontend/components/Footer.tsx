import Link from "next/link";
export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#07111f] text-slate-400">

      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">

        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-5">

          <div className="lg:col-span-2">

            <a href="#top" className="inline-block">
              <img
                src="/images/logo.png"
                alt="TEJ Institute"
                className="h-12 w-auto max-w-[190px] object-contain"
              />
            </a>

            <p className="mt-6 max-w-sm text-sm leading-7">
              TEJ Institute is focused on creating a strong academic
              environment where students can build concepts, practise
              consistently and prepare confidently for their goals.
            </p>

          </div>

          <div>

            <h3 className="font-black text-white">
              Courses
            </h3>

            <div className="mt-5 space-y-3 text-sm">
              <a href="#courses" className="block hover:text-white">
                NEET Preparation
              </a>

              <a href="#courses" className="block hover:text-white">
                JEE Preparation
              </a>

              <a href="#courses" className="block hover:text-white">
                Foundation
              </a>
            </div>

          </div>

          <div>

            <h3 className="font-black text-white">
              Resources
            </h3>

            <div className="mt-5 space-y-3 text-sm">
              <a href="#resources" className="block hover:text-white">
                Study Material
              </a>

              <a href="#resources" className="block hover:text-white">
                Practice
              </a>

              <a href="#resources" className="block hover:text-white">
                Mock Tests
              </a>
            </div>

          </div>

          <div>

            <h3 className="font-black text-white">
              Institute
            </h3>

            <div className="mt-5 space-y-3 text-sm">
              <a href="#why-us" className="block hover:text-white">
                Why TEJ
              </a>

              <a href="#faculty" className="block hover:text-white">
                Faculty
              </a>

              <a href="#centres" className="block hover:text-white">
                Centres
              </a>

              <a href="#contact" className="block hover:text-white">
                Contact
              </a>
            </div>

          </div>

        </div>

        <div className="mt-14 flex flex-col justify-between gap-5 border-t border-white/10 pt-7 text-xs md:flex-row">

          <p>
            © 2026 TEJ Institute. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">

          <Link
            href="/login"
            className="text-xs font-semibold text-slate-500 transition hover:text-blue-600"
          >
            Student / Parent Login
          </Link>

          <Link
            href="/staff"
            className="text-xs font-semibold text-slate-400 transition hover:text-blue-600"
          >
            Staff Login
          </Link>

          </div>
          <div className="flex flex-wrap gap-6">
            <a href="#" className="hover:text-white">
              Privacy Policy
            </a>

            <a href="#" className="hover:text-white">
              Terms & Conditions
            </a>

            <a href="#" className="hover:text-white">
              Cookie Policy
            </a>
          </div>

        </div>

      </div>

    </footer>
  );
}