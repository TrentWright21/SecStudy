/**
 * PBQ scoring. Pure: a result is always computed from the stored response and
 * the content, and never stored as a number.
 *
 * These are this app's own rules. CompTIA does not publish how its PBQs are
 * scored; it says only that some offer partial credit and that any valid
 * solution is accepted. So every part here gives partial credit by a rule that
 * can be stated in one sentence, accepts every end state the content lists as
 * valid, and gives nothing for a part left exactly as it was found.
 *
 *   match     credit per slot that holds an accepted option
 *   order     credit per step in a position its rank allows
 *   select    correct picks minus wrong picks, over the number that apply
 *   form      credit per field (a number is right within its tolerance)
 *   firewall  requirements newly met, minus working ones broken, over the
 *             requirements the starting rules did not meet
 */
import { evaluate } from "@/lib/firewall/evaluate";
import type { FirewallPart, FirewallRule, Pbq, PbqPart, PbqResponse, PbqResponses } from "./schema";
import { expectedRanks, isAnswered, parseAmount } from "./response";

export interface UnitResult {
  /** Slot, item, field or requirement id. */
  id: string;
  ok: boolean;
}

export interface PartResult {
  partId: string;
  kind: PbqPart["kind"];
  points: number;
  /** Share of the part's points earned, 0..1. */
  fraction: number;
  earned: number;
  units: UnitResult[];
  /** False when the part was left as it was found. */
  answered: boolean;
  /** How the credit was worked out, in a sentence. */
  summary: string;
}

export interface PbqResult {
  earned: number;
  possible: number;
  /** 0..1 */
  fraction: number;
  parts: PartResult[];
  /** Ids of parts left as they were found. */
  unanswered: string[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

/** Which requirements a rule table meets. */
export function firewallUnits(part: FirewallPart, rules: readonly FirewallRule[]): UnitResult[] {
  return part.tests.map((t) => ({ id: t.id, ok: evaluate(rules, { src: t.src, dst: t.dst, port: t.port }).action === t.expect }));
}

function grade(part: PbqPart, response: PbqResponse | undefined): { units: UnitResult[]; fraction: number; summary: string } {
  switch (part.kind) {
    case "match": {
      const map = response?.kind === "match" ? response.map : {};
      const units = part.slots.map((s) => ({ id: s.id, ok: map[s.id] !== undefined && s.accept.includes(map[s.id]) }));
      const right = units.filter((u) => u.ok).length;
      return { units, fraction: right / units.length, summary: `${right} of ${units.length} placed correctly.` };
    }
    case "order": {
      const order = response?.kind === "order" ? response.order : [];
      const rank = new Map(part.items.map((i) => [i.id, i.rank]));
      const want = expectedRanks(part);
      const position = new Map(order.map((id, pos) => [id, pos]));
      const units = part.items.map((i) => {
        const pos = position.get(i.id);
        return { id: i.id, ok: pos !== undefined && rank.get(i.id) === want[pos] };
      });
      const right = units.filter((u) => u.ok).length;
      return { units, fraction: right / units.length, summary: `${right} of ${units.length} steps in the right position.` };
    }
    case "select": {
      const picked = new Set(response?.kind === "select" ? response.picked : []);
      const units = part.items.map((i) => ({ id: i.id, ok: picked.has(i.id) === i.correct }));
      const applies = part.items.filter((i) => i.correct).length;
      const hits = part.items.filter((i) => i.correct && picked.has(i.id)).length;
      const wrong = part.items.filter((i) => !i.correct && picked.has(i.id)).length;
      const fraction = applies ? Math.max(0, hits - wrong) / applies : 0;
      const summary =
        `${hits} of ${applies} that apply were selected` + (wrong ? `, with ${plural(wrong, "wrong selection")}. Each wrong selection cancels one right one.` : ".");
      return { units, fraction, summary };
    }
    case "form": {
      const values = response?.kind === "form" ? response.values : {};
      const units = part.fields.map((f) => {
        const v = values[f.id];
        if (v === undefined) return { id: f.id, ok: false };
        if (f.type === "choice") return { id: f.id, ok: f.accept.includes(v) };
        const n = parseAmount(v);
        return { id: f.id, ok: Number.isFinite(n) && Math.abs(n - f.answer) <= f.tolerance + 1e-9 };
      });
      const right = units.filter((u) => u.ok).length;
      return { units, fraction: right / units.length, summary: `${right} of ${units.length} ${units.length === 1 ? "field" : "fields"} correct.` };
    }
    case "firewall": {
      const rules = response?.kind === "firewall" ? response.rules : part.initial;
      const units = firewallUnits(part, rules);
      const before = firewallUnits(part, part.initial);
      const total = units.length;
      const met = units.filter((u) => u.ok).length;
      const metBefore = before.filter((u) => u.ok).length;
      const fixed = units.filter((u, i) => u.ok && !before[i].ok).length;
      const broken = units.filter((u, i) => !u.ok && before[i].ok).length;
      const open = total - metBefore;
      const fraction = open > 0 ? Math.min(1, Math.max(0, fixed - broken) / open) : met / total;
      const summary =
        `${met} of ${total} requirements met. The starting rules already met ${metBefore}, so credit comes from the other ${open}: ` +
        `${fixed} fixed` +
        (broken ? `, and ${broken} that worked before ${broken === 1 ? "is" : "are"} now broken (each cancels one fix).` : ".");
      return { units, fraction, summary };
    }
  }
}

/** Score one part. `seed` is the PBQ id; it fixes the order a sequence was first shown in. */
export function scorePart(seed: string, part: PbqPart, response: PbqResponse | undefined): PartResult {
  const answered = isAnswered(seed, part, response);
  const g = grade(part, response);
  // A part left as found earns nothing, whatever happens to be in place.
  const fraction = answered ? g.fraction : 0;
  return {
    partId: part.id,
    kind: part.kind,
    points: part.points,
    fraction,
    earned: round2(part.points * fraction),
    units: g.units,
    answered,
    summary: answered ? g.summary : "Left as it was found, so no credit.",
  };
}

export function scorePbq(pbq: Pbq, responses: PbqResponses): PbqResult {
  const parts = pbq.parts.map((p) => scorePart(pbq.id, p, responses[p.id]));
  const possible = parts.reduce((s, p) => s + p.points, 0);
  const earned = round2(parts.reduce((s, p) => s + p.points * p.fraction, 0));
  return { earned, possible, fraction: possible ? earned / possible : 0, parts, unanswered: parts.filter((p) => !p.answered).map((p) => p.partId) };
}

/** "7.5" for 7.5, "7" for 7. */
export function formatPoints(n: number): string {
  return String(round2(n));
}

export function pctOf(fraction: number): number {
  return Math.round(fraction * 100);
}
