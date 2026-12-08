"use client";

export function PrintPassButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print:hidden inline-flex items-center justify-center rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0b1b36] transition hover:border-[#075b9f] hover:text-[#075b9f]"
    >
      Print pass
    </button>
  );
}