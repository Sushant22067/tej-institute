```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  const [loading, setLoading] =
    useState(false);

  async function handleLogout() {
    if (loading) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmed) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/logout",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },

          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Logout request failed."
        );
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setLoading(false);

      window.alert(
        "Unable to logout right now. Please try again."
      );
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-black text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-base">
        {loading ? "…" : "↪"}
      </span>

      <span>
        {loading ? "Logging out..." : "Logout"}
      </span>
    </button>
  );
}
```
