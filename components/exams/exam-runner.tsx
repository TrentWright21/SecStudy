"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Flag, Pause, Play, Timer } from "lucide-react";
import { Button, Card, CardBody, CardHeader, cn } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { PBQ_BY_ID, QUESTION_BY_ID } from "@/lib/content";
import type { ExamAttempt } from "@/lib/state/types";
import { examItems, examRemainingMs, formatClock, isPaused } from "@/lib/exams/attempt";
import { scoreExamPbqs } from "@/lib/exams/results";
import {
  answerExam,
  answerExamPbq,
  cancelExam,
  checkpointExam,
  examUntouched,
  goToExamQuestion,
  pauseExam,
  reopenExam,
  resumeExam,
  submitExam,
  toggleExamFlag,
} from "@/lib/state/actions";
import { ExamPbq } from "./exam-pbq";
import { ExamQuestion } from "./exam-question";

const MIN = 60_000;

/** One entry in a jump list: where it goes and how it is named. */
interface Jump {
  id: string;
  /** Position among the sitting's items (performance-based questions first). */
  index: number;
  label: string;
  name: string;
}

/**
 * The timed part of a mock exam: one item at a time, free navigation, flags,
 * and a review screen with a confirmation before submitting. The items are
 * the performance-based questions, then the multiple-choice questions, all on
 * one clock. No answer is marked right or wrong here. When the clock reaches
 * zero the exam is submitted as it stands.
 */
