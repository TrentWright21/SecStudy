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
  ExamFormSchema,
  FlashcardSchema,
  LessonSchema,
  PrerequisiteTopicSchema,
  QuestionSchema,
  SourceRefSchema,
  type CurriculumDay,
  type ExamBlueprint,
  type ExamForm,
  type Flashcard,
  type Lesson,
  type PrerequisiteTopic,
  type Question,
  type SourceRef,
} from "@/lib/content/schemas";
import { formStatus, MOCK_EXAM_PBQS } from "@/lib/exams/blueprint";
import { labProblems, labSetProblems } from "@/lib/labs/integrity";
import { LabSchema, type Lab } from "@/lib/labs/schema";
import { pbqProblems } from "@/lib/pbq/integrity";
import { buildLibrary, referenceProblems, type ReferenceSectionInput } from "@/lib/reference/library";
import { PBQ_WEAKEST_REF, PbqSchema, PbqSetSchema, type Pbq, type PbqFormat, type PbqSet } from "@/lib/pbq/schema";
import { EXAM_REVIEW_REF, MIXED_UNSEEN_REF, SPECIAL_REFS, WEAK_TOPICS_REF } from "@/lib/scheduling/block-refs";
import { ANSWER_LENGTH_MIN_SAMPLE, ANSWER_LENGTH_WARN_PCT, answerLengthStat, type AnswerLengthStat } from "@/lib/validation/answer-length";

export interface ContentBundle {
  blueprint: ExamBlueprint;
  curriculum: CurriculumDay[];
  lessons: Lesson[];
  questions: Question[];
  flashcards: Flashcard[];
  sources: SourceRef[];
  /** Registered interactive diagram component names. */
  diagrams: string[];
  /** Mock exam forms. Optional so older bundles (and small test bundles) still validate. */
  examForms?: ExamForm[];
  /** Performance-based questions. Optional for the same reason. */
  pbqs?: Pbq[];
  /** The PBQ sets that study days run. When absent, PBQ blocks in the curriculum are not checked. */
  pbqSets?: PbqSet[];
  /** Labs. Optional so older bundles (and small test bundles) still validate. */
  labs?: Lab[];
  /** Prerequisite topics: taught, but not exam objectives. Optional; a bundle without them may hold no prerequisite content. */
  prerequisites?: PrerequisiteTopic[];
  /** The Reference Library's themed sections. When absent, the library is not checked. */
  referenceSections?: ReferenceSectionInput[];
}

/** Content filed under prerequisite topics. It is counted here and nowhere in objective coverage. */
export interface PrerequisiteReport {
  topics: number;
  lessons: number;
  /** Practice and lesson-check questions. A prerequisite question can be in no other pool. */
  questions: number;
  flashcards: number;
}

export interface LabReport {
  total: number;
  /** Graded tasks across all labs. */
  tasks: number;
  /** How many labs each domain has, by the domain of the lab's first objective. */
  byDomain: { domain: string; count: number }[];
  /** Registered simulations that no lab uses. */
  simulationsWithoutLab: string[];
}

export interface ReferenceReport {
  sections: number;
  /** Rows the library shows, counting a term again in each section that lists it. */
  terms: number;
  comparisons: number;
  facts: number;
  /** Objectives (and prerequisite topics) that at least one section draws on. */
  topics: number;
}

export interface PbqSetReport {
  setId: string;
  mode: PbqSet["mode"];
  pbqs: number;
  /** Sum of the PBQs' estimated minutes. */
  minutes: number;
  /** The curriculum days whose PBQ block runs this set. */
  days: number[];
}

export interface PbqReport {
  total: number;
  /** How many PBQs each simulation format has. Formats with none are listed with 0. */
  byFormat: { format: PbqFormat; count: number }[];
  sets: PbqSetReport[];
  /** PBQs on no set and on no exam form: offered on the PBQ page and to "weakest objectives" blocks. */
  unassigned: number;
  /** PBQs that open a mock exam and are held back from practice until it has been sat. */
  onExamForms: number;
}

