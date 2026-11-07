import { z } from "zod";
import { apiOriginFromEnv, fetchApiJson, type FetchLike } from "@/lib/api-fetch";

export const FEE_TOKEN = "{{ONBOARDING_FEE}}";
/** Used when the live fee cannot be fetched: a number-free word, so a stale amount is never shown. */
export const FEE_FALLBACK_WORD = "small";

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

/** Fetch the live fee from this environment's API. Returns null on any failure. */
export async function getPublicFee(apiOrigin: string, fetchImpl?: FetchLike): Promise<string | null> {
  return parseFeeResponse(await fetchApiJson(apiOrigin, "/api/public-fee", fetchImpl));
}

/** Server-side convenience for pages: reads API_ORIGIN at request time. */
export async function loadPublicFee(): Promise<string | null> {
  const origin = apiOriginFromEnv();
  return origin ? getPublicFee(origin) : null;
}
