"use client";
import { useState } from "react";
import { CheckCircle2, PlayCircle } from "lucide-react";
import { Badge, Button, Card, CardBody, CardHeader } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { PBQ_BY_ID } from "@/lib/content";
import { PBQ_FORMAT_LABEL, type PbqMode } from "@/lib/pbq/schema";
import { formatPoints, pctOf, scorePbq } from "@/lib/pbq/score";
import type { PbqAttempt } from "@/lib/state/types";
import { openPbq, startPbq } from "@/lib/state/actions";
import { formatDuration } from "./brief";
import { PbqPlayer } from "./pbq-player";
import { PbqReview } from "./pbq-review";

/**
 * Runs a list of PBQs one after another.
 *
 * Exam mode holds every result until the last PBQ is submitted, then shows
 * the whole set. Guided practice shows each PBQ's review as soon as it is
 * submitted. An attempt belongs to this sitting when it was submitted at or
 * after `since` (the start of the study session), so a set can be sat again
 * on another day without the old results standing in for new ones.
 */
export function PbqSetRunner({ pbqIds, mode, since, onComplete }: { pbqIds: string[]; mode: PbqMode; since: string; onComplete?: () => void }) {
  const state = useStore((s) => s.state);
  const apply = useStore((s) => s.apply);
  const [reviewing, setReviewing] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const ids = pbqIds.filter((id) => PBQ_BY_ID.has(id));
  const submittedFor = (list: readonly PbqAttempt[], id: string) => list.filter((a) => a.pbqId === id && a.mode === mode && a.submittedAt !== null && a.submittedAt >= since).at(-1);
  const nextIdIn = (list: readonly PbqAttempt[]) => ids.find((id) => !submittedFor(list, id));
  const currentId = nextIdIn(state.pbqs);
  const current = currentId ? openPbq(state, currentId) : undefined;
  const open = current?.mode === mode ? current : undefined;
  const minutes = ids.reduce((n, id) => n + (PBQ_BY_ID.get(id)?.estimatedMinutes ?? 0), 0);
  const exam = mode === "exam";
  const doneCount = ids.filter((id) => submittedFor(state.pbqs, id)).length;

  const start = (id: string) => apply((s, t) => startPbq(s, { pbqId: id, mode }, t));

  const submitted = (attemptId: string) => {
    // The store has already recorded the submission, so read the list as it is now.
    const now = useStore.getState().state.pbqs;
    const justDone = now.find((a) => a.id === attemptId);
    const next = nextIdIn(now);
    if (exam) {
      if (next) start(next);
    } else if (justDone) {
      setReviewing(justDone.pbqId);
    }
    if (!next) onComplete?.();
  };

  if (ids.length === 0) return <p className="text-sm text-muted">This set has no PBQs yet.</p>;

  // Guided practice: the review of the PBQ that was just submitted.
  if (!exam && reviewing) {
    const attempt = submittedFor(state.pbqs, reviewing);
    return (
      <div className="space-y-5" data-testid="pbq-set">
        {attempt ? <PbqReview attemptId={attempt.id} /> : null}
        <div className="border-t border-border pt-4">
          <Button
            data-testid="pbq-set-next"
            onClick={() => {
              setReviewing(null);
              if (currentId) start(currentId);
            }}
          >
            {currentId ? `Next PBQ (${doneCount + 1} of ${ids.length})` : "See the set summary"}
          </Button>
        </div>
      </div>
    );
  }

  if (currentId && open) {
    return (
      <div data-testid="pbq-set">
        <PbqPlayer key={open.id} attemptId={open.id} onSubmitted={submitted} position={`PBQ ${doneCount + 1} of ${ids.length}`} />
      </div>
    );
  }

  if (currentId) {
    const first = doneCount === 0;
    return (
      <Card data-testid="pbq-set">
        <CardBody className="space-y-3 pt-5 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <Badge color={exam ? "#fbbf24" : "#34d399"}>{exam ? "Exam mode" : "Guided practice"}</Badge>
            <span className="text-muted">
              {ids.length} {ids.length === 1 ? "PBQ" : "PBQs"} · about {minutes} minutes
            </span>
          </div>
          <ol className="list-decimal space-y-0.5 pl-5">
            {ids.map((id) => {
              const pbq = PBQ_BY_ID.get(id)!;
              return (
                <li key={id} className={submittedFor(state.pbqs, id) ? "text-muted line-through" : ""}>
                  {pbq.title} <span className="text-xs text-muted">({PBQ_FORMAT_LABEL[pbq.format]}, about {pbq.estimatedMinutes} min)</span>
                </li>
              );
            })}
          </ol>
          <p className="text-muted">
            {exam
              ? "No hints and no feedback while you work. Results for the whole set, with every solution, appear when you submit the last one."
              : "Each part has a hint and can be checked before you submit. The full solution appears after each PBQ."}
          </p>
          <Button size="lg" onClick={() => start(currentId)} data-testid="pbq-set-start">
            <PlayCircle className="h-5 w-5" /> {first ? "Start the set" : `Continue with PBQ ${doneCount + 1} of ${ids.length}`}
          </Button>
        </CardBody>
      </Card>
    );
  }

  // Every PBQ in the set has been submitted in this sitting.
  const rows = ids.map((id) => {
    const attempt = submittedFor(state.pbqs, id)!;
    const pbq = PBQ_BY_ID.get(id)!;
    return { id, pbq, attempt, result: scorePbq(pbq, attempt.responses) };
  });
  const earned = rows.reduce((n, r) => n + r.result.earned, 0);
  const possible = rows.reduce((n, r) => n + r.result.possible, 0);
  const ms = rows.reduce((n, r) => n + r.attempt.activeMs, 0);

  return (
    <div className="space-y-5" data-testid="pbq-set-results">
      <Card className="border-success/40">
        <CardHeader
          title={
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" aria-hidden /> Set complete
            </span>
          }
          description={exam ? "Exam mode. Open any PBQ to see what was right, what was wrong and the worked solution." : "Guided practice. Open any PBQ to see its review again."}
        />
        <CardBody className="space-y-3">
          <p className="text-lg font-semibold" data-testid="pbq-set-score">
            {formatPoints(earned)} of {possible} points <span className="text-sm font-normal text-muted">({pctOf(possible ? earned / possible : 0)}%) · {formatDuration(ms)} on task</span>
          </p>
          <ul className="divide-y divide-border rounded-lg border border-border">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 px-3 py-2 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{r.pbq.title}</p>
                  <p className="text-xs text-muted">
                    {PBQ_FORMAT_LABEL[r.pbq.format]} · {formatDuration(r.attempt.activeMs)}
                  </p>
                </div>
                <span className="tabular-nums" data-testid={`pbq-set-row-${r.id}`}>
                  {formatPoints(r.result.earned)} of {r.result.possible} ({pctOf(r.result.fraction)}%)
                </span>
                <Button variant="secondary" size="sm" aria-expanded={expanded === r.id} onClick={() => setExpanded((x) => (x === r.id ? null : r.id))} data-testid={`pbq-set-open-${r.id}`}>
                  {expanded === r.id ? "Hide review" : "Review"}
                </Button>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
      {expanded && <PbqReview key={expanded} attemptId={rows.find((r) => r.id === expanded)!.attempt.id} />}
    </div>
  );
}

