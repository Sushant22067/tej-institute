import "server-only";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function requireTSTSStaff() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        { success: false, message: "Please sign in." },
        { status: 401 },
      ),
    };
  }

  if (user.role !== "ADMIN" && user.role !== "FACULTY") {
    return {
      user: null,
      response: NextResponse.json(
        { success: false, message: "You are not authorized to manage TSTS registrations." },
        { status: 403 },
      ),
    };
  }

  return { user, response: null };
}