import type { PortalHome, PortalTask } from "@/lib/api/schemas/portal";
import type { StatusMe } from "@/lib/api/schemas/status";
import { isActionable, type GateKind } from "@/lib/portal";

/**
 * The shared journey bar and "your next step" card on `/status` and `/portal` (issue #178). Worked out, with no DOM
 * involved, from data each page already loads: `GET /api/status/me` and `GET /api/portal/home`. Each page knows the
 * other's state only through its own answer (not_paid, confirming, …), so these are two entry points into the same
 * five stages rather than one function that reads both responses.
 */

export const STAGES = ["applied", "offer", "paid", "getting_ready", "classroom_open"] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABELS: Readonly<Record<Stage, string>> = {
  applied: "Applied",
  offer: "Offer",
  paid: "Paid",
  getting_ready: "Getting ready",
  classroom_open: "Classroom open",
};

export type NextStep = {
  readonly title: string;
  readonly body: string | null;
  readonly action: { readonly label: string; readonly href: string } | null;
};

export type Journey = { readonly stage: Stage; readonly step: NextStep | null };

/** `/status`: a not-yet-eligible applicant, an open offer, or a paid learner (who finishes the rest in the portal). */
export function journeyFromStatus(me: StatusMe): Journey {
  if (!me.eligible) return { stage: "applied", step: null };
  if (me.paymentConfirmed) {
    return {
      stage: "paid",
      step: {
        title: "Finish getting ready",
        body: "A short checklist lives in your portal, with everything to do before the classroom opens.",
        action: { label: "Open your portal", href: "/portal" },
      },
    };
  }
  if (me.claimUrl) {
    const full = me.offerState === "full";
    return {
      stage: "offer",
      step: { title: full ? "Continue your enrollment" : "Claim your scholarship", body: null, action: { label: full ? "Continue enrollment" : "Claim your scholarship", href: me.claimUrl } },
    };
  }
  return { stage: "applied", step: null };
}

/** `/portal`'s gate bodies: confirming, stuck, or not yet paid. `unavailable` is a state we do not recognise. */
export function journeyFromGate(gate: GateKind): Journey {
  switch (gate) {
    case "confirming":
      return {
        stage: "paid",
        step: { title: "We are confirming your seat", body: "This usually takes a few minutes. You do not need to do anything.", action: null },
      };
    case "stuck":
      return {
        stage: "paid",
        step: { title: "This is taking longer than expected", body: "Your payment is recorded; please contact us so we can fix it.", action: null },
      };
    case "not_paid":
      return {
        stage: "offer",
        step: { title: "Complete your payment", body: "The portal opens once your payment is confirmed.", action: { label: "Check your status", href: "/status" } },
      };
    case "unavailable":
      return { stage: "paid", step: null };
  }
}

function firstTask(tasks: readonly PortalTask[], required: boolean): PortalTask | undefined {
  return tasks.find((t) => isActionable(t) && t.required === required && !t.done);
}

/** `/portal`'s home: the first unfinished required task, then the first recommended one, then the classroom. */
export function journeyFromHome(home: PortalHome): Journey {
  const tasks = home.items?.tasks ?? [];
  const required = firstTask(tasks, true);
  if (required) return { stage: "getting_ready", step: taskStep(required) };
  if (home.lms?.state === "ready") {
    return { stage: "classroom_open", step: { title: "Your classroom is open", body: null, action: { label: "Open the LMS", href: "#portal-lms" } } };
  }
  const recommended = firstTask(tasks, false);
  if (recommended) return { stage: "getting_ready", step: taskStep(recommended) };
  return { stage: "getting_ready", step: null };
}

function taskStep(task: PortalTask): NextStep {
  const title = task.title.trim() || "Finish a step in your checklist";
  return { title, body: null, action: { label: "Go to your checklist", href: "#portal-checklist" } };
}
