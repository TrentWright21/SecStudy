"use client";
import { useState } from "react";
import Link from "next/link";
import { Badge, Button, Card, CardBody, CardHeader, ProgressBar } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import { BLUEPRINT, CURRICULUM, DOMAIN_BY_ID, EXAM_FORM_BY_ID, LESSONS, OBJECTIVE_BY_ID, PBQ_BY_ID, QUESTION_BY_ID, topicLabel } from "@/lib/content";
import { pct, scoreExam, scoreExamPbqs, sittingToRemediate } from "@/lib/exams/results";
import { formatPoints } from "@/lib/pbq/score";
import { remediationCount } from "@/lib/scheduling/review-sets";
import {
  calibration,
  daysUntilExam,
  diagnosticResult,
  remediationBasis,
  remediationDayOf,
  sittingPaces,
} from "@/lib/state/derived";
import type { QuestionAttempt } from "@/lib/state/types";
import { ExamQuestion } from "@/components/exams/exam-question";
import { ReadinessBenchmarks } from "@/components/readiness/benchmarks";

/**
 * The closing blocks of the days that are not ordinary lesson days. Each one
 * is built from the learner's own data: nothing here is a stored or typed-in
 * figure.
 */

const minutes = (ms: number) => Math.round(ms / 60_000);
const shortDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium" });

