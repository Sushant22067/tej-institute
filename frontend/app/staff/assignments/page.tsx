"use client";

import { useEffect, useMemo, useState } from "react";

type StudentAssignment = {
  id: string;
  status: string;
  submittedAt: string | null;
  marks: number | null;
  remarks: string | null;

  student: {
    user: {
      name: string | null;
      mobile: string;
    };
  };

  assignment: {
    title: string;
    description: string | null;
    dueDate: string | null;
    subject: {
      name: string;
    } | null;
  };
};

export default function AssignmentsPage() {
  const [items, setItems] = useState<
    StudentAssignment[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(
          "/api/staff/assignments",
          {
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (data.success) {
          setItems(data.assignments);
        }
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const filtered = useMemo(() => {
    if (filter === "ALL") {
      return items;
    }

    return items.filter(
      (item) => item.status === filter
    );
  }, [items, filter]);

  return (
    <div className="mx-auto max-w-7xl">

      <div className="mb-8">
        <p className="text-sm font-bold text-blue-600">
          Academic Operations
        </p>

        <h2 className="mt-1 text-3xl font-black">
          Assignments
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Monitor assignment submissions and evaluation.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">

        {["ALL", "PENDING", "SUBMITTED", "EVALUATED"].map(
          (status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-xl px-4 py-2.5 text-xs font-black ${
                filter === status
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600"
              }`}
            >
              {status}
            </button>
          )
        )}

      </div>

      <div className="grid gap-4">

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
            Loading assignments...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="font-bold text-slate-700">
              No assignments found
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Assignment activity will appear here.
            </p>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >

              <div className="flex flex-col justify-between gap-5 md:flex-row">

                <div>

                  <p className="text-xs font-black uppercase tracking-wider text-blue-600">
                    {item.assignment.subject?.name ||
                      "Assignment"}
                  </p>

                  <h3 className="mt-1 text-lg font-black">
                    {item.assignment.title}
                  </h3>

                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    {item.student.user.name ||
                      "Unnamed Student"}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {item.student.user.mobile}
                  </p>

                </div>

                <span
                  className={`h-fit rounded-full px-3 py-1.5 text-xs font-black ${
                    item.status === "EVALUATED"
                      ? "bg-emerald-50 text-emerald-700"
                      : item.status === "SUBMITTED"
                        ? "bg-blue-50 text-blue-700"
                        : "bg-yellow-50 text-yellow-700"
                  }`}
                >
                  {item.status}
                </span>

              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Due Date
                  </p>

                  <p className="mt-1 text-sm font-bold">
                    {item.assignment.dueDate
                      ? new Date(
                          item.assignment.dueDate
                        ).toLocaleDateString()
                      : "—"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Submitted
                  </p>

                  <p className="mt-1 text-sm font-bold">
                    {item.submittedAt
                      ? new Date(
                          item.submittedAt
                        ).toLocaleDateString()
                      : "Not submitted"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Marks
                  </p>

                  <p className="mt-1 text-sm font-bold">
                    {item.marks ?? "Not evaluated"}
                  </p>
                </div>

              </div>

            </div>
          ))
        )}

      </div>

    </div>
  );
}