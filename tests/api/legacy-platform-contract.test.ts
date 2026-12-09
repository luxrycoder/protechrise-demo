/**
 * W-01 contract test: the same typed client (`apiRequest`) must behave identically regardless of
 * which backend answers a request. The proxy (src/lib/api-proxy.ts) decides legacy vs. platform per
 * route; this test proves the client itself has no backend-specific branches by sending the same
 * schema against a response shaped like each backend and checking for an identical typed result.
 *
 * This is not an end-to-end test against a running platform or legacy server — it's a contract
 * test: both backends are expected to answer this route with the same JSON shape, and this is
 * what would break first if one of them drifted.
 */
import { describe, expect, test } from "vitest";
import { z } from "zod";
import { apiRequest } from "@/lib/api/client";
import { jsonResponse, noSleep, recordingFetch } from "./helpers";

const TracksSchema = z.object({
  tracks: z.array(z.object({ id: z.string(), name: z.string() })),
});

const SAME_SHAPE_BODY = { tracks: [{ id: "data", name: "Data Analytics" }] };

describe("apiRequest: same contract, either backend", () => {
  test.each([
    ["legacy", "https://dev-api.example.test"],
    ["platform", "https://platform.example.test"],
  ])("a %s-origin response matching the contract parses to the same typed result", async (_label, baseUrl) => {
    const { fetchImpl, calls } = recordingFetch([jsonResponse(200, SAME_SHAPE_BODY)]);
    const result = await apiRequest(
      { fetchImpl, sleep: noSleep, baseUrl },
      { path: "/api/tracks", schema: TracksSchema },
    );
    expect(result).toEqual({ ok: true, data: SAME_SHAPE_BODY });
    expect(calls[0]?.url).toBe(`${baseUrl}/api/tracks`);
  });

  test("a backend that drifts from the contract fails the same way regardless of origin", async () => {
    const driftedBody = { tracks: [{ id: "data" /* missing `name` */ }] };
    for (const baseUrl of ["https://dev-api.example.test", "https://platform.example.test"]) {
      const { fetchImpl } = recordingFetch([jsonResponse(200, driftedBody)]);
      const result = await apiRequest(
        { fetchImpl, sleep: noSleep, baseUrl },
        { path: "/api/tracks", schema: TracksSchema },
      );
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error.kind).toBe("invalid_response");
    }
  });

  test("a 503 marked retryable is retried the same number of times against either origin", async () => {
    for (const baseUrl of ["https://dev-api.example.test", "https://platform.example.test"]) {
      const { fetchImpl, calls } = recordingFetch([
        jsonResponse(503, { retryable: true }),
        jsonResponse(200, SAME_SHAPE_BODY),
      ]);
      const result = await apiRequest(
        { fetchImpl, sleep: noSleep, baseUrl },
        { path: "/api/tracks", schema: TracksSchema },
      );
      expect(result).toEqual({ ok: true, data: SAME_SHAPE_BODY });
      expect(calls).toHaveLength(2);
    }
  });
});
