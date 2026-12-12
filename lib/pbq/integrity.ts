/**
 * Checks on a PBQ that the schema cannot express: answer keys that name
 * something the part offers, a pairing task that can actually be completed, a
 * firewall task whose model rules meet its own requirements. Pure; used by the
 * content validator and the unit tests.
 */
import type { FirewallPart, FirewallRule, MatchPart, Pbq, PbqPart } from "./schema";
import { firewallUnits } from "./score";

function dupes(ids: string[]): string[] {
  const seen = new Set<string>();
  const out = new Set<string>();
  for (const id of ids) (seen.has(id) ? out : seen).add(id);
  return [...out];
}

/** True when every slot can be given a different accepted option (bipartite matching). */
export function canPairAll(part: MatchPart): boolean {
  const owner = new Map<string, number>();
  const place = (slot: number, tried: Set<string>): boolean => {
    for (const opt of part.slots[slot].accept) {
      if (tried.has(opt)) continue;
      tried.add(opt);
      const held = owner.get(opt);
      if (held === undefined || place(held, tried)) {
        owner.set(opt, slot);
        return true;
      }
    }
    return false;
  };
  return part.slots.every((_, i) => place(i, new Set()));
}

function ruleProblems(part: FirewallPart, rules: readonly FirewallRule[], label: string): string[] {
  const objects = new Set(["any", ...part.objects.map((o) => o.id)]);
  const ports = new Set<number | "any">(["any", ...part.ports.map((p) => p.port)]);
  const out: string[] = [];
  if (rules.length > part.maxRules) out.push(`${label} has ${rules.length} rules but the table allows ${part.maxRules}`);
  for (const d of dupes(rules.map((r) => r.id))) out.push(`${label}: duplicate rule id ${d}`);
  for (const r of rules) {
    if (!objects.has(r.src)) out.push(`${label} rule ${r.id}: unknown source ${r.src}`);
    if (!objects.has(r.dst)) out.push(`${label} rule ${r.id}: unknown destination ${r.dst}`);
    if (!ports.has(r.port)) out.push(`${label} rule ${r.id}: port ${r.port} is not offered`);
  }
  return out;
}

function partProblems(part: PbqPart): string[] {
  const out: string[] = [];
  switch (part.kind) {
    case "match": {
      const options = new Set(part.options.map((o) => o.id));
      for (const d of dupes(part.options.map((o) => o.id))) out.push(`duplicate option id ${d}`);
      for (const d of dupes(part.slots.map((s) => s.id))) out.push(`duplicate slot id ${d}`);
      for (const s of part.slots) for (const a of s.accept) if (!options.has(a)) out.push(`slot ${s.id}: accepted option ${a} is not offered`);
      if (part.zones) {
        const zones = new Set(part.zones.map((z) => z.id));
        for (const d of dupes(part.zones.map((z) => z.id))) out.push(`duplicate zone id ${d}`);
        for (const s of part.slots) if (!s.zone || !zones.has(s.zone)) out.push(`slot ${s.id}: needs one of the part's zones`);
      } else {
        for (const s of part.slots) if (s.zone) out.push(`slot ${s.id}: names a zone but the part defines none`);
      }
      if (!part.reuse) {
        if (!canPairAll(part)) out.push("no way to give every slot a different accepted option");
        // The tray and the slots are both shown in file order, so they must not line up.
        if (part.slots.every((s, i) => part.options[i] && s.accept.includes(part.options[i].id))) out.push("options are listed in the same order as the slots they answer");
      } else if (part.slots.every((s) => s.accept.includes(part.slots[0].accept[0]))) {
        out.push("every slot accepts the same option");
      }
      break;
    }
    case "order": {
      for (const d of dupes(part.items.map((i) => i.id))) out.push(`duplicate step id ${d}`);
      if (new Set(part.items.map((i) => i.rank)).size < 2) out.push("every step has the same rank, so any order would be right");
      break;
    }
    case "select": {
      for (const d of dupes(part.items.map((i) => i.id))) out.push(`duplicate item id ${d}`);
      const applies = part.items.filter((i) => i.correct).length;
      if (applies === 0) out.push("no item is marked correct");
      if (applies === part.items.length) out.push("every item is marked correct");
      if (part.pick !== undefined && part.pick !== applies) out.push(`says choose ${part.pick} but ${applies} items are correct`);
      break;
    }
    case "form": {
      for (const d of dupes(part.fields.map((f) => f.id))) out.push(`duplicate field id ${d}`);
      for (const f of part.fields) {
        if (f.type !== "choice") continue;
        const options = new Set(f.options.map((o) => o.id));
        for (const d of dupes(f.options.map((o) => o.id))) out.push(`field ${f.id}: duplicate option id ${d}`);
        for (const a of f.accept) if (!options.has(a)) out.push(`field ${f.id}: accepted option ${a} is not offered`);
        if (f.accept.length >= f.options.length) out.push(`field ${f.id}: every option is accepted`);
      }
      break;
    }
    case "firewall": {
      const objects = new Set(part.objects.map((o) => o.id));
      if (objects.has("any")) out.push('an object may not be called "any"');
      for (const d of dupes(part.objects.map((o) => o.id))) out.push(`duplicate object id ${d}`);
      for (const d of dupes(part.ports.map((p) => String(p.port)))) out.push(`duplicate port ${d}`);
      for (const d of dupes(part.tests.map((t) => t.id))) out.push(`duplicate requirement id ${d}`);
      for (const t of part.tests) {
        if (!objects.has(t.src)) out.push(`requirement ${t.id}: unknown source ${t.src}`);
        if (!objects.has(t.dst)) out.push(`requirement ${t.id}: unknown destination ${t.dst}`);
      }
      out.push(...ruleProblems(part, part.initial, "starting table"), ...ruleProblems(part, part.solution, "model solution"));
      if (firewallUnits(part, part.initial).every((u) => u.ok)) out.push("the starting rules already meet every requirement");
      const failing = firewallUnits(part, part.solution).filter((u) => !u.ok);
      if (failing.length) out.push(`the model solution fails requirement ${failing.map((u) => u.id).join(", ")}`);
      break;
    }
  }
  return out;
}

/** Everything wrong with one PBQ beyond its shape. An empty list means it can be offered. */
export function pbqProblems(pbq: Pbq): string[] {
  const out: string[] = [];
  if (pbq.id.split("-")[1] !== pbq.objectiveIds[0].split(".")[0]) out.push(`id says domain ${pbq.id.split("-")[1]} but the first objective is ${pbq.objectiveIds[0]}`);
  for (const d of dupes(pbq.objectiveIds)) out.push(`objective ${d} is listed twice`);
  for (const d of dupes(pbq.parts.map((p) => p.id))) out.push(`duplicate part id ${d}`);
  for (const p of pbq.parts) for (const problem of partProblems(p)) out.push(`part ${p.id}: ${problem}`);
  return out;
}
