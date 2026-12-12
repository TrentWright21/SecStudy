/**
 * Checks for a vendor registry, used by the Day 47 exercise. Pure functions.
 * The rules are one fictional company's third-party policy, not a standard: how often a vendor is
 * reassessed depends on how critical it is, vendors holding confidential data need a current
 * independent attestation and a right-to-audit clause, confidential data stays in the home
 * jurisdiction, and repeated service-level misses are escalated.
 */
import { monthsBetween } from "@/lib/dates/months";

export type Tier = "critical" | "important" | "low";
export type DataHeld = "none" | "internal" | "confidential";
export type Region = "home" | "abroad" | "unknown";

export interface Vendor {
  id: string;
  name: string;
  service: string;
  tier: Tier;
  data: DataHeld;
  /** Month of the last security assessment, "YYYY-MM". Undefined when never assessed. */
  lastAssessed?: string;
  /** Last month covered by a current independent attestation or certification, "YYYY-MM". Undefined when none is held. */
  attestationTo?: string;
  rightToAudit: boolean;
  /** Measured availability for each of the last six months, in percent. Undefined when no service level was agreed. */
  monthlyAvailability?: number[];
  /** The availability promised in the SLA, in percent. */
  slaTarget?: number;
  region: Region;
}

export interface VendorPolicy {
  /** Longest gap allowed between assessments, by tier. Null means no assessment is required. */
  assessEveryMonths: Record<Tier, number | null>;
  /** This many missed months in the reporting window triggers escalation. */
  slaMissLimit: number;
}

export const DEFAULT_POLICY: VendorPolicy = { assessEveryMonths: { critical: 12, important: 24, low: null }, slaMissLimit: 3 };

export type VendorIssue = "never-assessed" | "assessment-overdue" | "no-attestation" | "attestation-expired" | "no-right-to-audit" | "sla-repeated-miss" | "data-outside-jurisdiction";

export interface VendorFinding {
  id: string;
  issue: VendorIssue;
}

/** Availability in percent for a period, from minutes of downtime. */
export function availability(downMinutes: number, totalMinutes: number): number {
  if (totalMinutes <= 0 || downMinutes < 0 || downMinutes > totalMinutes) throw new RangeError("downtime must be between zero and the length of the period");
  return ((totalMinutes - downMinutes) / totalMinutes) * 100;
}

/** How many months fell below the agreed service level. Zero when no service level was agreed. */
export function slaMisses(v: Pick<Vendor, "monthlyAvailability" | "slaTarget">): number {
  if (!v.monthlyAvailability || v.slaTarget === undefined) return 0;
  const target = v.slaTarget;
  return v.monthlyAvailability.filter((m) => m < target).length;
}

export function auditRegistry(vendors: readonly Vendor[], today: string, policy: VendorPolicy = DEFAULT_POLICY): VendorFinding[] {
  const out: VendorFinding[] = [];
  for (const v of vendors) {
    const add = (issue: VendorIssue) => out.push({ id: v.id, issue });
    const sensitive = v.data === "confidential";

    const limit = policy.assessEveryMonths[v.tier];
    if (limit !== null) {
      if (!v.lastAssessed) add("never-assessed");
      else if (monthsBetween(v.lastAssessed, today) > limit) add("assessment-overdue");
    }

    if (sensitive) {
      if (!v.attestationTo) add("no-attestation");
      else if (monthsBetween(v.attestationTo, today) > 0) add("attestation-expired");
    }

    if ((sensitive || v.tier === "critical") && !v.rightToAudit) add("no-right-to-audit");
    if (slaMisses(v) >= policy.slaMissLimit) add("sla-repeated-miss");
    if (sensitive && v.region !== "home") add("data-outside-jurisdiction");
  }
  return out;
}
