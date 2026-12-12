import { describe, expect, it } from "vitest";
import { ale, aroFromInterval, band, compare, evaluate, score, sle, verdict, type Appetite, type Risk } from "@/lib/risk/exposure";
import { APPETITE, MATH_PROBLEMS, REGISTER } from "@/lib/risk/scenarios";

describe("risk arithmetic", () => {
  it("calculates SLE as asset value times exposure factor", () => {
    expect(sle(100_000, 0.25)).toBe(25_000);
    expect(sle(40_000, 1)).toBe(40_000);
    expect(sle(40_000, 0)).toBe(0);
  });
  it("rejects an exposure factor outside 0 to 1", () => {
    expect(() => sle(100, 1.5)).toThrow(RangeError);
    expect(() => sle(100, -0.1)).toThrow(RangeError);
    expect(() => sle(-1, 0.5)).toThrow(RangeError);
  });
  it("turns 'once every N years' into a yearly rate", () => {
    expect(aroFromInterval(20)).toBe(0.05);
    expect(aroFromInterval(4)).toBe(0.25);
    expect(aroFromInterval(0.5)).toBe(2);
    expect(() => aroFromInterval(0)).toThrow(RangeError);
  });
  it("calculates ALE as SLE times ARO", () => {
    expect(ale(25_000, 1)).toBe(25_000);
    expect(ale(25_000, 3)).toBe(75_000);
    expect(ale(10_000, 0.05)).toBe(500);
    expect(() => ale(-1, 1)).toThrow(RangeError);
  });
  it("gives whole-number answers for the three lab problems", () => {
    const answers = MATH_PROBLEMS.map((p) => {
      const single = sle(p.assetValue, p.exposureFactor);
      return [single, Math.round(ale(single, aroFromInterval(p.everyYears)))];
    });
    expect(answers).toEqual([
      [10_000, 500],
      [8_000, 24_000],
      [180_000, 45_000],
    ]);
  });
});

describe("qualitative scoring", () => {
  it("multiplies likelihood by impact", () => {
    expect(score(1, 5)).toBe(5);
    expect(score(5, 5)).toBe(25);
  });
  it("reads a score against the bands", () => {
    expect([1, 4].map(band)).toEqual(["Low", "Low"]);
    expect([5, 9].map(band)).toEqual(["Medium", "Medium"]);
    expect([10, 16].map(band)).toEqual(["High", "High"]);
    expect([20, 25].map(band)).toEqual(["Critical", "Critical"]);
  });
  it("shows that a rare catastrophe and a frequent nuisance can score alike", () => {
    const flood = REGISTER.find((r) => r.id === "R-01")!;
    const laptops = REGISTER.find((r) => r.id === "R-03")!;
    expect(band(score(flood.likelihood, flood.impact))).toBe("Medium");
    expect(band(score(laptops.likelihood, laptops.impact))).toBe("High");
    // The lower-scored risk has by far the larger single loss.
    expect(sle(flood.assetValue, flood.exposureFactor)).toBeGreaterThan(100 * sle(laptops.assetValue, laptops.exposureFactor));
  });
});

