/** Test helpers for PBQs: build the response that earns every point, from the answer key. */
import type { MatchPart, Pbq, PbqPart, PbqResponse, PbqResponses } from "@/lib/pbq/schema";

/** Give every slot an accepted option; when options cannot repeat, no option is used twice. */
function pairSlots(part: MatchPart): Record<string, string> {
  if (part.reuse) return Object.fromEntries(part.slots.map((s) => [s.id, s.accept[0]]));
  const used = new Set<string>();
  const map: Record<string, string> = {};
  const place = (i: number): boolean => {
    if (i === part.slots.length) return true;
    for (const opt of part.slots[i].accept) {
      if (used.has(opt)) continue;
      used.add(opt);
      map[part.slots[i].id] = opt;
      if (place(i + 1)) return true;
      used.delete(opt);
    }
    return false;
  };
  if (!place(0)) throw new Error(`part ${part.id}: no complete pairing`);
  return map;
}

export function modelResponse(part: PbqPart): PbqResponse {
  switch (part.kind) {
    case "match":
      return { kind: "match", map: pairSlots(part) };
    case "order":
      return { kind: "order", order: [...part.items].sort((a, b) => a.rank - b.rank).map((i) => i.id) };
    case "select":
      return { kind: "select", picked: part.items.filter((i) => i.correct).map((i) => i.id) };
    case "form":
      return { kind: "form", values: Object.fromEntries(part.fields.map((f) => [f.id, f.type === "choice" ? f.accept[0] : String(f.answer)])) };
    case "firewall":
      return { kind: "firewall", rules: part.solution };
  }
}

export function modelResponses(pbq: Pbq): PbqResponses {
  return Object.fromEntries(pbq.parts.map((p) => [p.id, modelResponse(p)]));
}
