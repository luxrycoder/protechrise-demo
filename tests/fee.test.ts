import { describe, expect, test } from "vitest";
import { FEE_FALLBACK_WORD, fillFeeToken, getPublicFee, loadPublicFee, parseFeeResponse } from "@/lib/fee";

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

describe("getPublicFee", () => {
  test("returns the fee and calls the API's public-fee endpoint", async () => {
    let calledUrl = "";
    const fee = await getPublicFee("https://api.test", async (url) => {
      calledUrl = url;
      return jsonResponse({ ok: true, fee: "₦19,500" });
    });
    expect(fee).toBe("₦19,500");
    expect(calledUrl).toBe("https://api.test/api/public-fee");
  });

  test("returns null when the API errors, returns junk, or is unreachable", async () => {
    expect(await getPublicFee("https://api.test", async () => jsonResponse({ ok: false }, 500))).toBeNull();
    expect(await getPublicFee("https://api.test", async () => jsonResponse({ ok: true, fee: "free" }))).toBeNull();
    expect(
      await getPublicFee("https://api.test", async () => {
        throw new Error("ECONNREFUSED");
      }),
    ).toBeNull();
  });
});

describe("loadPublicFee", () => {
  test("returns null instead of throwing when API_ORIGIN is not configured", async () => {
    const saved = process.env.API_ORIGIN;
    delete process.env.API_ORIGIN;
    try {
      expect(await loadPublicFee()).toBeNull();
    } finally {
      if (saved !== undefined) process.env.API_ORIGIN = saved;
    }
  });
});

describe("parseFeeResponse", () => {
  test("accepts the API's naira amount", () => {
    expect(parseFeeResponse({ ok: true, fee: "₦19,500" })).toBe("₦19,500");
    expect(parseFeeResponse({ ok: true, fee: "₦9,500.50" })).toBe("₦9,500.50");
  });

  test("rejects anything that is not a naira amount, so odd data never reaches the page", () => {
    expect(parseFeeResponse({ ok: true, fee: "<script>alert(1)</script>" })).toBeNull();
    expect(parseFeeResponse({ ok: true, fee: "$20" })).toBeNull();
    expect(parseFeeResponse({ ok: false, fee: "₦19,500" })).toBeNull();
    expect(parseFeeResponse({ ok: true })).toBeNull();
    expect(parseFeeResponse(null)).toBeNull();
    expect(parseFeeResponse("₦19,500")).toBeNull();
  });
});

describe("fillFeeToken", () => {
  const sentence = "with only a {{ONBOARDING_FEE}} onboarding/certification fee to pay.";

  test("replaces every token with the live fee", () => {
    expect(fillFeeToken(`${sentence} ${sentence}`, "₦19,500")).toBe(
      "with only a ₦19,500 onboarding/certification fee to pay. with only a ₦19,500 onboarding/certification fee to pay.",
    );
  });

  test("degrades to a number-free word when the fee is unavailable, never a stale amount", () => {
    const out = fillFeeToken(sentence, null);
    expect(out).toContain(FEE_FALLBACK_WORD);
    expect(out).not.toMatch(/₦|\{\{/);
  });

  test("leaves text without the token untouched", () => {
    expect(fillFeeToken("No fee here.", "₦19,500")).toBe("No fee here.");
  });
});