/** PBQs submitted since `since` (the start of the study session), each with its review on request. Renders nothing when there are none. */
export function PbqSessionResults({ since }: { since: string }) {
  const state = useStore((s) => s.state);
  const [expanded, setExpanded] = useState<string | null>(null);
  const rows = state.pbqs
    .filter((a) => a.submittedAt !== null && a.submittedAt >= since && PBQ_BY_ID.has(a.pbqId))
    .map((attempt) => {
      const pbq = PBQ_BY_ID.get(attempt.pbqId)!;
      return { attempt, pbq, result: scorePbq(pbq, attempt.responses) };
    });
  if (!since || rows.length === 0) return null;
  return (
    <Card data-testid="pbq-session-results">
      <CardHeader title="PBQ results today" description="Open one to see what was right, what was wrong and the worked solution." />
      <CardBody className="space-y-4">
        <ul className="divide-y divide-border rounded-lg border border-border">
          {rows.map((r) => (
            <li key={r.attempt.id} className="flex flex-wrap items-center gap-3 px-3 py-2 text-sm">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{r.pbq.title}</p>
                <p className="text-xs text-muted">
                  {r.attempt.mode === "exam" ? "Exam mode" : "Guided practice"} · {formatDuration(r.attempt.activeMs)}
                </p>
              </div>
              <span className="tabular-nums">
                {formatPoints(r.result.earned)} of {r.result.possible} ({pctOf(r.result.fraction)}%)
              </span>
              <Button variant="secondary" size="sm" aria-expanded={expanded === r.attempt.id} onClick={() => setExpanded((x) => (x === r.attempt.id ? null : r.attempt.id))}>
                {expanded === r.attempt.id ? "Hide review" : "Review"}
              </Button>
            </li>
          ))}
        </ul>
        {expanded && <PbqReview key={expanded} attemptId={expanded} />}
      </CardBody>
    </Card>
  );
}
