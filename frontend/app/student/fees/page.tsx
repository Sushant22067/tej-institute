"use client";

import { useEffect, useState } from "react";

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
  dueDate?: string | null;
  status: string;
  payments: Payment[];
};

type FeeResponse = {
  success: boolean;
  configured?: boolean;
  message?: string;
  fees: Fee[];
  totals: {
    totalFee: number | null;
    paid: number | null;
    balance: number | null;
  };
};

const money = (value: number | string | null | undefined) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0));

function statusStyle(status: string) {
  switch (status) {
    case "PAID":
      return "bg-green-100 text-green-700";
    case "PARTIAL":
      return "bg-amber-100 text-amber-700";
    case "OVERDUE":
      return "bg-red-100 text-red-700";
    case "CANCELLED":
      return "bg-gray-100 text-gray-600";
    default:
      return "bg-blue-100 text-blue-700";
  }
}

export default function FeesPage() {
  const [data, setData] = useState<FeeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadFees() {
      try {
        const response = await fetch("/api/student/fees", {
          credentials: "same-origin",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load fee details."
          );
        }

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadFees();

    return () => {
      cancelled = true;
    };
  }, []);

  const fees = data?.fees ?? [];

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div>
        <p className="text-sm font-medium text-blue-600">
          STUDENT PORTAL
        </p>

        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
          Fees & Payments
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          View your course fees, outstanding balance and payment history.
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl border p-8 text-center text-gray-500">
          Loading fee details...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
          {error}
        </div>
      ) : !data?.configured ? (
        <div className="rounded-2xl border border-dashed p-8">
          <h2 className="font-semibold">
            Fee records are not configured yet
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {data?.message ??
              "Your institute has not configured fee records yet."}
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <SummaryCard
              title="Total Fees"
              value={money(data.totals.totalFee)}
            />

            <SummaryCard
              title="Amount Paid"
              value={money(data.totals.paid)}
              color="text-green-700"
            />

            <SummaryCard
              title="Outstanding"
              value={money(data.totals.balance)}
              color="text-red-600"
            />
          </div>

          {fees.length === 0 ? (
            <div className="rounded-2xl border p-8 text-center text-gray-500">
              No fee records have been added to your account.
            </div>
          ) : (
            <div className="space-y-4">
              {fees.map((fee) => {
                const total = Number(fee.totalAmount);
                const paid = Number(fee.paidAmount);

                const progress =
                  total > 0
                    ? Math.min(
                        100,
                        Math.max(0, (paid / total) * 100)
                      )
                    : 0;

                return (
                  <article
                    key={fee.id}
                    className="rounded-2xl border bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-bold">
                          {fee.title}
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                          {fee.dueDate
                            ? `Due ${new Date(
                                fee.dueDate
                              ).toLocaleDateString("en-IN")}`
                            : "No due date specified"}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                          fee.status
                        )}`}
                      >
                        {fee.status}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-gray-500">
                          Total
                        </p>

                        <p className="mt-1 font-semibold">
                          {money(total)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">
                          Paid
                        </p>

                        <p className="mt-1 font-semibold text-green-700">
                          {money(paid)}
                        </p>
                      </div>

                      <div className="col-span-2 sm:col-span-1">
                        <p className="text-xs text-gray-500">
                          Balance
                        </p>

                        <p className="mt-1 font-semibold text-red-600">
                          {money(Math.max(0, total - paid))}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-green-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    {fee.payments.length > 0 && (
                      <div className="mt-5 border-t pt-4">
                        <h3 className="font-semibold">
                          Payment history
                        </h3>

                        <div className="mt-3 space-y-3">
                          {fee.payments.map((payment) => (
                            <div
                              key={payment.id}
                              className="flex flex-wrap items-center justify-between gap-3 text-sm"
                            >
                              <div>
                                <p className="font-medium">
                                  {money(payment.amount)}
                                </p>

                                <p className="text-gray-500">
                                  {new Date(
                                    payment.paidAt
                                  ).toLocaleDateString("en-IN")}
                                  {payment.method
                                    ? ` · ${payment.method}`
                                    : ""}
                                </p>

                                {payment.transactionRef && (
                                  <p className="text-xs text-gray-500">
                                    Ref: {payment.transactionRef}
                                  </p>
                                )}
                              </div>

                              {payment.receiptUrl && (
                                <a
                                  href={payment.receiptUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-medium text-blue-600 hover:underline"
                                >
                                  View receipt
                                </a>
                              )}
                            </div>
                          ))}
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
  );
}

function SummaryCard({
  title,
  value,
  color = "text-gray-900",
}: {
  title: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>

      <p className={`mt-2 text-xl font-bold sm:text-2xl ${color}`}>
        {value}
      </p>
    </div>
  );
}