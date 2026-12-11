/**
 * Persisted user state. This is the whole of a learner's progress; it is what
 * local storage saves, what export writes and what import validates.
 *
 * Bump SCHEMA_VERSION and add a step in migrate.ts whenever the shape changes.
 */
import { z } from "zod";

export const SCHEMA_VERSION = 1;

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
  note: z.string().max(2000).default(""),
});
export type SrsCardState = z.infer<typeof SrsCardStateSchema>;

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

export const AppStateSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
  profile: ProfileSchema,
  settings: SettingsSchema,
  sessions: z.array(StudySessionSchema),
  attempts: z.array(QuestionAttemptSchema),
  srs: z.record(z.string(), SrsCardStateSchema),
  reviewLog: z.array(ReviewLogSchema),
  lessons: z.record(z.string(), LessonProgressSchema),
  notes: z.array(NoteSchema),
  bookmarks: z.object({ questions: z.array(z.string()), flashcards: z.array(z.string()) }),
  /** Template day -> calendar date overrides from manual rescheduling. */
  reschedules: z.record(z.string(), isoDate),
});
export type AppState = z.infer<typeof AppStateSchema>;