export function ExamRunner({ attempt, title, sticky = true }: { attempt: ExamAttempt; title: string; sticky?: boolean }) {
  const apply = useStore((s) => s.apply);
  const flush = useStore((s) => s.flush);
  const now = useNow(1000);
  const [view, setView] = useState<"question" | "summary">("question");
  const [confirming, setConfirming] = useState(false);

  const total = attempt.questionIds.length;
  const pbqCount = attempt.pbqIds.length;
  const items = examItems(attempt);
  const paused = isPaused(attempt);
  const split = attempt.mode === "split";
  const remaining = examRemainingMs(attempt, now);
  const timeUp = remaining <= 0 && !paused;
  const currentId = items[attempt.index];
  const onPbq = attempt.index < pbqCount;
  const q = onPbq ? undefined : QUESTION_BY_ID.get(currentId);
  const pbq = onPbq ? PBQ_BY_ID.get(currentId) : undefined;
  // Which parts of each performance-based question have been changed. Used only to show progress; nothing is graded on screen.
  const pbqLines = scoreExamPbqs(attempt, PBQ_BY_ID).lines;
  const pbqLine = new Map(pbqLines.map((l) => [l.pbqId, l]));
  const pbqDone = (id: string) => {
    const l = pbqLine.get(id);
    return !!l && l.partsAnswered === l.parts;
  };
  const pbqJump = (id: string, i: number): Jump => ({ id, index: i, label: `PBQ ${i + 1}`, name: `performance-based question ${i + 1}` });
  const questionJump = (id: string, i: number): Jump => ({ id, index: pbqCount + i, label: String(i + 1), name: `question ${i + 1}` });
  const answered = attempt.questionIds.filter((id) => attempt.answers[id]?.length).length;
  const unanswered = attempt.questionIds.map(questionJump).filter((x) => !attempt.answers[x.id]?.length);
  const pbqsOpen = attempt.pbqIds.map(pbqJump).filter((x) => !pbqDone(x.id));
  const pbqsDone = pbqCount - pbqsOpen.length;
  const flagged = [...attempt.pbqIds.map(pbqJump), ...attempt.questionIds.map(questionJump)].filter((x) => attempt.flagged.includes(x.id));
  const isFlagged = attempt.flagged.includes(currentId);
  const untouchedParts = pbqLines.reduce((n, l) => n + (l.parts - l.partsAnswered), 0);

  // Time is up: submit the exam as it stands.
  useEffect(() => {
    if (!timeUp) return;
    apply((s, t) => submitExam(s, t));
    void flush();
  }, [timeUp, apply, flush]);

  // A split exam counts only time spent on this screen. Bank the running time
  // regularly and when the page goes away, and drop the gap on return.
  useEffect(() => {
    if (!split) return;
    apply((s, t) => reopenExam(s, t));
    const bank = () => apply((s, t) => checkpointExam(s, t));
    const id = setInterval(bank, 15_000);
    window.addEventListener("pagehide", bank);
    return () => {
      clearInterval(id);
      window.removeEventListener("pagehide", bank);
      bank();
    };
  }, [split, apply]);

  const goTo = (i: number) => {
    apply((s, t) => goToExamQuestion(s, i, t));
    setView("question");
    setConfirming(false);
  };

  const submit = () => {
    apply((s, t) => submitExam(s, t));
    void flush();
  };

  const low = remaining <= 10 * MIN;

  return (
    <div className="space-y-5" data-testid="exam-runner">
      <div className={cn("border-b border-border bg-bg/90 py-3 backdrop-blur", sticky && "sticky top-14 z-20 -mx-4 px-4 md:-mx-8 md:px-8")}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{title}</p>
            <p className="text-xs text-muted" data-testid="exam-progress">
              {answered} of {total} answered
              {pbqCount > 0 ? ` · ${pbqsDone} of ${pbqCount} PBQs complete` : ""}
              {flagged.length ? ` · ${flagged.length} flagged` : ""}
            </p>
          </div>
          <div role="timer" aria-label="Exam time remaining" className={cn("flex items-center gap-2 font-mono text-sm tabular-nums", low && "text-warning")}>
            <Timer className="h-4 w-4" aria-hidden />
            <span data-testid="exam-clock">{formatClock(remaining, "up")}</span>
            <span className="font-sans text-xs text-muted">left</span>
          </div>
          {split &&
            (paused ? (
              <Button size="sm" onClick={() => apply((s, t) => resumeExam(s, t))}>
                <Play className="h-4 w-4" /> Resume exam
              </Button>
            ) : (
              <Button variant="secondary" size="sm" onClick={() => apply((s, t) => pauseExam(s, t))}>
                <Pause className="h-4 w-4" /> Pause exam
              </Button>
            ))}
        </div>
        {low && !paused && (
          <p className="mt-1 text-xs text-warning" role="status">
            {remaining <= 5 * MIN ? "Less than 5 minutes left." : "Less than 10 minutes left."} The exam is submitted automatically when the clock reaches zero.
          </p>
        )}
      </div>

      {paused ? (
        <Card>
          <CardBody className="pt-5 text-sm">
            <p className="font-medium">Exam paused.</p>
            <p className="mt-1 text-muted">
              {formatClock(remaining, "up")} of exam time is left. The clock is stopped and the questions are hidden until you resume. Your answers and flags are saved.
            </p>
            <Button className="mt-4" onClick={() => apply((s, t) => resumeExam(s, t))}>
              <Play className="h-4 w-4" /> Resume exam
            </Button>
          </CardBody>
        </Card>
      ) : view === "summary" ? (
        <Card>
          <CardHeader title="Review before you submit" description="Nothing is scored until you submit. You can still go back to any question." />
          <CardBody className="space-y-4 text-sm">
            <dl className={cn("grid gap-3 text-center", pbqCount > 0 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3")}>
              {[
                ...(pbqCount > 0 ? [["PBQs complete", `${pbqsDone} of ${pbqCount}`] as const] : []),
                ["Answered", answered] as const,
                ["Unanswered", unanswered.length] as const,
                ["Flagged", flagged.length] as const,
              ].map(([label, n]) => (
                <div key={label} className="rounded-lg border border-border p-3">
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="mt-0.5 text-lg font-semibold tabular-nums">{n}</dd>
                </div>
              ))}
            </dl>
            <JumpList
              label="Performance-based questions with untouched parts"
              hint="A part left exactly as you found it earns nothing. The other parts still earn their credit."
              items={pbqsOpen}
              onJump={goTo}
            />
            <JumpList label="Unanswered questions" hint="An unanswered question is scored as incorrect." items={unanswered} onJump={goTo} />
            <JumpList label="Flagged items" hint="Flags are only a reminder to yourself. They do not affect the score." items={flagged} onJump={goTo} />
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => goTo(attempt.index)}>
                Back to the questions
              </Button>
              {!confirming && <Button onClick={() => setConfirming(true)}>Submit exam</Button>}
            </div>
            {confirming && (
              <div role="alertdialog" aria-labelledby="exam-confirm-title" aria-describedby="exam-confirm-text" className="rounded-lg border border-warning/50 bg-warning/5 p-4">
                <p id="exam-confirm-title" className="font-medium">
                  Submit the exam now?
                </p>
                <p id="exam-confirm-text" className="mt-1 text-muted">
                  {unanswered.length > 0
                    ? `${unanswered.length} question${unanswered.length === 1 ? " is" : "s are"} unanswered and will be scored as incorrect. `
                    : "Every question has an answer. "}
                  {untouchedParts > 0 &&
                    `${untouchedParts} part${untouchedParts === 1 ? "" : "s"} of the performance-based questions ${untouchedParts === 1 ? "is" : "are"} untouched and will earn nothing. `}
                  You cannot change answers after submitting.
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <Button onClick={submit} data-testid="confirm-submit">
                    Yes, submit and show results
                  </Button>
                  <Button variant="secondary" onClick={() => setConfirming(false)}>
                    Keep working
                  </Button>
                </div>
              </div>
            )}
            {examUntouched(attempt) && (
              <p className="border-t border-border pt-3 text-xs text-muted">
                Started by mistake? Until the first answer is saved you can{" "}
                <button className="text-accent hover:underline" onClick={() => apply((s, t) => cancelExam(s, t))}>
                  cancel this exam
                </button>{" "}
                and it will not be recorded.
              </p>
            )}
          </CardBody>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-medium" data-testid="exam-position">
              {onPbq ? `Performance-based question ${attempt.index + 1} of ${pbqCount}` : `Question ${attempt.index - pbqCount + 1} of ${total}`}
            </h2>
            <Button variant={isFlagged ? "secondary" : "ghost"} size="sm" aria-pressed={isFlagged} onClick={() => apply((s, t) => toggleExamFlag(s, currentId, t))}>
              <Flag className={cn("h-4 w-4", isFlagged && "text-warning")} /> {isFlagged ? "Flagged for review" : "Flag for review"}
            </Button>
          </div>

          {pbq ? (
            <ExamPbq
              key={pbq.id}
              pbq={pbq}
              responses={attempt.pbqResponses[pbq.id] ?? {}}
              onChange={(partId, response) => apply((s, t) => answerExamPbq(s, { pbqId: pbq.id, partId, response }, t))}
            />
          ) : q ? (
            <ExamQuestion key={q.id} q={q} seed={attempt.id} selected={attempt.answers[q.id] ?? []} onChange={(sel) => apply((s, t) => answerExam(s, q.id, sel, t))} />
          ) : (
            <p className="text-sm text-warning">This item is no longer part of the content. Move on to the next one; it is left out of the result.</p>
          )}

          <div className="flex items-center justify-between gap-3">
            <Button variant="secondary" disabled={attempt.index === 0} onClick={() => goTo(attempt.index - 1)}>
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <Button disabled={attempt.index === items.length - 1} onClick={() => goTo(attempt.index + 1)}>
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <nav aria-label="All questions" className="rounded-xl border border-border p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span>{pbqCount > 0 ? "Jump to any performance-based question or question" : "Jump to any question"}</span>
              <span className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="inline-block h-3 w-3 rounded border border-accent/60 bg-accent/20" aria-hidden /> answered
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block h-2 w-2 rounded-full bg-warning" aria-hidden /> flagged
                </span>
              </span>
            </div>
            {pbqCount > 0 && (
              <ol className="mb-2 flex flex-wrap gap-1" aria-label="Performance-based questions">
                {attempt.pbqIds.map((id, i) => {
                  const line = pbqLine.get(id);
                  const done = pbqDone(id);
                  const flag = attempt.flagged.includes(id);
                  const current = i === attempt.index;
                  return (
                    <li key={id}>
                      <button
                        onClick={() => goTo(i)}
                        aria-current={current ? "true" : undefined}
                        aria-label={`Performance-based question ${i + 1}, ${line ? `${line.partsAnswered} of ${line.parts} parts answered` : "not available"}${flag ? ", flagged" : ""}`}
                        data-testid={`exam-jump-pbq-${i + 1}`}
                        className={cn(
                          "relative flex h-8 items-center justify-center rounded border px-3 text-xs tabular-nums",
                          done ? "border-accent/60 bg-accent/20 text-text" : "border-border text-muted hover:bg-surface-2",
                          current && "ring-2 ring-accent",
                        )}
                      >
                        PBQ {i + 1}
                        {line && !done && line.partsAnswered > 0 && (
                          <span className="ml-1 text-[10px] text-muted">
                            {line.partsAnswered}/{line.parts}
                          </span>
                        )}
                        {flag && <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-warning" aria-hidden />}
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
            <ol className="grid grid-cols-10 gap-1 sm:grid-cols-[repeat(15,minmax(0,1fr))]">
              {attempt.questionIds.map((id, i) => {
                const done = !!attempt.answers[id]?.length;
                const flag = attempt.flagged.includes(id);
                const current = pbqCount + i === attempt.index;
                return (
                  <li key={id}>
                    <button
                      onClick={() => goTo(pbqCount + i)}
                      aria-current={current ? "true" : undefined}
                      aria-label={`Question ${i + 1}, ${done ? "answered" : "not answered"}${flag ? ", flagged" : ""}`}
                      className={cn(
                        "relative flex h-8 w-full items-center justify-center rounded border text-xs tabular-nums",
                        done ? "border-accent/60 bg-accent/20 text-text" : "border-border text-muted hover:bg-surface-2",
                        current && "ring-2 ring-accent",
                      )}
                    >
                      {i + 1}
                      {flag && <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-warning" aria-hidden />}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
            <span>
              {unanswered.length === 0 ? "Every question has an answer." : `${unanswered.length} unanswered.`}
              {pbqsOpen.length > 0 && ` ${pbqsOpen.length} performance-based question${pbqsOpen.length === 1 ? " has" : "s have"} untouched parts.`}
            </span>
            <Button variant="outline" onClick={() => setView("summary")}>
              Review and submit
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function JumpList({ label, hint, items, onJump }: { label: string; hint: string; items: Jump[]; onJump: (index: number) => void }) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="font-medium">{label}</p>
      <p className="text-xs text-muted">{hint}</p>
      <ul className="mt-2 flex flex-wrap gap-1" aria-label={label}>
        {items.map((x) => (
          <li key={x.id}>
            <button onClick={() => onJump(x.index)} aria-label={`Go to ${x.name}`} className="h-8 min-w-8 rounded border border-border px-2 text-xs tabular-nums hover:bg-surface-2">
              {x.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
