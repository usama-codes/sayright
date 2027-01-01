import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Anybody, Atkinson_Hyperlegible_Next, Gentium_Book_Plus } from "next/font/google";
import SiteNav from "@/components/SiteNav";
import { themeInitScript } from "@/components/ThemeSwitch";
import { categories } from "@/lib/words";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const display = Anybody({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--f-display" });
const body = Atkinson_Hyperlegible_Next({ subsets: ["latin", "latin-ext"], variable: "--f-body", adjustFontFallback: false });
const ipa = Gentium_Book_Plus({ subsets: ["latin", "latin-ext"], weight: ["400", "700"], variable: "--f-ipa" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: how to pronounce names, brands and places`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // Canonical and og:url are set per page: inherited here they'd point every page at "/".
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  // Google Search Console ownership check (HTML-tag method): set this env var on Vercel.
  // Each Google account has its own code; separate several with commas.
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION.split(",").map((code) => code.trim()) }
    : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${ipa.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="masthead">
          <div className="wrap masthead-row">
            <Link href="/" className="wordmark" aria-label={`${SITE_NAME} home`}>
              <span className="syl-on">say</span>
              <span className="dot">·</span>
              <span className="syl-off">right</span>
            </Link>
            <SiteNav topics={Object.entries(categories).map(([slug, name]) => ({ slug, name }))} />
          </div>
        </header>
        <main id="main" className="wrap">
          {children}
        </main>
        <footer className="colophon">
          <div className="wrap">
            <p>
              <Link href="/pronunciation-checker">Free pronunciation checker</Link>: type any word and
              test how you say it.
            </p>
            <p>
              {SITE_NAME} listens for individual speech sounds using a phoneme-recognition model.
              Recordings are checked and deleted, never stored.
            </p>
            <p>
              Pronunciations marked as sourced come from Wikipedia and Wiktionary (CC BY-SA 4.0);
              recordings from Wikimedia Commons.
            </p>
          </div>
        </footer>
        <Analytics />
        <SpeedInsights />
        <Script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="M51QBJIr8Te5VS9KLtQGCQ"
          strategy="afterInteractive"
        />
        <Script
          src="https://askmytraffic.vercel.app/script.js"
          data-website-id="42c36ba4-8c5a-4eea-9c96-f0a383dc53b3"
          data-domains="sayright-app.vercel.app"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