describe("treatment", () => {
  const risk: Risk = { assetValue: 100_000, exposureFactor: 0.5, aro: 0.2 };
  const appetite: Appetite = { maxAle: 12_000, maxSingleLoss: 60_000 };

  it("leaves the risk unchanged when it is accepted", () => {
    const o = evaluate(risk, { treatment: "accept", annualCost: 0 }, appetite);
    expect(o).toMatchObject({ residualSle: 50_000, residualAle: 10_000, totalAnnual: 10_000, withinAppetite: true, breaches: [] });
  });
  it("applies a control's new exposure factor and rate when mitigating", () => {
    const o = evaluate(risk, { treatment: "mitigate", annualCost: 2_000, exposureFactor: 0.25, aro: 0.1 }, appetite);
    expect(o).toMatchObject({ residualSle: 25_000, residualAle: 2_500, totalAnnual: 4_500, withinAppetite: true });
  });
  it("keeps only the retained part of each loss when transferring", () => {
    const o = evaluate(risk, { treatment: "transfer", annualCost: 6_000, retainedPerIncident: 5_000 }, appetite);
    expect(o).toMatchObject({ residualSle: 5_000, residualAle: 1_000, totalAnnual: 7_000, withinAppetite: true });
  });
  it("never retains more than the loss itself", () => {
    expect(evaluate(risk, { treatment: "transfer", annualCost: 0, retainedPerIncident: 80_000 }, appetite).residualSle).toBe(50_000);
  });
  it("removes the risk when the activity is avoided, at the price of what is given up", () => {
    const o = evaluate(risk, { treatment: "avoid", annualCost: 30_000 }, appetite);
    expect(o).toMatchObject({ residualSle: 0, residualAle: 0, totalAnnual: 30_000, withinAppetite: true });
  });
  it("reports each way a residual risk can sit outside the appetite", () => {
    expect(evaluate({ ...risk, aro: 1 }, { treatment: "accept", annualCost: 0 }, appetite).breaches).toEqual(["ale-over"]);
    expect(evaluate({ ...risk, exposureFactor: 1, aro: 0.01 }, { treatment: "accept", annualCost: 0 }, appetite).breaches).toEqual(["single-loss-over"]);
    expect(evaluate({ ...risk, nonCompliant: true }, { treatment: "accept", annualCost: 0 }, appetite).breaches).toEqual(["non-compliant"]);
  });
  it("treats non-compliance as fixed only by avoiding or by a treatment that says it fixes it", () => {
    const bad = { ...risk, nonCompliant: true };
    expect(evaluate(bad, { treatment: "transfer", annualCost: 1, retainedPerIncident: 0 }, appetite).withinAppetite).toBe(false);
    expect(evaluate(bad, { treatment: "mitigate", annualCost: 1 }, appetite).withinAppetite).toBe(false);
    expect(evaluate(bad, { treatment: "mitigate", annualCost: 1, fixesCompliance: true }, appetite).withinAppetite).toBe(true);
    expect(evaluate(bad, { treatment: "accept", annualCost: 0, fixesCompliance: true }, appetite).withinAppetite).toBe(false);
    expect(evaluate(bad, { treatment: "avoid", annualCost: 1 }, appetite).withinAppetite).toBe(true);
  });
  it("picks the acceptable option with the lowest total yearly cost", () => {
    const c = compare(
      risk,
      [
        { treatment: "accept", annualCost: 0 },
        { treatment: "mitigate", annualCost: 2_000, exposureFactor: 0.25, aro: 0.1 },
        { treatment: "avoid", annualCost: 30_000 },
      ],
      appetite,
    );
    expect(c.best).toBe("mitigate");
    expect(c.outcomes.map((o) => verdict(o, c.best))).toEqual(["costlier", "best", "costlier"]);
  });
  it("has no best option when nothing fits the appetite", () => {
    const c = compare({ ...risk, aro: 5 }, [{ treatment: "accept", annualCost: 0 }], appetite);
    expect(c.best).toBeNull();
    expect(verdict(c.outcomes[0], c.best)).toBe("outside-appetite");
  });
});

describe("the lab's risk register", () => {
  const results = REGISTER.map((r) => ({ id: r.id, ...compare(r, r.options, APPETITE) }));

  it("offers all four treatments for every risk, in the same order", () => {
    for (const r of REGISTER) expect(r.options.map((o) => o.treatment)).toEqual(["accept", "mitigate", "transfer", "avoid"]);
  });
  it("makes each treatment the best answer exactly once", () => {
    expect(results.map((r) => [r.id, r.best])).toEqual([
      ["R-01", "transfer"],
      ["R-02", "accept"],
      ["R-03", "mitigate"],
      ["R-04", "avoid"],
    ]);
  });
  it("makes the flood uninsured unacceptable because of the single loss, not the yearly average", () => {
    const flood = results[0].outcomes;
    expect(flood[0]).toMatchObject({ residualAle: 20_000, residualSle: 1_000_000, breaches: ["single-loss-over"] });
    expect(flood[1].breaches).toEqual(["single-loss-over"]);
    // Insurance costs more per year than the expected loss it replaces, and is still the best option.
    expect(flood[2]).toMatchObject({ totalAnnual: 25_000, withinAppetite: true });
  });
  it("shows mitigation paying for itself on the laptops", () => {
    const laptops = results[2].outcomes;
    expect(laptops[0]).toMatchObject({ residualAle: 15_000, withinAppetite: true });
    expect(laptops[1]).toMatchObject({ residualSle: 1_000, residualAle: 6_000, totalAnnual: 9_000 });
    expect(laptops[2].totalAnnual).toBe(10_000);
  });
  it("leaves only avoidance inside the appetite for the contract breach", () => {
    expect(results[3].outcomes.map((o) => o.withinAppetite)).toEqual([false, false, false, true]);
    expect(results[3].outcomes[2].breaches).toEqual(["non-compliant"]);
  });
  it("makes every treatment of the microsite cost more than accepting it", () => {
    const [accept, ...rest] = results[1].outcomes;
    expect(accept.totalAnnual).toBe(1_500);
    for (const o of rest) expect(o.totalAnnual).toBeGreaterThan(accept.totalAnnual);
  });
});
