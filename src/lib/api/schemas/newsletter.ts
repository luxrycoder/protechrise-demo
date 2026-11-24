import { z } from "zod";

export const NewsletterTokenSchema = z
  .string({ error: "Unsubscribe token is required." })
  .trim()
  .min(1, "Unsubscribe token is required.");

export const NewsletterUnsubscribeInfoSchema = z.object({
  alreadyUnsubscribed: z.boolean(),
  maskedEmail: z.string().optional(),
});

export type NewsletterUnsubscribeInfo = z.output<typeof NewsletterUnsubscribeInfoSchema>;
