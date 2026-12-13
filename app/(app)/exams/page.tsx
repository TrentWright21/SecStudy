"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, Info, Timer } from "lucide-react";
import { Badge, Button, Card, CardBody, PageHeader } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { EXAM_FORM_BY_ID, EXAM_FORMS, PBQ_BY_ID, QUESTION_BY_ID } from "@/lib/content";
import type { ExamAttempt } from "@/lib/state/types";
import { formStatus } from "@/lib/exams/blueprint";
import { examRemainingMs, formatClock, isPaused } from "@/lib/exams/attempt";
import { EXAM_SPEC, openExam, submitExam } from "@/lib/state/actions";
import { examSittings, mockExamBenchmark } from "@/lib/state/derived";
import { MockExam } from "@/components/exams/mock-exam";
import { ExamResults } from "@/components/exams/exam-results";

type View = { kind: "list" } | { kind: "form"; formId: string } | { kind: "results"; attemptId: string };

export default function ExamsPage() {
  const state = useStore((s) => s.state);
  const [view, setView] = useState<View>({ kind: "list" });
  const open = openExam(state);

  const back = (
    <button onClick={() => setView({ kind: "list" })} className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-text">
      <ArrowLeft className="h-4 w-4" /> All mock exams
    </button>
  );

  if (view.kind === "form") {
    const running = open?.formId === view.formId;
    return (
      <div className="max-w-3xl">
        <h1 className="sr-only">Practice Exams</h1>
        {!running && back}
        <MockExam formId={view.formId} />
      </div>
    );
  }

  if (view.kind === "results") {
    const attempt = state.exams.find((x) => x.id === view.attemptId);
    return (
      <div className="max-w-3xl">
        <h1 className="sr-only">Practice Exams</h1>
        {back}
        {attempt ? (
          <ExamResults attempt={attempt} title={EXAM_FORM_BY_ID.get(attempt.formId)?.title ?? "Mock exam"} />
        ) : (
          <p className="text-sm text-warning">That sitting is no longer in your saved progress.</p>
        )}
      </div>
    );
  }

  const sittings = examSittings(state);
  const bench = mockExamBenchmark(state);

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Practice Exams"
        description={`Full-length mock exams: ${EXAM_SPEC.pbqs} performance-based questions and ${EXAM_SPEC.questions} questions in ${EXAM_SPEC.minutes} minutes, with the questions weighted by the official domain percentages.`}
      />

      {open && <OpenExamBanner attempt={open} onContinue={() => setView({ kind: "form", formId: open.formId })} />}

      <Card className="flex gap-3 p-4 text-sm text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
        <div className="space-y-1">
          <p>
            Every mock exam question is reserved: it appears in no lesson, quiz or practice set, so a first sitting measures how you do on questions you have
            never seen. Each exam also opens with {EXAM_SPEC.pbqs} performance-based questions that stay off the Performance-Based Qs page until you have sat it.
            Results are raw counts and percentages, with the two kinds of question reported separately. This app does not estimate a scaled score or a chance of
            passing.
          </p>
          <p data-testid="exam-benchmark">
            This app&apos;s preparation benchmark is {bench.threshold}% or more of the questions fully correct on {bench.needed} of your {bench.window} most recent
            first sittings.{" "}
            {bench.recent.length === 0
              ? "You have not completed a full mock exam yet."
              : `So far ${bench.reached} of your last ${bench.recent.length} first sitting${bench.recent.length === 1 ? "" : "s"} reached it.`}{" "}
            It is a conservative target chosen for this app, not a CompTIA criterion.
          </p>
        </div>
      </Card>

      <ul className="space-y-3">
        {EXAM_FORMS.map((form) => {
          const status = formStatus(form, QUESTION_BY_ID, EXAM_SPEC, PBQ_BY_ID);
          const mine = sittings.filter((s) => s.formId === form.id).reverse();
          const running = open?.formId === form.id;
          return (
            <li key={form.id}>
              <Card data-testid={`exam-form-${form.id}`}>
                <CardBody className="pt-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold">{form.title}</h2>
                        {running ? <Badge color="#fbbf24">In progress</Badge> : status.ready ? <Badge color="#34d399">Ready</Badge> : <Badge>Not written yet</Badge>}
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        {status.ready
                          ? mine.length
                            ? `Sat ${mine.length} time${mine.length === 1 ? "" : "s"}.`
                            : "Not sat yet. Its questions and performance-based questions are still unseen."
                          : `${status.have} of ${status.need} questions written and ${status.pbqs.have} of ${status.pbqs.need} performance-based questions chosen. It will be offered only when all of them are new.`}
                      </p>
                    </div>
                    {status.ready && (
                      <Button variant={running || mine.length === 0 ? "primary" : "secondary"} disabled={!!open && !running} onClick={() => setView({ kind: "form", formId: form.id })}>
                        {running ? "Continue" : mine.length ? "Results and retake" : "Open"}
                      </Button>
                    )}
                  </div>
                  {mine.length > 0 && (
                    <ul className="mt-3 divide-y divide-border border-t border-border text-sm">
                      {mine.map((s) => (
                        <li key={s.attemptId} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
                          <span className="text-muted">{new Date(s.submittedAt).toLocaleDateString(undefined, { dateStyle: "medium" })}</span>
                          <span className="tabular-nums">
                            {s.correct} of {s.total} fully correct ({s.pctCorrect}%)
                          </span>
                          {!s.firstSitting && <Badge color="#fbbf24">Retake</Badge>}
                          <button onClick={() => setView({ kind: "results", attemptId: s.attemptId })} className="ml-auto text-accent hover:underline">
                            View results
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardBody>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function OpenExamBanner({ attempt, onContinue }: { attempt: ExamAttempt; onContinue: () => void }) {
  const now = useNow(1000);
  const apply = useStore((s) => s.apply);
  const title = EXAM_FORM_BY_ID.get(attempt.formId)?.title ?? "A mock exam";
  const paused = isPaused(attempt);
  const split = attempt.mode === "split";
  // A split exam uses time only while its own screen is open, so from here its banked time is what counts.
  const remaining = split ? Math.max(0, attempt.limitMs - attempt.activeMs) : examRemainingMs(attempt, now);
  const timeUp = !split && remaining <= 0;

  // A one-sitting exam whose clock ran out while the app was closed is submitted as it stood.
  useEffect(() => {
    if (timeUp) apply((s, t) => submitExam(s, t));
  }, [timeUp, apply]);
  return (
    <Card className="flex flex-wrap items-center gap-3 border-warning/50 p-4 text-sm" role="status">
      <Timer className="h-5 w-5 text-warning" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{title} is in progress.</p>
        <p className="text-muted">
          {formatClock(remaining, "up")} left. {paused ? "The clock is paused." : split ? "The clock runs only while the exam is open." : "The clock is running."}
        </p>
      </div>
      <Button onClick={onContinue}>Continue exam</Button>
    </Card>
  );
}
