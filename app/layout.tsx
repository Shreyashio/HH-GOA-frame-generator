import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_NAME, SITE_DESC } from "@/lib/constants";

export const metadata: Metadata = {
  title: `${SITE_NAME} · Frame Generator`,
  description: `${SITE_DESC}. Upload a photo, get your HH Goa 2026 profile picture frame — no login, no servers.`,
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: `${SITE_NAME} · Frame Generator`,
    description: `Frame your photo for ${SITE_NAME}. No login, no servers. #FrameInGoa`,
    siteName: SITE_NAME,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} · Frame Generator`,
    description: `Frame your photo for ${SITE_NAME}. No login, no servers. #FrameInGoa`,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0A2818",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
