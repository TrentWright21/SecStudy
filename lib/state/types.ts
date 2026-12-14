/**
 * Persisted user state. This is the whole of a learner's progress; it is what
 * local storage saves, what export writes and what import validates.
 *
 * Bump SCHEMA_VERSION and add a step in migrate.ts whenever the shape changes.
 */
import { z } from "zod";
import { LabAttemptSchema } from "@/lib/labs/schema";
import { PbqModeSchema, PbqResponseSchema } from "@/lib/pbq/schema";

export const SCHEMA_VERSION = 7;

const isoDateTime = z.iso.datetime({ offset: true });
const isoDate = z.iso.date();

export const ExperienceSchema = z.enum(["new", "some", "working"]);

export const SettingsSchema = z.object({
  examVersion: z.literal("SY0-801"),
  startDate: isoDate,
  examDate: isoDate,
  minutesPerDay: z.number().int().min(15).max(240),
  /** 0 = Sunday ... 6 = Saturday */
  studyDays: z.array(z.number().int().min(0).max(6)).min(1),
  experience: ExperienceSchema,
  theme: z.enum(["dark", "light"]),
  cloudSync: z.boolean(),
});
export type Settings = z.infer<typeof SettingsSchema>;

export const ProfileSchema = z.object({
  displayName: z.string().max(60),
  onboardedAt: isoDateTime.nullable(),
});

/** One timed block of studying (a study session). */
export const StudySessionSchema = z.object({
  id: z.string(),
  templateDay: z.number().int().min(1).max(60),
  date: isoDate,
  startedAt: isoDateTime,
  /** Milliseconds actually studied (pauses excluded). */
  activeMs: z.number().int().min(0),
  /** Set while the timer is running; null when paused. */
  runningSince: isoDateTime.nullable(),
  /** Index of the current block in the day's plan. */
  blockIndex: z.number().int().min(0),
  completedBlocks: z.array(z.number().int()),
  completedAt: isoDateTime.nullable(),
  reflection: z.string().max(4000).default(""),
});
export type StudySession = z.infer<typeof StudySessionSchema>;

export const QuestionAttemptSchema = z.object({
  id: z.string(),
  questionId: z.string(),
  objectiveId: z.string(),
  selected: z.array(z.string()),
  correct: z.boolean(),
  /** 0..1, for multiple-response partial credit */
  score: z.number().min(0).max(1),
  difficulty: z.enum(["foundational", "intermediate", "advanced", "exam"]),
  firstAttempt: z.boolean(),
  confidence: z.enum(["low", "medium", "high"]).nullable(),
  context: z.enum(["lesson", "quiz", "diagnostic", "exam", "session"]),
  at: isoDateTime,
  ms: z.number().int().min(0),
});
export type QuestionAttempt = z.infer<typeof QuestionAttemptSchema>;

/**
 * One sitting of a mock exam. The record holds the raw answers, so every
 * result shown later is computed from it (lib/exams/results.ts) and nothing
 * is stored as a score.
 */
export const ExamAttemptSchema = z.object({
  id: z.string(),
  formId: z.string(),
  /** realistic: the clock runs from start to finish. split: the clock can be paused between sittings. */
  mode: z.enum(["realistic", "split"]),
  /** Question ids in the order served (shuffled once when the attempt starts). */
  questionIds: z.array(z.string()).min(1),
  /** Current selection per question id. An unanswered question has no entry. */
  answers: z.record(z.string(), z.array(z.string())),
  /**
   * Performance-based questions that open the sitting, in the order served.
   * Empty for a sitting from before mock exams had a performance-based section.
   */
  pbqIds: z.array(z.string()),
  /** What has been entered for each performance-based question: PBQ id, then part id. */
  pbqResponses: z.record(z.string(), z.record(z.string(), PbqResponseSchema)),
  /** Ids of flagged questions and performance-based questions. */
  flagged: z.array(z.string()),
  /** Milliseconds each question or performance-based question has been on screen. */
  timeMs: z.record(z.string(), z.number().int().min(0)),
  /** Index of the item on screen. The performance-based questions come first, then the questions. */
  index: z.number().int().min(0),
  /** When the current item came on screen; null while paused and after submission. */
  shownAt: isoDateTime.nullable(),
  limitMs: z.number().int().min(1),
  startedAt: isoDateTime,
  /** Exam time used, not counting the stretch that is running now. */
  activeMs: z.number().int().min(0),
  /** Set while the clock runs; null while a split exam is paused and after submission. */
  runningSince: isoDateTime.nullable(),
  submittedAt: isoDateTime.nullable(),
  /** True when the clock ran out and the exam was submitted automatically. */
  expired: z.boolean(),
});
export type ExamAttempt = z.infer<typeof ExamAttemptSchema>;

/**
 * One attempt at a performance-based question. Like an exam sitting it holds
 * what the learner entered and nothing is stored as a score: results are
 * computed from `responses` (lib/pbq/score.ts).
 */
export const PbqAttemptSchema = z.object({
  id: z.string(),
  pbqId: z.string(),
  /** guided: hints and part checks are available. exam: nothing is revealed until submission. */
  mode: PbqModeSchema,
  /** What the learner has entered, by part id. */
  responses: z.record(z.string(), PbqResponseSchema),
  /** Part ids whose hint was opened. Always empty in exam mode. */
  hints: z.array(z.string()),
  /** How many times a part was checked before submission. Always 0 in exam mode. */
  checks: z.number().int().min(0),
  startedAt: isoDateTime,
  /** When the attempt was last worked on. */
  updatedAt: isoDateTime,
  /** Milliseconds spent with the task on screen. */
  activeMs: z.number().int().min(0),
  submittedAt: isoDateTime.nullable(),
});
export type PbqAttempt = z.infer<typeof PbqAttemptSchema>;

