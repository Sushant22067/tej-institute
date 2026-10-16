
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Payment = {
  id: string;
  amount: number | string;
  method?: string | null;
  reference?: string | null;
  notes?: string | null;
  paidAt: string;
};

type Fee = {
  id: string;
  title: string;
  description?: string | null;
  amount: number;
  paidAmount: number;
  balance: number;
  status: "PENDING" | "PARTIAL" | "PAID" | "OVERDUE";
  dueDate?: string | null;
  createdAt: string;
  student: {
    id: string;
    studentCode?: string | null;
    user: {
      name?: string | null;
      mobile: string;
      email?: string | null;
    };
    enrollments: {
      batch: { id: string; name: string };
    }[];
  };
  payments: Payment[];
};

type Student = {
  id: string;
  studentCode?: string | null;
  user: {
    name?: string | null;
    mobile: string;
  };
  enrollments: {
    batch: { id: string; name: string };
  }[];
};

const currency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

const statuses = ["ALL", "PENDING", "PARTIAL", "PAID", "OVERDUE"];

export default function StaffFeesPage() {
  const [fees, setFees] = useState<Fee[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showCreate, setShowCreate] = useState(false);
  const [paymentFee, setPaymentFee] = useState<Fee | null>(null);
  const [expandedFee, setExpandedFee] = useState("");

  const [studentId, setStudentId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");

  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [reference, setReference] = useState("");
  const [paymentNotes, setPaymentNotes] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/staff/fees", {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load fees.");
      }

      setFees(data.fees ?? []);
      setStudents(data.students ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load fees."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const totals = useMemo(() => {
    return fees.reduce(
      (acc, fee) => {
        acc.billed += fee.amount;
        acc.collected += fee.paidAmount;
        acc.outstanding += fee.balance;
        if (fee.status === "OVERDUE") acc.overdue += fee.balance;
        return acc;
      },
      { billed: 0, collected: 0, outstanding: 0, overdue: 0 }
    );
  }, [fees]);

  const filteredFees = useMemo(() => {
    const query = search.toLowerCase().trim();

    return fees.filter((fee) => {
      const studentName = fee.student.user.name ?? "";
      const batchNames = fee.student.enrollments
        .map((enrollment) => enrollment.batch.name)
        .join(" ");

      const matchesSearch =
        !query ||
        studentName.toLowerCase().includes(query) ||
        fee.student.user.mobile.includes(query) ||
        (fee.student.studentCode ?? "").toLowerCase().includes(query) ||
        fee.title.toLowerCase().includes(query) ||
        batchNames.toLowerCase().includes(query);

      return (
        matchesSearch &&
        (statusFilter === "ALL" || fee.status === statusFilter)
      );
    });
  }, [fees, search, statusFilter]);

  async function createFee(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/staff/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          studentId,
          title,
          description,
          amount,
          dueDate,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not create fee.");
      }

      setMessage("Fee record created successfully.");
      setStudentId("");
      setTitle("");
      setDescription("");
      setAmount("");
      setDueDate("");
      setShowCreate(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create fee.");
    } finally {
      setSaving(false);
    }
  }

  async function recordPayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!paymentFee) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/staff/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "payment",
          feeId: paymentFee.id,
          amount: paymentAmount,
          method: paymentMethod,
          reference,
          notes: paymentNotes,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not record payment.");
      }

      setMessage("Payment recorded successfully.");
      setPaymentFee(null);
      setPaymentAmount("");
      setPaymentMethod("CASH");
      setReference("");
      setPaymentNotes("");
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not record payment."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const buttonClass =
    "rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-6 text-gray-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-600">
              TEJ INSTITUTE · STAFF
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Fees management
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage student fee records and payments.
            </p>
          </div>

          <button
            className={buttonClass}
            onClick={() => setShowCreate(!showCreate)}
          >
            {showCreate ? "Close form" : "+ Create fee"}
          </button>
        </header>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {message && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {message}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Total billed", totals.billed],
            ["Collected", totals.collected],
            ["Outstanding", totals.outstanding],
            ["Overdue balance", totals.overdue],
          ].map(([label, value]) => (
            <div
              key={String(label)}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-gray-500">{label}</p>
              <p className="mt-2 text-2xl font-bold">
                {currency(Number(value))}
              </p>
            </div>
          ))}
        </section>

        {showCreate && (
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-bold">Create fee record</h2>
            <form
              onSubmit={createFee}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <label className="space-y-1.5 text-sm font-medium">
                Student *
                <select
                  className={inputClass}
                  value={studentId}
                  onChange={(event) => setStudentId(event.target.value)}
                  required
                >
                  <option value="">Select student</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.user.name || "Unnamed student"} —{" "}
                      {student.user.mobile}
                      {student.studentCode ? ` (${student.studentCode})` : ""}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-sm font-medium">
                Fee title *
                <input
                  className={inputClass}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. October tuition fee"
                  required
                  maxLength={120}
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium">
                Amount (₹) *
                <input
                  className={inputClass}
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  required
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium">
                Due date
                <input
                  className={inputClass}
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                Description
                <input
                  className={inputClass}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Optional notes about this fee"
                />
              </label>

              <div className="flex items-end">
                <button className={buttonClass} disabled={saving}>
                  {saving ? "Saving..." : "Create fee"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="space-y-3 border-b border-gray-100 p-4 sm:flex sm:items-center sm:justify-between sm:space-y-0">
            <input
              className={`${inputClass} sm:max-w-sm`}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search student, mobile, batch or fee..."
            />

            <div className="flex flex-wrap gap-2">
              {statuses.map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    statusFilter === status
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {status}
                </button>
              ))}
              <button
                onClick={() => void loadData()}
                className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold hover:bg-gray-200"
              >
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <p className="p-10 text-center text-sm text-gray-500">
              Loading fee records...
            </p>
          ) : filteredFees.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-semibold">No fee records found</p>
              <p className="mt-1 text-sm text-gray-500">
                Create a fee record or change your search filters.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredFees.map((fee) => {
                const studentName =
                  fee.student.user.name || "Unnamed student";
                const batchNames = fee.student.enrollments
                  .map((item) => item.batch.name)
                  .join(", ");

                return (
                  <article key={fee.id} className="p-4 sm:p-5">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold">{fee.title}</h3>
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              fee.status === "PAID"
                                ? "bg-green-100 text-green-700"
                                : fee.status === "OVERDUE"
                                  ? "bg-red-100 text-red-700"
                                  : fee.status === "PARTIAL"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {fee.status}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-gray-700">
                          {studentName} · {fee.student.user.mobile}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {fee.student.studentCode || "No student code"}
                          {batchNames ? ` · ${batchNames}` : ""}
                        </p>
                        {fee.dueDate && (
                          <p className="mt-1 text-xs text-gray-500">
                            Due:{" "}
                            {new Date(fee.dueDate).toLocaleDateString("en-IN")}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-sm lg:min-w-[390px]">
                        <div>
                          <p className="text-xs text-gray-500">Amount</p>
                          <p className="mt-1 font-semibold">
                            {currency(fee.amount)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Paid</p>
                          <p className="mt-1 font-semibold text-green-700">
                            {currency(fee.paidAmount)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Balance</p>
                          <p className="mt-1 font-semibold text-red-700">
                            {currency(fee.balance)}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2">
                        {fee.balance > 0 && (
                          <button
                            className={buttonClass}
                            onClick={() => {
                              setPaymentFee(fee);
                              setPaymentAmount(String(fee.balance));
                            }}
                          >
                            Record payment
                          </button>
                        )}
                        <button
                          className="rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold hover:bg-gray-50"
                          onClick={() =>
                            setExpandedFee(
                              expandedFee === fee.id ? "" : fee.id
                            )
                          }
                        >
                          {expandedFee === fee.id ? "Hide details" : "Details"}
                        </button>
                      </div>
                    </div>

                    {expandedFee === fee.id && (
                      <div className="mt-4 rounded-xl bg-gray-50 p-4">
                        {fee.description && (
                          <p className="mb-3 text-sm text-gray-600">
                            {fee.description}
                          </p>
                        )}
                        <h4 className="mb-2 text-sm font-bold">
                          Payment history
                        </h4>
                        {fee.payments.length === 0 ? (
                          <p className="text-sm text-gray-500">
                            No payments recorded.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {fee.payments.map((payment) => (
                              <div
                                key={payment.id}
                                className="flex flex-wrap justify-between gap-2 text-sm"
                              >
                                <span>
                                  {new Date(payment.paidAt).toLocaleDateString(
                                    "en-IN"
                                  )}
                                  {" · "}
                                  {payment.method || "Method not specified"}
                                  {payment.reference
                                    ? ` · Ref: ${payment.reference}`
                                    : ""}
                                </span>
                                <strong>
                                  {currency(Number(payment.amount))}
                                </strong>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {paymentFee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <section className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
              <h2 className="text-xl font-bold">Record payment</h2>
              <p className="mt-1 text-sm text-gray-500">
                {paymentFee.student.user.name || "Student"} ·{" "}
                {paymentFee.title}
              </p>
              <p className="mt-2 text-sm">
                Outstanding balance:{" "}
                <strong>{currency(paymentFee.balance)}</strong>
              </p>

              <form onSubmit={recordPayment} className="mt-5 space-y-4">
                <label className="block space-y-1.5 text-sm font-medium">
                  Payment amount (₹) *
                  <input
                    className={inputClass}
                    type="number"
                    min="0.01"
                    max={paymentFee.balance}
                    step="0.01"
                    value={paymentAmount}
                    onChange={(event) =>
                      setPaymentAmount(event.target.value)
                    }
                    required
                  />
                </label>

                <label className="block space-y-1.5 text-sm font-medium">
                  Payment method
                  <select
                    className={inputClass}
                    value={paymentMethod}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                  >
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="BANK_TRANSFER">Bank transfer</option>
                    <option value="CARD">Card</option>
                    <option value="CHEQUE">Cheque</option>
                    <option value="OTHER">Other</option>
                  </select>
                </label>

                <label className="block space-y-1.5 text-sm font-medium">
                  Reference / transaction ID
                  <input
                    className={inputClass}
                    value={reference}
                    onChange={(event) => setReference(event.target.value)}
                    placeholder="Optional"
                  />
                </label>

                <label className="block space-y-1.5 text-sm font-medium">
                  Notes
                  <textarea
                    className={inputClass}
                    rows={2}
                    value={paymentNotes}
                    onChange={(event) => setPaymentNotes(event.target.value)}
                    placeholder="Optional"
                  />
                </label>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold"
                    onClick={() => setPaymentFee(null)}
                  >
                    Cancel
                  </button>
                  <button className={buttonClass} disabled={saving}>
                    {saving ? "Saving..." : "Confirm payment"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
