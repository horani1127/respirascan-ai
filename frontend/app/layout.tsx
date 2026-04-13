import type { Metadata } from "next";
import { IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";

import { SiteHeader } from "@/components/site-header";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { PlatformFeedbackWidget } from "@/components/platform-feedback-widget";
import "./globals.css";

const bodyFont = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body" });
const monoFont = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "RespiraScan AI",
  description: "Clinical decision-support and respiratory triage screening assistant.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${bodyFont.variable} ${monoFont.variable} font-[var(--font-body)] text-ink antialiased`}>
        <AnalyticsTracker />
        <div className="min-h-screen">
          <SiteHeader />
          <main className="mx-auto w-full max-w-7xl px-6 pb-16">{children}</main>
        </div>
        <PlatformFeedbackWidget />
      </body>
    </html>
  );
}
