import { z } from "zod";
import type { ApiSeamConfig } from "@/lib/api-proxy";
import { parseLmsOrigin } from "@/lib/portal";

const RawEnvSchema = z.object({
  API_ORIGIN: z
    .string({ error: "API_ORIGIN is required" })
    .url({ error: "API_ORIGIN must be an absolute URL" }),
  PLATFORM_API_ORIGIN: z.string().url({ error: "PLATFORM_API_ORIGIN must be an absolute URL" }).optional(),
  PLATFORM_API_ROUTES: z.string().optional(),
  FORCE_LEGACY_API: z.string().optional(),
  DEV_NOINDEX: z.string().optional(),
  DEV_BASIC_AUTH_USER: z.string().optional(),
  DEV_BASIC_AUTH_PASS: z.string().optional(),
  CSP_REPORT_ONLY: z.string().optional(),
  PLATFORM_SIGNIN_ORIGIN: z.string().optional(),
  CUTOVER_REDIRECTS: z.string().optional(),
  TRUST_CLOUDFLARE: z.string().optional(),
  PROXY_SHARED_SECRET: z.string().optional(),
  NODE_ENV: z.string().optional(),
});

export type AppEnv = {
  readonly apiSeam: ApiSeamConfig;
  readonly noindex: boolean;
  /** When true the CSP is sent as report-only (the browser logs violations but blocks nothing). */
  readonly cspReportOnly: boolean;
  readonly basicAuth: { readonly user: string; readonly pass: string } | null;
  /**
   * W-03: origin of the platform host. When set, /status and /portal redirect to its /sign-in page. Null (unset or
   * invalid) leaves those routes as they are: the switch fails closed to the current behaviour.
   */
  readonly platformSignInOrigin: string | null;
  /**
   * #75: the switchover redirects in src/lib/cutover-map.ts. Off unless CUTOVER_REDIRECTS is exactly "true"; the
   * platform ones also need platformSignInOrigin. Read at request time, so it is switched with a restart, not a build.
   */
  readonly cutoverRedirects: boolean;
  /**
   * True by default because dev/staging/prod sit behind Cloudflare Tunnel (see docs/DEPLOY_DEV.md).
   * Set TRUST_CLOUDFLARE=false only when the app is NOT fronted by Cloudflare.
   */
  readonly trustCloudflare: boolean;
  readonly proxySharedSecret: string | null;
};

function stripTrailingSlash(origin: string): string {
  return origin.replace(/\/+$/, "");
}

/** Comma-separated path prefixes, e.g. "/api/tracks,/api/applications/status". Blank entries ignored. */
function parseRouteList(raw: string | undefined): readonly string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Validate and normalise environment input. Pure: takes the raw record so it
 * can be tested without touching process.env.
 *
 * Safe defaults for a non-production environment: noindex ON unless explicitly
 * set to "false", basic auth OFF unless both user and password are provided.
 *
 * API seam (W-01) defaults are all "stay on legacy": PLATFORM_API_ORIGIN unset means no route can
 * ever reach the platform (proxyTarget falls back regardless of PLATFORM_API_ROUTES), and
 * FORCE_LEGACY_API is read as a kill switch, not an opt-in — only the literal string "false" turns
 * it off once it's been set, so flipping it back on in an emergency can't be typo'd into a no-op.
 */
export function parseEnv(input: Record<string, string | undefined>): AppEnv {
  // Demo deployment (DEMO_DATA=1 is inlined at build time, see next.config.ts): a missing API_ORIGIN gets a placeholder.
  const raw = process.env.DEMO_DATA === "1" && !input.API_ORIGIN ? { ...input, API_ORIGIN: "https://demo.invalid" } : input;
  const result = RawEnvSchema.safeParse(raw);
  if (!result.success) {
    const detail = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid environment: ${detail}`);
  }
  const env = result.data;
  const hasAuth = Boolean(env.DEV_BASIC_AUTH_USER && env.DEV_BASIC_AUTH_PASS);
  return {
    apiSeam: {
      legacyOrigin: stripTrailingSlash(env.API_ORIGIN),
      platformOrigin: env.PLATFORM_API_ORIGIN ? stripTrailingSlash(env.PLATFORM_API_ORIGIN) : null,
      platformRoutes: parseRouteList(env.PLATFORM_API_ROUTES),
      forceLegacy: env.FORCE_LEGACY_API !== undefined && env.FORCE_LEGACY_API !== "false",
    },
    noindex: env.DEV_NOINDEX !== "false",
    cspReportOnly: env.CSP_REPORT_ONLY === "true",
    platformSignInOrigin: parseLmsOrigin(env.PLATFORM_SIGNIN_ORIGIN, env.NODE_ENV !== "production"),
    cutoverRedirects: env.CUTOVER_REDIRECTS === "true",
    basicAuth: hasAuth
      ? { user: env.DEV_BASIC_AUTH_USER as string, pass: env.DEV_BASIC_AUTH_PASS as string }
      : null,
    trustCloudflare: env.TRUST_CLOUDFLARE !== "false",
    proxySharedSecret: env.PROXY_SHARED_SECRET?.trim() || null,
  };
}
