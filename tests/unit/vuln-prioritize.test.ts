import { describe, expect, it } from "vitest";
import { prioritize, tierFor } from "@/lib/vuln/prioritize";

describe("remediation priority (teaching model)", () => {
  it("ranks an exploited flaw on a critical exposed asset above a higher CVSS score on an isolated lab machine", () => {
    const vpn = prioritize({ cvss: 8.1, knownExploited: true, exposure: "internet", criticality: "high", compensatingControl: false });
    const lab = prioritize({ cvss: 9.8, knownExploited: false, exposure: "isolated", criticality: "low", compensatingControl: false });
    expect(vpn.points).toBe(10);
    expect(vpn.tier).toBe("now");
    expect(lab.points).toBe(4);
    expect(lab.tier).toBe("scheduled");
  });

  it("lets a compensating control lower the urgency without removing the finding", () => {
    const base = { cvss: 8.8, knownExploited: true, exposure: "internal", criticality: "high", compensatingControl: false } as const;
    expect(prioritize(base).tier).toBe("now");
    const mitigated = prioritize({ ...base, compensatingControl: true });
    expect(mitigated.points).toBe(7);
    expect(mitigated.tier).toBe("cycle");
    expect(mitigated.parts.at(-1)).toEqual({ label: "compensating control", points: -2 });
  });

  it("uses the tier boundaries 8 and 5", () => {
    expect([9, 8, 7, 5, 4, 0, -2].map(tierFor)).toEqual(["now", "now", "cycle", "cycle", "scheduled", "scheduled", "scheduled"]);
  });

  it("explains its points, and the parts add up", () => {
    const r = prioritize({ cvss: 7.8, knownExploited: false, exposure: "internal", criticality: "high", compensatingControl: false });
    expect(r.parts.map((p) => p.points)).toEqual([3, 0, 1, 2]);
    expect(r.parts.reduce((n, p) => n + p.points, 0)).toBe(r.points);
    expect(r.tier).toBe("cycle");
  });

  it("rejects scores outside 0 to 10", () => {
    expect(() => prioritize({ cvss: 11, knownExploited: false, exposure: "internal", criticality: "low", compensatingControl: false })).toThrow(RangeError);
    expect(() => prioritize({ cvss: Number.NaN, knownExploited: false, exposure: "internal", criticality: "low", compensatingControl: false })).toThrow(RangeError);
  });
});
