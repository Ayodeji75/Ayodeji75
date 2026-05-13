import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "@/app/globals.css";
import { APP_NAME, APP_TAGLINE } from "@/lib/config";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: `${APP_NAME} | Escrow-first currency exchange`,
  description:
    "MyMoni helps businesses and high-trust buyers move money across borders with escrow workflows, compliance orchestration, and fraud-aware release controls.",
  metadataBase: new URL("https://mymoni.app"),
  openGraph: {
    title: `${APP_NAME} | ${APP_TAGLINE}`,
    description:
      "Escrow-backed currency exchange for safer cross-border settlements.",
    siteName: APP_NAME,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${inter.variable} min-h-screen bg-slate-950 font-sans text-slate-100 antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
