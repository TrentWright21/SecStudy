"use client";
import Link from "next/link";
import { Info } from "lucide-react";
import { Badge, Card, CardBody, CardHeader, ProgressBar } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { LESSON_BY_ID, PBQ_BY_ID } from "@/lib/content";
import { formatPoints, pctOf, scorePbq } from "@/lib/pbq/score";
import { pbqResults } from "@/lib/state/derived";
import type { Reveal } from "./parts";
import { PartEditor, PbqBrief, formatDuration } from "./brief";

/**
 * Results of one submitted PBQ attempt, computed from its stored responses:
 * points per part, what was right and wrong with the reason for each, the
 * accepted answers and the worked solution.
 */
export function PbqReview({ attemptId }: { attemptId: string }) {
  const state = useStore((s) => s.state);
  const attempt = state.pbqs.find((x) => x.id === attemptId);
  const pbq = attempt ? PBQ_BY_ID.get(attempt.pbqId) : undefined;
  if (!attempt || !pbq || !attempt.submittedAt) return <p className="text-sm text-warning">This PBQ result could not be found.</p>;

  const r = scorePbq(pbq, attempt.responses);
  const outcome = pbqResults(state).find((o) => o.attemptId === attempt.id);
  const guided = attempt.mode === "guided";
  const when = new Date(attempt.submittedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  const lessons = pbq.lessonIds.map((id) => LESSON_BY_ID.get(id)).filter((l) => l !== undefined);

  return (
    <div className="space-y-5" data-testid="pbq-review" data-pbq-id={pbq.id}>
      <PbqBrief pbq={pbq}>
        <Badge color={guided ? "#34d399" : "#fbbf24"}>{guided ? "Guided practice" : "Exam mode"}</Badge>
        {outcome && !outcome.first && <Badge>Repeat attempt</Badge>}
      </PbqBrief>

      <Card className="border-accent/40">
        <CardBody className="space-y-3 pt-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted">Result</p>
              <p className="text-2xl font-semibold tracking-tight" data-testid="pbq-score">
                {formatPoints(r.earned)} of {r.possible} points <span className="text-base font-normal text-muted">({pctOf(r.fraction)}%)</span>
              </p>
            </div>
            <p className="text-sm text-muted">
              Submitted {when} · time on task {formatDuration(attempt.activeMs)} (suggested {pbq.estimatedMinutes} min)
            </p>
          </div>
          <ProgressBar value={r.earned} max={r.possible} label="Points earned" />
          {guided && (
            <p className="text-sm text-muted" data-testid="pbq-guided-note">
              Guided attempt: {attempt.hints.length} {attempt.hints.length === 1 ? "hint" : "hints"} opened and {attempt.checks} part {attempt.checks === 1 ? "check" : "checks"} used. Guided results
              are kept apart from exam-mode results and do not count toward readiness.
            </p>
          )}
          {!guided && outcome && !outcome.first && (
            <p className="text-sm text-muted">You had submitted this PBQ before, so it was not new to you. Only a first exam-mode attempt counts toward readiness.</p>
          )}
          <p className="flex items-start gap-2 text-xs text-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            Partial credit here follows this app&apos;s own rules, stated under each part. CompTIA does not publish how its performance-based questions are scored.
          </p>
        </CardBody>
      </Card>

      {pbq.parts.map((part, i) => {
        const pr = r.parts[i];
        const reveal: Reveal = { ok: new Map(pr.units.map((u) => [u.id, u.ok])), answers: true };
        return (
          <Card key={part.id} data-testid={`pbq-review-part-${part.id}`}>
            <CardBody className="space-y-3 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs uppercase tracking-wide text-muted">
                  Part {i + 1} of {pbq.parts.length}
                </p>
                <Badge color={pr.fraction >= 1 ? "#34d399" : pr.fraction > 0 ? "#fbbf24" : "#f87171"}>
                  {formatPoints(pr.earned)} of {pr.points} {pr.points === 1 ? "point" : "points"}
                </Badge>
              </div>
              <p className="text-[15px] font-medium leading-relaxed">{part.prompt}</p>
              <p className="text-sm text-muted" data-testid={`pbq-part-summary-${part.id}`}>
                {pr.summary}
              </p>
              <PartEditor part={part} response={attempt.responses[part.id]} onChange={() => {}} locked reveal={reveal} />
              <p className="rounded-lg bg-surface-2 p-3 text-sm">{part.explanation}</p>
            </CardBody>
          </Card>
        );
      })}

      <Card>
        <CardHeader title="Worked solution" description="One sound way through the task, step by step." />
        <CardBody>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm" data-testid="pbq-solution">
            {pbq.solution.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
          {lessons.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {lessons.map((l) => (
                <Link key={l.id} href={`/modules/${l.id}`} className="rounded-md border border-border px-2 py-1 text-xs text-accent hover:bg-surface-2">
                  Lesson: {l.title}
                </Link>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
