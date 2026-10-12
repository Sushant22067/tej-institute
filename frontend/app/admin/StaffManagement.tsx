
"use client";

import { useCallback, useEffect, useState } from "react";

type Staff = {
  id: string;
  name: string | null;
  mobile: string;
  email: string | null;
  status: "ACTIVE" | "INACTIVE" | "BLOCKED";
  createdAt: string;
  facultyProfile?: {
    employeeCode: string | null;
    designation: string | null;
    bio: string | null;
  } | null;
  permissions?: string[];
};

type StaffForm = {
  name: string;
  mobile: string;
  email: string;
  employeeCode: string;
  designation: string;
  bio: string;
  password: string;
  status: Staff["status"];
  permissions: string[];
};

const PERMISSIONS = [
  "STUDENTS",
  "BATCHES",
  "ATTENDANCE",
  "RESOURCES",
  "ASSIGNMENTS",
  "TESTS",
];

const emptyForm: StaffForm = {
  name: "",
  mobile: "",
  email: "",
  employeeCode: "",
  designation: "",
  bio: "",
  password: "",
  status: "ACTIVE",
  permissions: ["STUDENTS", "BATCHES"],
};

export default function StaffManagement() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Staff | null>(null);
  const [form, setForm] = useState<StaffForm>(emptyForm);
  const [sessions, setSessions] = useState<any[]>([]);
  const [sessionStaff, setSessionStaff] = useState<Staff | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/staff", {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load staff.");
      }

      setStaff(data.staff || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load staff.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function edit(person: Staff) {
    setEditing(person);
    setForm({
      name: person.name || "",
      mobile: person.mobile || "",
      email: person.email || "",
      employeeCode: person.facultyProfile?.employeeCode || "",
      designation: person.facultyProfile?.designation || "",
      bio: person.facultyProfile?.bio || "",
      password: "",
      status: person.status,
      permissions: person.permissions || [],
    });
    setMessage("");
    setError("");
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!editing) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: editing.id,
          ...form,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update staff.");
      }

      setMessage("Staff account updated successfully.");
      setEditing(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  }

  async function setStatus(person: Staff, status: Staff["status"]) {
    if (!confirm(`${status} account for ${person.name || person.mobile}?`)) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: person.id,
          name: person.name || "",
          mobile: person.mobile,
          email: person.email || "",
          employeeCode: person.facultyProfile?.employeeCode || "",
          designation: person.facultyProfile?.designation || "",
          bio: person.facultyProfile?.bio || "",
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to change account status.");
      }

      setMessage(data.message);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Status update failed.");
    }
  }

  async function remove(person: Staff) {
    const confirmation = prompt(
      `To permanently delete ${person.name || person.mobile}, type DELETE`
    );

    if (confirmation !== "DELETE") return;

    setError("");

    try {
      const response = await fetch(
        `/api/admin/staff?userId=${encodeURIComponent(person.id)}&permanent=true`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete account.");
      }

      setMessage(data.message);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Deletion failed.");
    }
  }

  async function viewSessions(person: Staff) {
    setError("");
    setSessionStaff(person);
    setSessions([]);

    try {
      const response = await fetch(
        `/api/admin/staff/sessions?userId=${encodeURIComponent(person.id)}`,
        { cache: "no-store" }
      );
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load sessions.");
      }

      setSessions(data.sessions || []);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Session information is unavailable."
      );
    }
  }

  async function revokeSessions(person: Staff) {
    if (!confirm(`Log out all devices for ${person.name || person.mobile}?`)) {
      return;
    }

    try {
      const response = await fetch("/api/admin/staff/sessions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: person.id }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to revoke sessions.");
      }

      setMessage("All sessions revoked.");
      setSessions([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Session revocation failed.");
    }
  }

  const filtered = staff.filter((person) =>
    [
      person.name,
      person.mobile,
      person.email,
      person.facultyProfile?.employeeCode,
      person.facultyProfile?.designation,
    ]
      .some((value) =>
        String(value || "").toLowerCase().includes(search.toLowerCase())
      )
  );

  return (
    <main className="min-h-screen bg-slate-100 p-4 text-slate-900 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-violet-600">
              TEJ / Administration
            </p>
            <h1 className="mt-1 text-3xl font-black">Staff Control Center</h1>
            <p className="mt-2 text-sm text-slate-500">
              Edit profiles, control account access and manage sessions.
            </p>
          </div>
          <button
            onClick={() => void load()}
            className="rounded-xl border bg-white px-4 py-3 text-sm font-bold"
          >
            Refresh
          </button>
        </header>

        {error && (
          <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}
        {message && (
          <div role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
            {message}
          </div>
        )}

        <section className="rounded-2xl border bg-white p-4 shadow-sm">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email, mobile or employee ID..."
            className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-violet-500"
          />

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-3">Staff</th>
                  <th className="p-3">Employee ID</th>
                  <th className="p-3">Contact</th>
                  <th className="p-3">Designation</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Account controls</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((person) => (
                  <tr key={person.id} className="border-t hover:bg-slate-50">
                    <td className="p-3 font-bold">{person.name || "Unnamed"}</td>
                    <td className="p-3">
                      {person.facultyProfile?.employeeCode || "—"}
                    </td>
                    <td className="p-3">
                      <div>{person.mobile}</div>
                      <div className="text-xs text-slate-500">
                        {person.email || "No email"}
                      </div>
                    </td>
                    <td className="p-3">
                      {person.facultyProfile?.designation || "Faculty"}
                    </td>
                    <td className="p-3">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">
                        {person.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => edit(person)} className="rounded-lg bg-violet-600 px-3 py-2 font-bold text-white">
                          Edit
                        </button>
                        <button onClick={() => void viewSessions(person)} className="rounded-lg border px-3 py-2 font-bold">
                          Sessions
                        </button>
                        <button onClick={() => void revokeSessions(person)} className="rounded-lg border border-amber-300 px-3 py-2 font-bold text-amber-800">
                          Log out all
                        </button>
                        {person.status !== "ACTIVE" && (
                          <button onClick={() => void setStatus(person, "ACTIVE")} className="rounded-lg border border-emerald-300 px-3 py-2 font-bold text-emerald-700">
                            Activate
                          </button>
                        )}
                        {person.status !== "BLOCKED" && (
                          <button onClick={() => void setStatus(person, "BLOCKED")} className="rounded-lg border border-amber-300 px-3 py-2 font-bold text-amber-800">
                            Freeze
                          </button>
                        )}
                        {person.status !== "INACTIVE" && (
                          <button onClick={() => void setStatus(person, "INACTIVE")} className="rounded-lg border border-slate-300 px-3 py-2 font-bold">
                            Deactivate
                          </button>
                        )}
                        <button onClick={() => void remove(person)} className="rounded-lg border border-red-300 px-3 py-2 font-bold text-red-700">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loading && <p className="p-8 text-center text-slate-500">Loading staff...</p>}
            {!loading && filtered.length === 0 && (
              <p className="p-8 text-center text-slate-500">No staff found.</p>
            )}
          </div>
        </section>

        {editing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
            <form
              onSubmit={save}
              className="my-auto w-full max-w-3xl space-y-5 rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black">Edit Staff Account</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Update details, access status and permissions.
                  </p>
                </div>
                <button type="button" onClick={() => setEditing(null)} className="rounded-lg px-3 py-2 text-xl">
                  ×
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {([
                  ["name", "Full name"],
                  ["mobile", "Mobile"],
                  ["email", "Email"],
                  ["employeeCode", "Employee ID"],
                  ["designation", "Designation"],
                ] as const).map(([key, label]) => (
                  <label key={key} className="text-sm font-semibold">
                    {label}
                    <input
                      required={key === "name" || key === "mobile"}
                      type={key === "email" ? "email" : "text"}
                      value={form[key]}
                      onChange={(event) =>
                        setForm({ ...form, [key]: event.target.value })
                      }
                      className="mt-1 w-full rounded-xl border px-3 py-3 font-normal"
                    />
                  </label>
                ))}

                <label className="text-sm font-semibold">
                  Account status
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        status: event.target.value as Staff["status"],
                      })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-3"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="BLOCKED">Frozen / Blocked</option>
                    <option value="INACTIVE">Deactivated</option>
                  </select>
                </label>

                <label className="text-sm font-semibold sm:col-span-2">
                  Reset password (optional)
                  <input
                    type="password"
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(event) =>
                      setForm({ ...form, password: event.target.value })
                    }
                    placeholder="Leave blank to keep the current password"
                    className="mt-1 w-full rounded-xl border px-3 py-3 font-normal"
                  />
                </label>
              </div>

              <label className="block text-sm font-semibold">
                Staff notes / Bio
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(event) =>
                    setForm({ ...form, bio: event.target.value })
                  }
                  className="mt-1 w-full rounded-xl border px-3 py-3 font-normal"
                />
              </label>

              <div>
                <h3 className="font-bold">Staff permissions</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Saving these requires the API and staff endpoints to enforce
                  the stored permissions.
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {PERMISSIONS.map((permission) => (
                    <label key={permission} className="flex items-center gap-3 rounded-xl border p-3 text-sm">
                      <input
                        type="checkbox"
                        checked={form.permissions.includes(permission)}
                        onChange={(event) => {
                          const permissions = event.target.checked
                            ? [...form.permissions, permission]
                            : form.permissions.filter((p) => p !== permission);
                          setForm({ ...form, permissions });
                        }}
                      />
                      {permission.replaceAll("_", " ")}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t pt-4">
                <button type="button" onClick={() => setEditing(null)} className="rounded-xl border px-5 py-3 font-bold">
                  Cancel
                </button>
                <button disabled={saving} className="rounded-xl bg-violet-600 px-5 py-3 font-bold text-white disabled:opacity-50">
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        )}

        {sessionStaff && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
            <section className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6">
              <div className="flex justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black">Login sessions</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {sessionStaff.name || sessionStaff.mobile}
                  </p>
                </div>
                <button onClick={() => setSessionStaff(null)} className="text-xl">×</button>
              </div>
              <div className="mt-4 space-y-3">
                {sessions.map((session) => (
                  <article key={session.id} className="rounded-xl border p-4 text-sm">
                    <p>Created: {new Date(session.createdAt).toLocaleString()}</p>
                    <p>Expires: {new Date(session.expiresAt).toLocaleString()}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Device information is unavailable unless your session schema records it.
                    </p>
                  </article>
                ))}
                {sessions.length === 0 && (
                  <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
                    No session records returned.
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
