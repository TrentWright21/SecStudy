"use client";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, CircleSlash, Play, RotateCcw, X, XCircle } from "lucide-react";
import { Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, cn } from "@/components/ui";
import { BookmarkQuestion } from "@/components/learning/bookmark-question";
import { QuestionSet, type SetSummary } from "@/components/learning/question-set";
import { ExamQuestion } from "@/components/exams/exam-question";
import { BLUEPRINT, QUESTION_BY_ID, isPrerequisite, topicLabel, topicTitle } from "@/lib/content";
import { formatClock } from "@/lib/exams/attempt";
import {
  ALL_SCOPE,
  CUSTOM_MINUTES,
  DIFFICULTIES,
  PRACTICE_BANK,
  PREREQUISITE_SCOPE,
  QUIZ_SIZE,
  WEAK_SCOPE,
  clampMinutes,
  clampQuizSize,
  drawQuiz,
  filterFromQuery,
  matchingQuestions,
  quizHistory,
  quizLimitMs,
  scopeObjectiveIds,
  type QuizFilter,
  type QuizShow,
  type QuizTimer,
} from "@/lib/quiz/builder";
import { weakAreas } from "@/lib/state/derived";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";

const PREREQUISITE_COUNT = PRACTICE_BANK.filter((q) => isPrerequisite(q.objectiveId)).length;
const clip = (text: string, max: number) => (text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`);

interface Run {
  ids: string[];
  mode: "feedback" | "exam";
  limitMs: number | null;
  key: number;
}

/**
 * The Question Bank and its quiz builder. A quiz is drawn from the practice
 * and lesson-check questions that match the choices here (see
 * lib/quiz/builder.ts for the rules); every answer is saved as it is given.
 */
function QuestionBank() {
  const params = useSearchParams();
  const state = useStore((s) => s.state);
  const now = useNow();
  const [filter, setFilter] = useState<QuizFilter>(() => filterFromQuery((k) => params.get(k)));
  const [count, setCount] = useState<number>(QUIZ_SIZE.default);
  const [feedback, setFeedback] = useState<"each" | "end">("each");
  const [timer, setTimer] = useState<QuizTimer>("none");
  const [minutes, setMinutes] = useState<number>(CUSTOM_MINUTES.default);
  const [run, setRun] = useState<Run | null>(null);
  const [summary, setSummary] = useState<SetSummary | null>(null);

  const weak = useMemo(() => weakAreas(state, now).map((w) => w.m.objectiveId), [state, now]);
  const history = useMemo(() => quizHistory(state, weak), [state, weak]);
  const filtered = matchingQuestions(filter, history);
  const size = Math.min(clampQuizSize(count), filtered.length);
  const limitMs = quizLimitMs(timer, size, minutes);
  const objectiveIds = scopeObjectiveIds(filter.scope, history);
  const set = (change: Partial<QuizFilter>) => setFilter((f) => ({ ...f, ...change }));

  const start = (ids: string[]) => {
    setSummary(null);
    setRun({ ids, mode: feedback === "each" ? "feedback" : "exam", limitMs: quizLimitMs(timer, ids.length, minutes), key: Date.now() });
  };

  if (run) {
    return (
      <div className="max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-semibold">{summary ? "Quiz results" : "Quiz"}</h1>
            <p className="text-sm text-muted" data-testid="quiz-terms">
              {run.ids.length} question{run.ids.length === 1 ? "" : "s"} · {run.mode === "feedback" ? "feedback after each question" : "answers shown at the end"} ·{" "}
              {run.limitMs === null ? "no time limit" : `${formatClock(run.limitMs)} time limit`}
            </p>
          </div>
          {!summary && (
            <Button variant="ghost" onClick={() => setRun(null)}>
              <X className="h-4 w-4" /> End quiz
            </Button>
          )}
        </div>
        {summary ? (
          <QuizResults summary={summary} onBack={() => setRun(null)} onRetry={start} />
        ) : (
          <QuestionSet key={run.key} questionIds={run.ids} mode={run.mode} context="quiz" limitMs={run.limitMs} onComplete={setSummary} />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Question Bank"
        description={`${PRACTICE_BANK.length - PREREQUISITE_COUNT} original practice questions on the exam objectives${PREREQUISITE_COUNT ? `, and ${PREREQUISITE_COUNT} prerequisite questions kept apart from them` : ""}. Mock-exam questions are held back so full exams stay unseen.`}
      />
      <Card data-testid="quiz-builder">
        <CardHeader title="Build a quiz" description="Choose which questions to draw from, how many, when to see the answers and whether to run against a clock." />
        <CardBody className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="text-sm">
              <label htmlFor="quiz-topics">Topics</label>
              <select id="quiz-topics" className="input mt-1" value={filter.scope} onChange={(e) => set({ scope: e.target.value, objective: "all" })}>
                <option value={ALL_SCOPE}>All domains</option>
                {BLUEPRINT.domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.id}. {d.name}
                  </option>
                ))}
                <option value={WEAK_SCOPE} disabled={weak.length === 0 && filter.scope !== WEAK_SCOPE}>
                  {weak.length ? `Your weak topics (${weak.length} objective${weak.length === 1 ? "" : "s"})` : "Your weak topics (none yet)"}
                </option>
                {PREREQUISITE_COUNT > 0 && <option value={PREREQUISITE_SCOPE}>Prerequisites (not on the exam)</option>}
              </select>
            </div>
            <div className="text-sm">
              <label htmlFor="quiz-objective">Objective</label>
              <select id="quiz-objective" className="input mt-1" value={filter.objective} onChange={(e) => set({ objective: e.target.value })}>
                <option value="all">{filter.scope === PREREQUISITE_SCOPE ? "All prerequisite topics" : filter.scope === WEAK_SCOPE ? "All weak objectives" : "All objectives"}</option>
                {objectiveIds.map((id) => (
                  <option key={id} value={id}>
                    {isPrerequisite(id) ? topicTitle(id) : `${id} ${clip(topicTitle(id) ?? "", 40)}`}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-sm">
              <label htmlFor="quiz-difficulty">Difficulty</label>
              <select id="quiz-difficulty" className="input mt-1" value={filter.difficulty} onChange={(e) => set({ difficulty: e.target.value })}>
                <option value="all">Any</option>
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-sm">
              <label htmlFor="quiz-which">Which questions</label>
              <select id="quiz-which" className="input mt-1" value={filter.show} onChange={(e) => set({ show: e.target.value as QuizShow })}>
                <option value="all">All questions</option>
                <option value="unseen">Never answered</option>
                <option value="missed">Missed last time</option>
                <option value="bookmarked">Bookmarked ({history.bookmarked.size})</option>
              </select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="text-sm">
              <label htmlFor="quiz-count">Number of questions</label>
              <input type="number" id="quiz-count" className="input mt-1" min={QUIZ_SIZE.min} max={QUIZ_SIZE.max} value={count} onChange={(e) => setCount(clampQuizSize(Number(e.target.value) || QUIZ_SIZE.min))} />
            </div>
            <div className="text-sm">
              <label htmlFor="quiz-feedback">Answers shown</label>
              <select id="quiz-feedback" className="input mt-1" value={feedback} onChange={(e) => setFeedback(e.target.value as "each" | "end")}>
                <option value="each">After each question</option>
                <option value="end">At the end (exam style)</option>
              </select>
            </div>
            <div className="text-sm">
              <label htmlFor="quiz-timer">Time limit</label>
              <select id="quiz-timer" className="input mt-1" value={timer} onChange={(e) => setTimer(e.target.value as QuizTimer)}>
                <option value="none">No time limit</option>
                <option value="pace">Exam pace</option>
                <option value="custom">Set my own</option>
              </select>
            </div>
            {timer === "custom" && (
              <div className="text-sm">
                <label htmlFor="quiz-minutes">Minutes</label>
                <input type="number" id="quiz-minutes" className="input mt-1" min={CUSTOM_MINUTES.min} max={CUSTOM_MINUTES.max} value={minutes} onChange={(e) => setMinutes(clampMinutes(Number(e.target.value) || CUSTOM_MINUTES.min))} />
              </div>
            )}
          </div>
          {timer !== "none" && (
            <p className="text-xs text-muted" data-testid="timer-note">
              {timer === "pace"
                ? `Exam pace is the exam's ${BLUEPRINT.durationMinutes} minutes divided by its ${BLUEPRINT.maxQuestions} questions at most: one minute a question. The real exam's performance-based questions take longer than that, so its multiple-choice questions get less. `
                : ""}
              The quiz ends when the clock reaches zero{feedback === "each" ? ", and the clock keeps running while you read each explanation" : ""}. A question you have not answered by then is not saved as an answer, so the quiz leaves its history as it was.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled={size === 0} onClick={() => start(drawQuiz(filtered, count))} data-testid="start-quiz">
              <Play className="h-4 w-4" /> Start quiz
            </Button>
            <span className="text-sm text-muted" data-testid="quiz-size">
              {filtered.length} matching, quiz uses {size}
              {limitMs !== null && size > 0 ? ` in ${formatClock(limitMs)}` : ""}
            </span>
          </div>
        </CardBody>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState title="No questions match these choices">
          {filter.show === "bookmarked" && history.bookmarked.size === 0
            ? "You have not bookmarked a question yet. Use the bookmark button on any question here or while you answer one."
            : filter.scope === WEAK_SCOPE && weak.length === 0
              ? "Nothing is on your Weak Areas list yet. It fills in as you answer questions."
              : "Loosen a choice to see more questions."}
        </EmptyState>
      ) : (
        <Card>
          <ul className="divide-y divide-border" aria-label="Matching questions">
            {filtered.map((q) => (
              <li key={q.id} className="flex flex-wrap items-center gap-2 px-5 py-2.5 text-sm">
                <BookmarkQuestion questionId={q.id} />
                <Badge>{topicLabel(q.objectiveId)}</Badge>
                <Badge>{q.difficulty}</Badge>
                {q.type === "multiple" && <Badge>multiple response</Badge>}
                {history.lastCorrect.has(q.id) && <Badge color={history.lastCorrect.get(q.id) ? "#34d399" : "#f87171"}>{history.lastCorrect.get(q.id) ? "last: correct" : "last: missed"}</Badge>}
                <span className="min-w-0 flex-1 truncate text-muted">{q.stem}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

/** What a finished quiz shows: the score, where it went wrong, and every answered question with its key and explanation. */
function QuizResults({ summary, onBack, onRetry }: { summary: SetSummary; onBack: () => void; onRetry: (ids: string[]) => void }) {
  const answered = Object.keys(summary.attempts).length;
  const unanswered = summary.total - answered;
  const missed = summary.questionIds.filter((id) => summary.attempts[id] && !summary.attempts[id].correct);
  const objectives = Object.entries(summary.byObjective).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));
  return (
    <div className="space-y-4" data-testid="quiz-results">
      <Card>
        <CardHeader
          title={`${summary.correct} of ${summary.total} fully correct`}
          description={
            answered === 0
              ? "No answer was given, so nothing was saved."
              : objectives.every(([o]) => isPrerequisite(o))
                ? "Every answer was saved. Prerequisite questions are not on an exam objective, so they do not change mastery, readiness or weak areas."
                : "Every answer was saved and feeds your mastery and weak-area views."
          }
        />
        <CardBody className="space-y-3 text-sm">
          <p className="text-muted">
            {Math.round((summary.score / summary.total) * 100)}% with partial credit · {formatClock(summary.elapsedMs)} used
          </p>
          {summary.timedOut && (
            <p className="rounded-lg bg-warning/10 px-3 py-2 text-warning" data-testid="quiz-timed-out">
              Time ran out with {unanswered} question{unanswered === 1 ? "" : "s"} unanswered. {unanswered === 1 ? "It was" : "They were"} not saved as {unanswered === 1 ? "an answer" : "answers"}, so this quiz did not change{" "}
              {unanswered === 1 ? "its" : "their"} history, and {unanswered === 1 ? "its answer is" : "their answers are"} not shown below.
            </p>
          )}
          {objectives.length > 0 && (
            <ul className="space-y-1">
              {objectives.map(([o, v]) => (
                <li key={o}>
                  {topicLabel(o, "Objective ")}: {v.correct} of {v.n} fully correct
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            {missed.length > 0 && (
              <Button variant="secondary" onClick={() => onRetry(missed)} data-testid="retry-missed">
                <RotateCcw className="h-4 w-4" /> Quiz the {missed.length} I missed
              </Button>
            )}
            <Button onClick={onBack}>Back to the bank</Button>
          </div>
        </CardBody>
      </Card>
      {answered > 0 && (
        <Card>
          <CardHeader title="Your answers" description="Open a question to see the key, why each choice is right or wrong, and the explanation." />
          <CardBody>
            <ul className="space-y-2">
              {summary.questionIds.map((id, i) => (
                <ReviewLine key={id} n={i + 1} questionId={id} attempt={summary.attempts[id]} />
              ))}
            </ul>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function ReviewLine({ n, questionId, attempt }: { n: number; questionId: string; attempt?: SetSummary["attempts"][string] }) {
  const [open, setOpen] = useState(false);
  const q = QUESTION_BY_ID.get(questionId);
  if (!q) return null;
  if (!attempt) {
    return (
      <li className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-border px-3 py-2 text-sm" data-testid="quiz-line" data-verdict="unanswered">
        <CircleSlash className="h-4 w-4 shrink-0 text-warning" aria-hidden />
        <span className="font-medium">Question {n}</span>
        <span className="text-warning">Not answered</span>
        <span className="text-muted">{topicLabel(q.objectiveId, "Obj. ")}</span>
      </li>
    );
  }
  const verdict = attempt.correct ? "Correct" : attempt.score > 0 ? `Partly correct (${Math.round(attempt.score * 100)}% credit)` : "Incorrect";
  const Icon = attempt.correct ? CheckCircle2 : XCircle;
  return (
    <li data-testid="quiz-line" data-verdict={attempt.correct ? "correct" : "missed"}>
      <details className="rounded-lg border border-border" onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
          <Icon className={cn("h-4 w-4 shrink-0", attempt.correct ? "text-success" : "text-danger")} aria-hidden />
          <span className="font-medium">Question {n}</span>
          <span className={attempt.correct ? "text-success" : "text-danger"}>{verdict}</span>
          <span className="text-muted">{topicLabel(q.objectiveId, "Obj. ")}</span>
          {!open && <span className="min-w-0 flex-1 truncate text-muted">{q.stem}</span>}
        </summary>
        {open && (
          <div className="space-y-3 border-t border-border p-4">
            <div className="flex justify-end">
              <BookmarkQuestion questionId={q.id} />
            </div>
            <ExamQuestion q={q} seed={attempt.id} selected={attempt.selected} review />
          </div>
        )}
      </details>
    </li>
  );
}

export default function QuestionsPage() {
  return (
    <Suspense>
      <QuestionBank />
    </Suspense>
  );
}
