"use client";
import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button, ProgressBar } from "@/components/ui";
import { QUESTION_BY_ID, DOMAIN_BY_ID, isPrerequisite, topicColor, topicLabel, topicTitle } from "@/lib/content";
import { QuestionCard, type QuestionResult } from "./question-card";
import { useStore } from "@/lib/state/store";
import { recordAttempt } from "@/lib/state/actions";
import type { QuestionAttempt } from "@/lib/state/types";

export interface SetSummary {
  total: number;
  correct: number;
  score: number;
  byObjective: Record<string, { n: number; correct: number; score: number }>;
}

/**
 * Runs a list of questions. feedback mode: answer -> explanation -> next.
 * exam mode: no feedback until the end. Either way the set ends on a summary,
 * broken down by domain, or by objective for a set aimed at a few objectives.
 */
export function QuestionSet({
  questionIds,
  mode,
  context,
  onComplete,
  summaryBy = "domain",
}: {
  questionIds: string[];
  mode: "feedback" | "exam";
  context: QuestionAttempt["context"];
  onComplete?: (s: SetSummary) => void;
  summaryBy?: "domain" | "objective";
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

  const summarize = (): SetSummary => {
    const list = Object.values(answeredRef.current);
    const byObjective: SetSummary["byObjective"] = {};
    for (const a of list) {
      const o = (byObjective[a.objectiveId] ??= { n: 0, correct: 0, score: 0 });
      o.n++;
      if (a.correct) o.correct++;
      o.score += a.score;
    }
    return { total: qs.length, correct: list.filter((a) => a.correct).length, score: list.reduce((s, a) => s + a.score, 0), byObjective };
  };

  const advance = () => {
    if (i + 1 >= qs.length) {
      const sum = summarize();
      setDone(sum);
      onComplete?.(sum);
    } else setI((x) => x + 1);
  };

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
