import { describe, expect, it } from "vitest";
import { clickRate, comparable, highestClickRate, nextTraining, pct, rate, reportRate, reportingRoseEverywhere, riskBand, riskScore, totals, type Campaign, type Person } from "@/lib/awareness/metrics";
import { CAMPAIGNS, DEPTS, PEOPLE } from "@/lib/awareness/scenario";

const person = (over: Partial<Person> = {}): Person => ({ name: "Test", role: "Tester", trained: true, clicks: 0, reports: 0, overdue: false, highExposure: false, ...over });

describe("rates", () => {
  it("divides and formats, and returns zero when nothing was sent", () => {
    expect(rate(3, 12)).toBe(0.25);
    expect(rate(1, 0)).toBe(0);
    expect(pct(0.193)).toBe("19%");
    expect(pct(11 / 15)).toBe("73%");
    expect(clickRate({ sent: 40, clicked: 12, reported: 4 })).toBeCloseTo(0.3);
    expect(reportRate({ sent: 40, clicked: 12, reported: 4 })).toBeCloseTo(0.1);
  });
});

describe("campaign comparisons", () => {
  const [q1, q2, q3] = CAMPAIGNS;

  it("adds departments together", () => {
    expect(totals(q1)).toEqual({ sent: 135, clicked: 26, reported: 19 });
    expect(totals(q2)).toEqual({ sent: 135, clicked: 18, reported: 40 });
    expect(totals(q3)).toEqual({ sent: 135, clicked: 27, reported: 54 });
  });

  it("treats only campaigns of the same difficulty as comparable", () => {
    expect(comparable(q1, q2)).toBe(true);
    expect(comparable(q2, q3)).toBe(false);
  });

  it("finds the department with the highest click rate", () => {
    expect(highestClickRate(q1)).toBe("Sales");
    expect(highestClickRate(q2)).toBe("Sales");
    expect(highestClickRate(q3)).toBe("Finance");
  });

  it("sees reporting rise in every department across the three campaigns", () => {
    expect(reportingRoseEverywhere(CAMPAIGNS)).toBe(true);
    expect(reportingRoseEverywhere([q3, q1])).toBe(false);
    expect(reportingRoseEverywhere([q1])).toBe(false);
  });

  it("gives the first department on a tie", () => {
    const tie: Campaign<"A" | "B"> = { id: "t", label: "t", difficulty: "least", results: { A: { sent: 10, clicked: 2, reported: 0 }, B: { sent: 10, clicked: 2, reported: 0 } } };
    expect(highestClickRate(tie)).toBe("A");
  });

  it("has results for every department in every campaign", () => {
    for (const c of CAMPAIGNS) expect(Object.keys(c.results)).toEqual(DEPTS);
  });
});

describe("risk score", () => {
  it("weights clicks most, adds for overdue training and exposure, and gives credit for reports", () => {
    expect(riskScore(person())).toBe(0);
    expect(riskScore(person({ clicks: 1 }))).toBe(3);
    expect(riskScore(person({ clicks: 1, overdue: true }))).toBe(5);
    expect(riskScore(person({ clicks: 3, highExposure: true }))).toBe(11);
    expect(riskScore(person({ clicks: 1, reports: 2, highExposure: true }))).toBe(3);
  });

  it("never goes below zero", () => {
    expect(riskScore(person({ reports: 4 }))).toBe(0);
  });

  it("bands scores as low, medium and high", () => {
    expect(riskBand(0)).toBe("low");
    expect(riskBand(2)).toBe("low");
    expect(riskBand(3)).toBe("medium");
    expect(riskBand(6)).toBe("medium");
    expect(riskBand(7)).toBe("high");
  });
});

describe("nextTraining", () => {
  it("starts an untrained person with onboarding, whatever else is true", () => {
    expect(nextTraining(person({ trained: false, clicks: 3, highExposure: true }))).toBe("onboarding");
  });

  it("gives corrective training after repeated clicks, ahead of targeted", () => {
    expect(nextTraining(person({ clicks: 2 }))).toBe("corrective");
    expect(nextTraining(person({ clicks: 2, highExposure: true }))).toBe("corrective");
  });

  it("gives targeted training to an exposed role even with a clean record", () => {
    expect(nextTraining(person({ highExposure: true }))).toBe("targeted");
  });

  it("leaves everyone else on the ongoing program, including after a single click", () => {
    expect(nextTraining(person())).toBe("ongoing");
    expect(nextTraining(person({ clicks: 1, overdue: true }))).toBe("ongoing");
  });

  it("matches the scenario", () => {
    expect(PEOPLE.map((p) => [p.name, nextTraining(p), riskScore(p)])).toEqual([
      ["Maya", "corrective", 11],
      ["Priya", "ongoing", 0],
      ["Lena", "onboarding", 0],
      ["Jon", "targeted", 0],
      ["Omar", "ongoing", 5],
      ["Dana", "targeted", 3],
    ]);
  });
});
