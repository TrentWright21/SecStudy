import { describe, expect, it } from "vitest";
import { PbqSchema, type FirewallPart, type FirewallRule, type FormPart, type MatchPart, type OrderPart, type Pbq, type SelectPart } from "@/lib/pbq/schema";
import { expectedRanks, initialOrder, initialResponse, isAnswered, parseAmount, positionsRight, sanitizeResponse } from "@/lib/pbq/response";
import { firewallUnits, formatPoints, pctOf, scorePart, scorePbq } from "@/lib/pbq/score";
import { canPairAll, pbqProblems } from "@/lib/pbq/integrity";

const base = { hint: "Think about what each one is for.", explanation: "Each item belongs where its purpose matches the description given." };

const pairing: MatchPart = {
  ...base,
  id: "pair",
  kind: "match",
  prompt: "Match each tool to the job it does.",
  points: 4,
  reuse: false,
  options: [
    { id: "siem", label: "SIEM" },
    { id: "dlp", label: "DLP" },
    { id: "edr", label: "EDR" },
    { id: "waf", label: "WAF" },
    { id: "nac", label: "NAC" },
  ],
  slots: [
    { id: "s-web", label: "Filter attacks on a web application", accept: ["waf"], why: "A WAF inspects HTTP requests to a web application." },
    { id: "s-logs", label: "Correlate logs from many systems", accept: ["siem"], why: "A SIEM collects and correlates logs." },
    { id: "s-host", label: "Detect and respond on a laptop", accept: ["edr"], why: "EDR watches and responds on endpoints." },
    { id: "s-data", label: "Stop card numbers leaving by email", accept: ["dlp"], why: "DLP inspects content leaving the organization." },
  ],
};

const sorting: MatchPart = {
  ...base,
  id: "sort",
  kind: "match",
  prompt: "Sort each control into its category.",
  points: 3,
  reuse: true,
  options: [
    { id: "technical", label: "Technical" },
    { id: "physical", label: "Physical" },
  ],
  slots: [
    { id: "fence", label: "Fence", accept: ["physical"], why: "A fence is a physical barrier." },
    { id: "acl", label: "Access control list", accept: ["technical"], why: "An ACL is enforced by the system." },
    { id: "badge", label: "Badge reader on a door", accept: ["physical", "technical"], why: "It is a door control built on technology; either reading is defensible." },
  ],
};

const sequence: OrderPart = {
  ...base,
  id: "seq",
  kind: "order",
  prompt: "Put the response steps in order.",
  points: 5,
  items: [
    { id: "detect", text: "Confirm the alert", rank: 1, why: "Nothing else starts until the event is confirmed." },
    { id: "contain", text: "Isolate the host", rank: 2, why: "Containment limits the spread first." },
    { id: "wipe", text: "Remove the malware", rank: 3, why: "Eradication follows containment." },
    { id: "patch", text: "Close the hole it used", rank: 3, why: "Also eradication; either order with removal works." },
    { id: "restore", text: "Return the host to service", rank: 4, why: "Recovery follows eradication." },
  ],
};

const picking: SelectPart = {
  ...base,
  id: "pick",
  kind: "select",
  display: "list",
  prompt: "Select every action that fixes the problem.",
  points: 4,
  items: [
    { id: "a", text: "Disable the account", correct: true, why: "The account is compromised." },
    { id: "b", text: "Reboot the switch", correct: false, why: "The switch is not involved." },
    { id: "c", text: "Reset the password", correct: true, why: "The password is known to the attacker." },
    { id: "d", text: "Buy a new firewall", correct: false, why: "Nothing passed the firewall." },
  ],
};

const fields: FormPart = {
  ...base,
  id: "form",
  kind: "form",
  prompt: "Work out the loss figures.",
  points: 3,
  fields: [
    { id: "sle", label: "Single loss expectancy", type: "number", answer: 12_500, tolerance: 0, prefix: "$", why: "Asset value 50,000 times exposure factor 0.25." },
    { id: "ale", label: "Annualized loss expectancy", type: "number", answer: 6250, tolerance: 0.5, prefix: "$", why: "SLE 12,500 times ARO 0.5." },
    {
      id: "choice",
      label: "Is a 9,000 a year control worth it on cost alone?",
      type: "choice",
      options: [
        { id: "yes", label: "Yes" },
        { id: "no", label: "No" },
      ],
      accept: ["no"],
      why: "It costs more than the loss it prevents.",
    },
  ],
};

