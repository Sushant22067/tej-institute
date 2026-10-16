import type { Metadata } from "next";
import "./globals.css";
import MainWebsiteContact from "@/components/MainWebsiteContact";

export const metadata: Metadata = {
  title: "TEJ Institute | Focused Learning. Strong Foundations.",
  description:
    "TEJ Institute provides focused academic learning, structured preparation and student guidance.",
  keywords: [
    "TEJ Institute",
    "TEJ Education",
    "coaching institute",
    "education institute",
    "Virar",
    "Vasai",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <MainWebsiteContact />
      </body>
    </html>
  );
}