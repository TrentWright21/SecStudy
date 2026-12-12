"use client";
import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, CircleSlash, Flag, Info, XCircle } from "lucide-react";
import { Badge, Button, Card, CardBody, CardHeader, ProgressBar, cn } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { BLUEPRINT, DOMAIN_BY_ID, LESSONS, OBJECTIVE_BY_ID, PBQ_BY_ID, QUESTION_BY_ID } from "@/lib/content";
import type { ExamAttempt } from "@/lib/state/types";
import { examPbqAttemptId, formatClock } from "@/lib/exams/attempt";
import { pacing, pct, scoreExam, scoreExamPbqs, weakestObjectives, type ExamLine, type ExamPbqResult } from "@/lib/exams/results";
import { PBQ_FORMAT_LABEL } from "@/lib/pbq/schema";
import { formatPoints, pctOf } from "@/lib/pbq/score";
import { PBQ_BENCHMARK } from "@/lib/pbq/stats";
import { examSittings, pbqResults } from "@/lib/state/derived";
import { AskTutor } from "@/components/ai/ask-tutor";
import { PbqReview } from "@/components/pbq/pbq-review";
import { ExamQuestion } from "./exam-question";

type Filter = "all" | "missed" | "flagged";

const lessonsFor = (objectiveId: string) => LESSONS.filter((l) => l.objectiveIds.includes(objectiveId));

/**
 * Results of one submitted mock exam, computed from its stored answers.
 * Raw counts and percentages only: no scaled score and no chance of passing.
 * The performance-based questions are reported in their own section and are
 * never added to the question count.
 */
