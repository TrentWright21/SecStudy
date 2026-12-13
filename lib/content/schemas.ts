/**
 * Zod schemas for all educational content.
 *
 * Content lives in /content as typed data modules. Every module is parsed with
 * these schemas by `npm run validate:content` and by the unit tests, so a typo
 * in an id or a missing explanation fails the build pipeline instead of
 * silently shipping.
 *
 * The schemas are certification-agnostic: `examVersion` scopes every item, so a
 * future Network+ curriculum can reuse them.
 */
import { z } from "zod";

export const ExamVersionSchema = z.enum(["SY0-801"]);
export type ExamVersion = z.infer<typeof ExamVersionSchema>;

/** "1.1", "4.8" etc. */
export const ObjectiveIdSchema = z.string().regex(/^[1-9]\.[1-9][0-9]?$/, "objective id like 1.1");
export const DomainIdSchema = z.enum(["1", "2", "3", "4", "5"]);
export type DomainId = z.infer<typeof DomainIdSchema>;

/**
 * Prerequisite topics: knowledge the course teaches because later lessons
 * assume it, although the exam blueprint does not list it as an objective
 * (Day 3's networking refresher). They are numbered under a domain "0" that
 * is not an exam domain: "0.1", with subtopic groups "0.1.a".
 *
 * A lesson, question or flashcard may sit under an exam objective or under a
 * prerequisite topic. Nothing else may: curriculum days, PBQs, labs and mock
 * exams name exam objectives only, so prerequisite content never reaches
 * coverage, mastery, readiness or any exam-style question set.
 */
export const PREREQUISITE_DOMAIN_ID = "0";
export const PrerequisiteIdSchema = z.string().regex(/^0\.[1-9][0-9]?$/, "prerequisite topic id like 0.1");
/** An exam objective ("1.1") or a prerequisite topic ("0.1"). */
export const TopicIdSchema = z.string().regex(/^[0-9]\.[1-9][0-9]?$/, "objective id like 1.1, or prerequisite topic id like 0.1");
/** An exam domain, or "0" for prerequisite topics. */
export const TopicDomainIdSchema = z.enum([PREREQUISITE_DOMAIN_ID, "1", "2", "3", "4", "5"]);
export type TopicDomainId = z.infer<typeof TopicDomainIdSchema>;

export const PrerequisiteTopicSchema = z.object({
  id: PrerequisiteIdSchema,
  title: z.string().min(1),
  /** Why the course teaches it, and which exam objectives lean on it. Shown to the learner. */
  why: z.string().min(40),
  subtopics: z
    .array(
      z.object({
        /** e.g. "0.1.a" */
        id: z.string().regex(/^0\.[1-9][0-9]?\.[a-z]+$/),
        heading: z.string().min(1),
        terms: z.array(z.string().min(1)),
      }),
    )
    .min(1),
});
export type PrerequisiteTopic = z.infer<typeof PrerequisiteTopicSchema>;

/** Every piece of content records where its authority comes from. */
export const SourceRefSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  url: z.url(),
  publisher: z.string().min(1),
  /** Whether a person/agent actually opened and read this source. Unverified refs fail validation. */
  verified: z.boolean(),
  accessed: z.iso.date().optional(),
});
export type SourceRef = z.infer<typeof SourceRefSchema>;

// ---------------------------------------------------------------------------
// Objectives
// ---------------------------------------------------------------------------

export const SubtopicGroupSchema = z.object({
  /** e.g. "1.1.a" */
  id: z.string().regex(/^[1-9]\.[1-9][0-9]?\.[a-z]+$/),
  heading: z.string().min(1),
  terms: z.array(z.string().min(1)),
});

export const ObjectiveSchema = z.object({
  id: ObjectiveIdSchema,
  domain: DomainIdSchema,
  title: z.string().min(1),
  /** "Explain", "Given a scenario", "Summarize" ... drives question style. */
  verb: z.enum(["explain", "scenario", "summarize", "describe", "compare"]),
  subtopics: z.array(SubtopicGroupSchema).min(1),
});
export type Objective = z.infer<typeof ObjectiveSchema>;

export const DomainSchema = z.object({
  id: DomainIdSchema,
  name: z.string().min(1),
  weight: z.number().min(0).max(100),
  color: z.string(),
});
export type Domain = z.infer<typeof DomainSchema>;

