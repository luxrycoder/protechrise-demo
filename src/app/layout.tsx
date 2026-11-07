import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

// Provisional fonts until the rebrand is decided; swapping is a one-line change here.
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ProTech Rise Academy (dev)", template: "%s | ProTech Rise Academy (dev)" },
  description: "Scholarship-first tech training for Africa. Development build.",
  // No `robots` meta here on purpose: a meta tag in a prerendered page is fixed at build time, so it
  // would survive promotion to production. Indexing is controlled at runtime by the X-Robots-Tag
  // header in src/middleware.ts (DEV_NOINDEX), which is the signal crawlers honour either way.
};

export const viewport: Viewport = { themeColor: "#047857" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
