/**
 * Remediation priority for the Day 36 lab.
 *
 * This is a TEACHING MODEL, not a standard. It exists to show that technical
 * severity (CVSS) is one input among several. Real programs set their own
 * rules; published decision models include CISA's SSVC and FIRST's EPSS.
 *
 * Points:
 *   severity band (CVSS v3.1): None 0, Low 1, Medium 2, High 3, Critical 4
 *   exploited in the wild (for example, listed in CISA KEV): +3
 *   exposure: internet +2, internal +1, isolated +0
 *   asset criticality: high +2, medium +1, low +0
 *   effective compensating control already in place: -2
 *
 * Tiers: 8 or more = fix now; 5 to 7 = next patch cycle; 4 or less = scheduled.
 */
import { severity } from "@/lib/cvss/cvss31";

export type Exposure = "internet" | "internal" | "isolated";
export type Criticality = "high" | "medium" | "low";
export type Tier = "now" | "cycle" | "scheduled";

export interface PriorityInput {
  cvss: number;
  knownExploited: boolean;
  exposure: Exposure;
  criticality: Criticality;
  compensatingControl: boolean;
}

export interface PriorityResult {
  points: number;
  tier: Tier;
  parts: { label: string; points: number }[];
}

const SEVERITY_POINTS = { None: 0, Low: 1, Medium: 2, High: 3, Critical: 4 } as const;
const EXPOSURE_POINTS: Record<Exposure, number> = { internet: 2, internal: 1, isolated: 0 };
const EXPOSURE_LABEL: Record<Exposure, string> = { internet: "internet-facing", internal: "internal only", isolated: "isolated" };
const CRITICALITY_POINTS: Record<Criticality, number> = { high: 2, medium: 1, low: 0 };

export function tierFor(points: number): Tier {
  return points >= 8 ? "now" : points >= 5 ? "cycle" : "scheduled";
}

export function prioritize(f: PriorityInput): PriorityResult {
  if (!Number.isFinite(f.cvss) || f.cvss < 0 || f.cvss > 10) throw new RangeError("CVSS score must be between 0 and 10");
  const band = severity(f.cvss);
  const parts = [
    { label: `${band} severity`, points: SEVERITY_POINTS[band] },
    { label: f.knownExploited ? "exploited in the wild" : "no known exploitation", points: f.knownExploited ? 3 : 0 },
    { label: EXPOSURE_LABEL[f.exposure], points: EXPOSURE_POINTS[f.exposure] },
    { label: `${f.criticality} asset value`, points: CRITICALITY_POINTS[f.criticality] },
  ];
  if (f.compensatingControl) parts.push({ label: "compensating control", points: -2 });
  const points = parts.reduce((n, p) => n + p.points, 0);
  return { points, tier: tierFor(points), parts };
}
