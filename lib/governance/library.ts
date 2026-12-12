/**
 * Checks for a governance document library, used by the Day 45 exercise. Pure functions.
 * The rules follow the usual hierarchy: policy states intent and is approved by senior management;
 * standards are compulsory and support a policy; procedures carry out a policy or standard;
 * guidelines advise (NIST SP 800-12 Rev. 1, chapter 5). Every document needs an owner and regular review.
 */
export type DocType = "policy" | "standard" | "procedure" | "guideline";
export type Approver = "executive" | "department-head" | "team-lead";

export interface GovDoc {
  id: string;
  title: string;
  type: DocType;
  /** The accountable role. */
  owner?: string;
  approvedBy?: Approver;
  /** Month of the last review, "YYYY-MM". */
  lastReviewed: string;
  /** The id of the document this one supports. Policies have none. */
  supports?: string;
  /** True when the wording is "must" or "shall"; false for "should" or "may". */
  mandatory: boolean;
}

export type LibraryIssue = "no-owner" | "not-approved" | "policy-approved-too-low" | "review-overdue" | "orphan" | "wrong-parent" | "optional-rule" | "mandatory-guideline";

export interface LibraryFinding {
  id: string;
  issue: LibraryIssue;
}

/** Whole months from one "YYYY-MM" to another. */
export function monthsBetween(from: string, to: string): number {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  return (ty - fy) * 12 + (tm - fm);
}

/** Document types that each type is allowed to support. */
const ALLOWED_PARENT: Record<DocType, DocType[]> = {
  policy: [],
  standard: ["policy"],
  procedure: ["policy", "standard"],
  guideline: ["policy", "standard"],
};

export function auditLibrary(docs: readonly GovDoc[], today: string, maxAgeMonths = 12): LibraryFinding[] {
  const byId = new Map(docs.map((d) => [d.id, d]));
  const out: LibraryFinding[] = [];
  for (const d of docs) {
    const add = (issue: LibraryIssue) => out.push({ id: d.id, issue });

    if (!d.owner || d.owner.trim() === "") add("no-owner");
    if (!d.approvedBy) add("not-approved");
    else if (d.type === "policy" && d.approvedBy !== "executive") add("policy-approved-too-low");
    if (monthsBetween(d.lastReviewed, today) > maxAgeMonths) add("review-overdue");

    // Standards and procedures exist to carry something out. Guidelines may stand alone.
    const parent = d.supports ? byId.get(d.supports) : undefined;
    if (d.type === "standard" || d.type === "procedure") {
      if (!parent) add("orphan");
      else if (!ALLOWED_PARENT[d.type].includes(parent.type)) add("wrong-parent");
    } else if (d.type === "guideline" && d.supports) {
      if (!parent) add("orphan");
      else if (!ALLOWED_PARENT.guideline.includes(parent.type)) add("wrong-parent");
    }

    if ((d.type === "policy" || d.type === "standard") && !d.mandatory) add("optional-rule");
    if (d.type === "guideline" && d.mandatory) add("mandatory-guideline");
  }
  return out;
}
