/**
 * Risk arithmetic and treatment comparison for the Day 46 lab. Pure functions.
 *
 * Quantitative: SLE = asset value x exposure factor; ALE = SLE x ARO.
 * Qualitative: score = likelihood x impact on 1-5 scales, read against bands.
 * Treatment: an option is acceptable when what remains is inside the organization's risk appetite,
 * and the best acceptable option is the one with the lowest total yearly cost
 * (what the treatment costs plus the loss still expected).
 */

/** Single loss expectancy: the loss from one occurrence. Exposure factor is the fraction of the asset's value lost (0 to 1). */
export function sle(assetValue: number, exposureFactor: number): number {
  if (assetValue < 0 || exposureFactor < 0 || exposureFactor > 1) throw new RangeError("asset value must be >= 0 and exposure factor between 0 and 1");
  return assetValue * exposureFactor;
}

/** Annualized rate of occurrence for an event expected once every `years` years. */
export function aroFromInterval(years: number): number {
  if (years <= 0) throw new RangeError("interval must be above zero");
  return 1 / years;
}

/** Annualized loss expectancy: the loss expected per year. */
export function ale(singleLoss: number, aro: number): number {
  if (singleLoss < 0 || aro < 0) throw new RangeError("loss and rate must be >= 0");
  return singleLoss * aro;
}

// ------------------------------------------------------------------ qualitative scoring

export type Level = 1 | 2 | 3 | 4 | 5;
export type Band = "Low" | "Medium" | "High" | "Critical";

export function score(likelihood: Level, impact: Level): number {
  return likelihood * impact;
}

/** 1-4 Low, 5-9 Medium, 10-16 High, 20-25 Critical. */
export function band(riskScore: number): Band {
  if (riskScore >= 20) return "Critical";
  if (riskScore >= 10) return "High";
  if (riskScore >= 5) return "Medium";
  return "Low";
}

// ------------------------------------------------------------------ treatment

export type Treatment = "accept" | "mitigate" | "transfer" | "avoid";

export interface Risk {
  assetValue: number;
  exposureFactor: number;
  aro: number;
  /** True when leaving the risk as it is breaks a law, regulation or contract. */
  nonCompliant?: boolean;
}

export interface TreatmentOption {
  treatment: Treatment;
  /** What the treatment costs per year: the control, the premium, or the income given up by avoiding. */
  annualCost: number;
  /** Mitigation: the exposure factor once the control is in place. */
  exposureFactor?: number;
  /** Mitigation: the rate of occurrence once the control is in place. */
  aro?: number;
  /** Transfer: the part of each loss the organization still pays, such as an insurance excess. */
  retainedPerIncident?: number;
  /** True when this option ends the non-compliance. Accepting never does; avoiding always does. */
  fixesCompliance?: boolean;
}

export interface Appetite {
  /** The largest expected yearly loss the organization will carry for one risk. */
  maxAle: number;
  /** The largest single loss the organization is willing to absorb itself. */
  maxSingleLoss: number;
}

export type AppetiteBreach = "ale-over" | "single-loss-over" | "non-compliant";

export interface Outcome {
  treatment: Treatment;
  residualSle: number;
  residualAle: number;
  annualCost: number;
  /** annualCost + residualAle. */
  totalAnnual: number;
  breaches: AppetiteBreach[];
  withinAppetite: boolean;
}

export function evaluate(risk: Risk, option: TreatmentOption, appetite: Appetite): Outcome {
  const inherentSle = sle(risk.assetValue, risk.exposureFactor);
  let residualSle = inherentSle;
  let residualAro = risk.aro;

  if (option.treatment === "avoid") {
    residualSle = 0;
    residualAro = 0;
  } else if (option.treatment === "mitigate") {
    residualSle = sle(risk.assetValue, option.exposureFactor ?? risk.exposureFactor);
    residualAro = option.aro ?? risk.aro;
  } else if (option.treatment === "transfer") {
    residualSle = Math.min(inherentSle, option.retainedPerIncident ?? 0);
  }

  const residualAle = ale(residualSle, residualAro);
  const endsNonCompliance = option.treatment === "avoid" || (option.treatment !== "accept" && option.fixesCompliance === true);
  const stillNonCompliant = risk.nonCompliant === true && !endsNonCompliance;
  const breaches: AppetiteBreach[] = [];
  if (residualAle > appetite.maxAle) breaches.push("ale-over");
  if (residualSle > appetite.maxSingleLoss) breaches.push("single-loss-over");
  if (stillNonCompliant) breaches.push("non-compliant");

  return {
    treatment: option.treatment,
    residualSle,
    residualAle,
    annualCost: option.annualCost,
    totalAnnual: option.annualCost + residualAle,
    breaches,
    withinAppetite: breaches.length === 0,
  };
}

export type Verdict = "best" | "costlier" | "outside-appetite";

export interface Comparison {
  outcomes: Outcome[];
  /** The acceptable option with the lowest total yearly cost, or null when nothing is inside the appetite. */
  best: Treatment | null;
}

export function compare(risk: Risk, options: readonly TreatmentOption[], appetite: Appetite): Comparison {
  const outcomes = options.map((o) => evaluate(risk, o, appetite));
  const acceptable = outcomes.filter((o) => o.withinAppetite);
  const best = acceptable.length === 0 ? null : acceptable.reduce((a, b) => (b.totalAnnual < a.totalAnnual ? b : a)).treatment;
  return { outcomes, best };
}

export function verdict(outcome: Outcome, best: Treatment | null): Verdict {
  if (!outcome.withinAppetite) return "outside-appetite";
  return outcome.treatment === best ? "best" : "costlier";
}