export interface ExamFormReport {
  formId: string;
  ready: boolean;
  have: number;
  need: number;
  /** How often the correct choice is the longest one on this form (a test-taking tell). */
  answerLength: AnswerLengthStat;
  /** The performance-based questions that open the form. */
  pbqIds: string[];
  /** Sum of those PBQs' estimated minutes. */
  pbqMinutes: number;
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
  /** Lessons, questions and flashcards on the exam objectives. Prerequisite content is counted in `prerequisite`, not here. */
  counts: { lessons: number; questions: number; mockQuestions: number; flashcards: number; objectives: number; subtopics: number; days: number };
  prerequisite: PrerequisiteReport;
  examForms: ExamFormReport[];
  /** The same answer-length measurement for each pool the learner practises from (practice, lesson-check, diagnostic). */
  answerLengthByPool: { pool: string; stat: AnswerLengthStat }[];
  pbq: PbqReport;
  labs: LabReport;
  reference: ReferenceReport;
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
  const prerequisites = b.prerequisites ?? [];
  check(PrerequisiteTopicSchema, prerequisites, "prerequisite topic", errors);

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
    ["prerequisite topic", prerequisites.map((x) => x.id)],
    ["prerequisite subtopic", prerequisites.flatMap((t) => t.subtopics.map((s) => s.id))],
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
  // Prerequisite topics are valid for lessons, questions and flashcards only. Days, PBQs, labs and exam forms are checked
  // against the exam objectives alone, which is what keeps prerequisite content out of everything exam-shaped.
  const preIds = new Set(prerequisites.map((t) => t.id));
  const preSubIds = new Set(prerequisites.flatMap((t) => t.subtopics.map((s) => s.id)));
  for (const t of prerequisites) for (const s of t.subtopics) if (!s.id.startsWith(t.id + ".")) errors.push(`prerequisite topic ${t.id}: subtopic ${s.id} is not numbered under it`);
  const preLessonIds = new Set(b.lessons.filter((l) => l.objectiveIds.some((o) => preIds.has(o))).map((l) => l.id));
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
    for (const o of l.objectiveIds) if (!objIds.has(o) && !preIds.has(o)) errors.push(`lesson ${l.id}: unknown objective ${o}`);
    for (const s of l.subtopicIds) if (!subIds.has(s) && !preSubIds.has(s)) errors.push(`lesson ${l.id}: unknown subtopic ${s}`);
    if (preLessonIds.has(l.id)) {
      // A prerequisite lesson teaches prerequisite topics only, so no part of it can be mistaken for exam coverage.
      if (l.objectiveIds.some((o) => !preIds.has(o))) errors.push(`lesson ${l.id}: mixes prerequisite topics with exam objectives`);
      for (const s of l.subtopicIds) if (!l.objectiveIds.some((o) => s.startsWith(o + "."))) errors.push(`lesson ${l.id}: subtopic ${s} is not under one of its topics`);
    }
    for (const c of l.checks) {
      if (!questionIds.has(c.questionId)) errors.push(`lesson ${l.id}: knowledge check references missing question ${c.questionId}`);
    }
    for (const v of l.visuals) if (!diagrams.has(v.component)) errors.push(`lesson ${l.id}: unknown diagram component ${v.component}`);
    checkSources(`lesson ${l.id}`, l.sourceIds);
  }

  for (const q of b.questions) {
    if (q.examVersion !== examVersion) errors.push(`question ${q.id}: exam version ${q.examVersion} != ${examVersion}`);
    if (!objIds.has(q.objectiveId) && !preIds.has(q.objectiveId)) errors.push(`question ${q.id}: unknown objective ${q.objectiveId}`);
    if (!subIds.has(q.subtopicId) && !preSubIds.has(q.subtopicId)) errors.push(`question ${q.id}: unknown subtopic ${q.subtopicId}`);
    if (preIds.has(q.objectiveId)) {
      // The diagnostic and the mock exams measure the exam objectives. A prerequisite question in either would count toward a result it has no place in.
      if (q.pool === "mock" || q.pool === "diagnostic") errors.push(`question ${q.id}: a prerequisite question cannot be in the ${q.pool} pool`);
      if (lessonIds.has(q.lessonId) && !preLessonIds.has(q.lessonId)) errors.push(`question ${q.id}: prerequisite question links to ${q.lessonId}, which is not a prerequisite lesson`);
    } else if (preLessonIds.has(q.lessonId)) errors.push(`question ${q.id}: links to prerequisite lesson ${q.lessonId} but is filed under exam objective ${q.objectiveId}`);
    if (!lessonIds.has(q.lessonId)) {
      if (plannedLessonIds.has(q.lessonId)) warnings.push(`question ${q.id}: links to planned lesson ${q.lessonId} (not yet authored)`);
      else errors.push(`question ${q.id}: unknown lesson ${q.lessonId}`);
    }
    if (!q.id.startsWith(`q-${q.objectiveId.replace(".", "-")}-`)) errors.push(`question ${q.id}: id does not match objective ${q.objectiveId}`);
    checkSources(`question ${q.id}`, q.sourceIds);
  }

  for (const f of b.flashcards) {
    if (f.examVersion !== examVersion) errors.push(`flashcard ${f.id}: exam version ${f.examVersion} != ${examVersion}`);
    if (!objIds.has(f.objectiveId) && !preIds.has(f.objectiveId)) errors.push(`flashcard ${f.id}: unknown objective ${f.objectiveId}`);
    if (!subIds.has(f.subtopicId) && !preSubIds.has(f.subtopicId)) errors.push(`flashcard ${f.id}: unknown subtopic ${f.subtopicId}`);
    if (!f.subtopicId.startsWith(f.objectiveId + ".")) errors.push(`flashcard ${f.id}: subtopic ${f.subtopicId} not under objective ${f.objectiveId}`);
    if (preIds.has(f.objectiveId) !== preLessonIds.has(f.lessonId) && lessonIds.has(f.lessonId)) errors.push(`flashcard ${f.id}: a prerequisite card belongs to a prerequisite lesson, and no other card does`);
    if (!lessonIds.has(f.lessonId)) errors.push(`flashcard ${f.id}: unknown lesson ${f.lessonId}`);
  }

  // Mock-exam questions must be reserved: never referenced by lessons.
  const mockIds = new Set(b.questions.filter((q) => q.pool === "mock").map((q) => q.id));
  for (const l of b.lessons) for (const c of l.checks) if (mockIds.has(c.questionId)) errors.push(`lesson ${l.id}: uses reserved mock question ${c.questionId}`);

  // --- Mock exam forms -------------------------------------------------------
  // Every reserved question belongs to exactly one form, a form holds only
  // reserved questions, and a form is either empty/incomplete (reported, not
  // offered to the learner) or an exact match for the blueprint.
  const forms = b.examForms ?? [];
  check(ExamFormSchema, forms, "exam form", errors);
  for (const d of dupes(forms.map((f) => f.id))) errors.push(`duplicate exam form id ${d}`);
  const questionById = new Map(b.questions.map((q) => [q.id, q]));
  const spec = {
    questions: b.blueprint.maxQuestions,
    minutes: b.blueprint.durationMinutes,
    domains: b.blueprint.domains.map((d) => ({ id: d.id, weight: d.weight })),
    pbqs: MOCK_EXAM_PBQS,
  };
  const formPbqById = new Map((b.pbqs ?? []).map((p) => [p.id, p]));
  const formOf = new Map<string, string>();
  /** The form each performance-based question opens. */
  const formOfPbq = new Map<string, string>();
  const examForms: ExamFormReport[] = [];
  for (const f of forms) {
    if (!ExamFormSchema.safeParse(f).success) continue;
    const st = formStatus(f, questionById, spec, formPbqById);
    for (const p of st.problems) errors.push(`exam form ${f.id}: ${p}`);
    for (const id of new Set(f.pbqIds)) {
      const other = formOfPbq.get(id);
      if (other) errors.push(`pbq ${id} is used by two exam forms (${other} and ${f.id})`);
      else formOfPbq.set(id, f.id);
    }
    const formPbqs = f.pbqIds.flatMap((id) => formPbqById.get(id) ?? []);
    const pbqMinutes = formPbqs.reduce((n, p) => n + p.estimatedMinutes, 0);
    // The questions need most of the clock: three long PBQs would leave too little for them.
    if (pbqMinutes > spec.minutes / 3)
      warnings.push(`exam form ${f.id}: its performance-based questions are estimated at ${pbqMinutes} minutes, more than a third of the ${spec.minutes}-minute exam`);
    for (const d of dupes(formPbqs.map((p) => (p.objectiveIds?.[0] ?? "").split(".")[0]))) errors.push(`exam form ${f.id}: two of its performance-based questions are from domain ${d}`);
    if (st.problems.length === 0 && st.have === st.need && st.pbqs.have !== st.pbqs.need)
      warnings.push(`exam form ${f.id}: ${st.pbqs.have} of ${st.pbqs.need} performance-based questions chosen`);
    for (const id of new Set(f.questionIds)) {
      const other = formOf.get(id);
      if (other) errors.push(`question ${id} is used by two exam forms (${other} and ${f.id})`);
      else formOf.set(id, f.id);
    }
    if (st.have !== st.need && st.problems.length === 0)
      warnings.push(`exam form ${f.id}: ${st.have} of ${st.need} questions written (${st.byDomain.map((d) => `domain ${d.domainId} ${d.have}/${d.need}`).join(", ")})`);
    const answerLength = answerLengthStat(f.questionIds.flatMap((id) => questionById.get(id) ?? []));
    if (st.ready && answerLength.pct >= ANSWER_LENGTH_WARN_PCT)
      warnings.push(
        `exam form ${f.id}: the correct choice is the longest in ${answerLength.correctLongest} of ${answerLength.single} single-answer questions (${answerLength.pct}%; chance would give about ${answerLength.chancePct}%). Even out the choice lengths.`,
      );
    examForms.push({ formId: f.id, ready: st.ready, have: st.have, need: st.need, answerLength, pbqIds: [...f.pbqIds], pbqMinutes });
  }
  for (const id of mockIds) if (!formOf.has(id)) errors.push(`question ${id}: reserved mock question is not on any exam form`);

  // The same tell in the pools the learner practises from. A handful of
  // questions says nothing, so small pools are measured but not warned about.
  const answerLengthByPool: ValidationReport["answerLengthByPool"] = [];
  for (const pool of ["practice", "lesson-check", "diagnostic"]) {
    const stat = answerLengthStat(b.questions.filter((q) => q.pool === pool));
    if (stat.single === 0) continue;
    answerLengthByPool.push({ pool, stat });
    if (stat.single >= ANSWER_LENGTH_MIN_SAMPLE && stat.pct >= ANSWER_LENGTH_WARN_PCT)
      warnings.push(
        `${pool} questions: the correct choice is the longest in ${stat.correctLongest} of ${stat.single} single-answer questions (${stat.pct}%; chance would give about ${stat.chancePct}%). Even out the choice lengths.`,
      );
  }

  // A reserved question must not be a reworded copy of a question the learner
  // meets elsewhere. Exact duplicates are caught above; this catches near copies.
  const words = (text: string) => new Set(norm(text).split(" ").filter((w) => w.length > 3));
  const stemWords = b.questions.map((q) => ({ q, w: words(q.stem) }));
  for (const m of stemWords.filter((x) => x.q.pool === "mock")) {
    for (const o of stemWords) {
      if (o.q.id === m.q.id || (o.q.pool === "mock" && o.q.id < m.q.id)) continue;
      let shared = 0;
      for (const w of m.w) if (o.w.has(w)) shared++;
      const union = m.w.size + o.w.size - shared;
      if (union > 0 && shared / union >= 0.7) errors.push(`question ${m.q.id}: stem is too close to ${o.q.id} (${Math.round((100 * shared) / union)}% of words shared)`);
    }
  }

  // --- Performance-based questions ---------------------------------------------
  // Every PBQ is well formed, its answer key is consistent, it cites verified
  // sources, and a study day only runs PBQs whose lessons have been taught.
  const pbqs = b.pbqs ?? [];
  const pbqSets = b.pbqSets ?? [];
  check(PbqSchema, pbqs, "pbq", errors);
  check(PbqSetSchema, pbqSets, "pbq set", errors);
  for (const d of dupes(pbqs.map((p) => p.id))) errors.push(`duplicate pbq id ${d}`);
  for (const d of dupes(pbqSets.map((x) => x.id))) errors.push(`duplicate pbq set id ${d}`);
  for (const d of dupes(pbqs.map((p) => norm(p.title)))) errors.push(`duplicate pbq title: "${d}"`);
  const firstDayOfLesson = new Map<string, number>();
  for (const d of [...b.curriculum].sort((x, y) => x.day - y.day)) for (const id of d.lessonIds) if (!firstDayOfLesson.has(id)) firstDayOfLesson.set(id, d.day);
  for (const p of pbqs) {
    if (!PbqSchema.safeParse(p).success) continue;
    if (p.examVersion !== examVersion) errors.push(`pbq ${p.id}: exam version ${p.examVersion} != ${examVersion}`);
    for (const o of p.objectiveIds) if (!objIds.has(o)) errors.push(`pbq ${p.id}: unknown objective ${o}`);
    for (const l of p.lessonIds) if (!lessonIds.has(l)) errors.push(`pbq ${p.id}: unknown lesson ${l}`);
    checkSources(`pbq ${p.id}`, p.sourceIds);
    for (const problem of pbqProblems(p)) errors.push(`pbq ${p.id}: ${problem}`);
  }
  const pbqById = new Map(pbqs.map((p) => [p.id, p]));
  const setOf = new Map<string, string>();
  for (const set of pbqSets) {
    for (const d of dupes(set.pbqIds)) errors.push(`pbq set ${set.id}: lists ${d} twice`);
    for (const id of new Set(set.pbqIds)) {
      if (!pbqById.has(id)) errors.push(`pbq set ${set.id}: unknown pbq ${id}`);
      const other = setOf.get(id);
      if (other) errors.push(`pbq ${id} is on two sets (${other} and ${set.id})`);
      else setOf.set(id, set.id);
    }
    if (set.pbqIds.length === 0) warnings.push(`pbq set ${set.id}: no PBQs written yet`);
  }
  // A PBQ that opens a mock exam is held back for it, so a study day cannot run it first.
  for (const [id, formId] of formOfPbq) if (setOf.has(id)) errors.push(`pbq ${id} opens exam form ${formId} and is also on set ${setOf.get(id)}`);
  const setById = new Map(pbqSets.map((x) => [x.id, x]));
  const daysOfSet = new Map<string, number[]>();
  if (b.pbqSets) {
    for (const d of b.curriculum) {
      for (const block of d.blocks) {
        if (block.kind !== "pbq") continue;
        if (!block.ref) {
          errors.push(`day ${d.day}: PBQ block "${block.title}" names no PBQ set`);
          continue;
        }
        if (block.ref === PBQ_WEAKEST_REF) continue;
        const set = setById.get(block.ref);
        if (!set) {
          errors.push(`day ${d.day}: PBQ block names unknown set ${block.ref}`);
          continue;
        }
        daysOfSet.set(set.id, [...(daysOfSet.get(set.id) ?? []), d.day]);
        const members = set.pbqIds.flatMap((id) => pbqById.get(id) ?? []);
        for (const p of members) {
          for (const l of p.lessonIds) {
            const taught = firstDayOfLesson.get(l);
            if (taught !== undefined && taught > d.day) errors.push(`day ${d.day}: pbq ${p.id} needs lesson ${l}, which is not taught until day ${taught}`);
          }
        }
        const minutes = members.reduce((n, p) => n + p.estimatedMinutes, 0);
        if (minutes > block.minutes * 1.34) warnings.push(`day ${d.day}: pbq set ${set.id} is estimated at ${minutes} minutes but its block has ${block.minutes}`);
      }
    }
    for (const set of pbqSets) {
      const days = daysOfSet.get(set.id) ?? [];
      if (days.length === 0) warnings.push(`pbq set ${set.id}: no study day runs it`);
      // A set is sat once, so its exam-mode results are first attempts.
      if (days.length > 1) errors.push(`pbq set ${set.id}: used by more than one day (${days.join(", ")})`);
    }
  }
  const pbqReport: PbqReport = {
    total: pbqs.length,
    byFormat: PbqSchema.shape.format.options.map((format) => ({ format, count: pbqs.filter((p) => p.format === format).length })),
    sets: pbqSets.map((set) => ({
      setId: set.id,
      mode: set.mode,
      pbqs: set.pbqIds.length,
      minutes: set.pbqIds.reduce((n, id) => n + (pbqById.get(id)?.estimatedMinutes ?? 0), 0),
      days: daysOfSet.get(set.id) ?? [],
    })),
    unassigned: pbqs.filter((p) => !setOf.has(p.id) && !formOfPbq.has(p.id)).length,
    onExamForms: pbqs.filter((p) => formOfPbq.has(p.id)).length,
  };

  // --- Labs --------------------------------------------------------------------
  // Every lab is well formed, runs a registered simulation that its lesson
  // shows, and cites verified sources that the lesson also cites.
  const labs = b.labs ?? [];
  check(LabSchema, labs, "lab", errors);
  const soundLabs = labs.filter((l) => LabSchema.safeParse(l).success);
  for (const problem of labSetProblems(soundLabs)) errors.push(`labs: ${problem}`);
  const lessonById = new Map(b.lessons.map((l) => [l.id, l]));
  for (const l of soundLabs) {
    if (l.examVersion !== examVersion) errors.push(`lab ${l.id}: exam version ${l.examVersion} != ${examVersion}`);
    for (const o of l.objectiveIds) if (!objIds.has(o)) errors.push(`lab ${l.id}: unknown objective ${o}`);
    if (!b.diagrams.includes(l.component)) errors.push(`lab ${l.id}: simulation ${l.component} is not registered`);
    checkSources(`lab ${l.id}`, l.sourceIds);
    for (const problem of labProblems(l)) errors.push(`lab ${l.id}: ${problem}`);
    const lesson = lessonById.get(l.lessonId);
    if (!lesson) {
      errors.push(`lab ${l.id}: unknown lesson ${l.lessonId}`);
      continue;
    }
    if (!lesson.visuals.some((v) => v.component === l.component)) errors.push(`lab ${l.id}: lesson ${lesson.id} does not show simulation ${l.component}`);
    for (const o of l.objectiveIds) if (!lesson.objectiveIds.includes(o)) errors.push(`lab ${l.id}: objective ${o} is not an objective of lesson ${lesson.id}`);
    for (const id of l.sourceIds) if (!lesson.sourceIds.includes(id)) errors.push(`lab ${l.id}: source ${id} is not cited by lesson ${lesson.id}`);
  }
  const usedSims = new Set(soundLabs.map((l) => l.component));
  const labReport: LabReport = {
    total: labs.length,
    tasks: soundLabs.reduce((n, l) => n + l.tasks.length, 0),
    byDomain: b.blueprint.domains.map((d) => ({ domain: d.id, count: soundLabs.filter((l) => l.objectiveIds[0].startsWith(d.id + ".")).length })),
    simulationsWithoutLab: b.diagrams.filter((d) => !usedSims.has(d as Lab["component"])),
  };

  // --- Reference library -------------------------------------------------------
  // A section holds no text of its own, only names of lesson content; every
  // name must still match, and every lesson must belong to a section so that
  // a lesson can open its part of the library.
  const referenceSections = b.referenceSections ?? [];
  const referenceContent = { lessons: b.lessons, flashcards: b.flashcards, curriculum: b.curriculum };
  const referenceErrors = referenceProblems(referenceSections, referenceContent);
  for (const problem of referenceErrors) errors.push(`reference ${problem}`);
  const library = referenceErrors.length ? [] : buildLibrary(referenceSections, referenceContent);
  if (b.referenceSections && !referenceErrors.length)
    for (const l of b.lessons) if (!library.some((s) => s.lessons.some((x) => x.id === l.id))) errors.push(`reference: lesson ${l.id} belongs to no section`);
  const referenceReport: ReferenceReport = {
    sections: library.length,
    terms: library.reduce((n, s) => n + s.terms.length, 0),
    comparisons: library.reduce((n, s) => n + s.comparisons.length, 0),
    facts: library.reduce((n, s) => n + (s.facts?.rows.length ?? 0), 0),
    topics: new Set(library.flatMap((s) => s.topicIds)).size,
  };

  // The first day whose lesson teaches each objective. A day can only review what an earlier day taught.
  const firstTaughtOn = new Map<string, number>();
  for (const d of [...b.curriculum].sort((x, y) => x.day - y.day)) {
    for (const id of d.lessonIds) for (const o of b.lessons.find((l) => l.id === id)?.objectiveIds ?? []) if (!firstTaughtOn.has(o)) firstTaughtOn.set(o, d.day);
  }

  const scheduledSubs = new Set<string>();
  for (const d of b.curriculum) {
    for (const o of [...d.objectiveIds, ...d.reviewObjectiveIds]) if (!objIds.has(o)) errors.push(`day ${d.day}: unknown objective ${o}`);
    for (const o of d.reviewObjectiveIds) {
      const taught = firstTaughtOn.get(o);
      if (objIds.has(o) && taught !== undefined && taught >= d.day) errors.push(`day ${d.day}: lists objective ${o} for review, but it is first taught on day ${taught}`);
    }
    for (const s of d.subtopicIds) {
      if (!subIds.has(s)) errors.push(`day ${d.day}: unknown subtopic ${s}`);
      scheduledSubs.add(s);
    }
    for (const id of d.lessonIds) if (!lessonIds.has(id)) warnings.push(`day ${d.day}: lesson ${id} is planned but not yet authored`);
    // A remediation or quiz block must have something to choose its questions from, or the day would show an empty block.
    const reviews = d.reviewObjectiveIds.length > 0 || d.objectiveIds.length > 0;
    for (const block of d.blocks) {
      if (block.kind === "remediation") {
        if (block.ref) {
          if (b.examForms && !forms.some((f) => f.id === block.ref)) errors.push(`day ${d.day}: remediation block names unknown mock exam ${block.ref}`);
        } else if (!reviews) errors.push(`day ${d.day}: remediation block "${block.title}" names no mock exam and the day lists no objectives to review`);
      }
      if (block.kind === "check") {
        if (block.ref === WEAK_TOPICS_REF) {
          if (!d.blocks.some((x) => x.kind === "remediation")) errors.push(`day ${d.day}: weak-topic quiz has no remediation block on the same day to follow`);
        } else if (block.ref !== MIXED_UNSEEN_REF && !block.ref && !reviews) {
          errors.push(`day ${d.day}: quiz block "${block.title}" names no lesson and the day lists no objectives to review`);
        }
      }
      // A learn block teaches one of the day's lessons or is the orientation. One that names nothing on a day with no lesson would show an empty screen.
      if (block.kind === "learn") {
        const special = SPECIAL_REFS.learn.includes(block.ref ?? "");
        if (!special && block.ref && !d.lessonIds.includes(block.ref)) errors.push(`day ${d.day}: learn block names ${block.ref}, which is not one of the day's lessons`);
        if (!special && !block.ref && d.lessonIds.length === 0) errors.push(`day ${d.day}: learn block "${block.title}" names no lesson and the day plans none`);
      }
      // A review or closing block may name one of the special contents, and nothing else.
      if ((block.kind === "review" || block.kind === "reflect") && block.ref && !SPECIAL_REFS[block.kind].includes(block.ref)) {
        errors.push(`day ${d.day}: ${block.kind} block names ${block.ref}, which is not a known content for that kind of block`);
      }
      if (block.kind === "reflect" && block.ref === EXAM_REVIEW_REF && !d.blocks.some((x) => x.kind === "exam" && x.ref)) {
        errors.push(`day ${d.day}: the exam review block has no mock exam on the same day to review`);
      }
    }
  }
  for (const s of subIds) if (!scheduledSubs.has(s)) errors.push(`subtopic ${s} is not scheduled on any curriculum day`);

  // --- Coverage ----------------------------------------------------------------
  const coverage: ObjectiveCoverage[] = b.blueprint.objectives.map((o) => {
    const ls = b.lessons.filter((l) => l.objectiveIds.includes(o.id));
    const taught = new Set(ls.flatMap((l) => l.subtopicIds));
    // Reserved mock questions are not study material, so they never count toward coverage.
    const qs = b.questions.filter((q) => q.objectiveId === o.id && q.pool !== "mock");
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

  const preQuestions = b.questions.filter((q) => preIds.has(q.objectiveId)).length;
  const preCards = b.flashcards.filter((f) => preIds.has(f.objectiveId)).length;
  for (const t of prerequisites) if (!b.lessons.some((l) => l.objectiveIds.includes(t.id))) warnings.push(`prerequisite topic ${t.id}: no lesson yet`);

  return {
    errors,
    warnings,
    coverage,
    counts: {
      lessons: b.lessons.length - preLessonIds.size,
      questions: b.questions.length - mockIds.size - preQuestions,
      mockQuestions: mockIds.size,
      flashcards: b.flashcards.length - preCards,
      objectives: b.blueprint.objectives.length,
      subtopics: subIds.size,
      days: b.curriculum.length,
    },
    prerequisite: { topics: prerequisites.length, lessons: preLessonIds.size, questions: preQuestions, flashcards: preCards },
    examForms,
    answerLengthByPool,
    pbq: pbqReport,
    labs: labReport,
    reference: referenceReport,
  };
}
