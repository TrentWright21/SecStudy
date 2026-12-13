/**
 * The Reference Library's themed sections.
 *
 * A section writes no facts of its own. It names lessons and, where a lesson
 * covers more than the theme, which of that lesson's terms and comparisons
 * belong to it; it can also name flashcards to show as a quick-facts table.
 * Everything shown is taken from that authored content when the section is
 * resolved, so a section can never say something its lesson does not, and it
 * inherits the lesson's sources and objectives.
 *
 * Pure: content comes in as arguments (lib/content/index.ts builds the
 * library), so this file has no dependency on the registry.
 */
import { z } from "zod";
import type { CurriculumDay, Flashcard, Lesson } from "@/lib/content/schemas";

/** A comparison is named by its two sides, as written in the lesson: "TCP ~ UDP". */
export const comparisonKey = (c: { a: string; b: string }) => `${c.a} ~ ${c.b}`;

export const ReferencePickSchema = z.object({
  lessonId: z.string().min(1),
  /** Terms to take, by name. Left out: every term of the lesson. Empty: none. */
  terms: z.array(z.string().min(1)).optional(),
  /** Comparisons to take, as "A ~ B". Left out: every comparison of the lesson. Empty: none. */
  comparisons: z.array(z.string().min(1)).optional(),
});

export const ReferenceSectionSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]+$/),
  title: z.string().min(3),
  /** One or two sentences on what the section gathers. It states no exam fact. */
  summary: z.string().min(20),
  picks: z.array(ReferencePickSchema).min(1),
  /** Flashcards shown as a table of quick facts, in this order. */
  facts: z.object({ title: z.string().min(3), cardIds: z.array(z.string().min(1)).min(1) }).optional(),
});
export type ReferenceSectionInput = z.input<typeof ReferenceSectionSchema>;

export interface ReferenceTerm {
  term: string;
  definition: string;
  lessonId: string;
  /** The first objective (or prerequisite topic) of the lesson it comes from. */
  topicId: string;
}

export interface ReferenceComparison {
  a: string;
  b: string;
  distinction: string;
  lessonId: string;
  topicId: string;
}

export interface ReferenceFact {
  cardId: string;
  front: string;
  back: string;
  topicId: string;
}

export interface ReferenceSection {
  id: string;
  title: string;
  summary: string;
  /** Objectives and prerequisite topics the section draws on, in the order first met. */
  topicIds: string[];
  /** The lessons it draws on, in pick order, with the study day that teaches each. */
  lessons: { id: string; title: string; day: number | null }[];
  facts: { title: string; rows: ReferenceFact[] } | null;
  terms: ReferenceTerm[];
  comparisons: ReferenceComparison[];
}

export interface ReferenceContent {
  lessons: readonly Lesson[];
  flashcards: readonly Flashcard[];
  curriculum: readonly CurriculumDay[];
}

/**
 * What is wrong with the section definitions, as sentences; empty when
 * nothing is. Checked by `npm run validate:content` and by a unit test, so a
 * renamed term or a removed comparison cannot silently drop out of the library.
 */
