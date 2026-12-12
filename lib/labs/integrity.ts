/**
 * Checks on labs that the schema cannot express. Pure; used by the content
 * validator and the unit tests.
 */
import type { Lab } from "./schema";

function dupes(ids: string[]): string[] {
  const seen = new Set<string>();
  const out = new Set<string>();
  for (const id of ids) (seen.has(id) ? out : seen).add(id);
  return [...out];
}

/** Problems inside one lab. */
export function labProblems(lab: Lab): string[] {
  const out: string[] = [];
  if (lab.id[4] !== lab.objectiveIds[0]?.split(".")[0]) out.push(`id says domain ${lab.id[4]} but the first objective is ${lab.objectiveIds[0]}`);
  for (const d of dupes(lab.objectiveIds)) out.push(`objective ${d} is listed twice`);
  for (const d of dupes(lab.tasks.map((t) => t.id))) out.push(`duplicate task id ${d}`);
  for (const d of dupes(lab.tasks.map((t) => t.title.toLowerCase()))) out.push(`two tasks are titled "${d}"`);
  for (const t of lab.tasks) {
    // A hint that repeats the solution gives the answer away.
    if (t.hint.trim() === t.solution.trim()) out.push(`task ${t.id}: the hint is the same text as the solution`);
  }
  return out;
}

/** Problems across the whole lab list: ids, task ids and simulations that are used twice. */
export function labSetProblems(labs: readonly Lab[]): string[] {
  const out: string[] = [];
  for (const d of dupes(labs.map((l) => l.id))) out.push(`duplicate lab id ${d}`);
  for (const d of dupes(labs.map((l) => l.title.toLowerCase()))) out.push(`duplicate lab title: "${d}"`);
  for (const d of dupes(labs.map((l) => l.component))) out.push(`simulation ${d} is used by two labs`);
  for (const d of dupes(labs.flatMap((l) => l.tasks.map((t) => t.id)))) out.push(`task id ${d} is used by two labs`);
  return out;
}
