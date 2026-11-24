import { describe, expect, test, vi } from "vitest";
import { createApi } from "@/lib/api";

function mockFetch(status: number, body: unknown) {
  return vi.fn(async () => new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  }));
}

describe("newsletter API endpoints (#24)", () => {
  test("unsubscribeInfo fetches masked email and status for a valid token", async () => {
    const fetch = mockFetch(200, { alreadyUnsubscribed: false, maskedEmail: "a***@example.com" });
    const api = createApi({ fetchImpl: fetch });

    const res = await api.newsletter.unsubscribeInfo("tok_abc");

    expect(res).toEqual({
      ok: true,
      data: { alreadyUnsubscribed: false, maskedEmail: "a***@example.com" },
    });
    expect(fetch).toHaveBeenCalledWith(
      "/api/newsletter/unsubscribe-info?token=tok_abc",
      expect.objectContaining({ method: "GET" }),
    );
  });

  test("unsubscribeInfo rejects an empty token without hitting the network", async () => {
    const fetch = mockFetch(200, {});
    const api = createApi({ fetchImpl: fetch });

    const res = await api.newsletter.unsubscribeInfo("   ");

    expect(res.ok).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  test("unsubscribe posts the token and returns ok", async () => {
    const fetch = mockFetch(200, { ok: true });
    const api = createApi({ fetchImpl: fetch });

    const res = await api.newsletter.unsubscribe("tok_abc");

    expect(res).toEqual({ ok: true, data: { ok: true } });
    expect(fetch).toHaveBeenCalledWith(
      "/api/newsletter/unsubscribe",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ token: "tok_abc" }),
      }),
    );
  });

  test("unsubscribe propagates 404 as not_found", async () => {
    const fetch = mockFetch(404, { error: "Unknown token" });
    const api = createApi({ fetchImpl: fetch });

    const res = await api.newsletter.unsubscribe("bad");

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.status).toBe(404);
      expect(res.error.kind).toBe("not_found");
    }
  });
});
