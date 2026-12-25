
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
    default: "Career Colors | Career Guidance & Psychometric Assessment",
    template: "%s | Career Colors",
  },
  description:
    "Career Colors provides career counselling, career guidance and psychometric assessment to support informed student development and career decisions.",
  applicationName: "Career Colors",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Career Colors",
    title: "Career Colors | Career Guidance & Psychometric Assessment",
    description:
      "Career counselling, career guidance and psychometric assessment for informed student development and career decisions.",
  },
  twitter: {
    card: "summary_large_image",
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