const rule = (id: string, action: "allow" | "deny", src: string, dst: string, port: number | "any"): FirewallRule => ({ id, action, src, dst, port });

const firewall: FirewallPart = {
  ...base,
  id: "fw",
  kind: "firewall",
  prompt: "Change the rules so they meet every requirement.",
  points: 6,
  objects: [
    { id: "internet", label: "Internet" },
    { id: "web", label: "Web server" },
    { id: "db", label: "Database server" },
    { id: "admin", label: "Admin workstation" },
  ],
  ports: [
    { port: 443, label: "HTTPS" },
    { port: 22, label: "SSH" },
    { port: 5432, label: "Database" },
  ],
  maxRules: 5,
  initial: [rule("r1", "allow", "any", "web", "any"), rule("r2", "allow", "web", "db", 5432)],
  tests: [
    { id: "t-https", label: "The internet can reach the web server on HTTPS", src: "internet", dst: "web", port: 443, expect: "allow", why: "The site must be reachable." },
    { id: "t-ssh", label: "The internet cannot reach the web server on SSH", src: "internet", dst: "web", port: 22, expect: "deny", why: "Management must not be exposed." },
    { id: "t-admin", label: "The admin workstation can reach the web server on SSH", src: "admin", dst: "web", port: 22, expect: "allow", why: "Administrators still need access." },
    { id: "t-db", label: "The web server can reach the database", src: "web", dst: "db", port: 5432, expect: "allow", why: "The application needs its data." },
    { id: "t-db-net", label: "The internet cannot reach the database", src: "internet", dst: "db", port: 5432, expect: "deny", why: "The database is internal only." },
  ],
  solution: [rule("s1", "allow", "admin", "web", 22), rule("s2", "allow", "any", "web", 443), rule("s3", "allow", "web", "db", 5432)],
};

const pbq: Pbq = {
  id: "pbq-4-901",
  examVersion: "SY0-801",
  title: "Engine fixture",
  format: "firewall",
  objectiveIds: ["4.1", "3.2"],
  difficulty: "intermediate",
  estimatedMinutes: 8,
  scenario: "A fictional company asks for several small tasks so that every kind of part can be exercised by the tests.",
  parts: [pairing, sequence, picking, firewall],
  solution: ["Match each tool to its purpose first.", "Then order the steps and fix the rules."],
  lessonIds: ["les-4-1-endpoint-network-defenses"],
  sourceIds: ["comptia-objectives"],
  status: "authored",
};

describe("PBQ schema", () => {
  it("accepts the fixture", () => {
    expect(PbqSchema.safeParse(pbq).success).toBe(true);
    expect(pbqProblems(pbq)).toEqual([]);
  });

  it("rejects a part without a hint or with no points", () => {
    expect(PbqSchema.safeParse({ ...pbq, parts: [{ ...pairing, hint: "" }] }).success).toBe(false);
    expect(PbqSchema.safeParse({ ...pbq, parts: [{ ...pairing, points: 0 }] }).success).toBe(false);
  });
});

