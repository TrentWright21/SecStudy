/**
 * A minimal rule-based packet filter for the Day 33 lab.
 * Rules are checked top to bottom; the first match decides. If nothing
 * matches, the packet is dropped (implicit deny).
 */
export type Action = "allow" | "deny";

export interface Rule {
  id: string;
  action: Action;
  /** A named network object, or "any". */
  src: string;
  dst: string;
  port: number | "any";
}

export interface Packet {
  src: string;
  dst: string;
  port: number;
}

export interface Verdict {
  action: Action;
  /** The id of the rule that matched, or null for the implicit deny. */
  ruleId: string | null;
}

export function matches(rule: Rule, p: Packet): boolean {
  return (rule.src === "any" || rule.src === p.src) && (rule.dst === "any" || rule.dst === p.dst) && (rule.port === "any" || rule.port === p.port);
}

export function evaluate(rules: readonly Rule[], p: Packet): Verdict {
  for (const r of rules) {
    if (matches(r, p)) return { action: r.action, ruleId: r.id };
  }
  return { action: "deny", ruleId: null };
}