export const ExamBlueprintSchema = z.object({
  examVersion: ExamVersionSchema,
  name: z.string(),
  launchDate: z.iso.date(),
  maxQuestions: z.number().int(),
  durationMinutes: z.number().int(),
  passingScore: z.number().int(),
  scaleMin: z.number().int(),
  scaleMax: z.number().int(),
  domains: z.array(DomainSchema).length(5),
  objectives: z.array(ObjectiveSchema).min(1),
  sources: z.array(SourceRefSchema),
  /** Honest note about how the outline was obtained. */
  provenance: z.string(),
});
export type ExamBlueprint = z.infer<typeof ExamBlueprintSchema>;

// ---------------------------------------------------------------------------
// Lessons
// ---------------------------------------------------------------------------

export const ContentStatusSchema = z.enum(["missing", "authored", "validated"]);
export type ContentStatus = z.infer<typeof ContentStatusSchema>;

const TermSchema = z.object({ term: z.string(), definition: z.string().min(10) });

const ComparisonSchema = z.object({
  a: z.string(),
  b: z.string(),
  distinction: z.string().min(10),
});

/** Interactive component registry key; see components/diagrams/registry.tsx */
export const DiagramRefSchema = z.object({
  component: z.string().min(1),
  caption: z.string().min(1),
  /** What this visual teaches, so it is never decorative. */
  teaches: z.string().min(10),
});

export const InlineCheckSchema = z.object({
  questionId: z.string().min(1),
});

export const LessonSectionSchema = z.object({
  heading: z.string(),
  /** Lightweight markdown: paragraphs, **bold**, `code`, - lists. */
  body: z.string().min(20),
  deepDive: z.string().optional(),
});

export const LessonSchema = z.object({
  id: z.string().regex(/^les-[0-9]-[0-9]+-[a-z0-9-]+$/),
  examVersion: ExamVersionSchema,
  /** Exam objectives, or prerequisite topics for a prerequisite lesson (never a mix; the validator checks). */
  objectiveIds: z.array(TopicIdSchema).min(1),
  /** Subtopic groups (e.g. "1.1.a") this lesson covers. Drives coverage reporting. */
  subtopicIds: z.array(z.string()).min(1),
  title: z.string().min(1),
  estimatedMinutes: z.number().int().min(5).max(40),
  status: ContentStatusSchema,
  overview: z.string().min(40),
  foundation: LessonSectionSchema,
  technical: z.array(LessonSectionSchema).min(1),
  visuals: z.array(DiagramRefSchema).min(1),
  realWorld: LessonSectionSchema,
  examFocus: z.array(z.string().min(10)).min(1),
  confusions: z.array(ComparisonSchema),
  terminology: z.array(TermSchema).min(1),
  memoryAids: z.array(z.string()),
  checks: z.array(InlineCheckSchema).min(1),
  summary: z.array(z.string()).min(3),
  sourceIds: z.array(z.string()).min(1),
});
export type Lesson = z.infer<typeof LessonSchema>;

// ---------------------------------------------------------------------------
// Questions
// ---------------------------------------------------------------------------

export const DifficultySchema = z.enum(["foundational", "intermediate", "advanced", "exam"]);
export type Difficulty = z.infer<typeof DifficultySchema>;

export const QuestionPoolSchema = z.enum(["practice", "diagnostic", "mock", "lesson-check"]);
export type QuestionPool = z.infer<typeof QuestionPoolSchema>;

export const ChoiceSchema = z.object({
  id: z.string().regex(/^[a-h]$/),
  text: z.string().min(1),
  /** Why this choice is right, or why it is wrong. Required for every choice. */
  rationale: z.string().min(15),
});

