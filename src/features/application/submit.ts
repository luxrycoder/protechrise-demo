import { createApi } from "@/lib/api";
import type { ApiResult } from "@/lib/api/result";
import type { ApplicationInput } from "@/lib/api/schemas/applications";

export type SubmitHooks = {
  /** Called when the API's database is busy and the submission is being retried, so the page can say so. */
  readonly onWait: (attempt: number) => void;
};

export type SubmitHandler = (input: ApplicationInput, hooks: SubmitHooks) => Promise<ApiResult<unknown>>;

const api = createApi();

/**
 * Send an application through the typed API client: validated first, retried with the same body while the
 * database is briefly busy. Duplicate-email handling, check-email on blur and the thank-you redirect are issue #35.
 */
export const submitApplication: SubmitHandler = (input, hooks) =>
  api.applications.submit(input, { onWait: (attempt) => hooks.onWait(attempt) });
