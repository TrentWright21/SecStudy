import { describe, expect, it } from "vitest";
import { applyGuardrails, plan, type State } from "@/lib/automation/reconcile";

const actual: State = { ana: "staff", ben: "staff", cho: "staff", "svc-backup": "service" };

describe("plan", () => {
  it("is empty when actual already matches desired", () => {
    expect(plan(actual, actual)).toEqual([]);
  });
  it("lists creates, updates and deletes, sorted by key", () => {
    const desired: State = { ana: "manager", ben: "staff", dee: "staff", "svc-backup": "service" };
    expect(plan(desired, actual)).toEqual([
      { key: "ana", action: "update", from: "staff", to: "manager" },
      { key: "cho", action: "delete", from: "staff" },
      { key: "dee", action: "create", to: "staff" },
    ]);
  });
  it("treats an empty desired state as 'delete everything': the tool does what the input says", () => {
    expect(plan({}, actual).every((c) => c.action === "delete")).toBe(true);
    expect(plan({}, actual)).toHaveLength(4);
  });
  it("is idempotent: applying the plan leaves nothing more to do", () => {
    const desired: State = { ana: "staff", dee: "staff" };
    expect(plan(desired, desired)).toEqual([]);
  });
});

describe("applyGuardrails", () => {
  const wipe = plan({}, actual);
  it("applies everything when there are no guardrails", () => {
    const r = applyGuardrails(wipe);
    expect(r.applied).toHaveLength(4);
    expect(r.halted).toBe(false);
  });
  it("never touches protected keys", () => {
    const r = applyGuardrails(wipe, { protectedKeys: ["svc-backup"] });
    expect(r.skipped.map((c) => c.key)).toEqual(["svc-backup"]);
    expect(r.applied.map((c) => c.key)).toEqual(["ana", "ben", "cho"]);
  });
  it("halts the whole run when deletions exceed the limit, counting only unprotected items", () => {
    const r = applyGuardrails(wipe, { protectedKeys: ["svc-backup"], maxDeletes: 2 });
    expect(r).toMatchObject({ halted: true, applied: [], pending: [] });
    expect(applyGuardrails(wipe, { protectedKeys: ["svc-backup"], maxDeletes: 3 }).halted).toBe(false);
  });
  it("lets a normal run through under the same limit", () => {
    const normal = plan({ ana: "staff", ben: "staff", dee: "staff", "svc-backup": "service" }, actual);
    const r = applyGuardrails(normal, { protectedKeys: ["svc-backup"], maxDeletes: 2 });
    expect(r.halted).toBe(false);
    expect(r.applied.map((c) => `${c.action}:${c.key}`)).toEqual(["delete:cho", "create:dee"]);
  });
  it("holds every change for approval when asked to", () => {
    const r = applyGuardrails(wipe, { approveEverything: true });
    expect(r.applied).toEqual([]);
    expect(r.pending).toHaveLength(4);
  });
  it("rejects a negative limit", () => {
    expect(() => applyGuardrails(wipe, { maxDeletes: -1 })).toThrow(RangeError);
  });
});