/** Answers listed one per row; a row opens the question with the key, a rationale for every choice and the explanation. */
function AnswerList({ answers, empty }: { answers: QuestionAttempt[]; empty: string }) {
  const [open, setOpen] = useState<string | null>(null);
  if (!answers.length) return <p className="text-sm text-muted">{empty}</p>;
  return (
    <ul className="divide-y divide-border rounded-lg border border-border" data-testid="answer-list">
      {answers.map((a) => {
        const q = QUESTION_BY_ID.get(a.questionId);
        if (!q) return null;
        const shown = open === a.id;
        return (
          <li key={a.id} className="px-3 py-2 text-sm" data-testid={`answer-${a.questionId}`}>
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate">{q.stem}</p>
                <p className="text-xs text-muted">
                  {topicLabel(q.objectiveId, "Objective ")} · {a.correct ? "correct" : a.score > 0 ? `partly correct (${Math.round(a.score * 100)}% credit)` : "missed"}
                  {a.confidence ? ` · confidence marked ${a.confidence}` : ""}
                </p>
              </div>
              <Button variant="secondary" size="sm" aria-expanded={shown} onClick={() => setOpen(shown ? null : a.id)}>
                {shown ? "Hide" : "Review"}
              </Button>
            </div>
            {shown && (
              <div className="mt-3 border-t border-border pt-3">
                <ExamQuestion q={q} seed={a.id} selected={a.selected} review />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Day 1: how well the confidence marked on today's diagnostic answers matched the results. */
export function ConfidenceCheck({ since }: { since: string }) {
  const state = useStore((s) => s.state);
  const today = state.attempts.filter((a) => a.context === "diagnostic" && a.at >= since);
  const c = calibration(today);
  const marked = today.length - c.unmarked;
  const right = today.filter((a) => a.correct).length;
  return (
    <Card data-testid="confidence-check">
      <CardHeader
        title="Confidence against results"
        description="Being right matters, and so does knowing when you are. An answer you were sure of and got wrong is a misunderstanding, which is harder to notice than a gap."
      />
      <CardBody className="space-y-4 text-sm">
        {today.length === 0 ? (
          <p className="text-muted">No diagnostic answers in this session yet. Finish the diagnostic block first.</p>
        ) : (
          <>
            <p>
              Today: {right} of {today.length} diagnostic answers fully correct.{" "}
              {marked === 0
                ? "You did not mark your confidence on any of them, so there is nothing to compare. Tomorrow, mark low, medium or high under each question before you save it."
                : `You marked your confidence on ${marked} of them.`}
            </p>
            {marked > 0 && (
              <ul className="space-y-2">
                {c.levels.map((l) => (
                  <li key={l.level} data-testid={`confidence-${l.level}`}>
                    <div className="mb-1 flex justify-between">
                      <span className="capitalize">{l.level}</span>
                      <span className="text-muted">{l.n ? `${l.correct} of ${l.n} correct` : "not used"}</span>
                    </div>
                    <ProgressBar value={l.n ? (100 * l.correct) / l.n : 0} label={`Correct at ${l.level} confidence`} />
                  </li>
                ))}
              </ul>
            )}
            {marked > 0 && (
              <div>
                <p className="mb-2 font-medium">Sure, and wrong ({c.sureButWrong.length})</p>
                <AnswerList answers={c.sureButWrong} empty="No answer marked high confidence was wrong." />
              </div>
            )}
            <p className="text-xs text-muted">
              {today.length} questions is a small sample. The Analytics page keeps the same comparison for every question you answer during the course.
            </p>
          </>
        )}
      </CardBody>
    </Card>
  );
}

/** Day 2: the diagnostic's results, with every answer open to review. */
export function DiagnosticReview() {
  const state = useStore((s) => s.state);
  const [filter, setFilter] = useState<"missed" | "all">("missed");
  const r = diagnosticResult(state);
  const taughtOn = (objectiveId: string) => CURRICULUM.find((d) => d.lessonIds.length > 0 && d.objectiveIds.includes(objectiveId))?.day;
  const shown = filter === "all" ? r.lines : r.lines.filter((a) => !a.correct);
  if (r.answered === 0) {
    return (
      <Card data-testid="diagnostic-review">
        <CardBody className="pt-5 text-sm text-muted">No diagnostic answers yet. The diagnostic is the first block of Days 1 and 2.</CardBody>
      </Card>
    );
  }
  return (
    <div className="space-y-4" data-testid="diagnostic-review">
      <Card>
        <CardHeader
          title="Diagnostic results"
          description={
            r.answered < r.total
              ? `${r.answered} of the ${r.total} diagnostic questions answered so far. The rest are in the other half of the diagnostic.`
              : `All ${r.total} diagnostic questions answered.`
          }
        />
        <CardBody className="space-y-3 text-sm">
          <p className="text-lg font-semibold" data-testid="diagnostic-score">
            {r.correct} of {r.answered} fully correct ({pct(r.correct, r.answered)}%)
          </p>
          {r.byDomain.map((d) => (
            <div key={d.domainId}>
              <div className="mb-1 flex justify-between gap-3">
                <span>{d.domainId}.0 {DOMAIN_BY_ID.get(d.domainId as "1")?.name}</span>
                <span className="shrink-0 text-muted">{d.answered ? `${d.correct} of ${d.answered} correct` : "not answered yet"}</span>
              </div>
              <ProgressBar value={d.answered ? (100 * d.correct) / d.answered : 0} color={DOMAIN_BY_ID.get(d.domainId as "1")?.color} label={`Domain ${d.domainId} diagnostic result`} />
            </div>
          ))}
          <p className="text-xs text-muted">
            This is a starting point, not a forecast. The diagnostic asks one to three questions on an objective, so a single guess moves a figure a long way, and
            you have not studied any of it yet.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="By objective" description="Where each objective is taught, so you know when a miss will be dealt with." />
        <CardBody>
          <ul className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
            {r.byObjective.map((o) => {
              const day = taughtOn(o.objectiveId);
              return (
                <li key={o.objectiveId} className="flex justify-between gap-3" data-testid={`diagnostic-objective-${o.objectiveId}`}>
                  <span className="min-w-0 truncate" title={OBJECTIVE_BY_ID.get(o.objectiveId)?.title}>
                    <span className="font-medium">{o.objectiveId}</span> <span className="text-muted">{day ? `from Day ${day}` : ""}</span>
                  </span>
                  <span className={o.answered && o.correct < o.answered ? "shrink-0 text-warning" : "shrink-0 text-muted"}>
                    {o.answered ? `${o.correct} of ${o.answered}` : "not answered"}
                  </span>
                </li>
              );
            })}
          </ul>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Your answers"
          description="Open any answer to see the key, why each choice is right or wrong, and the explanation."
          action={
            <div className="flex gap-1" role="group" aria-label="Which answers to list">
              {(["missed", "all"] as const).map((f) => (
                <Button key={f} size="sm" variant={filter === f ? "primary" : "secondary"} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {f === "missed" ? `Missed (${r.answered - r.correct})` : `All (${r.answered})`}
                </Button>
              ))}
            </div>
          }
        />
        <CardBody>
          <AnswerList answers={shown} empty="No diagnostic answer was missed." />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Starting mastery estimates" />
        <CardBody className="space-y-2 text-sm">
          <p>
            Your answers now feed the mastery figure of each objective, weighted lightly because they were given before any study. The{" "}
            <Link href="/weak-areas" className="text-accent hover:underline">Weak Areas</Link> page ranks the objectives the diagnostic missed, and the{" "}
            <Link href="/objectives" className="text-accent hover:underline">Exam Objectives</Link> page shows the figure for each one with its reasons.
          </p>
          <p className="text-muted">You do not need to act on any of it today: every objective has its own lesson day, and the plan does not change with the result.</p>
        </CardBody>
      </Card>
    </div>
  );
}

const lessonsFor = (objectiveId: string) => LESSONS.filter((l) => l.objectiveIds.includes(objectiveId));

/** Days 52, 55 and 58: what the day's mock exam says to work on, and when the plan does it. */
export function ExamRemediationPlan({ formId, since }: { formId: string | undefined; since: string }) {
  const state = useStore((s) => s.state);
  const now = useNow();
  const form = formId ? EXAM_FORM_BY_ID.get(formId) : undefined;
  const sitting = sittingToRemediate(
    state.exams.filter((x) => x.formId === formId),
    formId,
  );
  if (!form || !sitting) {
    return (
      <Card data-testid="exam-plan">
        <CardBody className="pt-5 text-sm text-muted">
          {form ? `${form.title} has not been submitted yet, so there is no result to plan from. Sit it in this day's first block, or from the Practice Exams page.` : "This day names no mock exam."}
        </CardBody>
      </Card>
    );
  }
  const r = scoreExam(sitting, QUESTION_BY_ID);
  const pbqs = scoreExamPbqs(sitting, PBQ_BY_ID);
  const basis = remediationBasis(state, form.id, since, now);
  const day = remediationDayOf(form.id);
  const block = day ? CURRICULUM.find((d) => d.day === day)?.blocks.find((b) => b.kind === "remediation") : undefined;
  return (
    <Card data-testid="exam-plan">
      <CardHeader title="What this exam says to work on" description={`${form.title}, submitted ${shortDate(sitting.submittedAt!)}.`} />
      <CardBody className="space-y-3 text-sm">
        <p>
          {r.overall.correct} of {r.overall.total} questions fully correct ({pct(r.overall.correct, r.overall.total)}%)
          {pbqs.lines.length > 0 ? `, and ${formatPoints(pbqs.earned)} of ${pbqs.possible} points on the performance-based questions.` : "."} The two are never added
          together, and neither is a scaled score.
        </p>
        {basis.sitting ? (
          <>
            <p>
              {day && block
                ? `Day ${day} drills these three objectives with ${remediationCount(block.minutes)} practice questions. `
                : "The weakest three objectives on this exam: "}
              They are the ones with the lowest share of fully correct answers. An exam asks only a few questions on each, so treat this as a pointer.
            </p>
            <ol className="space-y-2">
              {basis.targets.map((t) => (
                <li key={t.objectiveId} className="rounded-lg border border-border p-3" data-testid={`plan-target-${t.objectiveId}`}>
                  <p className="font-medium">{t.objectiveId} {OBJECTIVE_BY_ID.get(t.objectiveId)?.title}</p>
                  <p className="mt-0.5 text-xs text-muted">{t.reason}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {lessonsFor(t.objectiveId).map((l) => (
                      <Link key={l.id} href={`/modules/${l.id}`} className="rounded-md border border-border px-2 py-1 text-xs text-accent hover:bg-surface-2">
                        Lesson: {l.title}
                      </Link>
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p>No question was missed on this exam, so there is nothing for a remediation day to read from it.</p>
        )}
        <p className="text-muted">
          Before you leave today, go back to the exam block and read the explanation of every question you missed or guessed. The drill uses other questions on
          the same objectives; it does not repeat the exam&apos;s.
        </p>
      </CardBody>
    </Card>
  );
}

/** Day 59: the exam-day checklist, with the learner's own pacing record from the mock exams. */
export function ExamDayChecklist() {
  const state = useStore((s) => s.state);
  const now = useNow();
  const paces = sittingPaces(state);
  const days = daysUntilExam(state, now);
  const examDate = new Date(`${state.settings.examDate}T12:00:00Z`).toLocaleDateString(undefined, { dateStyle: "full", timeZone: "UTC" });
  const b = BLUEPRINT;
  return (
    <div className="space-y-4" data-testid="exam-day">
      <Card>
        <CardHeader
          title="Exam-day checklist"
          description={`The exam date in your plan is ${examDate}${days > 0 ? `, ${days} day${days === 1 ? "" : "s"} from today` : days === 0 ? ", which is today" : ", which has passed: change it in Settings if you rebooked"}.`}
        />
        <CardBody className="space-y-4 text-sm">
          <div>
            <p className="mb-1 font-medium">Before the day</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Find your appointment confirmation and check the date, the time and its time zone, and whether you sit at a test centre or online.</li>
              <li>
                Read the identification and check-in rules in that confirmation and on your test provider&apos;s site. This app does not repeat them: they can
                change, and it has not verified them.
              </li>
              <li>If you sit online, follow the provider&apos;s instructions for checking your computer, camera and room ahead of time, on the equipment you will use.</li>
              <li>Plan the journey, or the start of check-in, with time to spare.</li>
              <li>Learn nothing new now. Tomorrow&apos;s session is due flashcards and one short quiz, and that is enough.</li>
            </ul>
          </div>
          <div>
            <p className="mb-1 font-medium">In the exam</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                You have {b.durationMinutes} minutes for at most {b.maxQuestions} questions, the performance-based ones included. A performance-based question can
                take several minutes, so decide beforehand how long you will give one before you move on.
              </li>
              <li>Read the last line of a question first. Words such as BEST, FIRST, MOST and NOT decide which of several sound answers is wanted.</li>
              <li>Leave nothing blank: a blank cannot be right. If you can mark a question to come back to, as the mock exams here let you, answer it, mark it and move on.</li>
              <li>If time is short, answer the questions you have not reached before you return to the ones you marked.</li>
            </ul>
            <p className="mt-2 text-xs text-muted">
              The timing is from CompTIA&apos;s exam page. The rest is this course&apos;s advice, practised in its mock exams; none of it is a CompTIA rule.
            </p>
          </div>
        </CardBody>
      </Card>

      <Card data-testid="pacing-record">
        <CardHeader title="Your pacing in the mock exams" description="How the 90 minutes went each time, from your own sittings." />
        <CardBody className="text-sm">
          {paces.length === 0 ? (
            <p className="text-muted">No mock exam submitted, so there is no pacing record. The mock exams are on Days 52, 55 and 58 and on the Practice Exams page.</p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {paces.map((p) => (
                <li key={p.attemptId} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2" data-testid={`pace-${p.formId}`}>
                  <span className="min-w-0 flex-1 font-medium">
                    {p.title} <span className="font-normal text-muted">· {shortDate(p.submittedAt)}</span>
                  </span>
                  <span className="text-muted">
                    {p.correct} of {p.total} correct · {minutes(p.usedMs)} of {minutes(p.limitMs)} minutes used
                    {p.pbqMs > 0 ? ` · ${minutes(p.pbqMs)} on the PBQs` : ""}
                    {p.notReached > 0 ? ` · ${p.notReached} question${p.notReached === 1 ? "" : "s"} never opened` : ""}
                  </span>
                  {p.expired && <Badge color="#f87171">Time ran out</Badge>}
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

/** Day 60: the readiness benchmarks, read once more before the exam. */
export function ReadinessReview() {
  const b = BLUEPRINT;
  return (
    <div className="space-y-4" data-testid="readiness-review">
      <ReadinessBenchmarks />
      <p className="text-sm text-muted">
        These are this course&apos;s own conservative checks, computed from your work, and not CompTIA criteria. A benchmark that is not met shows where the
        evidence is thin; it does not say you will fail, and meeting all of them does not say you will pass. The real exam is scored from {b.scaleMin} to{" "}
        {b.scaleMax} and CompTIA does not publish how answers map to that scale, so this app shows no predicted score and no chance of passing. The{" "}
        <Link href="/readiness" className="text-accent hover:underline">Exam Readiness</Link> page has the same benchmarks with your mastery by domain.
      </p>
    </div>
  );
}
