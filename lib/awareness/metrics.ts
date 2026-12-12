/**
 * Measures for a security awareness program: phishing simulation rates, comparisons between campaigns,
 * and a simple behaviour risk score for one person.
 *
 * A teaching model. The weights and thresholds are example values chosen for the exercise, not a standard.
 */

/** NIST Phish Scale detection difficulty of a simulated phishing email. */
export type Difficulty = "least" | "moderate" | "very";

export interface Result {
  sent: number;
  clicked: number;
  reported: number;
}

export interface Campaign<D extends string = string> {
  id: string;
  label: string;
  difficulty: Difficulty;
  results: Record<D, Result>;
}

/** A share as a fraction between 0 and 1. Zero when nothing was sent. */
export function rate(count: number, of: number): number {
  if (of <= 0) return 0;
  return count / of;
}

export const clickRate = (r: Result) => rate(r.clicked, r.sent);
export const reportRate = (r: Result) => rate(r.reported, r.sent);

/** A fraction as a whole-number percentage, such as "23%". */
export function pct(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

/** All departments added together. */
export function totals(c: Campaign): Result {
  return Object.values(c.results).reduce<Result>((sum, r) => ({ sent: sum.sent + r.sent, clicked: sum.clicked + r.clicked, reported: sum.reported + r.reported }), { sent: 0, clicked: 0, reported: 0 });
}

/** Click rates can only be compared fairly between emails of the same detection difficulty. */
export function comparable(a: Campaign, b: Campaign): boolean {
  return a.difficulty === b.difficulty;
}

/** The department with the highest click rate. Ties go to the first one listed. */
export function highestClickRate<D extends string>(c: Campaign<D>): D {
  const names = Object.keys(c.results) as D[];
  return names.reduce((worst, d) => (clickRate(c.results[d]) > clickRate(c.results[worst]) ? d : worst), names[0]);
}

/** True when every department's reporting rate rose from each campaign to the next. */
export function reportingRoseEverywhere<D extends string>(campaigns: Campaign<D>[]): boolean {
  if (campaigns.length < 2) return false;
  const names = Object.keys(campaigns[0].results) as D[];
  return names.every((d) => campaigns.every((c, i) => i === 0 || reportRate(c.results[d]) > reportRate(campaigns[i - 1].results[d])));
}

// ------------------------------------------------------------------ one person

export interface Person {
  name: string;
  role: string;
  /** False for someone who has not yet completed the initial training. */
  trained: boolean;
  /** Simulated phishing emails clicked, out of the last four. */
  clicks: number;
  /** Simulated phishing emails reported, out of the last four. */
  reports: number;
  /** True when the yearly refresher is overdue. */
  overdue: boolean;
  /** Administrator rights, or a role that approves payments or handles executives' requests. */
  highExposure: boolean;
}

export const WEIGHTS = { click: 3, overdue: 2, highExposure: 2, report: -1 } as const;

/** Behaviour risk score: higher means more likely to be the route of a successful attack. Never below zero. */
export function riskScore(p: Person): number {
  const raw = p.clicks * WEIGHTS.click + (p.overdue ? WEIGHTS.overdue : 0) + (p.highExposure ? WEIGHTS.highExposure : 0) + p.reports * WEIGHTS.report;
  return Math.max(0, raw);
}

export type RiskBand = "low" | "medium" | "high";

export function riskBand(score: number): RiskBand {
  if (score >= 7) return "high";
  if (score >= 3) return "medium";
  return "low";
}

export type TrainingType = "onboarding" | "ongoing" | "targeted" | "corrective";

/**
 * The training a person needs next.
 * Someone not yet trained starts with onboarding. A repeated mistake calls for corrective training.
 * A role with high exposure gets targeted training whatever the person's own record. Everyone else stays on the ongoing program.
 */
export function nextTraining(p: Person): TrainingType {
  if (!p.trained) return "onboarding";
  if (p.clicks >= 2) return "corrective";
  if (p.highExposure) return "targeted";
  return "ongoing";
}
