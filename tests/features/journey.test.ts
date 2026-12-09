import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { journeyFromGate, journeyFromHome, journeyFromStatus, STAGES } from "@/features/journey/journey";
import { PortalHomeSchema, type PortalHome, type PortalTask } from "@/lib/api/schemas/portal";
import { StatusMeSchema, type StatusMe } from "@/lib/api/schemas/status";

const fixture = (name: string): unknown => (JSON.parse(readFileSync(path.resolve(__dirname, `../fixtures/api/from-code/${name}.json`), "utf8")) as { body: unknown }).body;

const statusMe = (name: string): StatusMe => StatusMeSchema.parse(fixture(name));
const portalHome = (name: string): PortalHome => PortalHomeSchema.parse(fixture(name));
const eligibleStatusMe = (name: string): Extract<StatusMe, { eligible: true }> => statusMe(name) as Extract<StatusMe, { eligible: true }>;

const task = (overrides: Partial<PortalTask>): PortalTask => ({ id: 1, title: "A task", body: null, linkUrl: null, taskType: "confirm", required: false, done: false, contentHash: null, ...overrides });

describe("journeyFromStatus", () => {
  test("not yet eligible: applied, no step", () => {
    expect(journeyFromStatus(statusMe("status-me-not-eligible"))).toEqual({ stage: "applied", step: null });
  });

  test("an open offer: offer stage, claim as the step", () => {
    const me = { ...eligibleStatusMe("status-me-eligible"), paymentConfirmed: undefined, claimUrl: "/claim/abc", offerState: "discounted" };
    const journey = journeyFromStatus(me);
    expect(journey.stage).toBe("offer");
    expect(journey.step?.action).toEqual({ label: "Claim your scholarship", href: "/claim/abc" });
  });

  test("a full-price offer reads differently", () => {
    const me = { ...eligibleStatusMe("status-me-eligible"), paymentConfirmed: undefined, claimUrl: "/claim/abc", offerState: "full" };
    expect(journeyFromStatus(me).step?.action?.label).toBe("Continue enrollment");
  });

  test("paid: paid stage, points at the portal", () => {
    const journey = journeyFromStatus(statusMe("status-me-paid"));
    expect(journey.stage).toBe("paid");
    expect(journey.step?.action).toEqual({ label: "Open your portal", href: "/portal" });
  });

  test("applied, no offer, no payment: no step", () => {
    const me = { ...eligibleStatusMe("status-me-eligible"), paymentConfirmed: undefined, claimUrl: undefined };
    expect(journeyFromStatus(me)).toEqual({ stage: "applied", step: null });
  });
});

describe("journeyFromGate", () => {
  test("confirming and stuck stay at paid, with no action to take", () => {
    expect(journeyFromGate("confirming")).toMatchObject({ stage: "paid", step: { action: null } });
    expect(journeyFromGate("stuck")).toMatchObject({ stage: "paid", step: { action: null } });
  });
  test("not_paid is the offer stage, pointing at /status", () => {
    const journey = journeyFromGate("not_paid");
    expect(journey.stage).toBe("offer");
    expect(journey.step?.action).toEqual({ label: "Check your status", href: "/status" });
  });
  test("an unrecognised gate state (unavailable) gives no step", () => {
    expect(journeyFromGate("unavailable")).toEqual({ stage: "paid", step: null });
  });
});

describe("journeyFromHome", () => {
  test("a required task wins over a recommended one and over the classroom being ready", () => {
    const home: PortalHome = {
      state: "eligible",
      lms: { state: "ready" },
      items: { tasks: [task({ id: 1, required: false }), task({ id: 2, required: true, title: "Accept the agreement" })], announcements: [], events: [] },
    };
    const journey = journeyFromHome(home);
    expect(journey.stage).toBe("getting_ready");
    expect(journey.step).toEqual({ title: "Accept the agreement", body: null, action: { label: "Go to your checklist", href: "#portal-checklist" } });
  });

  test("with no required task left, a ready classroom is the step", () => {
    const home: PortalHome = { state: "eligible", lms: { state: "ready" }, items: { tasks: [task({ required: true, done: true })], announcements: [], events: [] } };
    expect(journeyFromHome(home)).toEqual({ stage: "classroom_open", step: { title: "Your classroom is open", body: null, action: { label: "Open the LMS", href: "#portal-lms" } } });
  });

  test("with the classroom not open, a recommended task is the step", () => {
    const home: PortalHome = { state: "eligible", items: { tasks: [task({ required: false, title: "Tell us your study plan" })], announcements: [], events: [] } };
    const journey = journeyFromHome(home);
    expect(journey.stage).toBe("getting_ready");
    expect(journey.step?.title).toBe("Tell us your study plan");
  });

  test("a read-only or already-done task is never the step", () => {
    const home: PortalHome = { state: "eligible", items: { tasks: [task({ taskType: "info", required: true }), task({ id: 2, required: true, done: true })], announcements: [], events: [] } };
    expect(journeyFromHome(home)).toEqual({ stage: "getting_ready", step: null });
  });

  test("nothing to do and no classroom yet: getting ready, no step", () => {
    expect(journeyFromHome({ state: "eligible" })).toEqual({ stage: "getting_ready", step: null });
  });

  test("against the eligible fixture", () => {
    const home = portalHome("portal-home-eligible");
    const journey = journeyFromHome(home);
    expect(STAGES).toContain(journey.stage);
  });
});