export { LabAttemptSchema };
export type { LabAttempt } from "@/lib/labs/schema";

/** The longest personal note a card can carry. */
export const CARD_NOTE_LIMIT = 2000;

/** Serialized ts-fsrs card state. Dates as ISO strings. */
export const SrsCardStateSchema = z.object({
  cardId: z.string(),
  due: isoDateTime,
  stability: z.number(),
  difficulty: z.number(),
  elapsed_days: z.number(),
  scheduled_days: z.number(),
  learning_steps: z.number().default(0),
  reps: z.number().int(),
  lapses: z.number().int(),
  state: z.number().int().min(0).max(3),
  last_review: isoDateTime.nullable(),
  bookmarked: z.boolean().default(false),
  /** The learner's personal note on this card (setCardNote). */
  note: z.string().max(CARD_NOTE_LIMIT).default(""),
});
export type SrsCardState = z.infer<typeof SrsCardStateSchema>;

/**
 * A flashcard the learner wrote, by hand or from a question. It is reviewed
 * and scheduled like a written card (its FSRS state is in `srs` under the same
 * id), but it is the learner's own text: it never counts toward mastery or the
 * readiness benchmarks.
 */
export const CUSTOM_CARD_LIMITS = { front: 600, back: 600, note: 1500 } as const;
export const CustomCardSchema = z.object({
  id: z.string().regex(/^cc-[a-z0-9-]+$/),
  front: z.string().min(1).max(CUSTOM_CARD_LIMITS.front),
  back: z.string().min(1).max(CUSTOM_CARD_LIMITS.back),
  /** Optional extra text shown under the answer. */
  note: z.string().max(CUSTOM_CARD_LIMITS.note).default(""),
  /** An exam objective or prerequisite topic the learner filed it under, for filtering only. */
  objectiveId: z.string().nullable(),
  /** The question it was made from, if any. One card per question. */
  questionId: z.string().nullable(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
});
export type CustomCard = z.infer<typeof CustomCardSchema>;

export const ReviewLogSchema = z.object({
  cardId: z.string(),
  objectiveId: z.string(),
  rating: z.number().int().min(1).max(4),
  at: isoDateTime,
  /** Retrievability before the review, 0..1, when the card had been reviewed before. */
  retrievability: z.number().min(0).max(1).nullable(),
});
export type ReviewLog = z.infer<typeof ReviewLogSchema>;

export const LessonProgressSchema = z.object({
  lessonId: z.string(),
  startedAt: isoDateTime,
  completedAt: isoDateTime.nullable(),
  activeMs: z.number().int().min(0),
  sectionsViewed: z.array(z.string()),
});
export type LessonProgress = z.infer<typeof LessonProgressSchema>;

export const NoteSchema = z.object({
  id: z.string(),
  title: z.string().max(200),
  body: z.string().max(50_000),
  tags: z.array(z.string().max(40)).max(20),
  lessonId: z.string().nullable(),
  questionId: z.string().nullable(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
});
export type Note = z.infer<typeof NoteSchema>;

/** Limits on saved tutor conversations. A reply at the highest allowed length limit still fits in one turn. */
export const TUTOR_CHAT_LIMITS = { chats: 20, turns: 40, turnChars: 40_000, title: 120 } as const;

export const TutorTurnSchema = z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(TUTOR_CHAT_LIMITS.turnChars) });
export type TutorTurn = z.infer<typeof TutorTurnSchema>;

/** One saved conversation with the AI tutor (added in schema version 7). */
export const TutorChatSchema = z.object({
  id: z.string(),
  /** Where it was held: the AI Tutor page, a lesson's side panel, or the dashboard's study coach. */
  place: z.enum(["page", "lesson", "coach"]),
  lessonId: z.string().nullable(),
  objectiveId: z.string().nullable(),
  /** The first thing the learner asked, shortened. */
  title: z.string().max(TUTOR_CHAT_LIMITS.title),
  turns: z.array(TutorTurnSchema).max(TUTOR_CHAT_LIMITS.turns),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
});
export type TutorChat = z.infer<typeof TutorChatSchema>;

export const TutorStateSchema = z.object({
  /** Whether a short progress summary goes to the AI provider with each tutor request. */
  shareProgress: z.boolean(),
  /** Saved conversations, oldest first. */
  chats: z.array(TutorChatSchema).max(TUTOR_CHAT_LIMITS.chats),
});

export const AppStateSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
  profile: ProfileSchema,
  settings: SettingsSchema,
  sessions: z.array(StudySessionSchema),
  attempts: z.array(QuestionAttemptSchema),
  /** Mock exam sittings, oldest first. At most one is open (not submitted) at a time. */
  exams: z.array(ExamAttemptSchema),
  /** Performance-based question attempts, oldest first. At most one per PBQ is open (not submitted). */
  pbqs: z.array(PbqAttemptSchema),
  /** Lab attempts, oldest first. At most one per lab is open (not every task graded yet). */
  labs: z.array(LabAttemptSchema),
  srs: z.record(z.string(), SrsCardStateSchema),
  /** The learner's own flashcards (added in schema version 6), oldest first. */
  customCards: z.array(CustomCardSchema),
  reviewLog: z.array(ReviewLogSchema),
  lessons: z.record(z.string(), LessonProgressSchema),
  notes: z.array(NoteSchema),
  bookmarks: z.object({ questions: z.array(z.string()), flashcards: z.array(z.string()) }),
  /** Template day -> calendar date overrides from manual rescheduling. */
  reschedules: z.record(z.string(), isoDate),
  /** The AI tutor's saved conversations and the progress-sharing choice (added in schema version 7). */
  tutor: TutorStateSchema,
});
export type AppState = z.infer<typeof AppStateSchema>;