describe("matching", () => {
  it("gives credit per slot and accepts every listed answer", () => {
    const all = scorePart("x", pairing, { kind: "match", map: { "s-web": "waf", "s-logs": "siem", "s-host": "edr", "s-data": "dlp" } });
    expect(all.fraction).toBe(1);
    expect(all.earned).toBe(4);
    const half = scorePart("x", pairing, { kind: "match", map: { "s-web": "waf", "s-logs": "edr", "s-host": "siem", "s-data": "dlp" } });
    expect(half.fraction).toBe(0.5);
    expect(half.earned).toBe(2);
    expect(half.units).toEqual([
      { id: "s-web", ok: true },
      { id: "s-logs", ok: false },
      { id: "s-host", ok: false },
      { id: "s-data", ok: true },
    ]);
    // Two end states are valid for the badge reader.
    for (const badge of ["physical", "technical"]) {
      expect(scorePart("x", sorting, { kind: "match", map: { fence: "physical", acl: "technical", badge } }).fraction).toBe(1);
    }
  });

  it("gives nothing for an empty part and counts an empty slot as wrong", () => {
    const empty = scorePart("x", pairing, { kind: "match", map: {} });
    expect(empty.answered).toBe(false);
    expect(empty.earned).toBe(0);
    expect(scorePart("x", pairing, { kind: "match", map: { "s-web": "waf" } }).fraction).toBe(0.25);
    expect(scorePart("x", pairing, undefined).earned).toBe(0);
  });

  it("drops unknown ids and, when options cannot repeat, a second use of an option", () => {
    expect(sanitizeResponse(pairing, { kind: "match", map: { "s-web": "waf", "s-logs": "waf", nope: "siem", "s-host": "ghost" } })).toEqual({ kind: "match", map: { "s-web": "waf" } });
    expect(sanitizeResponse(sorting, { kind: "match", map: { fence: "physical", acl: "physical" } })).toEqual({ kind: "match", map: { fence: "physical", acl: "physical" } });
    expect(sanitizeResponse(pairing, { kind: "select", picked: [] })).toBeNull();
    expect(sanitizeResponse(pairing, null)).toBeNull();
  });
});

describe("ordering", () => {
  it("starts from a fixed shuffle that is the same every time", () => {
    const a = initialOrder("pbq-4-901", sequence);
    expect(a).toEqual(initialOrder("pbq-4-901", sequence));
    expect([...a].sort()).toEqual(sequence.items.map((i) => i.id).sort());
    expect(positionsRight(sequence, a)).toBe(0);
    expect(expectedRanks(sequence)).toEqual([1, 2, 3, 3, 4]);
  });

  it("gives credit per step in a position its rank allows, with tied steps in either order", () => {
    const one = { kind: "order" as const, order: ["detect", "contain", "wipe", "patch", "restore"] };
    const two = { kind: "order" as const, order: ["detect", "contain", "patch", "wipe", "restore"] };
    expect(scorePart("pbq-4-901", sequence, one).fraction).toBe(1);
    expect(scorePart("pbq-4-901", sequence, two).fraction).toBe(1);
    const swapped = scorePart("pbq-4-901", sequence, { kind: "order", order: ["contain", "detect", "wipe", "patch", "restore"] });
    expect(swapped.fraction).toBe(0.6);
    expect(swapped.earned).toBe(3);
    expect(swapped.units.filter((u) => !u.ok).map((u) => u.id)).toEqual(["detect", "contain"]);
  });

  it("gives nothing when the steps were never moved", () => {
    const untouched = scorePart("pbq-4-901", sequence, initialResponse("pbq-4-901", sequence));
    expect(untouched.answered).toBe(false);
    expect(untouched.earned).toBe(0);
  });

  it("refuses an order that is not a rearrangement of the steps", () => {
    expect(sanitizeResponse(sequence, { kind: "order", order: ["detect", "detect", "wipe", "patch", "restore"] })).toBeNull();
    expect(sanitizeResponse(sequence, { kind: "order", order: ["detect"] })).toBeNull();
    expect(sanitizeResponse(sequence, { kind: "order", order: ["restore", "patch", "wipe", "contain", "detect"] })).not.toBeNull();
  });
});

describe("selecting", () => {
  it("takes wrong picks away from right ones and never goes below zero", () => {
    expect(scorePart("x", picking, { kind: "select", picked: ["a", "c"] }).fraction).toBe(1);
    expect(scorePart("x", picking, { kind: "select", picked: ["a"] }).fraction).toBe(0.5);
    expect(scorePart("x", picking, { kind: "select", picked: ["a", "c", "b"] }).fraction).toBe(0.5);
    expect(scorePart("x", picking, { kind: "select", picked: ["a", "b", "c", "d"] }).fraction).toBe(0);
    expect(scorePart("x", picking, { kind: "select", picked: ["b", "d"] }).fraction).toBe(0);
    expect(scorePart("x", picking, { kind: "select", picked: [] }).answered).toBe(false);
  });

  it("keeps only real items and no more than the task allows", () => {
    expect(sanitizeResponse(picking, { kind: "select", picked: ["a", "a", "zzz", 4] })).toEqual({ kind: "select", picked: ["a"] });
    expect(sanitizeResponse({ ...picking, pick: 2 }, { kind: "select", picked: ["a", "b", "c"] })).toEqual({ kind: "select", picked: ["a", "b"] });
  });
});

