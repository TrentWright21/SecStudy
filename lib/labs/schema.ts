/**
 * Labs: content schema and stored attempts.
 *
 * A lab is one of the app's browser simulations (a component in
 * components/diagrams) presented as a graded exercise: a scenario, an
 * objective, one or more tasks with a success criterion, an optional hint and
 * a solution each, and the exam objectives it practises.
 *
 * The simulation does the grading. Each graded part of a simulation carries a
 * task id and reports "right of total" when the learner completes it
 * (components/labs/lab-context.tsx). A lab's `tasks` name those same ids, and
 * tests/unit/lab-content.test.ts checks that the two lists agree.
 *
 * Everything is a simulation with fictional data. No lab touches a real
 * system, a network or an external target.
 */
import { z } from "zod";
import { ContentStatusSchema, DifficultySchema, ExamVersionSchema, ObjectiveIdSchema } from "@/lib/content/schemas";
import { DIAGRAM_NAMES } from "@/components/diagrams/names";

const Key = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "lowercase letters, digits and hyphens");

/** Share of a task's checks that must be right when the task sets no mark of its own, as a percentage. */
export const LAB_PASS_PCT = 80;

export const LabTaskSchema = z.object({
  /** The id the simulation reports under. Unique across all labs. */
  id: Key,
  title: z.string().min(3).max(90),
  /** What the learner has to do to meet the task, in words. The pass mark is added on screen. */
  criterion: z.string().min(15).max(240),
  /** A nudge towards the method. Never the answer. */
  hint: z.string().min(20).max(420),
  /** How to reason to the answer. The simulation's own answer key is listed under it on screen. */
  solution: z.string().min(60).max(1400),
  /** Pass mark for this task as a percentage, when it differs from LAB_PASS_PCT. */
  passPct: z.number().int().min(50).max(100).optional(),
});
export type LabTask = z.infer<typeof LabTaskSchema>;

export const LabSchema = z.object({
  /** lab-D-NNN, where D is the domain of the first objective. */
  id: z.string().regex(/^lab-[1-5]-\d{3}$/),
  examVersion: ExamVersionSchema,
  title: z.string().min(8).max(90),
  /** One line for the lab list. */
  summary: z.string().min(20).max(220),
  /** The situation, in plain prose. Fictional organizations only. */
  scenario: z.string().min(80).max(1100),
  /** What the learner should be able to do by the end. */
  objective: z.string().min(20).max(340),
  /** Objectives the lab practises. The first is the main one. */
  objectiveIds: z.array(ObjectiveIdSchema).min(1).max(4),
  /** The lesson that teaches what the lab needs and shows the same simulation. */
  lessonId: z.string().min(1),
  /** The simulation to run. */
  component: z.enum(DIAGRAM_NAMES),
  difficulty: DifficultySchema,
  estimatedMinutes: z.number().int().min(3).max(30),
  tasks: z.array(LabTaskSchema).min(1).max(6),
  sourceIds: z.array(z.string()).min(1),
  status: ContentStatusSchema,
});
export type Lab = z.infer<typeof LabSchema>;

/** The pass mark of a task, as a percentage. */
export function passMark(task: Pick<LabTask, "passPct">): number {
  return task.passPct ?? LAB_PASS_PCT;
}

// ---------------------------------------------------------------------------
// Stored attempts
// ---------------------------------------------------------------------------

const isoDateTime = z.iso.datetime({ offset: true });

/** What the simulation reported for one task: how many of its checks the learner got right. */
export const LabTaskResultSchema = z
  .object({
    right: z.number().int().min(0),
    total: z.number().int().min(1).max(500),
    /** How many more times the task was completed in the same attempt. Only the first try is graded. */
    retries: z.number().int().min(0),
    at: isoDateTime,
  })
  .refine((r) => r.right <= r.total, { message: "right cannot exceed total" });
export type LabTaskResult = z.infer<typeof LabTaskResultSchema>;

export const LabContextSchema = z.enum(["labs", "session"]);
export type LabContext = z.infer<typeof LabContextSchema>;

/**
 * One run of a lab. It holds what the simulation reported and what help was
 * opened; whether the lab was passed is computed from that (score.ts), so a
 * change to a pass mark applies to old attempts too.
 */
export const LabAttemptSchema = z.object({
  id: z.string().min(1),
  labId: z.string().min(1),
  /** Where the lab was run: the Labs page, or a lesson or study day that shows the same simulation. */
  context: LabContextSchema,
  /** The graded result of each task, by task id: its first completed try in this attempt. */
  results: z.record(z.string(), LabTaskResultSchema),
  /** Task ids whose hint was opened. */
  hints: z.array(z.string()),
  /** Task ids whose solution was opened before the task was graded. Such a task cannot be met in this attempt. */
  revealed: z.array(z.string()),
  startedAt: isoDateTime,
  updatedAt: isoDateTime,
  /** Set when every task of the lab has a result. An attempt without it is still open. */
  finishedAt: isoDateTime.nullable(),
});
export type LabAttempt = z.infer<typeof LabAttemptSchema>;
