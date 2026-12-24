
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import SiteShell from "./components/SiteShell";
import LoadingScreen from "./components/LoadingScreen";
import ScrollEffects from "./components/ScrollEffects";
import { getSiteUrl } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: {
    default: "CareerColors | Know Yourself. Grow Within.",
    template: "%s | CareerColors",
  },
  description:
    "Career counselling and career guidance through psychometric assessment, aptitude analysis and personalised student support.",
  applicationName: "CareerColors",
  openGraph: {
    type: "website",
    siteName: "CareerColors",
    title: "CareerColors | Know Yourself. Grow Within.",
    description:
      "Career counselling and career guidance through psychometric assessment, aptitude analysis and personalised student support.",
  },
  twitter: {
    card: "summary",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ScrollEffects />
        <Suspense fallback={<LoadingScreen fullScreen />}>
          <SiteShell>{children}</SiteShell>
        </Suspense>
      </body>
    </html>
  );
}
