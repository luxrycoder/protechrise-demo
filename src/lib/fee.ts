import { z } from "zod";
import { parseEnv } from "@/lib/env";

export const FEE_TOKEN = "{{ONBOARDING_FEE}}";
/** Used when the live fee cannot be fetched: a number-free word, so a stale amount is never shown. */
export const FEE_FALLBACK_WORD = "small";
const FEE_REVALIDATE_SECONDS = 60;
const FEE_TIMEOUT_MS = 4000;

const FeeResponseSchema = z.object({
  ok: z.literal(true),
  fee: z.string().regex(/^₦[\d,]+(\.\d{2})?$/),
});

/** Validate the API payload; returns the formatted naira amount or null. Never trusts the shape. */
export function parseFeeResponse(raw: unknown): string | null {
  const parsed = FeeResponseSchema.safeParse(raw);
  return parsed.success ? parsed.data.fee : null;
}

export function fillFeeToken(text: string, fee: string | null): string {
  return text.split(FEE_TOKEN).join(fee ?? FEE_FALLBACK_WORD);
}

type FetchLike = (url: string, init?: RequestInit & { next?: { revalidate: number } }) => Promise<Response>;

/** Fetch the live fee from this environment's API. Returns null (and logs) on any failure. */
export async function getPublicFee(apiOrigin: string, fetchImpl: FetchLike = fetch): Promise<string | null> {
  try {
    const res = await fetchImpl(`${apiOrigin}/api/public-fee`, {
      next: { revalidate: FEE_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(FEE_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`public-fee: API responded ${res.status}`);
      return null;
    }
    return parseFeeResponse(await res.json());
  } catch (error) {
    console.error("public-fee: request failed", error instanceof Error ? error.message : error);
    return null;
  }
}

/** Server-side convenience for pages: reads API_ORIGIN at request time. */
export async function loadPublicFee(): Promise<string | null> {
  try {
    return await getPublicFee(parseEnv(process.env).apiOrigin);
  } catch (error) {
    console.error("public-fee: environment not ready", error instanceof Error ? error.message : error);
    return null;
  }
}
