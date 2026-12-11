/**
 * Content validation: schemas, references, answer keys, duplicates, sources,
 * and objective coverage. Used by `npm run validate:content` and unit tests.
 *
 * Errors break the build pipeline. Coverage gaps are reported separately so
 * the report can say honestly what is authored, validated, and missing.
 */
import { z } from "zod";
import {
  CurriculumDaySchema,
  ExamBlueprintSchema,
  FlashcardSchema,
  LessonSchema,
  QuestionSchema,
  SourceRefSchema,
  type CurriculumDay,
  type ExamBlueprint,
  type Flashcard,
  type Lesson,
  type Question,
  type SourceRef,
} from "@/lib/content/schemas";

export interface ContentBundle {
  blueprint: ExamBlueprint;
  curriculum: CurriculumDay[];
  lessons: Lesson[];
  questions: Question[];
  flashcards: Flashcard[];
  sources: SourceRef[];
  /** Registered interactive diagram component names. */
  diagrams: string[];
}

export interface ObjectiveCoverage {
  objectiveId: string;
  lessons: number;
  questions: number;
  flashcards: number;
  subtopics: number;
  subtopicsWithLessons: number;
  subtopicsScheduled: number;
  status: "missing" | "partial" | "authored" | "validated";
}

export interface ValidationReport {
  errors: string[];
  warnings: string[];
  coverage: ObjectiveCoverage[];
  counts: { lessons: number; questions: number; flashcards: number; objectives: number; subtopics: number; days: number };
}

function check<T>(schema: z.ZodType<T>, items: unknown[], label: string, errors: string[]) {
  for (const item of items) {
    const r = schema.safeParse(item);
    if (!r.success) {
      const id = (item as { id?: string; day?: number })?.id ?? (item as { day?: number })?.day ?? "?";
      for (const iss of r.error.issues) errors.push(`${label} ${id}: ${iss.path.join(".")} ${iss.message}`);
    }
  }
}