describe("forms", () => {
  it("reads typed amounts", () => {
    expect(parseAmount("$12,500")).toBe(12_500);
    expect(parseAmount(" 6250.0 ")).toBe(6250);
    expect(parseAmount("8%")).toBe(8);
    expect(parseAmount(".5")).toBe(0.5);
    expect(parseAmount("twelve")).toBeNaN();
    expect(parseAmount("")).toBeNaN();
    expect(parseAmount("1.2.3")).toBeNaN();
  });

  it("gives credit per field, with numbers right inside their tolerance", () => {
    expect(scorePart("x", fields, { kind: "form", values: { sle: "$12,500", ale: "6250.4", choice: "no" } }).fraction).toBe(1);
    const partial = scorePart("x", fields, { kind: "form", values: { sle: "12500", ale: "6251", choice: "yes" } });
    expect(partial.units.map((u) => u.ok)).toEqual([true, false, false]);
    expect(partial.earned).toBe(1);
    expect(scorePart("x", fields, { kind: "form", values: {} }).answered).toBe(false);
  });

  it("drops a choice that is not offered and text that is not a number", () => {
    expect(sanitizeResponse(fields, { kind: "form", values: { sle: "<script>", ale: "6,250", choice: "maybe", other: "1" } })).toEqual({ kind: "form", values: { ale: "6,250" } });
  });
});

describe("firewall rules", () => {
  it("grades by what the rules do, so different rule tables can both be right", () => {
    expect(firewallUnits(firewall, firewall.solution).every((u) => u.ok)).toBe(true);
    const other = [rule("a", "deny", "internet", "web", 22), rule("b", "allow", "any", "web", "any"), rule("c", "allow", "web", "db", 5432)];
    expect(firewallUnits(firewall, other).every((u) => u.ok)).toBe(true);
    expect(scorePart("x", firewall, { kind: "firewall", rules: other }).fraction).toBe(1);
    expect(scorePart("x", firewall, { kind: "firewall", rules: firewall.solution }).earned).toBe(6);
  });

  it("gives credit only for requirements the starting rules did not meet", () => {
    // The starting rules meet four of five; only the SSH exposure is open.
    expect(firewallUnits(firewall, firewall.initial).filter((u) => u.ok).length).toBe(4);
    const untouched = scorePart("x", firewall, initialResponse("x", firewall));
    expect(untouched.answered).toBe(false);
    expect(untouched.earned).toBe(0);
    // Closing SSH for everyone fixes one requirement and breaks another.
    const overblocked = scorePart("x", firewall, { kind: "firewall", rules: [rule("a", "deny", "any", "web", 22), ...firewall.initial] });
    expect(overblocked.fraction).toBe(0);
    expect(overblocked.summary).toMatch(/1 fixed/);
    expect(overblocked.summary).toMatch(/1 that worked before is now broken/);
    // Deleting every rule denies everything: the open requirement is met but three others break.
    expect(scorePart("x", firewall, { kind: "firewall", rules: [] }).fraction).toBe(0);
  });

  it("keeps only rules built from what the task offers, up to the table size", () => {
    const clean = sanitizeResponse(firewall, {
      kind: "firewall",
      rules: [
        rule("a", "allow", "admin", "web", 22),
        rule("a", "allow", "admin", "web", 443), // same id
        rule("b", "allow", "mars", "web", 443), // unknown object
        rule("c", "allow", "any", "web", 8080), // port not offered
        { id: "d", action: "permit", src: "any", dst: "web", port: 443 },
        rule("e", "deny", "any", "any", "any"),
      ],
    });
    expect(clean).toEqual({ kind: "firewall", rules: [rule("a", "allow", "admin", "web", 22), rule("e", "deny", "any", "any", "any")] });
    const many = Array.from({ length: 9 }, (_, i) => rule(`r${i}`, "deny", "any", "any", "any"));
    expect((sanitizeResponse(firewall, { kind: "firewall", rules: many }) as { rules: FirewallRule[] }).rules).toHaveLength(5);
  });
});

