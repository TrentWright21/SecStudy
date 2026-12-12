/**
 * Desired state reconciliation with guardrails, for the Day 40 lab. Pure functions.
 * `plan` compares the state you want with the state you have and lists the changes needed.
 * `applyGuardrails` decides which of those changes an automated run may actually make.
 */
export type State = Record<string, string>;

export interface Change {
  key: string;
  action: "create" | "update" | "delete";
  from?: string;
  to?: string;
}

/** Changes needed to turn `actual` into `desired`, sorted by key so that runs are repeatable. */
export function plan(desired: State, actual: State): Change[] {
  const out: Change[] = [];
  for (const key of Object.keys(desired)) {
    if (!(key in actual)) out.push({ key, action: "create", to: desired[key] });
    else if (actual[key] !== desired[key]) out.push({ key, action: "update", from: actual[key], to: desired[key] });
  }
  for (const key of Object.keys(actual)) if (!(key in desired)) out.push({ key, action: "delete", from: actual[key] });
  return out.sort((a, b) => a.key.localeCompare(b.key));
}

export interface Guardrails {
  /** Keys the automation must never change, whatever the input says. */
  protectedKeys?: readonly string[];
  /** Halt the whole run if it would delete more than this many items. */
  maxDeletes?: number;
  /** Hold every change for a person to approve. */
  approveEverything?: boolean;
}

export interface RunResult {
  /** Changes made automatically. */
  applied: Change[];
  /** Changes refused because the key is protected. */
  skipped: Change[];
  /** Changes waiting for a person. */
  pending: Change[];
  /** True when the change limit stopped the run; nothing is applied. */
  halted: boolean;
}

export function applyGuardrails(changes: readonly Change[], g: Guardrails = {}): RunResult {
  if (g.maxDeletes !== undefined && !(g.maxDeletes >= 0)) throw new RangeError("maxDeletes must be zero or more");
  const protectedKeys = new Set(g.protectedKeys ?? []);
  const skipped = changes.filter((c) => protectedKeys.has(c.key));
  const rest = changes.filter((c) => !protectedKeys.has(c.key));
  const deletes = rest.filter((c) => c.action === "delete").length;
  if (g.maxDeletes !== undefined && deletes > g.maxDeletes) return { applied: [], skipped, pending: [], halted: true };
  if (g.approveEverything) return { applied: [], skipped, pending: rest, halted: false };
  return { applied: rest, skipped, pending: [], halted: false };
}
