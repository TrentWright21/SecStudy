import { describe, expect, it } from "vitest";
import { assess, ENCRYPTED_AT_START, ENCRYPTED_IF_LEFT_CONNECTED, OPTIONS, SOUND, type Decisions } from "@/lib/ir/ransomware-response";

const withChange = (change: Partial<Decisions>): Decisions => ({ ...SOUND, ...change });

describe("assess (ransomware response decisions)", () => {
  it("finds nothing wrong with the response the lesson teaches", () => {
    expect(assess(SOUND)).toEqual({
      machinesEncrypted: ENCRYPTED_AT_START,
      evidence: "memory and disk",
      entryPointFound: true,
      entryPointClosed: true,
      secondAttack: false,
      ransomPaid: false,
      deadlineMet: true,
      improvements: 3,
      issues: [],
    });
  });

  it("lets the encryption spread when affected machines stay connected", () => {
    const o = assess(withChange({ containment: "watch" }));
    expect(o.machinesEncrypted).toBe(ENCRYPTED_IF_LEFT_CONNECTED);
    expect(o.issues).toEqual(["spread"]);
  });

  it("stops the spread but loses memory evidence when machines are powered off", () => {
    const o = assess(withChange({ containment: "power-off" }));
    expect(o.machinesEncrypted).toBe(ENCRYPTED_AT_START);
    expect(o.evidence).toBe("disk only");
    expect(o.entryPointFound).toBe(true);
    expect(o.issues).toEqual(["memory-lost"]);
  });

  it("cannot close the entry point when no evidence was kept, even if the rest is done properly", () => {
    const o = assess(withChange({ evidence: "none" }));
    expect(o.evidence).toBe("none");
    expect(o.entryPointFound).toBe(false);
    expect(o.entryPointClosed).toBe(false);
    expect(o.secondAttack).toBe(true);
    expect(o.issues).toEqual(["no-evidence", "cause-unknown", "second-attack"]);
    // The review still improves the response process, but cannot fix a cause nobody identified.
    expect(o.improvements).toBe(1);
  });

  it("is attacked again when service is restored before the cause is removed", () => {
    const o = assess(withChange({ recovery: "restore-now" }));
    expect(o.entryPointFound).toBe(true);
    expect(o.entryPointClosed).toBe(false);
    expect(o.issues).toEqual(["cause-not-removed", "second-attack"]);
  });

  it("flags a quiet payment and shows that paying does not prevent a second attack", () => {
    const o = assess(withChange({ demand: "pay-quietly", recovery: "restore-now" }));
    expect(o.ransomPaid).toBe(true);
    expect(o.secondAttack).toBe(true);
    expect(o.issues).toContain("unauthorized-payment");
  });

  it("flags staff answering the attacker themselves", () => {
    const o = assess(withChange({ demand: "staff-reply" }));
    expect(o.ransomPaid).toBe(false);
    expect(o.issues).toEqual(["unauthorized-contact"]);
  });

  it("misses the reporting deadline when nothing is said until the investigation ends", () => {
    const o = assess(withChange({ notification: "after-investigation" }));
    expect(o.deadlineMet).toBe(false);
    expect(o.issues).toEqual(["deadline-missed"]);
  });

  it("treats an immediate public post as unverified and not a substitute for the required report", () => {
    const o = assess(withChange({ notification: "publish-now" }));
    expect(o.deadlineMet).toBe(false);
    expect(o.issues).toEqual(["unverified-statements", "deadline-missed"]);
  });

  it("produces no improvements from blame or from skipping the review", () => {
    expect(assess(withChange({ review: "blame" }))).toMatchObject({ improvements: 0, issues: ["blame"] });
    expect(assess(withChange({ review: "skip" }))).toMatchObject({ improvements: 0, issues: ["nothing-learned"] });
  });

  it("is consistent for every combination, and only the taught response is free of issues", () => {
    let clean = 0;
    let total = 0;
    for (const containment of OPTIONS.containment)
      for (const evidence of OPTIONS.evidence)
        for (const demand of OPTIONS.demand)
          for (const recovery of OPTIONS.recovery)
            for (const notification of OPTIONS.notification)
              for (const review of OPTIONS.review) {
                const d: Decisions = { containment, evidence, demand, recovery, notification, review };
                const o = assess(d);
                total += 1;
                expect(new Set(o.issues).size).toBe(o.issues.length);
                expect(o.secondAttack).toBe(!o.entryPointClosed);
                expect(o.issues.includes("second-attack")).toBe(o.secondAttack);
                if (o.entryPointClosed) expect(o.entryPointFound).toBe(true);
                if (o.issues.length === 0) {
                  clean += 1;
                  expect(d).toEqual(SOUND);
                }
              }
    expect(total).toBe(324);
    expect(clean).toBe(1);
  });
});