function dupes(ids: string[]): string[] {
  const seen = new Set<string>();
  const d = new Set<string>();
  for (const i of ids) {
    if (seen.has(i)) d.add(i);
    else seen.add(i);
  }
  return [...d];
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function validateContent(b: ContentBundle): ValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  // --- Schemas ------------------------------------------------------------
  const bp = ExamBlueprintSchema.safeParse(b.blueprint);
  if (!bp.success) for (const i of bp.error.issues) errors.push(`blueprint: ${i.path.join(".")} ${i.message}`);
  check(SourceRefSchema, b.sources, "source", errors);
  check(CurriculumDaySchema, b.curriculum, "day", errors);
  check(LessonSchema, b.lessons, "lesson", errors);
  check(QuestionSchema, b.questions, "question", errors);
  check(FlashcardSchema, b.flashcards, "flashcard", errors);

  const weightSum = b.blueprint.domains.reduce((s, d) => s + d.weight, 0);
  if (weightSum !== 100) errors.push(`blueprint: domain weights sum to ${weightSum}, expected 100`);

  // --- Uniqueness ------------------------------------------------------------
  for (const [label, ids] of [
    ["lesson", b.lessons.map((x) => x.id)],
    ["question", b.questions.map((x) => x.id)],
    ["flashcard", b.flashcards.map((x) => x.id)],
    ["source", b.sources.map((x) => x.id)],
    ["objective", b.blueprint.objectives.map((x) => x.id)],
    ["subtopic", b.blueprint.objectives.flatMap((o) => o.subtopics.map((s) => s.id))],
  ] as const) {
    for (const d of dupes([...ids])) errors.push(`duplicate ${label} id ${d}`);
  }
  const days = b.curriculum.map((d) => d.day).sort((x, y) => x - y);
  if (days.length !== 60 || days.some((d, i) => d !== i + 1)) errors.push("curriculum must contain days 1..60 exactly once");

  // Duplicate content (same stem or same flashcard front).
  for (const d of dupes(b.questions.map((q) => norm(q.stem)))) errors.push(`duplicate question stem: "${d.slice(0, 60)}..."`);
  for (const d of dupes(b.flashcards.map((f) => norm(f.front)))) errors.push(`duplicate flashcard front: "${d}"`);

  // --- References ------------------------------------------------------------
  const objIds = new Set(b.blueprint.objectives.map((o) => o.id));
  const subIds = new Set(b.blueprint.objectives.flatMap((o) => o.subtopics.map((s) => s.id)));
  const lessonIds = new Set(b.lessons.map((l) => l.id));
  const questionIds = new Set(b.questions.map((q) => q.id));
  const sourceById = new Map(b.sources.map((s) => [s.id, s]));
  const diagrams = new Set(b.diagrams);
  const examVersion = b.blueprint.examVersion;
  const plannedLessonIds = new Set(b.curriculum.flatMap((d) => d.lessonIds));

  const checkSources = (owner: string, ids: string[]) => {
    for (const id of ids) {
      const s = sourceById.get(id);
      if (!s) errors.push(`${owner}: unknown source ${id}`);
      else if (!s.verified) errors.push(`${owner}: cites unverified source ${id}`);
    }
  };

  for (const l of b.lessons) {
    if (l.examVersion !== examVersion) errors.push(`lesson ${l.id}: exam version ${l.examVersion} != ${examVersion}`);
    for (const o of l.objectiveIds) if (!objIds.has(o)) errors.push(`lesson ${l.id}: unknown objective ${o}`);
    for (const s of l.subtopicIds) if (!subIds.has(s)) errors.push(`lesson ${l.id}: unknown subtopic ${s}`);
    for (const c of l.checks) {
      if (!questionIds.has(c.questionId)) errors.push(`lesson ${l.id}: knowledge check references missing question ${c.questionId}`);
    }
    for (const v of l.visuals) if (!diagrams.has(v.component)) errors.push(`lesson ${l.id}: unknown diagram component ${v.component}`);
    checkSources(`lesson ${l.id}`, l.sourceIds);
  }

  for (const q of b.questions) {
    if (q.examVersion !== examVersion) errors.push(`question ${q.id}: exam version ${q.examVersion} != ${examVersion}`);
    if (!objIds.has(q.objectiveId)) errors.push(`question ${q.id}: unknown objective ${q.objectiveId}`);
    if (!subIds.has(q.subtopicId)) errors.push(`question ${q.id}: unknown subtopic ${q.subtopicId}`);
    if (!lessonIds.has(q.lessonId)) {
      if (plannedLessonIds.has(q.lessonId)) warnings.push(`question ${q.id}: links to planned lesson ${q.lessonId} (not yet authored)`);
      else errors.push(`question ${q.id}: unknown lesson ${q.lessonId}`);
    }
    if (!q.id.startsWith(`q-${q.objectiveId.replace(".", "-")}-`)) errors.push(`question ${q.id}: id does not match objective ${q.objectiveId}`);
    checkSources(`question ${q.id}`, q.sourceIds);
  }

  for (const f of b.flashcards) {
    if (f.examVersion !== examVersion) errors.push(`flashcard ${f.id}: exam version ${f.examVersion} != ${examVersion}`);
    if (!objIds.has(f.objectiveId)) errors.push(`flashcard ${f.id}: unknown objective ${f.objectiveId}`);
    if (!subIds.has(f.subtopicId)) errors.push(`flashcard ${f.id}: unknown subtopic ${f.subtopicId}`);
    if (!lessonIds.has(f.lessonId)) errors.push(`flashcard ${f.id}: unknown lesson ${f.lessonId}`);
  }

  // Mock-exam questions must be reserved: never referenced by lessons.
  const mockIds = new Set(b.questions.filter((q) => q.pool === "mock").map((q) => q.id));
  for (const l of b.lessons) for (const c of l.checks) if (mockIds.has(c.questionId)) errors.push(`lesson ${l.id}: uses reserved mock question ${c.questionId}`);

  const scheduledSubs = new Set<string>();
  for (const d of b.curriculum) {
    for (const o of [...d.objectiveIds, ...d.reviewObjectiveIds]) if (!objIds.has(o)) errors.push(`day ${d.day}: unknown objective ${o}`);
    for (const s of d.subtopicIds) {
      if (!subIds.has(s)) errors.push(`day ${d.day}: unknown subtopic ${s}`);
      scheduledSubs.add(s);
    }
    for (const id of d.lessonIds) if (!lessonIds.has(id)) warnings.push(`day ${d.day}: lesson ${id} is planned but not yet authored`);
  }
  for (const s of subIds) if (!scheduledSubs.has(s)) errors.push(`subtopic ${s} is not scheduled on any curriculum day`);

  // --- Coverage ----------------------------------------------------------------
  const coverage: ObjectiveCoverage[] = b.blueprint.objectives.map((o) => {
    const ls = b.lessons.filter((l) => l.objectiveIds.includes(o.id));
    const taught = new Set(ls.flatMap((l) => l.subtopicIds));
    const qs = b.questions.filter((q) => q.objectiveId === o.id);
    const fs = b.flashcards.filter((f) => f.objectiveId === o.id);
    const subtopicsWithLessons = o.subtopics.filter((s) => taught.has(s.id)).length;
    let status: ObjectiveCoverage["status"] = "missing";
    if (ls.length || qs.length) status = "partial";
    if (subtopicsWithLessons === o.subtopics.length && qs.length >= 5 && fs.length >= 5) {
      status = ls.every((l) => l.status === "validated") && qs.every((q) => q.status === "validated") ? "validated" : "authored";
    }
    return {
      objectiveId: o.id,
      lessons: ls.length,
      questions: qs.length,
      flashcards: fs.length,
      subtopics: o.subtopics.length,
      subtopicsWithLessons,
      subtopicsScheduled: o.subtopics.filter((s) => scheduledSubs.has(s.id)).length,
      status,
    };
  });
  for (const c of coverage) {
    if (c.lessons === 0) warnings.push(`objective ${c.objectiveId}: no lessons yet`);
    if (c.questions === 0) warnings.push(`objective ${c.objectiveId}: no practice questions yet`);
  }

  return {
    errors,
    warnings,
    coverage,
    counts: {
      lessons: b.lessons.length,
      questions: b.questions.length,
      flashcards: b.flashcards.length,
      objectives: b.blueprint.objectives.length,
      subtopics: subIds.size,
      days: b.curriculum.length,
    },
  };
}
