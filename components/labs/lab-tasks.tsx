"use client";
/**
 * The parts of a lab screen that sit around the simulation: the task list
 * with success criteria and hints, and the results with solutions.
 */
import { useState } from "react";
import { CheckCircle2, Circle, Lightbulb, XCircle } from "lucide-react";
import { Button, cn } from "@/components/ui";
import type { Lab } from "@/lib/labs/schema";
import { pctOf, type LabGrade, type TaskGrade } from "@/lib/labs/score";
import type { LabRunState } from "./use-lab-run";

/** "7 of 8 right (87%)", or that the task has not been graded. */
export function resultText(t: TaskGrade): string {
  if (!t.result) return "Not graded yet.";
  const base = `${t.result.right} of ${t.result.total} right (${pctOf(t.fraction)}%).`;
  if (t.met) return `${base} Met.`;
  if (t.reached) return `${base} Not counted: the solution was opened before this task was graded.`;
  return `${base} Not met: the pass mark is ${t.passMark}%.`;
}

/** One sentence on where a lab attempt stands. */
export function gradeLine(grade: LabGrade): string {
  if (grade.graded === 0) return "No task graded yet.";
  if (!grade.complete) return `${grade.graded} of ${grade.total} ${grade.total === 1 ? "task" : "tasks"} graded so far, ${grade.met} met.`;
  if (grade.passed) return grade.total === 1 ? "Lab passed: the task was met." : `Lab passed: all ${grade.total} tasks met.`;
  return `Lab finished, not passed: ${grade.met} of ${grade.total} ${grade.total === 1 ? "task" : "tasks"} met.`;
}

function TaskIcon({ t }: { t: TaskGrade }) {
  if (!t.result) return <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden />;
  return t.met ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden />;
}

/** The tasks, what counts as meeting each, and an optional hint for each. */
export function LabTaskList({ lab, run }: { lab: Lab; run: LabRunState }) {
  const [shown, setShown] = useState<string[]>([]);
  return (
    <ol className="space-y-3" data-testid="lab-tasks">
      {run.grade.tasks.map((t, i) => {
        const open = shown.includes(t.task.id);
        return (
          <li key={t.task.id} className="flex items-start gap-2 text-sm" data-testid={`lab-task-${t.task.id}`}>
            <TaskIcon t={t} />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-medium">
                {lab.tasks.length > 1 ? `Task ${i + 1}: ` : ""}
                {t.task.title}
              </p>
              <p className="text-muted">
                {t.task.criterion} Pass mark: {t.passMark}%.
              </p>
              <p className={cn("text-xs", t.result ? (t.met ? "text-success" : "text-danger") : "text-muted")} role="status" data-testid={`lab-result-${t.task.id}`}>
                {resultText(t)}
                {t.hintUsed ? " Hint used." : ""}
              </p>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
                aria-expanded={open}
                onClick={() => {
                  if (!open) run.openHint(t.task.id);
                  setShown((s) => (open ? s.filter((x) => x !== t.task.id) : [...s, t.task.id]));
                }}
                data-testid={`lab-hint-${t.task.id}`}
              >
                <Lightbulb className="h-3.5 w-3.5" aria-hidden /> {open ? "Hide hint" : "Show a hint"}
              </button>
              {open && <p className="rounded-md bg-surface-2 p-2 text-xs">{t.task.hint}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Results per task, each with its solution: the written reasoning and the simulation's own answer key. */
export function LabSolutions({ lab, run }: { lab: Lab; run: LabRunState }) {
  const [shown, setShown] = useState<string[]>([]);
  const [asking, setAsking] = useState<string | null>(null);
  const show = (id: string) => {
    run.openSolution(id);
    setShown((s) => [...s, id]);
    setAsking(null);
  };
  return (
    <ol className="space-y-4" data-testid="lab-solutions">
      {run.grade.tasks.map((t, i) => {
        const id = t.task.id;
        const open = shown.includes(id);
        const key = run.keys[id];
        return (
          <li key={id} className="space-y-2 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium">
                {lab.tasks.length > 1 ? `Task ${i + 1}: ` : ""}
                {t.task.title}
              </p>
              <Button
                variant="ghost"
                size="sm"
                aria-expanded={open}
                onClick={() => {
                  if (open) setShown((s) => s.filter((x) => x !== id));
                  else if (t.result || t.revealed) show(id);
                  else setAsking(id);
                }}
                data-testid={`lab-solution-${id}`}
              >
                {open ? "Hide solution" : "Show solution"}
              </Button>
            </div>
            {asking === id && !open && (
              <div className="rounded-md border border-warning/50 bg-warning/10 p-3 text-xs" role="alert">
                <p>This task has not been graded yet. If you open its solution now, the task cannot count as met in this attempt. You can still finish the lab and run it again later.</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => show(id)} data-testid={`lab-solution-confirm-${id}`}>
                    Show it anyway
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setAsking(null)}>
                    Keep working
                  </Button>
                </div>
              </div>
            )}
            {open && (
              <div className="space-y-2 rounded-md bg-surface-2 p-3" data-testid={`lab-solution-text-${id}`}>
                <p>{t.task.solution}</p>
                {key && key.length > 0 && (
                  <>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">Answer key from the simulation</p>
                    <ul className="space-y-1.5 text-xs">
                      {key.map((k, n) => (
                        <li key={n}>
                          <span className="text-muted">{k.text}</span>
                          <br />
                          <b>{k.answer}</b>
                          {k.why ? <span>: {k.why}</span> : null}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
