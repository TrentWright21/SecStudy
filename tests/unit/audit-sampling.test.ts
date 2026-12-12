import { describe, expect, it } from "vitest";
import { addDays, allowedDeviations, daysBetween, daysToDisable, deviationRate, isDeviation, percent, supportsReliance, systematicSample } from "@/lib/audit/sampling";
import { MAX_DAYS, POPULATION, SAMPLE, SAMPLE_SIZE, START, TOLERABLE_RATE } from "@/lib/audit/scenario";

describe("systematicSample", () => {
  it("takes every k-th item from the start", () => {
    expect(systematicSample(100, 5, 3)).toEqual([3, 23, 43, 63, 83]);
    expect(systematicSample(240, 20, 5).slice(0, 3)).toEqual([5, 17, 29]);
    expect(systematicSample(240, 20, 5).at(-1)).toBe(233);
  });

  it("can test the whole population", () => {
    expect(systematicSample(4, 4, 1)).toEqual([1, 2, 3, 4]);
  });

  it("rejects a start outside the first interval and impossible sizes", () => {
    expect(() => systematicSample(100, 5, 21)).toThrow(RangeError);
    expect(() => systematicSample(100, 5, 0)).toThrow(RangeError);
    expect(() => systematicSample(10, 11, 1)).toThrow(RangeError);
    expect(() => systematicSample(0, 1, 1)).toThrow(RangeError);
  });
});

describe("deviation rate and reliance", () => {
  it("divides deviations by the sample size", () => {
    expect(deviationRate(3, 20)).toBeCloseTo(0.15);
    expect(deviationRate(0, 25)).toBe(0);
    expect(() => deviationRate(5, 4)).toThrow(RangeError);
    expect(() => deviationRate(1, 0)).toThrow(RangeError);
  });

  it("supports reliance only at or below the tolerable rate", () => {
    expect(supportsReliance(1, 20, 0.05)).toBe(true);
    expect(supportsReliance(2, 20, 0.05)).toBe(false);
    expect(supportsReliance(1, 60, 0.05)).toBe(true);
    expect(supportsReliance(2, 25, 0.05)).toBe(false);
  });

  it("works out how many deviations a sample can contain", () => {
    expect(allowedDeviations(20, 0.05)).toBe(1);
    expect(allowedDeviations(60, 0.05)).toBe(3);
    expect(allowedDeviations(25, 0.05)).toBe(1);
    expect(allowedDeviations(10, 0)).toBe(0);
  });

  it("formats rates as percentages", () => {
    expect(percent(0.15)).toBe("15%");
    expect(percent(1 / 60)).toBe("1.7%");
    expect(percent(0.08)).toBe("8%");
  });
});

describe("dates", () => {
  it("counts and adds whole days across month and year ends", () => {
    expect(daysBetween("2026-01-31", "2026-02-01")).toBe(1);
    expect(daysBetween("2026-03-09", "2026-03-18")).toBe(9);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
  });
});

describe("leaver records", () => {
  it("treats a late or missing disablement as a deviation, and the limit itself as compliant", () => {
    expect(isDeviation({ item: 1, left: "2026-05-01", disabled: "2026-05-02" }, 1)).toBe(false);
    expect(isDeviation({ item: 1, left: "2026-05-01", disabled: "2026-05-03" }, 1)).toBe(true);
    expect(isDeviation({ item: 1, left: "2026-05-01", disabled: null }, 1)).toBe(true);
    expect(daysToDisable({ item: 1, left: "2026-05-01", disabled: null })).toBeNull();
  });
});

describe("the Riverbend sample", () => {
  it("is a systematic sample of 20 from 240", () => {
    expect(SAMPLE.map((r) => r.item)).toEqual(systematicSample(POPULATION, SAMPLE_SIZE, START));
  });

  it("contains three deviations: nine days, two days and never", () => {
    const bad = SAMPLE.filter((r) => isDeviation(r, MAX_DAYS));
    expect(bad.map((r) => daysToDisable(r))).toEqual([9, null, 2]);
    expect(supportsReliance(bad.length, SAMPLE.length, TOLERABLE_RATE)).toBe(false);
    expect(percent(deviationRate(bad.length, SAMPLE.length))).toBe("15%");
  });
});
