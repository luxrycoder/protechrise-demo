import type { NextConfig } from "next";
import { ANALYTICS_BLOCKED_PATHS } from "./src/lib/analytics-blocklist";
import { LEGACY_REDIRECTS } from "./src/lib/legacy-routes";

// No environment access here on purpose: the build must succeed without any runtime settings.
// The /api/* proxy lives in src/proxy.ts so API_ORIGIN is read at runtime.
const nextConfig: NextConfig = {
  // Inlined at build time so the demo switch also reaches the edge proxy, where netlify.toml build variables are not set.
  env: { DEMO_DATA: process.env.DEMO_DATA ?? "" },
  // Netlify builds with its own Next runtime, which does not want the standalone bundle used for the Docker image.
  output: process.env.NETLIFY ? undefined : "standalone",
  // Pin Turbopack to this project so a stray lockfile higher up the filesystem is never picked as the root.
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
  reactStrictMode: true,
  async redirects() {
    // Legacy page URLs that moved (see docs/LEGACY_URLS.md), the permanent ones only; query strings are kept.
    // The temporary ones are sent by src/proxy.ts, because Next does not add headers() to these redirects and they
    // need Cache-Control: no-store.
    return LEGACY_REDIRECTS.filter((r) => r.permanent).map(({ source, destination }) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // Keeps tokens and payment references out of `document.referrer` on the next page. Not `no-referrer`: that makes
      // browsers send `Origin: null` on same-origin POSTs, which the API's cross-site guard may refuse.
      ...ANALYTICS_BLOCKED_PATHS.map((path) => ({
        source: `${path}/:rest*`,
        headers: [{ key: "Referrer-Policy", value: "strict-origin" }],
      })),
    ];
  },
};

export default nextConfig;
