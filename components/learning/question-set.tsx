"use client";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ArrowRight, Clock } from "lucide-react";
import { Button, ProgressBar } from "@/components/ui";
import { QUESTION_BY_ID, DOMAIN_BY_ID, isPrerequisite, topicColor, topicLabel, topicTitle } from "@/lib/content";
import { QuestionCard, type QuestionResult } from "./question-card";
import { useStore } from "@/lib/state/store";
import { recordAttempt } from "@/lib/state/actions";
import type { QuestionAttempt } from "@/lib/state/types";
import { formatClock } from "@/lib/exams/attempt";

export interface SetSummary {
  total: number;
  correct: number;
  score: number;
  byObjective: Record<string, { n: number; correct: number; score: number }>;
  /** The set's questions in the order served, and the answer saved for each one that was answered. */
  questionIds: string[];
  attempts: Record<string, QuestionAttempt>;
  /** True when a time limit ended the set before every question was answered. */
  timedOut: boolean;
  /** Time from the first question to the end of the set. */
  elapsedMs: number;
}

/**
 * Runs a list of questions. feedback mode: answer -> explanation -> next.
 * exam mode: no feedback until the end. Either way the set ends on a summary,
 * broken down by domain, or by objective for a set aimed at a few objectives.
 *
 * With `limitMs` the set is timed: a clock counts down from the first question
 * and the set ends when it reaches zero. A question not answered by then is
 * not saved as an attempt, so the set leaves its history as it was.
 */
export function QuestionSet({
  questionIds,
  mode,
  context,
  onComplete,
  summaryBy = "domain",
  limitMs = null,
}: {
  questionIds: string[];
  mode: "feedback" | "exam";
  context: QuestionAttempt["context"];
  onComplete?: (s: SetSummary) => void;
  summaryBy?: "domain" | "objective";
  limitMs?: number | null;
}) {
  const apply = useStore((s) => s.apply);
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState<Record<string, QuestionAttempt>>({});
  const answeredRef = useRef<Record<string, QuestionAttempt>>({});
  const [done, setDone] = useState<SetSummary | null>(null);
  // Earlier attempts per question, frozen when the set opens. Used to show the choices
  // in a different order on each new attempt without reordering them mid-set.
  const [priorAttempts] = useState(() => {
    const counts: Record<string, number> = {};
    for (const a of useStore.getState().state.attempts) counts[a.questionId] = (counts[a.questionId] ?? 0) + 1;
    return counts;
  });
  const qs = questionIds.map((id) => QUESTION_BY_ID.get(id)).filter((q): q is NonNullable<typeof q> => !!q);
  const q = qs[i];

  const submit = (r: QuestionResult) => {
    if (!q) return;
    let attempt: QuestionAttempt | null = null;
    apply((s, now) => {
      const out = recordAttempt(s, { questionId: q.id, selected: r.selected, context, ms: r.ms, confidence: r.confidence }, now);
      attempt = out.attempt;
      return out.state;
    });
    if (attempt) {
      answeredRef.current = { ...answeredRef.current, [q.id]: attempt };
      setAnswered(answeredRef.current);
    }
    if (mode === "exam") advance();
  };

  const [startedAt] = useState(() => Date.now());
  const [remaining, setRemaining] = useState(limitMs);

  const summarize = (timedOut: boolean): SetSummary => {
    const list = Object.values(answeredRef.current);
    const byObjective: SetSummary["byObjective"] = {};
    for (const a of list) {
      const o = (byObjective[a.objectiveId] ??= { n: 0, correct: 0, score: 0 });
      o.n++;
      if (a.correct) o.correct++;
      o.score += a.score;
    }
    return {
      total: qs.length,
      correct: list.filter((a) => a.correct).length,
      score: list.reduce((s, a) => s + a.score, 0),
      byObjective,
      questionIds: qs.map((x) => x.id),
      attempts: { ...answeredRef.current },
      timedOut: timedOut && list.length < qs.length,
      // A clock that is checked late (a tab in the background) can overshoot; the set never ran longer than its limit.
      elapsedMs: limitMs === null ? Date.now() - startedAt : Math.min(Date.now() - startedAt, limitMs),
    };
  };

  const finish = (timedOut: boolean) => {
    const sum = summarize(timedOut);
    setDone(sum);
    onComplete?.(sum);
  };

  const advance = () => {
    if (i + 1 >= qs.length) finish(false);
    else setI((x) => x + 1);
  };

  // The clock of a timed set. When it reaches zero the set ends as it stands.
  const timeUp = useEffectEvent(() => finish(true));
  const finished = done !== null;
  useEffect(() => {
    if (limitMs === null || finished) return;
    const tick = () => {
      const left = limitMs - (Date.now() - startedAt);
      setRemaining(left);
      if (left <= 0) {
        clearInterval(id);
        timeUp();
      }
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [limitMs, startedAt, finished]);

  if (!qs.length) return <p className="text-sm text-muted">No questions available for this block yet.</p>;

  if (done) {
    const s = done;
    const byDomain = new Map<string, { n: number; score: number }>();
    for (const [obj, v] of Object.entries(s.byObjective)) {
      const d = byDomain.get(obj[0]) ?? { n: 0, score: 0 };
      d.n += v.n;
      d.score += v.score;
      byDomain.set(obj[0], d);
    }
    const objectives = Object.entries(s.byObjective).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));
    return (
      <div className="space-y-4" role="status" data-testid="set-summary">
        <p className="text-lg font-semibold">
          {s.correct} of {s.total} fully correct · {Math.round((s.score / s.total) * 100)}% with partial credit
        </p>
        {summaryBy === "objective" ? (
          <div className="space-y-2">
            {objectives.map(([o, v]) => (
              <div key={o}>
                <div className="mb-1 flex justify-between gap-3 text-sm">
                  <span>{isPrerequisite(o) ? `Prerequisite: ${topicTitle(o)}` : `${o} ${topicTitle(o)}`}</span>
                  <span className="shrink-0 text-muted">{v.correct} of {v.n} fully correct</span>
                </div>
                <ProgressBar value={(v.score / v.n) * 100} color={topicColor(o)} label={topicLabel(o, "Objective ")} />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {[...byDomain.entries()].sort().map(([d, v]) => (
              <div key={d}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{DOMAIN_BY_ID.get(d as "1") ? `${d}.0 ${DOMAIN_BY_ID.get(d as "1")?.name}` : "Prerequisites (not on the exam)"}</span>
                  <span className="text-muted">{Math.round((v.score / v.n) * 100)}% ({v.n} q)</span>
                </div>
                <ProgressBar value={(v.score / v.n) * 100} color={DOMAIN_BY_ID.get(d as "1")?.color} label={`Domain ${d}`} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const current = answered[q.id];
  return (
    <div className="space-y-4">
      {remaining !== null && (
        <p className={remaining <= 60_000 ? "flex items-center justify-end gap-1.5 text-sm font-medium tabular-nums text-warning" : "flex items-center justify-end gap-1.5 text-sm tabular-nums text-muted"} role="timer" aria-label="Time left" data-testid="quiz-clock">
          <Clock className="h-4 w-4" aria-hidden /> {formatClock(remaining, "up")} left
        </p>
      )}
      <ProgressBar value={i} max={qs.length} label="Question progress" />
      <QuestionCard key={q.id} q={q} mode={mode} onSubmit={submit} index={i} total={qs.length} salt={priorAttempts[q.id] ?? 0} />
      {mode === "feedback" && current && (
        <div className="flex justify-end">
          <Button onClick={advance}>
            {i + 1 >= qs.length ? "Finish" : "Next question"} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
