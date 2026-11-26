import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { CookieConsent } from "@/components/cookie-consent";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsappButton } from "@/components/whatsapp-button";
import { PRIVACY_POLICY_UPDATED } from "@/content/policy-versions";
import { parseMetaPixelIds } from "@/lib/consent";
import { loadSiteConfig } from "@/lib/site-config";
import { tokens } from "@/styles/tokens";
import "./globals.css";

// X-04 (approved): one type family, Inter. Two next/font calls instead of one shared CSS
// variable, so --font-display and --font-body are each a real, independent CSS custom property —
// no cascade/specificity question about which one wins where both are declared.
const display = Inter({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });

// Metadata and the dev labels depend on runtime settings (SITE_URL, DEV_NOINDEX), so every page
// renders per request. A prerendered page would bake in the build-time values and keep dev
// labels and the wrong canonical host after promotion.
export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const { siteUrl, siteName, isDevBuild } = loadSiteConfig();
  const label = isDevBuild ? `${siteName} (dev)` : siteName;
  const description = "Scholarship-first, career-focused online tech training for learners across Africa.";
  return {
    metadataBase: new URL(siteUrl),
    title: { default: label, template: `%s | ${label}` },
    description,
    // "./" resolves to each page's own path against metadataBase, giving every page its own canonical URL.
    alternates: { canonical: "./" },
    openGraph: { type: "website", siteName, locale: "en_NG", title: label, description, url: "./" },
    twitter: { card: "summary_large_image", title: label, description },
    // No `robots` meta on purpose: indexing is controlled by the X-Robots-Tag header in src/proxy.ts
    // (DEV_NOINDEX) and by robots.txt, both read at runtime.
  };
}

export const viewport: Viewport = { themeColor: tokens.colorPrimaryDeep };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { isDevBuild, siteName } = loadSiteConfig();
  const gaMeasurementId = process.env.GA_MEASUREMENT_ID ?? "";
  const metaPixelIds = parseMetaPixelIds(process.env.META_PIXEL_IDS);
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter siteName={siteName} isDevBuild={isDevBuild} />
        <WhatsappButton />
        <CookieConsent
          gaMeasurementId={gaMeasurementId}
          metaPixelIds={metaPixelIds}
          policyVersion={PRIVACY_POLICY_UPDATED}
        />
      </body>
    </html>
  );
}
