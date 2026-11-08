import { z } from "zod";

/**
 * The learner portal door. These endpoints answer with a gate state when the learner is not eligible, so the
 * shapes vary by `state`. They are typed loosely on purpose and will be tightened with the portal issue (#46).
 * The portal only exists while the API's PORTAL_ENABLED flag is on; when off every route answers 404.
 */

export const PortalGateSchema = z.looseObject({ ok: z.boolean().optional(), state: z.string() });
export type PortalGate = z.output<typeof PortalGateSchema>;

export const PortalCompleteInputSchema = z.object({
  itemId: z.number().int().min(1),
  /** Hash of the wording the learner read; the server rejects the acceptance if the wording changed. */
  acceptedHash: z.string().optional(),
});

/** `{ ok: true, task }` on success, or a gate body when the learner is not eligible. */
export const PortalCompleteResponseSchema = z.looseObject({ ok: z.boolean().optional(), state: z.string().optional(), task: z.unknown().optional() });
