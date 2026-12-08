"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type Payment = {
  id: string;
  amount: string | number;
  paidAt: string;
  method?: string | null;
  transactionRef?: string | null;
  receiptUrl?: string | null;
};

type Fee = {
  id: string;
  title: string;
  totalAmount: string | number;
  paidAmount: string | number;
  balance?: string | number | null;
  dueDate?: string | null;
  status: string;
  payments?: Payment[];
};

type FeeResponse = {
  success?: boolean;
  configured?: boolean;
  message?: string;
  error?: string;
  fees?: Fee[];
  totals?: {
    totalFee: number | null;
    paid: number | null;
    balance: number | null;
  };
};

type FeeFilter = "ALL" | "DUE" | "PAID";

function toAmount(value: number | string | null | undefined): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function money(value: number | string | null | undefined): string {
  const amount = toAmount(value);
  const hasPaise = Math.round(amount * 100) % 100 !== 0;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function safeReceiptHref(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith("/")) return trimmed;
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function statusAccent(status: string): {
  border: string;
  badge: string;
} {
  switch (status.toUpperCase()) {
    case "PAID":
      return {
        border: "border-l-emerald-600",
        badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
      };
    case "PARTIAL":
      return {
        border: "border-l-amber-500",
        badge: "border-amber-200 bg-amber-50 text-amber-800",
      };
    case "OVERDUE":
      return {
        border: "border-l-rose-600",
        badge: "border-rose-200 bg-rose-50 text-rose-700",
      };
    case "CANCELLED":
      return {
        border: "border-l-slate-300",
        badge: "border-slate-200 bg-slate-100 text-slate-600",
      };
    default:
      return {
        border: "border-l-[#075b9f]",
        badge: "border-sky-200 bg-sky-50 text-[#075b9f]",
      };
  }
}

function resolveBalance(fee: Fee): number {
  if (fee.balance !== undefined && fee.balance !== null) {
    return Math.max(0, toAmount(fee.balance));
  }
  return Math.max(0, toAmount(fee.totalAmount) - toAmount(fee.paidAmount));
}

export default function FeesPage() {
  const [data, setData] = useState<FeeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<FeeFilter>("ALL");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const loadFees = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/student/fees", {
        credentials: "same-origin",
        cache: "no-store",
        signal,
      });

      const result: FeeResponse = await response.json().catch(() => ({}));

      if (!response.ok || result.success === false) {
        throw new Error(
          result.error || result.message || "Unable to load fee details.",
        );
      }

      setData(result);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadFees(controller.signal);
    return () => controller.abort();
  }, [loadFees]);

  const fees = useMemo(() => data?.fees ?? [], [data]);
  const isConfigured = data?.configured !== false;

  const filteredFees = useMemo(() => {
    if (filter === "ALL") return fees;
    if (filter === "PAID") {
      return fees.filter((fee) => fee.status.toUpperCase() === "PAID");
    }
    return fees.filter((fee) => {
      const status = fee.status.toUpperCase();
      return status !== "PAID" && status !== "CANCELLED";
    });
  }, [fees, filter]);

  const togglePayments = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-950">
      <header className="border-b border-slate-200 bg-white px-4 sm:px-6">
        <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between gap-4">
          <nav
            aria-label="Section links"
            className="flex h-full items-center gap-6 text-xs font-bold sm:text-sm"
          >
            <Link
              href="/student"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Overview
            </Link>
            <span className="flex h-full items-center border-b-2 border-[#075b9f] text-[#0b1b36]">
              Fees
            </span>
            <Link
              href="/student/attendance"
              className="flex h-full items-center text-slate-500 transition hover:text-[#0b1b36]"
            >
              Attendance
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => void loadFees()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-sm border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-[#075b9f] hover:text-[#075b9f] disabled:opacity-50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              className="h-3.5 w-3.5"
            >
              <path d="M20 12a8 8 0 1 1-2.34-5.66L20 8.7" />
              <path d="M20 4v4.7h-4.7" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
        <section className="border-b border-slate-200 pb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#075b9f]">
            Campus
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-[#0b1b36]">
            Fees &amp; Payments
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Course fee ledger, due dates, and payment receipts.
          </p>
        </section>

        {loading ? (
          <div className="space-y-4" aria-busy="true">
            <div className="grid divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[0, 1, 2].map((n) => (
                <div key={n} className="animate-pulse px-4 py-3.5">
                  <div className="h-3 w-20 rounded-sm bg-slate-200" />
                  <div className="mt-2 h-6 w-28 rounded-sm bg-slate-200" />
                </div>
              ))}
            </div>
            <div className="animate-pulse rounded-md border border-slate-200 bg-white p-5">
              <div className="h-4 w-44 rounded-sm bg-slate-200" />
              <div className="mt-4 h-2 w-full rounded-sm bg-slate-100" />
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadFees()}
              className="rounded-sm bg-rose-700 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-rose-800"
            >
              Retry
            </button>
          </div>
        ) : !isConfigured ? (
          <div className="rounded-md border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-black text-[#0b1b36]">
              Fee records are not configured yet
            </h2>
            <p className="mt-1.5 text-xs leading-5 text-slate-500 sm:text-sm">
              {data?.message ??
                "Your institute has not enabled online fee ledgers yet. Contact the office for receipts."}
            </p>
          </div>
        ) : (
          <>
            <section className="grid divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <LedgerCell
                title="Total fees"
                value={
                  data?.totals?.totalFee != null
                    ? money(data.totals.totalFee)
                    : "—"
                }
                hint="Assigned ledger total"
              />
              <LedgerCell
                title="Amount paid"
                value={
                  data?.totals?.paid != null ? money(data.totals.paid) : "—"
                }
                color="text-emerald-700"
                hint="Recorded payments"
              />
              <LedgerCell
                title="Outstanding"
                value={
                  data?.totals?.balance != null
                    ? money(data.totals.balance)
                    : "—"
                }
                color={
                  toAmount(data?.totals?.balance) > 0
                    ? "text-rose-700"
                    : "text-[#0b1b36]"
                }
                hint={
                  toAmount(data?.totals?.balance) > 0
                    ? "Remaining payable"
                    : "All clear"
                }
              />
            </section>

            {fees.length > 0 && (
              <section className="rounded-md border border-slate-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="flex gap-1">
                    {(
                      [
                        { id: "ALL", label: "All" },
                        { id: "DUE", label: "Due" },
                        { id: "PAID", label: "Paid" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setFilter(tab.id)}
                        className={`rounded-sm px-2.5 py-1 text-xs font-bold transition ${
                          filter === tab.id
                            ? "bg-[#0b1b36] text-white"
                            : "text-slate-600 hover:bg-slate-100 hover:text-[#0b1b36]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <p className="font-mono text-[11px] font-bold tabular-nums text-slate-500">
                    {filteredFees.length} / {fees.length}
                  </p>
                </div>
              </section>
            )}

            {fees.length === 0 ? (
              <div className="rounded-md border border-slate-200 bg-white p-8 text-center text-xs text-slate-500 sm:text-sm">
                No fee records have been added to your account yet.
              </div>
            ) : filteredFees.length === 0 ? (
              <div className="rounded-md border border-slate-200 bg-white p-8 text-center text-xs text-slate-500 sm:text-sm">
                No {filter.toLowerCase()} fee items.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredFees.map((fee) => {
                  const total = toAmount(fee.totalAmount);
                  const paid = toAmount(fee.paidAmount);
                  const balance = resolveBalance(fee);
                  const payments = fee.payments ?? [];
                  const status = fee.status.toUpperCase();
                  const accent = statusAccent(status);
                  const progress =
                    total > 0
                      ? Math.min(100, Math.max(0, (paid / total) * 100))
                      : 0;
                  const showAllPayments =
                    Boolean(expandedIds[fee.id]) || payments.length <= 2;
                  const visiblePayments = showAllPayments
                    ? payments
                    : payments.slice(0, 2);

                  return (
                    <article
                      key={fee.id}
                      className={`overflow-hidden rounded-md border border-slate-200 border-l-2 bg-white ${accent.border}`}
                    >
                      <div className="p-4 sm:p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h2 className="text-base font-black tracking-tight text-[#0b1b36]">
                              {fee.title}
                            </h2>
                            <p className="mt-1 text-xs font-medium tabular-nums text-slate-500">
                              {fee.dueDate
                                ? `Due ${formatDate(fee.dueDate)}`
                                : "No due date specified"}
                            </p>
                          </div>

                          <span
                            className={`rounded-sm border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${accent.badge}`}
                          >
                            {status}
                          </span>
                        </div>

                        <div className="mt-4 grid grid-cols-3 divide-x divide-slate-200 border border-slate-200 bg-[#f8fafd]">
                          <div className="px-3 py-2.5">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Total
                            </p>
                            <p className="mt-0.5 text-sm font-black tabular-nums text-[#0b1b36]">
                              {money(total)}
                            </p>
                          </div>

                          <div className="px-3 py-2.5">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Paid
                            </p>
                            <p className="mt-0.5 text-sm font-black tabular-nums text-emerald-700">
                              {money(paid)}
                            </p>
                          </div>

                          <div className="px-3 py-2.5">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Balance
                            </p>
                            <p
                              className={`mt-0.5 text-sm font-black tabular-nums ${
                                balance > 0 ? "text-rose-700" : "text-[#0b1b36]"
                              }`}
                            >
                              {money(balance)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3.5 flex items-center gap-3">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-sm bg-slate-100">
                            <div
                              className={`h-full ${
                                status === "OVERDUE"
                                  ? "bg-rose-600"
                                  : "bg-emerald-600"
                              }`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] font-bold tabular-nums text-slate-500">
                            {Math.round(progress)}%
                          </span>
                        </div>
                      </div>

                      {payments.length > 0 && (
                        <div className="border-t border-slate-200 bg-[#fafbfd]">
                          <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-2.5 sm:px-5">
                            <h3 className="text-[11px] font-black uppercase tracking-[0.14em] text-[#0b1b36]">
                              Payments ({payments.length})
                            </h3>
                            {payments.length > 2 && (
                              <button
                                type="button"
                                onClick={() => togglePayments(fee.id)}
                                className="text-[11px] font-bold text-[#075b9f] hover:underline"
                              >
                                {showAllPayments
                                  ? "Show less"
                                  : `Show all (${payments.length})`}
                              </button>
                            )}
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                              <thead className="border-b border-slate-200/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                <tr>
                                  <th className="px-4 py-2 sm:px-5">Date</th>
                                  <th className="px-4 py-2">Method / Ref</th>
                                  <th className="px-4 py-2 text-right">
                                    Amount
                                  </th>
                                  <th className="px-4 py-2 text-right sm:px-5">
                                    Receipt
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 bg-white">
                                {visiblePayments.map((payment) => {
                                  const receiptHref = safeReceiptHref(
                                    payment.receiptUrl,
                                  );

                                  return (
                                    <tr key={payment.id}>
                                      <td className="whitespace-nowrap px-4 py-2.5 font-semibold tabular-nums text-[#0b1b36] sm:px-5">
                                        {formatDate(payment.paidAt)}
                                      </td>
                                      <td className="px-4 py-2.5 text-slate-600">
                                        <span>{payment.method || "Recorded"}</span>
                                        {payment.transactionRef && (
                                          <span className="ml-2 font-mono text-[11px] text-slate-400">
                                            {payment.transactionRef}
                                          </span>
                                        )}
                                      </td>
                                      <td className="whitespace-nowrap px-4 py-2.5 text-right font-black tabular-nums text-[#0b1b36]">
                                        {money(payment.amount)}
                                      </td>
                                      <td className="whitespace-nowrap px-4 py-2.5 text-right sm:px-5">
                                        {receiptHref ? (
                                          <a
                                            href={receiptHref}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 rounded-sm border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-[#075b9f] transition hover:border-[#075b9f]"
                                          >
                                            <span>Open</span>
                                            <svg
                                              viewBox="0 0 24 24"
                                              fill="none"
                                              stroke="currentColor"
                                              strokeWidth="2"
                                              className="h-3 w-3"
                                            >
                                              <path d="M7 17 17 7M9 7h8v8" />
                                            </svg>
                                          </a>
                                        ) : (
                                          <span className="text-slate-400">
                                            —
                                          </span>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function LedgerCell({
  title,
  value,
  hint,
  color = "text-[#0b1b36]",
}: {
  title: string;
  value: string;
  hint: string;
  color?: string;
}) {
  return (
    <div className="px-4 py-3.5">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
        {title}
      </p>
      <p className={`mt-1 text-xl font-black tabular-nums ${color}`}>{value}</p>
      <p className="mt-0.5 text-[11px] text-slate-500">{hint}</p>
    </div>
  );
}