/**
 * Outcome model for the Day 42 ransomware decision lab. Pure function.
 * The six decisions follow the CISA #StopRansomware response checklist and NIST SP 800-61 Rev. 3
 * (containment and eradication RS.MI, recovery RC.RP, notification RS.CO, improvement ID.IM).
 * The counts describe one invented scenario. They are not statistics about real incidents.
 */
export const OPTIONS = {
  containment: ["isolate", "power-off", "watch"],
  evidence: ["sample", "none"],
  demand: ["escalate", "pay-quietly", "staff-reply"],
  recovery: ["eradicate-then-restore", "restore-now"],
  notification: ["per-plan", "after-investigation", "publish-now"],
  review: ["blameless", "blame", "skip"],
} as const;

export type DecisionKey = keyof typeof OPTIONS;
export type Decisions = { [K in DecisionKey]: (typeof OPTIONS)[K][number] };

export type Issue =
  | "spread"
  | "memory-lost"
  | "no-evidence"
  | "cause-unknown"
  | "cause-not-removed"
  | "second-attack"
  | "unauthorized-payment"
  | "unauthorized-contact"
  | "deadline-missed"
  | "unverified-statements"
  | "blame"
  | "nothing-learned";

export interface Outcome {
  machinesEncrypted: number;
  evidence: "memory and disk" | "disk only" | "none";
  entryPointFound: boolean;
  entryPointClosed: boolean;
  secondAttack: boolean;
  ransomPaid: boolean;
  deadlineMet: boolean;
  /** Tracked improvement actions that come out of the review. */
  improvements: number;
  issues: Issue[];
}

/** Machines already encrypted when the incident is declared. */
export const ENCRYPTED_AT_START = 4;
/** Machines encrypted if the affected systems stay connected while the team investigates. */
export const ENCRYPTED_IF_LEFT_CONNECTED = 19;

/** The response the lesson teaches. */
export const SOUND: Decisions = {
  containment: "isolate",
  evidence: "sample",
  demand: "escalate",
  recovery: "eradicate-then-restore",
  notification: "per-plan",
  review: "blameless",
};

export function assess(d: Decisions): Outcome {
  const issues: Issue[] = [];

  // Containment: leaving the machines connected lets the encryption spread.
  const machinesEncrypted = d.containment === "watch" ? ENCRYPTED_IF_LEFT_CONNECTED : ENCRYPTED_AT_START;
  if (d.containment === "watch") issues.push("spread");

  // Evidence: memory survives only on a machine that was never powered off, and only if someone captures it.
  const evidence: Outcome["evidence"] = d.evidence === "none" ? "none" : d.containment === "power-off" ? "disk only" : "memory and disk";
  if (evidence === "none") issues.push("no-evidence");
  if (evidence === "disk only") issues.push("memory-lost");

  // You cannot close a hole you never found, and finding it is not the same as closing it.
  const entryPointFound = evidence !== "none";
  if (!entryPointFound) issues.push("cause-unknown");
  if (d.recovery === "restore-now") issues.push("cause-not-removed");
  const entryPointClosed = entryPointFound && d.recovery === "eradicate-then-restore";
  const secondAttack = !entryPointClosed;
  if (secondAttack) issues.push("second-attack");

  // The demand: who decides, and who talks to the attacker.
  const ransomPaid = d.demand === "pay-quietly";
  if (d.demand === "pay-quietly") issues.push("unauthorized-payment");
  if (d.demand === "staff-reply") issues.push("unauthorized-contact");

  // Notification.
  const deadlineMet = d.notification === "per-plan";
  if (d.notification === "after-investigation") issues.push("deadline-missed");
  if (d.notification === "publish-now") issues.push("unverified-statements", "deadline-missed");

  // Review: a blameless review always improves the response process; it can only fix the cause if the cause is known.
  let improvements = 0;
  if (d.review === "blameless") improvements = entryPointFound ? 3 : 1;
  if (d.review === "blame") issues.push("blame");
  if (d.review === "skip") issues.push("nothing-learned");

  return { machinesEncrypted, evidence, entryPointFound, entryPointClosed, secondAttack, ransomPaid, deadlineMet, improvements, issues };
}
