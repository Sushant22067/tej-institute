"use client";

import { useState } from "react";
import Link from "next/link";
import EnquiryModal from "@/components/EnquiryModal";

export default function Header() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const links = [
    ["Courses", "#courses"],
    ["Results", "#results"],
    ["Resources", "#resources"],
    ["Centres", "#centres"],
    ["Faculty", "#faculty"],
    ["FAQ", "#faq"],
  ];

  function openEnquiry() {
    setMobileMenu(false);
    setEnquiryOpen(true);
  }

  return (
    <>
      {/* =====================================================
          TOP ANNOUNCEMENT BAR
      ====================================================== */}

      <div className="bg-[#07111f] px-4 py-2.5 text-center text-sm text-white">
        <span className="font-semibold text-cyan-400">
          Admissions Open
        </span>

        <span className="mx-2 text-slate-500">
          •
        </span>

        <span className="hidden sm:inline">
          Enquire now for current programs and admissions
        </span>

        <button
          type="button"
          onClick={openEnquiry}
          className="ml-3 font-bold text-white underline underline-offset-4 transition hover:text-cyan-400"
        >
          Enquire Now →
        </button>
      </div>

      {/* =====================================================
          HEADER
      ====================================================== */}

      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">

        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">

          {/* =================================================
              LOGO
          ================================================== */}

          <a
            href="#top"
            className="flex items-center"
          >
            <img
              src="/images/logo.png"
              alt="TEJ Institute"
              className="h-12 w-auto max-w-[190px] object-contain"
            />
          </a>

          {/* =================================================
              DESKTOP NAVIGATION
          ================================================== */}

          <nav className="hidden items-center gap-7 lg:flex">
            {links.map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="text-sm font-semibold text-slate-700 transition hover:text-blue-600"
              >
                {label}
              </a>
            ))}
          </nav>

          {/* =================================================
              DESKTOP ACTIONS
          ================================================== */}

          <div className="hidden items-center gap-2 lg:flex">

            {/* Contact */}

            <a
              href="#contact"
              className="rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
            >
              Contact
            </a>

            {/* Enquire Now */}

            <button
              type="button"
              onClick={openEnquiry}
              className="group flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/25"
            >
              <span>
                Enquire Now
              </span>

              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </button>

            {/* Login */}

            <Link
              href="/login"
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
            >
              Login
            </Link>

          </div>

          {/* =================================================
              MOBILE MENU BUTTON
          ================================================== */}

          <button
            type="button"
            onClick={() => setMobileMenu(!mobileMenu)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-xl text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 lg:hidden"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenu}
          >
            {mobileMenu ? "×" : "☰"}
          </button>

        </div>

        {/* ===================================================
            MOBILE NAVIGATION
        ==================================================== */}

        {mobileMenu && (
          <div className="border-t border-slate-200 bg-white px-5 py-5 lg:hidden">

            <nav className="flex flex-col gap-1">

              {/* Main links */}

              {links.map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  onClick={() => setMobileMenu(false)}
                  className="rounded-xl px-4 py-3.5 font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-blue-600"
                >
                  {label}
                </a>
              ))}

              {/* Contact */}

              <a
                href="#contact"
                onClick={() => setMobileMenu(false)}
                className="mt-2 rounded-xl px-4 py-3.5 font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-blue-600"
              >
                Contact
              </a>

              {/* Enquire Now */}

              <button
                type="button"
                onClick={openEnquiry}
                className="rounded-xl bg-blue-600 px-4 py-3.5 text-center font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
              >
                Enquire Now →
              </button>

              {/* Login */}

              <Link
                href="/login"
                onClick={() => setMobileMenu(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-center font-bold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
              >
                Login
              </Link>

            </nav>

          </div>
        )}

      </header>

      {/* =====================================================
          ENQUIRY MODAL
      ====================================================== */}

      <EnquiryModal
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
      />
    </>
  );
}