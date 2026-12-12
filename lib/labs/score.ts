/**
 * Lab grading. Pure.
 *
 * The rules, which the Labs page also states:
 *   - A task is graded on its first completed try in an attempt. Later tries
 *     in the same attempt are practice and change nothing.
 *   - A task is met when the share of its checks that were right reaches its
 *     pass mark (80% unless the task says otherwise) and its solution was not
 *     opened before it was graded. Opening a hint does not count against it.
 *   - A lab is passed when every task is met in the same attempt.
 *
 * These are this app's rules for its own simulations. They say nothing about
 * how CompTIA scores anything.
 */
import { passMark, type Lab, type LabAttempt, type LabTask, type LabTaskResult } from "./schema";

export interface TaskGrade {
  task: LabTask;
  result: LabTaskResult | null;
  /** 0..1; 0 while the task has no result. */
  fraction: number;
  passMark: number;
  /** True when the result reaches the pass mark, whether or not the solution was opened first. */
  reached: boolean;
  /** True when the task counts towards passing the lab. */
  met: boolean;
  hintUsed: boolean;
  /** True when the solution was opened before the task was graded. */
  revealed: boolean;
}

export interface LabGrade {
  tasks: TaskGrade[];
  /** Tasks with a result. */
  graded: number;
  met: number;
  total: number;
  /** Mean share right over all tasks, counting a task without a result as 0. */
  fraction: number;
  /** Every task has a result. */
  complete: boolean;
  /** Every task is met. */
  passed: boolean;
  hintsUsed: number;
}

export function taskFraction(result: Pick<LabTaskResult, "right" | "total"> | null | undefined): number {
  if (!result || result.total <= 0) return 0;
  return Math.min(1, Math.max(0, result.right / result.total));
}

/** Whole-number percentage, rounded down so that a result just under the mark never shows as the mark. */
export function pctOf(fraction: number): number {
  return Math.floor(fraction * 100 + 1e-9);
}

export function gradeLab(lab: Pick<Lab, "tasks">, attempt: Pick<LabAttempt, "results" | "hints" | "revealed"> | null | undefined): LabGrade {
  const tasks: TaskGrade[] = lab.tasks.map((task) => {
    const result = attempt?.results[task.id] ?? null;
    const fraction = taskFraction(result);
    const mark = passMark(task);
    const revealed = attempt?.revealed.includes(task.id) ?? false;
    const reached = result !== null && fraction * 100 + 1e-9 >= mark;
    return { task, result, fraction, passMark: mark, reached, met: reached && !revealed, hintUsed: attempt?.hints.includes(task.id) ?? false, revealed };
  });
  const graded = tasks.filter((t) => t.result !== null).length;
  const met = tasks.filter((t) => t.met).length;
  return {
    tasks,
    graded,
    met,
    total: tasks.length,
    fraction: tasks.length ? tasks.reduce((s, t) => s + t.fraction, 0) / tasks.length : 0,
    complete: tasks.length > 0 && graded === tasks.length,
    passed: tasks.length > 0 && met === tasks.length,
    hintsUsed: tasks.filter((t) => t.hintUsed).length,
  };
}

/**
 * The result of a "select the lines that matter" task. Each line flagged that
 * is fine cancels one that was found, so flagging everything earns nothing.
 */
export function flagResult(found: number, falsePositives: number, findings: number): { right: number; total: number } {
  return { right: Math.max(0, Math.min(findings, found) - Math.max(0, falsePositives)), total: Math.max(1, findings) };
}
