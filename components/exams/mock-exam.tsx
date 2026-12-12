"use client";
import { useState } from "react";
import { PlayCircle } from "lucide-react";
import { Button, Card, CardBody, CardHeader, cn } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { BLUEPRINT, DOMAIN_BY_ID, EXAM_FORM_BY_ID, PBQ_BY_ID, QUESTION_BY_ID } from "@/lib/content";
import type { ExamForm } from "@/lib/content/schemas";
import type { ExamAttempt } from "@/lib/state/types";
import { formStatus } from "@/lib/exams/blueprint";
import { EXAM_SPEC, openExam, startExam } from "@/lib/state/actions";
import { ExamRunner } from "./exam-runner";
import { ExamResults } from "./exam-results";

/** Submitted sittings of one form, newest first. */
export function sittingsOf(exams: ExamAttempt[], formId: string): ExamAttempt[] {
  return exams.filter((x) => x.formId === formId && x.submittedAt !== null).sort((a, b) => (a.submittedAt! < b.submittedAt! ? 1 : -1));
}

/**
 * One mock exam from start to results: the start screen, the timed run, and
 * the results of the latest sitting. Used on the Practice Exams page and
 * inside mock exam days of the study plan.
 */
export function MockExam({ formId, sticky = true }: { formId: string; sticky?: boolean }) {
  const state = useStore((s) => s.state);
  const [retaking, setRetaking] = useState(false);
  const form = EXAM_FORM_BY_ID.get(formId);
  if (!form) return <p className="text-sm text-warning">This mock exam does not exist.</p>;

  const open = openExam(state);
  if (open && open.formId === formId) return <ExamRunner attempt={open} title={form.title} sticky={sticky} />;

  const sat = sittingsOf(state.exams, formId);
  if (sat.length > 0 && !retaking) {
    return (
      <div className="space-y-6">
        <ExamResults attempt={sat[0]} title={form.title} />
        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4 text-sm text-muted">
          <Button variant="secondary" onClick={() => setRetaking(true)}>
            Sit this exam again
          </Button>
          <span>A retake uses the same performance-based questions and the same questions, with the questions in a new order.</span>
        </div>
      </div>
    );
  }
  return <ExamStart form={form} retake={sat.length > 0} onBegun={() => setRetaking(false)} onBack={sat.length > 0 ? () => setRetaking(false) : undefined} />;
}

const MODES: { id: ExamAttempt["mode"]; name: string; text: string }[] = [
  {
    id: "realistic",
    name: "One sitting",
    text: "The clock starts now and cannot be paused, like the real exam. It keeps running if you close the page, and the exam is submitted when it reaches zero.",
  },
  {
    id: "split",
    name: "Split sittings",
    text: "The same exam time, but you can pause and come back later. Use this only if you cannot set aside the full time at once.",
  },
];

