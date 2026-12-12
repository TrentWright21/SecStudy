/**
 * Lab results over time, computed from stored attempts. Pure.
 *
 * Lab results are kept apart from question and PBQ results. A lab gives
 * feedback as the learner works, so it shows practice done, not how an unseen
 * exam item would go. Nothing here feeds objective mastery or readiness.
 */
import type { Lab, LabAttempt } from "./schema";
import { gradeLab, type LabGrade } from "./score";

export type LabStatus = "new" | "in-progress" | "completed" | "passed";

/** Short wording for a lab's status, for lists. */
export const LAB_STATUS_LABEL: Record<LabStatus, string> = {
  new: "not started",
  "in-progress": "in progress",
  completed: "finished, not passed yet",
  passed: "passed",
};

export interface LabRun {
  attempt: LabAttempt;
  grade: LabGrade;
}

export interface LabRecord {
  labId: string;
  status: LabStatus;
  /** The attempt still being worked on, if any. */
  open: LabRun | null;
  /** Attempts in which every task was graded, oldest first. */
  finished: LabRun[];
  /** The first finished attempt. */
  first: LabRun | null;
  /** The latest finished attempt. */
  last: LabRun | null;
  /** The finished attempt with the most tasks met, then the highest share right. The earliest wins a tie. */
  best: LabRun | null;
  /** When the lab was first passed. */
  passedAt: string | null;
}

const byStart = (a: LabAttempt, b: LabAttempt) => (a.startedAt < b.startedAt ? -1 : a.startedAt > b.startedAt ? 1 : 0);

/** The record of one lab. An attempt counts as finished only while every task the lab has now is graded in it. */
export function labRecord(lab: Lab, attempts: readonly LabAttempt[]): LabRecord {
  const runs: LabRun[] = attempts
    .filter((a) => a.labId === lab.id)
    .sort(byStart)
    .map((attempt) => ({ attempt, grade: gradeLab(lab, attempt) }));
  const finished = runs.filter((r) => r.grade.complete);
  const open = [...runs].reverse().find((r) => r.attempt.finishedAt === null && !r.grade.complete) ?? null;
  let best: LabRun | null = null;
  for (const r of finished) if (!best || r.grade.met > best.grade.met || (r.grade.met === best.grade.met && r.grade.fraction > best.grade.fraction)) best = r;
  const firstPass = finished.find((r) => r.grade.passed) ?? null;
  const status: LabStatus = firstPass ? "passed" : finished.length ? "completed" : open ? "in-progress" : "new";
  return {
    labId: lab.id,
    status,
    open,
    finished,
    first: finished[0] ?? null,
    last: finished[finished.length - 1] ?? null,
    best,
    passedAt: firstPass ? (firstPass.attempt.finishedAt ?? firstPass.attempt.updatedAt) : null,
  };
}

export interface LabSummary {
  total: number;
  passed: number;
  /** Finished at least once but not passed yet. */
  completed: number;
  inProgress: number;
  notStarted: number;
  /** Labs passed on the first finished attempt. */
  passedFirstTime: number;
}

export function summarizeLabs(labs: readonly Lab[], attempts: readonly LabAttempt[]): LabSummary {
  const out: LabSummary = { total: labs.length, passed: 0, completed: 0, inProgress: 0, notStarted: 0, passedFirstTime: 0 };
  for (const lab of labs) {
    const r = labRecord(lab, attempts);
    if (r.status === "passed") out.passed++;
    else if (r.status === "completed") out.completed++;
    else if (r.status === "in-progress") out.inProgress++;
    else out.notStarted++;
    if (r.first?.grade.passed) out.passedFirstTime++;
  }
  return out;
}

/** Labs that practise an objective, with how many of them have been passed. */
export function labsForObjective(objectiveId: string, labs: readonly Lab[], attempts: readonly LabAttempt[]): { labs: Lab[]; passed: number } {
  const mine = labs.filter((l) => l.objectiveIds.includes(objectiveId));
  return { labs: mine, passed: mine.filter((l) => labRecord(l, attempts).status === "passed").length };
}
