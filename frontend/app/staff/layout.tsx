
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import StaffShell from "./StaffShell";

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "FACULTY" && user.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <StaffShell
      userName={user.name || "Staff"}
      role={user.role}
    >
      {children}
    </StaffShell>
  );
}
