/**
 * Three reference models for describing an intrusion, as data plus a few pure helpers.
 *
 * - The Cyber Kill Chain (Lockheed Martin): seven steps the adversary must complete in order.
 * - MITRE ATT&CK: tactics (the adversary's goal at a point in time) and the techniques that achieve them.
 *   The tactic list below is the Enterprise list as published for ATT&CK v20.1; it changes between versions.
 * - The Diamond Model of Intrusion Analysis: every event links an adversary, a capability,
 *   infrastructure and a victim, and an analyst pivots from a known element to an unknown one.
 *
 * There is no official mapping between Kill Chain steps and ATT&CK tactics, so each event carries both labels.
 */

export const KILL_CHAIN = ["Reconnaissance", "Weaponization", "Delivery", "Exploitation", "Installation", "Command and Control", "Actions on Objectives"] as const;
export type KillChainPhase = (typeof KILL_CHAIN)[number];

export interface Tactic {
  id: string;
  name: string;
  /** What the adversary is trying to do, in ATT&CK's own framing. */
  goal: string;
}

export const ATTACK_TACTICS = [
  { id: "TA0043", name: "Reconnaissance", goal: "gather information they can use to plan future operations" },
  { id: "TA0042", name: "Resource Development", goal: "establish resources they can use to support operations" },
  { id: "TA0001", name: "Initial Access", goal: "get into your network" },
  { id: "TA0002", name: "Execution", goal: "run malicious code or instructions on a system" },
  { id: "TA0003", name: "Persistence", goal: "maintain their foothold" },
  { id: "TA0004", name: "Privilege Escalation", goal: "gain higher-level permissions" },
  { id: "TA0005", name: "Stealth", goal: "hide and conceal their actions, appearing as normal behavior" },
  { id: "TA0112", name: "Defense Impairment", goal: "break security mechanisms and tooling so defenders cannot see or trust what is happening" },
  { id: "TA0006", name: "Credential Access", goal: "steal account names and passwords" },
  { id: "TA0007", name: "Discovery", goal: "figure out your environment" },
  { id: "TA0008", name: "Lateral Movement", goal: "move through your environment" },
  { id: "TA0009", name: "Collection", goal: "gather data of interest to their goal" },
  { id: "TA0011", name: "Command and Control", goal: "communicate with compromised systems to control them" },
  { id: "TA0010", name: "Exfiltration", goal: "steal data" },
  { id: "TA0040", name: "Impact", goal: "manipulate, interrupt, or destroy your systems and data" },
] as const satisfies readonly Tactic[];
export type TacticName = (typeof ATTACK_TACTICS)[number]["name"];

export const DIAMOND_FEATURES = ["adversary", "capability", "infrastructure", "victim"] as const;
export type DiamondFeature = (typeof DIAMOND_FEATURES)[number];

export interface IntrusionEvent {
  id: string;
  /** ISO date and time, used only for ordering. */
  when: string;
  text: string;
  phase: KillChainPhase;
  tactic: TacticName;
  /** True if the defenders noticed this event when it happened. */
  detected: boolean;
  /** The Diamond Model's four core features, where known. */
  adversary?: string;
  capability?: string;
  infrastructure?: string;
  victim?: string;
}

export function phaseIndex(phase: KillChainPhase): number {
  return KILL_CHAIN.indexOf(phase);
}

/** Events sorted by time, earliest first. Does not modify the input. */
export function timeline(events: IntrusionEvent[]): IntrusionEvent[] {
  return [...events].sort((a, b) => a.when.localeCompare(b.when));
}

/** True when, read in time order, the Kill Chain step never goes backwards. */
export function inChainOrder(events: IntrusionEvent[]): boolean {
  const ordered = timeline(events);
  return ordered.every((e, i) => i === 0 || phaseIndex(e.phase) >= phaseIndex(ordered[i - 1].phase));
}

/** Which Kill Chain steps the evidence covers, and which have no evidence yet. */
export function coverage(events: IntrusionEvent[]): { seen: KillChainPhase[]; missing: KillChainPhase[] } {
  const present = new Set(events.map((e) => e.phase));
  return { seen: KILL_CHAIN.filter((p) => present.has(p)), missing: KILL_CHAIN.filter((p) => !present.has(p)) };
}

export interface Detection {
  event: IntrusionEvent;
  /** 1-based position of the detected event's step in the chain. */
  step: number;
  /** Earlier steps the adversary completed without being noticed. */
  stepsUnseen: number;
  /** Events that happened before the first detection. */
  eventsUnseen: number;
}

/** The earliest event the defenders noticed, or null if nothing was detected. */
export function firstDetection(events: IntrusionEvent[]): Detection | null {
  const ordered = timeline(events);
  const at = ordered.findIndex((e) => e.detected);
  if (at < 0) return null;
  const event = ordered[at];
  return { event, step: phaseIndex(event.phase) + 1, stepsUnseen: phaseIndex(event.phase), eventsUnseen: at };
}

/** Analytic pivoting: every event that shares one known feature value. */
export function pivot(events: IntrusionEvent[], feature: DiamondFeature, value: string): IntrusionEvent[] {
  return timeline(events.filter((e) => e[feature] === value));
}

/** The distinct values of another feature across the events a pivot returns. */
export function reveals(events: IntrusionEvent[], feature: DiamondFeature, value: string, other: DiamondFeature): string[] {
  const found = pivot(events, feature, value)
    .map((e) => e[other])
    .filter((v): v is string => typeof v === "string");
  return [...new Set(found)];
}
