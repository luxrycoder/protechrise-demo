import { isAnalyticsBlockedReferrer, isAnalyticsBlockedUrl } from "@/lib/analytics-blocklist";

export const CONSENT_STORAGE_KEY = "protechrise-cookie-consent";
export const OPEN_CONSENT_EVENT = "protechrise:open-cookie-settings";

export type ConsentStatus = "accepted" | "declined";

export type ConsentRecord = {
  readonly status: ConsentStatus;
  readonly policyVersion: string | null;
  readonly updatedAt: string | null;
};

export type AnalyticsConfig = {
  readonly gaMeasurementId: string;
  readonly metaPixelIds: readonly string[];
};

type StorageLike = Pick<Storage, "getItem" | "setItem">;

const ANALYTICS_COOKIE_RE = /^(_ga($|_)|_gid$|_gat|_fbp$|_fbc$)/;

type FbqFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: (...args: unknown[]) => void;
  loaded?: boolean;
  version?: string;
};

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: FbqFn;
  _fbq?: FbqFn;
};

function setGaDisableFlag(win: AnalyticsWindow, id: string, disabled: boolean): void {
  (win as unknown as Record<string, unknown>)[`ga-disable-${id}`] = disabled;
}

function isPlaceholderId(id: string): boolean {
  const trimmed = id.trim();
  return !trimmed || trimmed.includes("XXXX");
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function readConsent(storage: StorageLike | null = defaultStorage()): ConsentRecord | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    if (raw === "accepted" || raw === "declined") {
      return { status: raw, policyVersion: null, updatedAt: null };
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const rec = parsed as Record<string, unknown>;
    if (rec.status !== "accepted" && rec.status !== "declined") return null;
    return {
      status: rec.status,
      policyVersion: typeof rec.policyVersion === "string" ? rec.policyVersion : null,
      updatedAt: typeof rec.updatedAt === "string" ? rec.updatedAt : null,
    };
  } catch {
    return null;
  }
}

export function writeConsent(
  status: ConsentStatus,
  policyVersion: string,
  storage: StorageLike | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    const record: ConsentRecord = {
      status,
      policyVersion,
      updatedAt: new Date().toISOString(),
    };
    storage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Private browsing or blocked storage — degrade silently.
  }
}

function loadGoogleAnalytics(measurementId: string, doc: Document, win: AnalyticsWindow): void {
  if (isPlaceholderId(measurementId) || win.gtag) return;
  const id = measurementId.trim();
  setGaDisableFlag(win, id, false);

  const script = doc.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  script.dataset.analyticsScript = "ga4";
  doc.head.appendChild(script);

  const dataLayer = (win.dataLayer = win.dataLayer ?? []);
  // Google's gtag/js inspects entries for a real Arguments object (not a plain Array).
  function gtag(..._args: unknown[]) {
    void _args;
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  }
  gtag("js", new Date());
  gtag("config", id);
  win.gtag = gtag;
}

function loadMetaPixel(pixelIds: readonly string[], doc: Document, win: AnalyticsWindow): void {
  const validIds = pixelIds.map((id) => id.trim()).filter((id) => !isPlaceholderId(id));
  if (validIds.length === 0 || win.fbq) return;

  const fbq: FbqFn = (...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue?.push(args);
  };
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  win.fbq = fbq;
  if (!win._fbq) win._fbq = fbq;

  const script = doc.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  script.dataset.analyticsScript = "meta";
  doc.head.appendChild(script);

  for (const id of validIds) fbq("init", id);
  fbq("track", "PageView");
}

function clearAnalyticsCookies(doc: Document, hostname: string): void {
  const names = doc.cookie
    .split(";")
    .map((entry) => entry.split("=")[0]?.trim() ?? "")
    .filter((name) => ANALYTICS_COOKIE_RE.test(name));

  const domains = [""];
  if (hostname && hostname !== "localhost" && !/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
    domains.push(`; domain=${hostname}`);
    const parts = hostname.split(".");
    if (parts.length >= 2) {
      domains.push(`; domain=.${parts.slice(-2).join(".")}`);
    }
  }

  for (const name of names) {
    for (const domain of domains) {
      doc.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}

/**
 * Loads GA4 and Meta Pixel. Must only be called after the visitor accepts analytics cookies.
 * Skips blocked pages, and pages reached from one, because both trackers read the address and the referrer themselves.
 */
export function loadConsentAnalytics(
  config: AnalyticsConfig,
  doc: Document | undefined = typeof document !== "undefined" ? document : undefined,
  win: AnalyticsWindow | undefined = typeof window !== "undefined" ? (window as AnalyticsWindow) : undefined,
): void {
  if (!doc || !win) return;
  if (isAnalyticsBlockedUrl(win.location.href)) return;
  if (isAnalyticsBlockedReferrer(doc.referrer, win.location.origin)) return;
  try {
    loadGoogleAnalytics(config.gaMeasurementId, doc, win);
  } catch {
    // Blocked by browser/extension — never crash the page.
  }
  try {
    loadMetaPixel(config.metaPixelIds, doc, win);
  } catch {
    // Blocked by browser/extension — never crash the page.
  }
}

/** True while analytics scripts are running on this page. */
export function isAnalyticsLoaded(
  win: AnalyticsWindow | undefined = typeof window !== "undefined" ? (window as AnalyticsWindow) : undefined,
): boolean {
  return Boolean(win?.gtag ?? win?.fbq);
}

/**
 * Withdraws analytics consent: disables GA4, revokes Meta Pixel consent, removes injected scripts,
 * and expires all GA/Meta cookies so declining leaves no analytics cookies behind.
 */
export function revokeConsentAnalytics(
  config: AnalyticsConfig,
  doc: Document | undefined = typeof document !== "undefined" ? document : undefined,
  win: AnalyticsWindow | undefined = typeof window !== "undefined" ? (window as AnalyticsWindow) : undefined,
): void {
  if (!doc || !win) return;
  const gaId = config.gaMeasurementId.trim();
  if (!isPlaceholderId(gaId)) {
    setGaDisableFlag(win, gaId, true);
  }
  try {
    win.fbq?.("consent", "revoke");
  } catch {
    // Ignore errors from blocked/partial pixel stubs.
  }
  for (const script of Array.from(doc.querySelectorAll("script[data-analytics-script]"))) {
    script.remove();
  }
  delete win.gtag;
  delete win.fbq;
  delete win._fbq;
  try {
    clearAnalyticsCookies(doc, win.location.hostname);
  } catch {
    // Cookie access unavailable — degrade silently.
  }
}

export function parseMetaPixelIds(raw: string | undefined): readonly string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((id) => id.trim())
    .filter((id) => id.length > 0);
}