function ExamStart({ form, retake, onBegun, onBack }: { form: ExamForm; retake: boolean; onBegun: () => void; onBack?: () => void }) {
  const state = useStore((s) => s.state);
  const apply = useStore((s) => s.apply);
  const [mode, setMode] = useState<ExamAttempt["mode"]>("realistic");
  const status = formStatus(form, QUESTION_BY_ID, EXAM_SPEC, PBQ_BY_ID);
  const other = openExam(state);
  const otherTitle = other ? (EXAM_FORM_BY_ID.get(other.formId)?.title ?? "Another mock exam") : null;

  if (!status.ready) {
    return (
      <Card data-testid="exam-not-ready">
        <CardHeader
          title={`${form.title} is not written yet`}
          description={`${status.have} of ${status.need} of its questions are written, and ${status.pbqs.have} of its ${status.pbqs.need} performance-based questions are chosen.`}
        />
        <CardBody className="space-y-2 text-sm text-muted">
          <p>
            A mock exam is offered only when all {status.need} of its questions are new ones written for it. It is never filled from the practice bank, because you
            would already have seen those questions and the result would flatter you.
          </p>
          {status.have > 0 && (
            <ul className="list-disc pl-5">
              {status.byDomain.map((d) => (
                <li key={d.domainId}>
                  Domain {d.domainId}.0: {d.have} of {d.need}
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    );
  }

  const begin = () => {
    onBegun();
    apply((s, t) => startExam(s, { formId: form.id, mode }, t));
  };

  const pbqMinutes = form.pbqIds.reduce((n, id) => n + (PBQ_BY_ID.get(id)?.estimatedMinutes ?? 0), 0);

  return (
    <Card data-testid="exam-start">
      <CardHeader
        title={form.title}
        description={`${EXAM_SPEC.pbqs} performance-based questions and ${EXAM_SPEC.questions} multiple-choice questions in ${EXAM_SPEC.minutes} minutes, the time limit of the real ${BLUEPRINT.examVersion} exam.`}
      />
      <CardBody className="space-y-5 text-sm">
        <div>
          <p className="font-medium">Questions per domain, by the official weights</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            {status.byDomain.map((d) => {
              const domain = DOMAIN_BY_ID.get(d.domainId as "1");
              return (
                <li key={d.domainId} className="flex justify-between gap-3 rounded-md border border-border px-3 py-1.5">
                  <span>
                    {d.domainId}.0 {domain?.name}
                  </span>
                  <span className="tabular-nums text-muted">
                    {d.need} ({domain?.weight}%)
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <ul className="list-disc space-y-1 pl-5 text-muted" data-testid="exam-rules">
          <li>
            The exam opens with {EXAM_SPEC.pbqs} performance-based questions, then the {EXAM_SPEC.questions} questions. All share one clock. You can skip a
            performance-based question and come back to it. Their suggested time is about {pbqMinutes} minutes in all, which leaves about{" "}
            {EXAM_SPEC.minutes - pbqMinutes} for the questions.
          </li>
          <li>
            Everything is new: the questions appear nowhere else in the app, and the performance-based questions are held back from practice until you have sat
            this exam.
          </li>
          <li>There is no feedback until you submit. You can move between items freely and flag any to revisit.</li>
          <li>
            An unanswered question is scored as incorrect, so answer everything, even if it is a guess. A part of a performance-based question that you leave as
            you found it earns nothing.
          </li>
          <li>Work without notes, the lessons or the tutor. The result is only useful if the conditions are honest.</li>
          <li>
            The real exam has at most {EXAM_SPEC.questions} questions of both kinds together, and CompTIA does not publish how many are performance-based. This
            exam keeps all {EXAM_SPEC.questions} multiple-choice questions and adds {EXAM_SPEC.pbqs} performance-based ones, so it asks for a little more in the same
            time.
          </li>
        </ul>

        <div role="radiogroup" aria-label="How to sit the exam" className="grid gap-2 sm:grid-cols-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              role="radio"
              aria-checked={mode === m.id}
              onClick={() => setMode(m.id)}
              className={cn("rounded-lg border p-3 text-left transition-colors", mode === m.id ? "border-accent bg-accent/10" : "border-border hover:bg-surface-2")}
            >
              <span className="font-medium">{m.name}</span>
              <span className="mt-1 block text-xs text-muted">{m.text}</span>
            </button>
          ))}
        </div>

        {retake && (
          <p className="rounded-lg border border-warning/40 bg-warning/5 p-3 text-muted">
            You have sat this form before. A retake shows what you have fixed, but the questions are no longer unseen, so its result does not count toward the
            readiness benchmark.
          </p>
        )}

        {otherTitle ? (
          <p className="text-warning" role="status">
            {otherTitle} is in progress. Finish it before starting another exam.
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={begin} data-testid="begin-exam">
              <PlayCircle className="h-5 w-5" /> Begin exam
            </Button>
            {onBack && (
              <Button variant="secondary" onClick={onBack}>
                Back to the results
              </Button>
            )}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
