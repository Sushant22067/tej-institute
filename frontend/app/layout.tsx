import type { Metadata, Viewport } from "next";
import "./globals.css";

import MainWebsiteContact from "@/components/MainWebsiteContact";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import InstallAppPrompt from "@/components/InstallAppPrompt";
import ChristmasOverlay from "@/components/ChristmasOverlay";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.tejinstitute.in"),

  title: {
    default: "TEJ Institute | Focused Learning. Strong Foundations.",
    template: "%s | TEJ Institute",
  },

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

  applicationName: "TEJ Institute",

  appleWebApp: {
    capable: true,
    title: "TEJ Institute",
    statusBarStyle: "default",
  },

  openGraph: {
    type: "website",
    siteName: "TEJ Institute",
    title: "TEJ Institute | Focused Learning. Strong Foundations.",
    description:
      "TEJ Institute provides focused academic learning, structured preparation and student guidance.",
    url: "https://www.tejinstitute.in",
  },

  icons: {
    icon: [
      {
        url: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#093226",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="tej-christmas-theme">
        <ServiceWorkerRegister />
        <ChristmasOverlay />

        {children}

        <InstallAppPrompt />
        <MainWebsiteContact />
      </body>
    </html>
  );
}