describe("whole PBQ", () => {
  it("adds part points and reports what was left untouched", () => {
    const responses = {
      pair: { kind: "match" as const, map: { "s-web": "waf", "s-logs": "siem" } }, // 2 of 4 -> 2 points
      seq: { kind: "order" as const, order: ["detect", "contain", "wipe", "patch", "restore"] }, // 5 points
      pick: { kind: "select" as const, picked: ["a", "b"] }, // (1 - 1) / 2 -> 0
      fw: initialResponse(pbq.id, firewall), // untouched
    };
    const r = scorePbq(pbq, responses);
    expect(r.possible).toBe(19);
    expect(r.earned).toBe(7);
    expect(pctOf(r.fraction)).toBe(37);
    expect(r.unanswered).toEqual(["fw"]);
    expect(isAnswered(pbq.id, picking, responses.pick)).toBe(true);
  });

  it("scores a missing or mismatched response as unanswered instead of failing", () => {
    const r = scorePbq(pbq, { pair: { kind: "select", picked: ["a"] } });
    expect(r.earned).toBe(0);
    expect(r.unanswered).toEqual(["pair", "seq", "pick", "fw"]);
  });

  it("formats points without trailing zeros", () => {
    expect(formatPoints(7)).toBe("7");
    expect(formatPoints(7.5)).toBe("7.5");
    expect(formatPoints(2.3333333)).toBe("2.33");
  });
});

describe("integrity checks", () => {
  const withPart = (part: Pbq["parts"][number]): Pbq => ({ ...pbq, parts: [part] });

  it("finds a pairing task that cannot be completed", () => {
    expect(canPairAll(pairing)).toBe(true);
    const clash: MatchPart = { ...pairing, slots: pairing.slots.map((s) => ({ ...s, accept: ["waf"] })) };
    expect(canPairAll(clash)).toBe(false);
    expect(pbqProblems(withPart(clash)).join(" ")).toMatch(/no way to give every slot a different accepted option/);
  });

  it("finds answer keys that name something the part does not offer", () => {
    const bad: MatchPart = { ...pairing, slots: [{ ...pairing.slots[0], accept: ["ghost"] }, ...pairing.slots.slice(1)] };
    expect(pbqProblems(withPart(bad)).join(" ")).toMatch(/accepted option ghost is not offered/);
    const badForm: FormPart = { ...fields, fields: [{ ...fields.fields[2], accept: ["maybe"] } as FormPart["fields"][number]] };
    expect(pbqProblems(withPart(badForm)).join(" ")).toMatch(/accepted option maybe is not offered/);
  });

  it("finds options listed in the same order as their slots", () => {
    const aligned: MatchPart = { ...pairing, options: ["waf", "siem", "edr", "dlp"].map((id) => ({ id, label: id })) };
    expect(pbqProblems(withPart(aligned)).join(" ")).toMatch(/same order as the slots/);
  });

  it("finds a selection task with a wrong count or no wrong items", () => {
    expect(pbqProblems(withPart({ ...picking, pick: 3 })).join(" ")).toMatch(/says choose 3 but 2 items are correct/);
    expect(pbqProblems(withPart({ ...picking, items: picking.items.map((i) => ({ ...i, correct: true })) })).join(" ")).toMatch(/every item is marked correct/);
  });

  it("finds a sequence where any order would be right", () => {
    expect(pbqProblems(withPart({ ...sequence, items: sequence.items.map((i) => ({ ...i, rank: 1 })) })).join(" ")).toMatch(/same rank/);
  });

  it("finds a firewall task whose model rules fail or whose start is already right", () => {
    expect(pbqProblems(withPart({ ...firewall, solution: firewall.initial })).join(" ")).toMatch(/model solution fails requirement t-ssh/);
    expect(pbqProblems(withPart({ ...firewall, initial: firewall.solution })).join(" ")).toMatch(/starting rules already meet every requirement/);
    expect(pbqProblems(withPart({ ...firewall, solution: [rule("s1", "allow", "moon", "web", 22)] })).join(" ")).toMatch(/unknown source moon/);
  });

  it("finds an id whose domain does not match the first objective, and repeated part ids", () => {
    expect(pbqProblems({ ...pbq, objectiveIds: ["3.2"] }).join(" ")).toMatch(/id says domain 4/);
    expect(pbqProblems({ ...pbq, parts: [pairing, pairing] }).join(" ")).toMatch(/duplicate part id pair/);
  });
});
