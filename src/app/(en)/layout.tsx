import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";

import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { LANGUAGES, SITE, SITE_EN, hasAdsense } from "@/lib/site";

import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE_EN.title,
    template: `%s | ${SITE.name}`,
  },
  description: SITE_EN.description,
  keywords: [
    "pdf table to excel",
    "convert pdf to xlsx",
    "pdf to excel free",
    "pdf table to csv",
    "extract table from pdf",
    "invoice pdf to excel",
    "pdf converter in browser",
    "SheetFlow",
    "KeepTrackStudio",
  ],
  authors: [{ name: SITE.studio, url: SITE.studioUrl }],
  creator: SITE.studio,
  publisher: SITE.studio,
  applicationName: SITE.name,
  category: "productivity",
  alternates: { canonical: "/en", languages: { ...LANGUAGES } },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["ko_KR"],
    url: `${SITE.url}/en`,
    siteName: SITE.name,
    title: SITE_EN.title,
    description: SITE_EN.description,
    images: [
      { url: "/og.png", width: 1200, height: 630, alt: "SheetFlow — PDF tables to Excel and CSV" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_EN.title,
    description: SITE_EN.description,
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#0B1117",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function EnglishRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        {hasAdsense ? <meta name="google-adsense-account" content={SITE.adsenseClient} /> : null}
      </head>
      <body className="min-h-dvh bg-ink-900 text-paper antialiased">
        <a
          href="#app"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-cyan focus:px-4 focus:py-2 focus:text-ink-900"
        >
          Skip to the converter
        </a>
        <SiteHeader locale="en" />
        <main>{children}</main>
        <SiteFooter locale="en" />

        {hasAdsense ? (
          <Script
            id="adsbygoogle-loader"
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsenseClient}`}
          />
        ) : null}
        <Analytics />
      </body>
    </html>
  );
}
