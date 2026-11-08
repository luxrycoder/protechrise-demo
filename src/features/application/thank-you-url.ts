export type ThankYouInput = {
  readonly name: string;
  readonly track: string;
  /** From the submit response's `X-TikTok-Event-Id` header, so the browser pixel and the server report ONE conversion. */
  readonly tiktokEventId: string | null;
  /** From the submit response's `X-Meta-Event-Id` header, for the same de-duplication on Meta. */
  readonly metaEventId: string | null;
};

/**
 * Where to send the applicant after a successful submission. The four parameters are exactly what the legacy
 * thank-you page reads (`name`, `track`, `eid`, `meid`); the event ids are always present, empty when the server
 * sent none, so the page's conversion tracking can still run without de-duplication.
 */
export function thankYouUrl({ name, track, tiktokEventId, metaEventId }: ThankYouInput): string {
  const params = new URLSearchParams({
    name: name.trim(),
    track: track.trim(),
    eid: tiktokEventId ?? "",
    meid: metaEventId ?? "",
  });
  return `/thank-you?${params.toString()}`;
}
