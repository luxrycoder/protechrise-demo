import { OkSchema } from "@/lib/api/schemas/common";
import { NewsletterTokenSchema, NewsletterUnsubscribeInfoSchema } from "@/lib/api/schemas/newsletter";
import { failure } from "@/lib/api/result";
import type { CallOptions, Requester } from "@/lib/api/types";
import { validateInput } from "@/lib/api/validate";

export function newsletterEndpoints(request: Requester) {
  const quiet = { retryBusy: false } as const;
  return {
    unsubscribeInfo: async (token: string, options: CallOptions = {}) => {
      const valid = validateInput(NewsletterTokenSchema, token);
      if (!valid.ok) return failure(valid.error);
      return request({
        path: "/api/newsletter/unsubscribe-info",
        query: { token: valid.data },
        schema: NewsletterUnsubscribeInfoSchema,
        ...quiet,
        ...options,
      });
    },
    unsubscribe: async (token: string, options: CallOptions = {}) => {
      const valid = validateInput(NewsletterTokenSchema, token);
      if (!valid.ok) return failure(valid.error);
      return request({
        method: "POST",
        path: "/api/newsletter/unsubscribe",
        body: { token: valid.data },
        schema: OkSchema,
        ...quiet,
        ...options,
      });
    },
  };
}
