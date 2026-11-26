import { PRIVACY_BLOCKS } from "@/content/privacy";
import { REFUND_BLOCKS } from "@/content/refund-policy";
import { parseVersionLine } from "@/lib/policy-version";

const refund = parseVersionLine(REFUND_BLOCKS);
if (!refund) throw new Error("The refund policy page must start with a 'Version … · Last updated …' line");

/** The version of the refund policy shown on /refund-policy, which is what an applicant accepts on the form. */
export const REFUND_POLICY_VERSION = refund.version;
export const REFUND_POLICY_UPDATED = refund.updated;

function extractPrivacyUpdated(): string {
  for (const block of PRIVACY_BLOCKS) {
    if (block.type !== "updated") continue;
    const match = /^Last updated\s+(.+)$/.exec(block.html.trim());
    if (match?.[1]) return match[1];
  }
  throw new Error("The privacy policy page must include a 'Last updated …' line");
}

/** The date/version of /privacy recorded alongside a visitor's cookie-consent choice. */
export const PRIVACY_POLICY_UPDATED = extractPrivacyUpdated();
