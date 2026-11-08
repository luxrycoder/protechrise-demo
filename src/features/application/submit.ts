import { createApi } from "@/lib/api";
import type { ApiResult } from "@/lib/api/result";
import type { ApplicationInput } from "@/lib/api/schemas/applications";

export type SubmitHooks = {
  /** Called when the API's database is busy and the submission is being retried, so the page can say so. */
  readonly onWait: (attempt: number) => void;
  /** Receives the successful response, to read the event-id headers the thank-you page needs. */
  readonly onResponse: (response: Response) => void;
};

export type SubmitHandler = (input: ApplicationInput, hooks: SubmitHooks) => Promise<ApiResult<unknown>>;

/** The slice of the check-email response the form needs. */
export type EmailChecker = (email: string) => Promise<ApiResult<{ deliverable: boolean; alreadyRegistered: boolean }>>;

const api = createApi();

/**
 * Send an application through the typed API client: validated first, retried with the same body while the
 * database is briefly busy.
 */
export const submitApplication: SubmitHandler = (input, hooks) =>
  api.applications.submit(input, { onWait: (attempt) => hooks.onWait(attempt), onResponse: (response) => hooks.onResponse(response) });

/** Is this address deliverable, and is it already registered for the open cohort? */
export const checkEmailAddress: EmailChecker = (email) => api.applications.checkEmail(email);
