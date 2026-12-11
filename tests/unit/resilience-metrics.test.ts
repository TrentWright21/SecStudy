import { describe, expect, it } from "vitest";
import { recoveryCheck, reliability } from "@/lib/resilience/metrics";

describe("reliability metrics", () => {
  it("computes MTBF, MTTR and availability", () => {
    // 1,000 hours observed, 4 failures, 20 hours of repair in total.
    const r = reliability({ periodHours: 1000, failures: 4, repairHours: 20 });
    expect(r.mtbfHours).toBe(245);
    expect(r.mttrHours).toBe(5);
    expect(r.availability).toBeCloseTo(0.98, 10);
    // Availability also equals MTBF / (MTBF + MTTR).
    expect(r.availability).toBeCloseTo(245 / 250, 10);
  });

  it("handles a period with no failures", () => {
    expect(reliability({ periodHours: 720, failures: 0, repairHours: 0 })).toEqual({ mtbfHours: null, mttrHours: null, availability: 1 });
  });

  it("rejects impossible input", () => {
    expect(() => reliability({ periodHours: 10, failures: 1, repairHours: 11 })).toThrow(RangeError);
    expect(() => reliability({ periodHours: 0, failures: 0, repairHours: 0 })).toThrow(RangeError);
  });
});

describe("recovery check", () => {
  it("compares backup interval with RPO and recovery time with RTO", () => {
    expect(recoveryCheck(24, 6, 4, 8)).toEqual({ worstDataLossHours: 24, meetsRpo: false, meetsRto: true });
    expect(recoveryCheck(4, 8, 4, 8)).toEqual({ worstDataLossHours: 4, meetsRpo: true, meetsRto: true });
    expect(recoveryCheck(1, 12, 4, 8)).toEqual({ worstDataLossHours: 1, meetsRpo: true, meetsRto: false });
  });
});
