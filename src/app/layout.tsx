import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HomeBase — Safe by day. Together by night.",
  description:
    "Family Safety, Ritual & Game Console PWA by Boraine Tech (Pty) Ltd — Kimberley, South Africa.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "HomeBase",
  },
};

export const viewport: Viewport = {
  themeColor: "#1D4ED8",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#EFF6FF] text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