export function referenceProblems(inputs: readonly ReferenceSectionInput[], content: ReferenceContent): string[] {
  const problems: string[] = [];
  const lessonById = new Map(content.lessons.map((l) => [l.id, l]));
  const cardById = new Map(content.flashcards.map((c) => [c.id, c]));
  const ids = new Set<string>();
  const titles = new Set<string>();
  for (const raw of inputs) {
    const parsed = ReferenceSectionSchema.safeParse(raw);
    if (!parsed.success) {
      problems.push(`section ${raw.id ?? "(no id)"}: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
      continue;
    }
    const s = parsed.data;
    if (ids.has(s.id)) problems.push(`section ${s.id}: the id is used twice`);
    if (titles.has(s.title.toLowerCase())) problems.push(`section ${s.id}: the title "${s.title}" is used twice`);
    ids.add(s.id);
    titles.add(s.title.toLowerCase());

    const seenLessons = new Set<string>();
    const seenTerms = new Set<string>();
    const seenComparisons = new Set<string>();
    let shown = 0;
    for (const p of s.picks) {
      const lesson = lessonById.get(p.lessonId);
      if (!lesson) {
        problems.push(`section ${s.id}: lesson ${p.lessonId} does not exist`);
        continue;
      }
      if (seenLessons.has(p.lessonId)) problems.push(`section ${s.id}: lesson ${p.lessonId} is picked twice`);
      seenLessons.add(p.lessonId);
      const termNames = new Set(lesson.terminology.map((t) => t.term));
      for (const name of p.terms ?? []) if (!termNames.has(name)) problems.push(`section ${s.id}: lesson ${p.lessonId} has no term "${name}"`);
      const keys = new Set(lesson.confusions.map(comparisonKey));
      for (const key of p.comparisons ?? []) if (!keys.has(key)) problems.push(`section ${s.id}: lesson ${p.lessonId} has no comparison "${key}"`);
      for (const name of p.terms ?? [...termNames]) {
        // The same term taught in two lessons would print two definitions under one heading.
        if (seenTerms.has(name.toLowerCase())) problems.push(`section ${s.id}: the term "${name}" is listed twice`);
        seenTerms.add(name.toLowerCase());
        shown++;
      }
      for (const key of p.comparisons ?? [...keys]) {
        if (seenComparisons.has(key.toLowerCase())) problems.push(`section ${s.id}: the comparison "${key}" is listed twice`);
        seenComparisons.add(key.toLowerCase());
        shown++;
      }
    }
    const seenCards = new Set<string>();
    for (const id of s.facts?.cardIds ?? []) {
      if (!cardById.has(id)) problems.push(`section ${s.id}: flashcard ${id} does not exist`);
      if (seenCards.has(id)) problems.push(`section ${s.id}: flashcard ${id} is listed twice`);
      seenCards.add(id);
      shown++;
    }
    if (shown === 0) problems.push(`section ${s.id}: nothing is picked, so the section would be empty`);
  }
  return problems;
}

/** Turn the definitions into sections with their content. Anything that does not resolve is left out; `referenceProblems` reports it. */
export function buildLibrary(inputs: readonly ReferenceSectionInput[], content: ReferenceContent): ReferenceSection[] {
  const lessonById = new Map(content.lessons.map((l) => [l.id, l]));
  const cardById = new Map(content.flashcards.map((c) => [c.id, c]));
  const dayOf = (lessonId: string) => content.curriculum.find((d) => d.lessonIds.includes(lessonId))?.day ?? null;

  return inputs.map((raw) => {
    const s = ReferenceSectionSchema.parse(raw);
    const topicIds: string[] = [];
    const note = (id: string) => {
      if (!topicIds.includes(id)) topicIds.push(id);
    };
    const lessons: ReferenceSection["lessons"] = [];
    const terms: ReferenceTerm[] = [];
    const comparisons: ReferenceComparison[] = [];

    for (const p of s.picks) {
      const lesson = lessonById.get(p.lessonId);
      if (!lesson) continue;
      const topicId = lesson.objectiveIds[0];
      lessons.push({ id: lesson.id, title: lesson.title, day: dayOf(lesson.id) });
      for (const id of lesson.objectiveIds) note(id);
      // In the order the section lists them when it lists them, otherwise in the lesson's order.
      const pickedTerms = p.terms ? p.terms.map((name) => lesson.terminology.find((t) => t.term === name)).filter((t) => t !== undefined) : lesson.terminology;
      for (const t of pickedTerms) terms.push({ term: t.term, definition: t.definition, lessonId: lesson.id, topicId });
      const pickedComparisons = p.comparisons ? p.comparisons.map((key) => lesson.confusions.find((c) => comparisonKey(c) === key)).filter((c) => c !== undefined) : lesson.confusions;
      for (const c of pickedComparisons) comparisons.push({ a: c.a, b: c.b, distinction: c.distinction, lessonId: lesson.id, topicId });
    }

    const rows: ReferenceFact[] = [];
    for (const id of s.facts?.cardIds ?? []) {
      const card = cardById.get(id);
      if (!card) continue;
      rows.push({ cardId: card.id, front: card.front, back: card.back, topicId: card.objectiveId });
      note(card.objectiveId);
    }

    return { id: s.id, title: s.title, summary: s.summary, topicIds, lessons, facts: s.facts && rows.length ? { title: s.facts.title, rows } : null, terms, comparisons };
  });
}

/** The sections that draw on a lesson, in library order. */
export function sectionsForLesson(library: readonly ReferenceSection[], lessonId: string): ReferenceSection[] {
  return library.filter((s) => s.lessons.some((l) => l.id === lessonId));
}

/** The sections that draw on an objective or prerequisite topic, in library order. */
export function sectionsForTopic(library: readonly ReferenceSection[], topicId: string): ReferenceSection[] {
  return library.filter((s) => s.topicIds.includes(topicId));
}

/** Sections whose title, terms, comparisons or facts contain the text; an empty search matches every section. */
export function searchLibrary(library: readonly ReferenceSection[], text: string): ReferenceSection[] {
  const n = text.trim().toLowerCase();
  if (!n) return [...library];
  const has = (...parts: string[]) => parts.some((p) => p.toLowerCase().includes(n));
  return library.filter(
    (s) => has(s.title, s.summary) || s.terms.some((t) => has(t.term, t.definition)) || s.comparisons.some((c) => has(c.a, c.b, c.distinction)) || (s.facts?.rows.some((r) => has(r.front, r.back)) ?? false),
  );
}

/**
 * One section narrowed to the rows that contain the text. An empty search
 * changes nothing; a search that matches only the section's title or summary
 * keeps every row, since the whole section is then what was looked for.
 */
export function filterSection(section: ReferenceSection, text: string): ReferenceSection {
  const n = text.trim().toLowerCase();
  if (!n) return section;
  const has = (...parts: string[]) => parts.some((p) => p.toLowerCase().includes(n));
  const terms = section.terms.filter((t) => has(t.term, t.definition));
  const comparisons = section.comparisons.filter((c) => has(c.a, c.b, c.distinction));
  const rows = section.facts?.rows.filter((r) => has(r.front, r.back)) ?? [];
  if (terms.length + comparisons.length + rows.length === 0 && has(section.title, section.summary)) return section;
  return { ...section, terms, comparisons, facts: section.facts && rows.length ? { title: section.facts.title, rows } : null };
}

/** How many rows a section shows. */
export function sectionSize(section: ReferenceSection): number {
  return section.terms.length + section.comparisons.length + (section.facts?.rows.length ?? 0);
}

/** The size of a section in words, for its tile: "9 quick facts · 20 terms · 6 comparisons". */
export function sectionCounts(section: ReferenceSection): string {
  const part = (n: number, one: string, many: string) => (n === 0 ? null : `${n} ${n === 1 ? one : many}`);
  return [part(section.facts?.rows.length ?? 0, "quick fact", "quick facts"), part(section.terms.length, "term", "terms"), part(section.comparisons.length, "comparison", "comparisons")]
    .filter((x) => x !== null)
    .join(" · ");
}
