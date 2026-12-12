/**
 * The learner's response to one PBQ part: its starting value, and a filter
 * that drops anything the part does not offer. Pure.
 *
 * Stored responses are untrusted in the same way an imported progress file is:
 * `sanitizeResponse` is the only way a response reaches the state.
 */
import { choiceOrder } from "@/lib/scoring/choice-order";
import type { FirewallPart, FirewallRule, OrderPart, PbqPart, PbqResponse } from "./schema";

/** The ranks in sequence order: position i of a right answer holds an item of rank `expectedRanks(part)[i]`. */
export function expectedRanks(part: OrderPart): number[] {
  return part.items.map((i) => i.rank).sort((a, b) => a - b);
}

/** How many items sit in a position that their rank allows. */
export function positionsRight(part: OrderPart, order: readonly string[]): number {
  const rank = new Map(part.items.map((i) => [i.id, i.rank]));
  const want = expectedRanks(part);
  return order.reduce((n, id, pos) => n + (rank.get(id) === want[pos] ? 1 : 0), 0);
}

/**
 * The order the steps are first shown in. A deterministic shuffle seeded by
 * the PBQ id, chosen from a few candidates as the one with the fewest steps
 * already in place, so the starting screen gives as little away as possible.
 */
export function initialOrder(seed: string, part: OrderPart): string[] {
  let best: string[] = part.items.map((i) => i.id);
  let bestRight = Infinity;
  for (let salt = 0; salt < 24 && bestRight > 0; salt++) {
    const candidate = choiceOrder(`${seed}:${part.id}`, part.items.length, salt).map((i) => part.items[i].id);
    const right = positionsRight(part, candidate);
    if (right < bestRight) {
      best = candidate;
      bestRight = right;
    }
  }
  return best;
}

export function initialResponse(seed: string, part: PbqPart): PbqResponse {
  switch (part.kind) {
    case "match":
      return { kind: "match", map: {} };
    case "order":
      return { kind: "order", order: initialOrder(seed, part) };
    case "select":
      return { kind: "select", picked: [] };
    case "form":
      return { kind: "form", values: {} };
    case "firewall":
      return { kind: "firewall", rules: part.initial.map((r) => ({ ...r })) };
  }
}

const NUMBER_TEXT = /^[-+$€£,.%\d\s]{0,24}$/;

function sanitizeRules(part: FirewallPart, rules: unknown): FirewallRule[] {
  if (!Array.isArray(rules)) return [];
  const objects = new Set(["any", ...part.objects.map((o) => o.id)]);
  const ports = new Set<number | "any">(["any", ...part.ports.map((p) => p.port)]);
  const seen = new Set<string>();
  const out: FirewallRule[] = [];
  for (const raw of rules) {
    if (out.length >= part.maxRules) break;
    const r = raw as Partial<FirewallRule> | null;
    if (!r || typeof r.id !== "string" || !r.id || r.id.length > 40 || seen.has(r.id)) continue;
    if (r.action !== "allow" && r.action !== "deny") continue;
    if (typeof r.src !== "string" || typeof r.dst !== "string" || !objects.has(r.src) || !objects.has(r.dst)) continue;
    if (r.port === undefined || !ports.has(r.port)) continue;
    seen.add(r.id);
    out.push({ id: r.id, action: r.action, src: r.src, dst: r.dst, port: r.port });
  }
  return out;
}

/**
 * Keep only what the part offers. Returns null when the response is for a
 * different kind of part or cannot be read at all, in which case the caller
 * keeps the previous value.
 */
export function sanitizeResponse(part: PbqPart, response: unknown): PbqResponse | null {
  const r = response as { kind?: unknown } | null;
  if (!r || typeof r !== "object" || r.kind !== part.kind) return null;
  switch (part.kind) {
    case "match": {
      const map = (r as { map?: unknown }).map;
      if (!map || typeof map !== "object") return null;
      const slots = new Set(part.slots.map((s) => s.id));
      const options = new Set(part.options.map((o) => o.id));
      const used = new Set<string>();
      const out: Record<string, string> = {};
      // Slot order, so a duplicate placement is resolved the same way every time.
      for (const slot of part.slots) {
        const opt = (map as Record<string, unknown>)[slot.id];
        if (typeof opt !== "string" || !slots.has(slot.id) || !options.has(opt)) continue;
        if (!part.reuse && used.has(opt)) continue;
        used.add(opt);
        out[slot.id] = opt;
      }
      return { kind: "match", map: out };
    }
    case "order": {
      const order = (r as { order?: unknown }).order;
      const ids = part.items.map((i) => i.id);
      if (!Array.isArray(order) || order.length !== ids.length) return null;
      const set = new Set(order);
      if (set.size !== ids.length || ids.some((id) => !set.has(id))) return null;
      return { kind: "order", order: order as string[] };
    }
    case "select": {
      const picked = (r as { picked?: unknown }).picked;
      if (!Array.isArray(picked)) return null;
      const valid = new Set(part.items.map((i) => i.id));
      const out = [...new Set(picked.filter((x): x is string => typeof x === "string" && valid.has(x)))];
      return { kind: "select", picked: part.pick ? out.slice(0, part.pick) : out };
    }
    case "form": {
      const values = (r as { values?: unknown }).values;
      if (!values || typeof values !== "object") return null;
      const out: Record<string, string> = {};
      for (const f of part.fields) {
        const v = (values as Record<string, unknown>)[f.id];
        if (typeof v !== "string" || v === "") continue;
        if (f.type === "choice" ? f.options.some((o) => o.id === v) : NUMBER_TEXT.test(v)) out[f.id] = v;
      }
      return { kind: "form", values: out };
    }
    case "firewall":
      return { kind: "firewall", rules: sanitizeRules(part, (r as { rules?: unknown }).rules) };
  }
}

const sameRules = (a: readonly FirewallRule[], b: readonly FirewallRule[]) =>
  a.length === b.length && a.every((r, i) => r.action === b[i].action && r.src === b[i].src && r.dst === b[i].dst && r.port === b[i].port);

/** Whether the learner has done anything in this part. A part left as it was found is unanswered. */
export function isAnswered(seed: string, part: PbqPart, response: PbqResponse | undefined): boolean {
  if (!response || response.kind !== part.kind) return false;
  switch (response.kind) {
    case "match":
      return Object.keys(response.map).length > 0;
    case "order":
      return part.kind === "order" && response.order.join("|") !== initialOrder(seed, part).join("|");
    case "select":
      return response.picked.length > 0;
    case "form":
      return Object.values(response.values).some((v) => v.trim() !== "");
    case "firewall":
      return part.kind === "firewall" && !sameRules(response.rules, part.initial);
  }
}

/** Read a typed amount such as "$12,500", "8%" or "0.25". NaN when it is not a number. */
export function parseAmount(text: string): number {
  const cleaned = text.replace(/[$€£,%\s]/g, "");
  return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(cleaned) ? Number(cleaned) : NaN;
}
