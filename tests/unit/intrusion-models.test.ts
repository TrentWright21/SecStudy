import { describe, expect, it } from "vitest";
import { ATTACK_TACTICS, KILL_CHAIN, coverage, firstDetection, inChainOrder, phaseIndex, pivot, reveals, timeline, type IntrusionEvent } from "@/lib/intrusion/models";
import { ALL_RECORDS, C2, CLERK_LAPTOP, EVENTS, FILE_SERVER, MAIL_DOMAIN, RAT, REGISTRANT, SECOND_LAPTOP, UNDISCOVERED } from "@/lib/intrusion/scenario";

const ev = (id: string, when: string, phase: IntrusionEvent["phase"], detected = false): IntrusionEvent => ({ id, when, text: id, phase, tactic: "Execution", detected });

describe("reference models", () => {
  it("has the seven Kill Chain steps in order", () => {
    expect(KILL_CHAIN).toHaveLength(7);
    expect(KILL_CHAIN[0]).toBe("Reconnaissance");
    expect(KILL_CHAIN[6]).toBe("Actions on Objectives");
    expect(phaseIndex("Delivery")).toBe(2);
  });

  it("lists fifteen ATT&CK enterprise tactics with unique ids and names", () => {
    expect(ATTACK_TACTICS).toHaveLength(15);
    expect(new Set(ATTACK_TACTICS.map((t) => t.id)).size).toBe(15);
    expect(new Set(ATTACK_TACTICS.map((t) => t.name)).size).toBe(15);
    expect(ATTACK_TACTICS[0]).toMatchObject({ id: "TA0043", name: "Reconnaissance" });
    expect(ATTACK_TACTICS[14]).toMatchObject({ id: "TA0040", name: "Impact" });
  });
});

describe("timeline and chain order", () => {
  it("sorts by time without changing the input", () => {
    const events = [ev("b", "2026-01-02T00:00", "Delivery"), ev("a", "2026-01-01T00:00", "Reconnaissance")];
    expect(timeline(events).map((e) => e.id)).toEqual(["a", "b"]);
    expect(events.map((e) => e.id)).toEqual(["b", "a"]);
  });

  it("accepts steps that repeat or advance and rejects a step that goes backwards", () => {
    expect(inChainOrder([ev("a", "1", "Delivery"), ev("b", "2", "Delivery"), ev("c", "3", "Installation")])).toBe(true);
    expect(inChainOrder([ev("a", "1", "Installation"), ev("b", "2", "Delivery")])).toBe(false);
    expect(inChainOrder([])).toBe(true);
  });
});

describe("coverage", () => {
  it("reports the steps with and without evidence, in chain order", () => {
    const c = coverage([ev("x", "2", "Command and Control"), ev("y", "1", "Delivery")]);
    expect(c.seen).toEqual(["Delivery", "Command and Control"]);
    expect(c.missing).toEqual(["Reconnaissance", "Weaponization", "Exploitation", "Installation", "Actions on Objectives"]);
  });
});

describe("firstDetection", () => {
  it("returns null when nothing was detected", () => {
    expect(firstDetection([ev("a", "1", "Delivery")])).toBeNull();
  });

  it("finds the earliest detected event and counts what went unseen before it", () => {
    const d = firstDetection([ev("late", "5", "Actions on Objectives", true), ev("c2", "3", "Command and Control", true), ev("mail", "1", "Delivery"), ev("run", "2", "Exploitation")]);
    expect(d?.event.id).toBe("c2");
    expect(d?.step).toBe(6);
    expect(d?.stepsUnseen).toBe(5);
    expect(d?.eventsUnseen).toBe(2);
  });
});

describe("the Northgate scenario", () => {
  it("runs through all seven steps in order", () => {
    expect(inChainOrder(EVENTS)).toBe(true);
    expect(coverage(EVENTS).missing).toEqual([]);
  });

  it("uses only tactics from the ATT&CK list", () => {
    const names = new Set<string>(ATTACK_TACTICS.map((t) => t.name));
    for (const e of ALL_RECORDS) expect(names.has(e.tactic)).toBe(true);
  });

  it("was first detected at the last step, after six steps and nine events went unseen", () => {
    const d = firstDetection(EVENTS);
    expect(d?.event.id).toBe("exfiltration");
    expect(d?.step).toBe(7);
    expect(d?.stepsUnseen).toBe(6);
    expect(d?.eventsUnseen).toBe(9);
  });

  it("has unique event ids", () => {
    expect(new Set(ALL_RECORDS.map((e) => e.id)).size).toBe(ALL_RECORDS.length);
  });
});

describe("pivoting", () => {
  it("finds every event that shares the command and control server, including a second laptop", () => {
    expect(pivot(ALL_RECORDS, "infrastructure", C2).map((e) => e.id)).toEqual(["c2", "second-c2", "exfiltration"]);
    expect(reveals(ALL_RECORDS, "infrastructure", C2, "victim")).toEqual([CLERK_LAPTOP, SECOND_LAPTOP, FILE_SERVER]);
  });

  it("finds both laptops from the tool's file hash", () => {
    expect(reveals(ALL_RECORDS, "capability", RAT, "victim")).toEqual([CLERK_LAPTOP, SECOND_LAPTOP]);
  });

  it("links the sending domain to its registrant", () => {
    expect(reveals(EVENTS, "infrastructure", MAIL_DOMAIN, "adversary")).toEqual([]);
    expect(reveals(ALL_RECORDS, "infrastructure", MAIL_DOMAIN, "adversary")).toEqual([REGISTRANT]);
  });

  it("finds nothing new without the undiscovered records", () => {
    expect(reveals(EVENTS, "capability", RAT, "victim")).toEqual([CLERK_LAPTOP]);
    expect(UNDISCOVERED.every((e) => !EVENTS.includes(e))).toBe(true);
  });

  it("returns an empty list for a value nothing shares", () => {
    expect(pivot(ALL_RECORDS, "victim", "Nobody")).toEqual([]);
  });
});
