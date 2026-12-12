/**
 * Audit sampling for a test of a control: pick a sample, count the deviations, compare with the tolerable rate.
 * A teaching model. Real audits also allow a margin for sampling risk and look at why each deviation happened.
 */

/**
 * Systematic selection: every k-th item from a start within the first interval.
 * Items are numbered from 1. The interval is the population divided by the sample size, rounded down.
 */
export function systematicSample(population: number, size: number, start: number): number[] {
  if (!Number.isInteger(population) || !Number.isInteger(size) || population < 1 || size < 1) throw new RangeError("population and size must be positive whole numbers");
  if (size > population) throw new RangeError("the sample cannot be larger than the population");
  const interval = Math.floor(population / size);
  if (!Number.isInteger(start) || start < 1 || start > interval) throw new RangeError(`start must be between 1 and the interval (${interval})`);
  return Array.from({ length: size }, (_, k) => start + k * interval);
}

/** Deviations found divided by items tested, as a fraction between 0 and 1. */
export function deviationRate(deviations: number, sampleSize: number): number {
  if (sampleSize < 1) throw new RangeError("the sample must contain at least one item");
  if (deviations < 0 || deviations > sampleSize) throw new RangeError("deviations must be between 0 and the sample size");
  return deviations / sampleSize;
}

/** The largest whole number of deviations a sample of this size can contain without passing the tolerable rate. */
export function allowedDeviations(sampleSize: number, tolerableRate: number): number {
  return Math.floor(sampleSize * tolerableRate + 1e-9);
}

/** True when the sample's deviation rate is no higher than the tolerable rate. */
export function supportsReliance(deviations: number, sampleSize: number, tolerableRate: number): boolean {
  return deviationRate(deviations, sampleSize) <= tolerableRate + 1e-9;
}

/** A rate as a percentage with at most one decimal place, such as "15%" or "1.7%". */
export function percent(rate: number): string {
  return `${Math.round(rate * 1000) / 10}%`;
}

/** Whole days from one ISO date to another. */
export function daysBetween(fromIso: string, toIso: string): number {
  const ms = Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

/** The ISO date a number of days after another. */
export function addDays(iso: string, days: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

export interface LeaverRecord {
  /** Position in the population, from 1. */
  item: number;
  left: string;
  /** Date the account was disabled, or null if it is still active. */
  disabled: string | null;
}

/** Days taken to disable the account, or null if it was never disabled. */
export function daysToDisable(r: LeaverRecord): number | null {
  return r.disabled === null ? null : daysBetween(r.left, r.disabled);
}

/** A record deviates from the control when the account was disabled later than allowed, or not at all. */
export function isDeviation(r: LeaverRecord, maxDays: number): boolean {
  const days = daysToDisable(r);
  return days === null || days > maxDays;
}
