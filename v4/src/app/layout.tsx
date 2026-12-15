import { GoogleAnalytics } from "@next/third-parties/google";
import type { Metadata, Viewport } from "next";
import { Merriweather, Montserrat } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { siteConfig } from "@/config/site";
import "@/styles/globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-montserrat",
  display: "swap",
});

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-merriweather",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.title}`,
  },
  description: siteConfig.description,
  authors: [{ name: siteConfig.author.name, url: siteConfig.url }],
  creator: siteConfig.author.name,
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "/rss.xml", title: siteConfig.rssTitle },
        { url: "/id/rss.xml", title: `${siteConfig.rssTitle} (ID)` },
        { url: "/en/rss.xml", title: `${siteConfig.rssTitle} (EN)` },
      ],
    },
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${montserrat.variable} ${merriweather.variable}`}
    >
      <body className="bg-background text-foreground min-h-dvh font-serif">
        <ThemeProvider>
          <NuqsAdapter>
            <SkipLink />
            <div className="mx-auto flex min-h-dvh w-full max-w-[42rem] flex-col px-5 pt-8 pb-4 sm:pt-10">
              <SiteHeader />
              <main id="main" tabIndex={-1} className="flex-1 outline-none">
                {children}
              </main>
              <SiteFooter />
            </div>
          </NuqsAdapter>
        </ThemeProvider>
        {process.env.NODE_ENV === "production" ? (
          <GoogleAnalytics gaId={siteConfig.analytics.gaId} />
        ) : null}
      </body>
    </html>
  );
}
