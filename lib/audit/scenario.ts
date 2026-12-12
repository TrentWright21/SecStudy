import { addDays, systematicSample, type LeaverRecord } from "./sampling";

/**
 * A fictional test of one control at Riverbend Water, used by the Day 49 exercise:
 * "A leaver's account is disabled within one day of their leaving date."
 * The population, dates and results are invented.
 */

export const POPULATION = 240;
export const SAMPLE_SIZE = 20;
export const START = 5;
export const MAX_DAYS = 1;
export const TOLERABLE_RATE = 0.05;

/** Days each sampled account took to disable, in sample order. null means it is still active. */
const DAYS: (number | null)[] = [0, 1, 0, 0, 9, 1, 0, 0, 1, 0, null, 0, 1, 0, 0, 0, 2, 1, 0, 0];

export const SAMPLE: LeaverRecord[] = systematicSample(POPULATION, SAMPLE_SIZE, START).map((item, k) => {
  const left = addDays("2026-01-01", Math.floor(item * 1.5));
  const days = DAYS[k];
  return { item, left, disabled: days === null ? null : addDays(left, days) };
});