export const QuestionSchema = z
  .object({
    id: z.string().regex(/^q-[0-9]-[0-9]+-[0-9]{3}$/),
    examVersion: ExamVersionSchema,
    /** "0" with a prerequisite topic as `objectiveId`: a question that belongs to no exam objective. */
    domain: TopicDomainIdSchema,
    objectiveId: TopicIdSchema,
    subtopicId: z.string(),
    topic: z.string().min(1),
    difficulty: DifficultySchema,
    type: z.enum(["single", "multiple"]),
    pool: QuestionPoolSchema,
    stem: z.string().min(20),
    /** Optional fixed-width exhibit (log lines, rule tables). */
    exhibit: z.string().optional(),
    choices: z.array(ChoiceSchema).min(3).max(8),
    correct: z.array(z.string()).min(1),
    explanation: z.string().min(30),
    lessonId: z.string(),
    sourceIds: z.array(z.string()).min(1),
    status: ContentStatusSchema,
  })
  .superRefine((q, ctx) => {
    const ids = new Set(q.choices.map((c) => c.id));
    if (ids.size !== q.choices.length) ctx.addIssue({ code: "custom", message: `${q.id}: duplicate choice ids` });
    for (const c of q.correct) {
      if (!ids.has(c)) ctx.addIssue({ code: "custom", message: `${q.id}: answer key '${c}' not among choices` });
    }
    if (q.type === "single" && q.correct.length !== 1)
      ctx.addIssue({ code: "custom", message: `${q.id}: single-answer question must have exactly one key` });
    if (q.type === "multiple" && q.correct.length < 2)
      ctx.addIssue({ code: "custom", message: `${q.id}: multiple-response question needs 2+ keys` });
    if (q.domain !== q.objectiveId.split(".")[0])
      ctx.addIssue({ code: "custom", message: `${q.id}: domain ${q.domain} does not match objective ${q.objectiveId}` });
    if (!q.subtopicId.startsWith(q.objectiveId + "."))
      ctx.addIssue({ code: "custom", message: `${q.id}: subtopic ${q.subtopicId} not under objective ${q.objectiveId}` });
  });
export type Question = z.infer<typeof QuestionSchema>;

// ---------------------------------------------------------------------------
// Mock exam forms
// ---------------------------------------------------------------------------

/**
 * One fixed mock exam. A form lists reserved questions (pool "mock") that are
 * used nowhere else in the app, and the performance-based questions that open
 * it, which are held back from practice until the form has been sat. A form
 * can be started only when it matches the exam blueprint exactly; see
 * lib/exams/blueprint.ts.
 */
export const ExamFormSchema = z.object({
  id: z.string().regex(/^mock-[1-9]$/),
  title: z.string().min(3),
  questionIds: z.array(z.string()),
  /** Performance-based questions, in the order served. They come before the multiple-choice questions. */
  pbqIds: z.array(z.string()),
});
export type ExamForm = z.infer<typeof ExamFormSchema>;

// ---------------------------------------------------------------------------
// Flashcards
// ---------------------------------------------------------------------------

export const FlashcardSchema = z.object({
  id: z.string().regex(/^fc-[0-9]-[0-9]+-[0-9]{3}$/),
  examVersion: ExamVersionSchema,
  /** An exam objective, or a prerequisite topic. */
  objectiveId: TopicIdSchema,
  subtopicId: z.string(),
  kind: z.enum(["term", "acronym", "concept", "scenario", "comparison", "process", "port", "formula"]),
  front: z.string().min(3),
  back: z.string().min(3),
  /** Optional extra context revealed with the answer. */
  note: z.string().optional(),
  lessonId: z.string(),
  status: ContentStatusSchema,
});
export type Flashcard = z.infer<typeof FlashcardSchema>;

// ---------------------------------------------------------------------------
// Curriculum
// ---------------------------------------------------------------------------

export const SessionBlockKindSchema = z.enum([
  "review", // spaced repetition / due flashcards
  "learn", // new lesson content
  "practice", // interactive example / lab
  "check", // scenario knowledge check
  "reflect", // summary, notes, weak areas
  "diagnostic",
  "pbq",
  "exam",
  "remediation",
]);
export type SessionBlockKind = z.infer<typeof SessionBlockKindSchema>;

export const SessionBlockSchema = z.object({
  kind: SessionBlockKindSchema,
  minutes: z.number().int().min(1).max(180),
  title: z.string(),
  /** Lesson id, lab id, or exam id the block points at. */
  ref: z.string().optional(),
});

export const CurriculumDaySchema = z.object({
  day: z.number().int().min(1).max(60),
  phase: z.enum(["diagnostic", "domain1", "domain2", "domain3", "domain4", "domain5", "review"]),
  title: z.string().min(3),
  learningObjective: z.string().min(20),
  objectiveIds: z.array(ObjectiveIdSchema),
  /** Subtopic groups taught (new material) this day. */
  subtopicIds: z.array(z.string()),
  /** Objectives scheduled for interleaved review this day. */
  reviewObjectiveIds: z.array(ObjectiveIdSchema),
  lessonIds: z.array(z.string()),
  blocks: z.array(SessionBlockSchema).min(1),
  completion: z.string().min(10),
  /** true when this day exceeds the normal daily budget (e.g. full mock exam). */
  extended: z.boolean().default(false),
});
export type CurriculumDay = z.infer<typeof CurriculumDaySchema>;
