"use client";

import { usePathname } from "next/navigation";
import FloatingContact from "./FloatingContact";

export default function MainWebsiteContact() {
  const pathname = usePathname();

  const isDashboard =
    pathname.startsWith("/staff") ||
    pathname.startsWith("/student") ||
    pathname.startsWith("/admin");

  if (isDashboard) return null;

  return <FloatingContact />;
}