export function ExamResults({ attempt, title }: { attempt: ExamAttempt; title: string }) {
  const state = useStore((s) => s.state);
  const [filter, setFilter] = useState<Filter>("missed");
  const r = scoreExam(attempt, QUESTION_BY_ID);
  const sitting = examSittings(state).find((x) => x.attemptId === attempt.id);
  const weak = weakestObjectives(r);
  const pbqs = scoreExamPbqs(attempt, PBQ_BY_ID);
  const hasPbqs = pbqs.lines.length > 0;
  const pace = pacing(r, pbqs.ms);
  const { total, correct, credit, answered } = r.overall;
  const missed = r.lines.filter((l) => !l.correct);
  const shown = filter === "all" ? r.lines : filter === "missed" ? missed : r.lines.filter((l) => l.flagged);
  const when = attempt.submittedAt ? new Date(attempt.submittedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "";

  return (
    <div className="space-y-6" data-testid="exam-results">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{attempt.mode === "realistic" ? "One sitting" : "Split sittings"}</Badge>
          {sitting && !sitting.firstSitting && <Badge color="#fbbf24">Retake</Badge>}
          {attempt.expired && <Badge color="#f87171">Time ran out</Badge>}
        </div>
        <h2 className="mt-2 text-xl font-semibold tracking-tight">{title} results</h2>
        <p className="mt-1 text-sm text-muted">Submitted {when}.</p>
      </div>

      {attempt.expired && (
        <p className="rounded-lg border border-danger/40 bg-danger/5 p-3 text-sm" role="status">
          The clock reached zero, so the exam was submitted automatically with the answers saved at that moment.
        </p>
      )}
      {sitting && !sitting.firstSitting && (
        <p className="rounded-lg border border-warning/40 bg-warning/5 p-3 text-sm">
          You had sat this form before, so these questions were not new to you. A retake shows what you have fixed, but it overstates how you would do on unseen
          questions, and it does not count toward the readiness benchmark.
        </p>
      )}

      <div className={cn("grid gap-3 sm:grid-cols-2", hasPbqs ? "lg:grid-cols-5" : "lg:grid-cols-4")}>
        {hasPbqs && (
          <Figure
            label="Performance-based"
            value={`${pctOf(pbqs.fraction)}%`}
            detail={`${formatPoints(pbqs.earned)} of ${pbqs.possible} points on ${pbqs.lines.length} tasks`}
            testid="result-pbq"
          />
        )}
        <Figure label="Fully correct" value={`${correct} of ${total}`} detail={`${pct(correct, total) ?? 0}%`} testid="result-correct" />
        <Figure label="With partial credit" value={`${pct(credit, total) ?? 0}%`} detail="multiple-response questions can earn part marks" testid="result-credit" />
        <Figure label="Time used" value={formatClock(r.timeUsedMs)} detail={`of ${formatClock(r.limitMs)}`} testid="result-time" />
        <Figure label="Unanswered" value={String(total - answered)} detail="scored as incorrect" testid="result-unanswered" />
      </div>

      <Card className="flex gap-3 p-4 text-sm text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
        <div className="space-y-1">
          <p>
            These are raw results. The real exam is scored on a {BLUEPRINT.scaleMin}-{BLUEPRINT.scaleMax} scale and CompTIA does not publish how answers map to it, so
            this page does not estimate a scaled score or a chance of passing.
          </p>
          {hasPbqs ? (
            <p data-testid="result-two-kinds">
              The questions and the performance-based questions are reported separately and are not added into one score: CompTIA does not publish how it weighs
              one kind against the other, or how its performance-based questions are scored. The mock exam benchmark looks at the questions only. The
              performance-based results count toward the separate PBQ benchmark.
            </p>
          ) : (
            <p data-testid="result-two-kinds">
              This sitting had no performance-based questions: it was sat before the mock exams had them. A new sitting opens with three.
            </p>
          )}
        </div>
      </Card>

      {hasPbqs && (
        <ExamPbqResults
          attempt={attempt}
          section={pbqs}
          // How many of the tasks this sitting was the learner's first submission of. Only those count toward the PBQ benchmark.
          firsts={pbqResults(state).filter((o) => o.first && pbqs.lines.some((l) => examPbqAttemptId(attempt.id, l.pbqId) === o.attemptId)).length}
        />
      )}

      <Card>
        <CardHeader title="By domain" description="Questions per domain follow the official weights." />
        <CardBody className="space-y-3">
          {r.byDomain.map((d) => {
            const domain = DOMAIN_BY_ID.get(d.domainId as "1");
            const p = pct(d.correct, d.total) ?? 0;
            return (
              <div key={d.domainId} data-testid={`result-domain-${d.domainId}`}>
                <div className="mb-1 flex flex-wrap justify-between gap-x-3 text-sm">
                  <span>
                    {d.domainId}.0 {domain?.name} <span className="text-muted">({domain?.weight}% of the exam)</span>
                  </span>
                  <span className="tabular-nums text-muted">
                    {d.correct} of {d.total} · {p}%
                  </span>
                </div>
                <ProgressBar value={p} color={domain?.color} label={`Domain ${d.domainId} fully correct`} />
              </div>
            );
          })}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="What to study next"
          description="The objectives with the lowest share of fully correct answers on this exam. A handful of questions per objective is thin evidence, so treat this as a pointer."
        />
        <CardBody>
          {weak.length === 0 ? (
            <p className="text-sm text-muted">No objective had a missed question.</p>
          ) : (
            <ol className="space-y-3 text-sm">
              {weak.map((w) => (
                <li key={w.objectiveId} className="rounded-lg border border-border p-3">
                  <p className="font-medium">
                    {w.objectiveId} {OBJECTIVE_BY_ID.get(w.objectiveId)?.title}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Missed {w.missed} of {w.total} ({w.pctCorrect}% fully correct).
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {lessonsFor(w.objectiveId).map((l) => (
                      <Link key={l.id} href={`/modules/${l.id}`} className="rounded-md border border-border px-2 py-1 text-xs text-accent hover:bg-surface-2">
                        Lesson: {l.title}
                      </Link>
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-3 text-xs text-muted">
            Your answers also feed objective mastery, so <Link href="/weak-areas" className="text-accent hover:underline">Weak Areas</Link> and the remediation day
            that follows a mock exam pick these objectives up.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="By objective" />
        <CardBody>
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-muted">
              <tr>
                <th className="pb-2 font-medium">Objective</th>
                <th className="pb-2 text-right font-medium">Correct</th>
                <th className="pb-2 text-right font-medium">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {r.byObjective.map((o) => (
                <tr key={o.objectiveId}>
                  <td className="py-1.5 pr-3">
                    <span className="font-medium">{o.objectiveId}</span> <span className="text-muted">{OBJECTIVE_BY_ID.get(o.objectiveId)?.title}</span>
                  </td>
                  <td className="py-1.5 text-right tabular-nums">
                    {o.correct} of {o.total}
                  </td>
                  <td className="py-1.5 pl-3 text-right tabular-nums">{pct(o.correct, o.total) ?? 0}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Pacing"
          description={
            hasPbqs
              ? `The performance-based questions were on screen for ${formatClock(pbqs.ms)}. Spread evenly, the rest of the time allows ${formatClock(pace.budgetMs)} per question.`
              : `An even pace is ${formatClock(pace.budgetMs)} per question.`
          }
        />
        <CardBody className="space-y-2 text-sm">
          <p>
            {pace.averageMs === null
              ? "No time was recorded on any question."
              : `You spent ${formatClock(pace.averageMs)} on average on the questions you opened.`}
            {pace.notReached > 0 && ` ${pace.notReached} question${pace.notReached === 1 ? " was" : "s were"} never opened.`}
          </p>
          {pace.slow.length > 0 && (
            <p className="text-muted">
              Took more than twice the even pace: {pace.slow.slice(0, 8).map((l) => `question ${l.n} (${formatClock(l.ms)})`).join(", ")}
              {pace.slow.length > 8 ? `, and ${pace.slow.length - 8} more` : ""}. On exam day, flag a question like that and come back to it.
            </p>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Review your answers" description="Open a question to see the key, why each choice is right or wrong, and the explanation." />
        <CardBody>
          <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Questions to show">
            {(
              [
                ["missed", `Missed (${missed.length})`],
                ["flagged", `Flagged (${r.flagged})`],
                ["all", `All (${total})`],
              ] as const
            ).map(([id, label]) => (
              <Button key={id} size="sm" variant={filter === id ? "primary" : "secondary"} aria-pressed={filter === id} onClick={() => setFilter(id)}>
                {label}
              </Button>
            ))}
          </div>
          {shown.length === 0 ? (
            <p className="text-sm text-muted">{filter === "missed" ? "Nothing was missed." : "No questions were flagged."}</p>
          ) : (
            <ul className="space-y-2">
              {shown.map((l) => (
                <ReviewItem key={l.questionId} line={l} seed={attempt.id} />
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

/** The performance-based section of a sitting: points per task, and each task's full review on request. */
function ExamPbqResults({ attempt, section, firsts }: { attempt: ExamAttempt; section: ExamPbqResult; firsts: number }) {
  const tasks = section.lines.length;
  const rule = `${PBQ_BENCHMARK.thresholdPct}% or more on average across first exam-mode attempts at ${PBQ_BENCHMARK.minPbqs} or more PBQs`;
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <Card data-testid="exam-pbq-results">
      <CardHeader
        title="Performance-based questions"
        description="Scored by this app's own partial-credit rules, which are stated with each part. Open a task to see what was right, what was wrong and the worked solution."
      />
      <CardBody className="space-y-3">
        <p className="text-lg font-semibold" data-testid="exam-pbq-score">
          {formatPoints(section.earned)} of {section.possible} points{" "}
          <span className="text-sm font-normal text-muted">
            ({pctOf(section.fraction)}%) · {formatClock(section.ms)} on these tasks
          </span>
        </p>
        <ul className="divide-y divide-border rounded-lg border border-border">
          {section.lines.map((l) => {
            const pbq = PBQ_BY_ID.get(l.pbqId);
            if (!pbq) return null;
            return (
              <li key={l.pbqId} className="flex flex-wrap items-center gap-3 px-3 py-2 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {l.n}. {pbq.title}
                  </p>
                  <p className="text-xs text-muted">
                    {PBQ_FORMAT_LABEL[pbq.format]} · {formatClock(l.ms)}
                    {l.partsAnswered < l.parts ? ` · ${l.parts - l.partsAnswered} of ${l.parts} parts left untouched` : ""}
                    {l.flagged ? " · flagged" : ""}
                  </p>
                </div>
                <span className="tabular-nums" data-testid={`exam-pbq-row-${l.pbqId}`}>
                  {formatPoints(l.result.earned)} of {l.result.possible} ({pctOf(l.result.fraction)}%)
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-expanded={expanded === l.pbqId}
                  onClick={() => setExpanded((x) => (x === l.pbqId ? null : l.pbqId))}
                  data-testid={`exam-pbq-open-${l.pbqId}`}
                >
                  {expanded === l.pbqId ? "Hide review" : "Review"}
                </Button>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-muted" data-testid="exam-pbq-benchmark-note">
          Each task is also recorded as an exam-mode PBQ attempt.{" "}
          {firsts === tasks
            ? `You had not submitted any of them before, so all ${tasks} count toward the PBQ benchmark: ${rule}.`
            : firsts === 0
              ? "You had submitted these tasks before, so this sitting's results do not count toward the PBQ benchmark."
              : `You had not submitted ${firsts} of the ${tasks} before, and only ${firsts === 1 ? "that one counts" : "those count"} toward the PBQ benchmark: ${rule}.`}{" "}
          They are now open for practice on the <Link href="/pbq" className="text-accent hover:underline">Performance-Based Qs</Link> page.
        </p>
        {expanded && <PbqReview key={expanded} attemptId={examPbqAttemptId(attempt.id, expanded)} />}
      </CardBody>
    </Card>
  );
}

function Figure({ label, value, detail, testid }: { label: string; value: string; detail: string; testid: string }) {
  return (
    <Card className="p-4" data-testid={testid}>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      <p className="mt-0.5 text-xs text-muted">{detail}</p>
    </Card>
  );
}

function ReviewItem({ line, seed }: { line: ExamLine; seed: string }) {
  const [open, setOpen] = useState(false);
  const q = QUESTION_BY_ID.get(line.questionId);
  if (!q) return null;
  const verdict = !line.answered ? "Unanswered" : line.correct ? "Correct" : line.score > 0 ? `Partly correct (${Math.round(line.score * 100)}% credit)` : "Incorrect";
  const Icon = !line.answered ? CircleSlash : line.correct ? CheckCircle2 : XCircle;
  return (
    <li>
      <details className="rounded-lg border border-border" onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
          <Icon className={cn("h-4 w-4 shrink-0", line.correct ? "text-success" : line.answered ? "text-danger" : "text-warning")} aria-hidden />
          <span className="font-medium">Question {line.n}</span>
          <span className={cn(line.correct ? "text-success" : line.answered ? "text-danger" : "text-warning")}>{verdict}</span>
          <span className="text-muted">Obj. {line.objectiveId}</span>
          <span className="ml-auto flex items-center gap-3 text-xs text-muted">
            {line.flagged && (
              <span className="flex items-center gap-1">
                <Flag className="h-3 w-3 text-warning" aria-hidden /> flagged
              </span>
            )}
            <span className="tabular-nums">{formatClock(line.ms)}</span>
          </span>
        </summary>
        {open && (
          <div className="space-y-3 border-t border-border p-4">
            <ExamQuestion q={q} seed={seed} selected={line.selected} review />
            {line.answered && !line.correct && <AskTutor mode="explain-mistake" questionId={q.id} selected={line.selected} label="Explain my mistake" />}
          </div>
        )}
      </details>
    </li>
  );
}
