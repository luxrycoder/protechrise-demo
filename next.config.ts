import type { NextConfig } from "next";
import { parseEnv } from "./src/lib/env";

const env = parseEnv(process.env);

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  async rewrites() {
    // Same-origin proxy to the waitlist-api for this environment. `afterFiles` means Next's own
    // routes (e.g. /api/health) win, and everything else under /api goes to the API, so cookies
    // and CSRF assumptions stay same-origin instead of needing cross-origin CORS.
    return {
      beforeFiles: [],
      afterFiles: [{ source: "/api/:path*", destination: `${env.apiOrigin}/api/:path*` }],
      fallback: [],
    };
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
    ];
  },
};

export default nextConfig;
