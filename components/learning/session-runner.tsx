"use client";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Circle, Pause, Play, PlayCircle, Timer } from "lucide-react";
import { Badge, Button, Card, CardBody, CardHeader, ProgressBar, cn } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { useNow } from "@/hooks/use-now";
import {
  CURRICULUM,
  DOMAIN_BY_ID,
  EXAM_FORM_BY_ID,
  EXAM_FORM_OF_PBQ,
  FLASHCARDS,
  LESSON_BY_ID,
  OBJECTIVE_BY_ID,
  PBQS,
  PBQ_BY_ID,
  PBQ_SET_BY_ID,
  QUESTION_BY_ID,
  QUESTIONS,
} from "@/lib/content";
import type { CurriculumDay, SessionBlockKind } from "@/lib/content/schemas";
import {
  EXAM_SPEC,
  activeSession,
  completeBlock,
  completeLesson,
  completeSession,
  goToBlock,
  introduceCards,
  pauseSession,
  resumeSession,
  sessionElapsedMs,
  setReflection,
  startSession,
  upsertNote,
} from "@/lib/state/actions";
import { dueCardIds, masteryAll, scheduleFor } from "@/lib/state/derived";
import { cumulativeQuizIds, cumulativeScope, remediationPlan } from "@/lib/scheduling/review-sets";
import { dayMinutes } from "@/lib/scheduling/schedule";
import { LessonView } from "./lesson-view";
import { QuestionSet } from "./question-set";
import { FlashcardReviewer } from "@/components/flashcards/reviewer";
import { LabVisual } from "@/components/labs/lab-visual";
import { MockExam } from "@/components/exams/mock-exam";
import { formStatus } from "@/lib/exams/blueprint";
import { PbqSessionResults, PbqSetRunner } from "@/components/pbq/pbq-set";
import { PBQ_WEAKEST_REF } from "@/lib/pbq/schema";
import { pickWeakestPbqs } from "@/lib/pbq/stats";

const fmt = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** How many PBQs a "weakest objectives" block serves. */
const WEAKEST_PBQ_COUNT = 2;

const KIND_LABEL: Record<SessionBlockKind, string> = {
  review: "Review",
  learn: "Learn",
  practice: "Practice",
  check: "Check",
  reflect: "Reflect",
  diagnostic: "Diagnostic",
  pbq: "PBQ",
  exam: "Exam",
  remediation: "Remediation",
};

export function SessionRunner() {
  const params = useSearchParams();
  const state = useStore((s) => s.state);
  const apply = useStore((s) => s.apply);
  const now = useNow(1000);
  const sched = scheduleFor(state, now);
  const open = activeSession(state);
  const requested = Number(params.get("day")) || null;
  const dayNum = open?.templateDay ?? requested ?? sched.currentDay;
  const day = CURRICULUM.find((d) => d.day === dayNum);

  if (!day) {
    return (
      <Card className="p-8 text-center">
        <p className="font-medium">All 60 study days are complete.</p>
        <p className="mt-1 text-sm text-muted">Use flashcards and the readiness page for the final stretch.</p>
      </Card>
    );
  }

  const completedBefore = state.sessions.some((s) => s.completedAt && s.templateDay === day.day);

  if (!open) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <DayHeader day={day} />
        <Card>
          <CardHeader title="Session plan" description={`${dayMinutes(day)} minutes${day.extended ? " (extended day: longer than your daily budget)" : ""}`} />
          <CardBody>
            <ol className="space-y-2">
              {day.blocks.map((b, i) => (
                <li key={i} className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm">
                  <Badge>{KIND_LABEL[b.kind]}</Badge>
                  <span className="flex-1">{b.title}</span>
                  <span className="text-muted">{b.minutes} min</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted">Completion: {day.completion}</p>
            {open === undefined && sched.currentDay !== day.day && (
              <p className="mt-2 text-sm text-warning">
                This is not your next scheduled day (that is day {sched.currentDay}). You can still study it.
              </p>
            )}
            <Button size="lg" className="mt-5" onClick={() => apply((s, t) => startSession(s, day.day, t))} data-testid="start-session">
              <PlayCircle className="h-5 w-5" /> {completedBefore ? "Study this day again" : "Start session"}
            </Button>
          </CardBody>
        </Card>
      </div>
    );
  }

  return <ActiveSession day={day} />;
}

function DayHeader({ day }: { day: CurriculumDay }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge>Day {day.day} of 60</Badge>
        {day.objectiveIds.map((o) => (
          <Badge key={o} color={DOMAIN_BY_ID.get(o[0] as "1")?.color}>{o}</Badge>
        ))}
      </div>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">{day.title}</h1>
      <p className="mt-1 text-sm text-muted">{day.learningObjective}</p>
    </div>
  );
}

function ActiveSession({ day }: { day: CurriculumDay }) {
  const state = useStore((s) => s.state);
  const apply = useStore((s) => s.apply);
  const flush = useStore((s) => s.flush);
  const now = useNow(1000);
  const session = activeSession(state)!;
  const elapsed = sessionElapsedMs(session, now);
  const planned = dayMinutes(day) * 60_000;
  const running = !!session.runningSince;
  const block = day.blocks[session.blockIndex];
  const allDone = day.blocks.every((_, i) => session.completedBlocks.includes(i));

  const finish = async () => {
    apply((s, t) => {
      let next = completeSession(s, t);
      for (const id of day.lessonIds) if (LESSON_BY_ID.has(id)) next = completeLesson(next, id, 0, t);
      if (session.reflection.trim())
        next = upsertNote(next, { title: `Day ${day.day} reflection`, body: session.reflection, tags: ["reflection", `day-${day.day}`], lessonId: day.lessonIds[0] ?? null }, t);
      return next;
    });
    await flush();
  };

  return (
    <div className="space-y-6">
      <div className="sticky top-14 z-20 -mx-4 border-b border-border bg-bg/90 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">Day {day.day}: {day.title}</p>
            <ProgressBar className="mt-1.5" value={elapsed} max={planned} label="Session time" />
          </div>
          <div className="flex items-center gap-2 font-mono text-sm tabular-nums" aria-live="off">
            <Timer className="h-4 w-4 text-muted" aria-hidden />
            <span title="Time studied">{fmt(elapsed)}</span>
            <span className="text-muted">/ {fmt(Math.max(0, planned - elapsed))} left</span>
          </div>
          {running ? (
            <Button variant="secondary" size="sm" onClick={() => apply((s, t) => pauseSession(s, t))} data-testid="pause">
              <Pause className="h-4 w-4" /> Pause
            </Button>
          ) : (
            <Button size="sm" onClick={() => apply((s, t) => resumeSession(s, t))} data-testid="resume">
              <Play className="h-4 w-4" /> Resume
            </Button>
          )}
        </div>
        {!running && <p className="mt-2 text-xs text-warning" role="status">Paused. The timer counts only active study time. Your place is saved.</p>}
        {elapsed > planned && <p className="mt-2 text-xs text-muted">You are past the planned time. That is fine: the session extends until you finish.</p>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Session blocks" className="lg:sticky lg:top-36 lg:self-start">
          <ol className="space-y-1">
            {day.blocks.map((b, i) => {
              const done = session.completedBlocks.includes(i);
              const current = i === session.blockIndex;
              return (
                <li key={i}>
                  <button
                    onClick={() => apply((s, t) => goToBlock(s, i, t))}
                    aria-current={current ? "step" : undefined}
                    className={cn("flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm", current ? "bg-surface-2 text-text" : "text-muted hover:text-text")}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4 text-success" /> : <Circle className="h-4 w-4" />}
                    <span className="flex-1 truncate">{KIND_LABEL[b.kind]}</span>
                    <span className="text-xs">{b.minutes}m</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="min-w-0">
          {block && (
            <BlockView
              key={`${day.day}-${session.blockIndex}`}
              day={day}
              index={session.blockIndex}
              done={session.completedBlocks.includes(session.blockIndex)}
              onDone={() => apply((s, t) => completeBlock(s, session.blockIndex, t))}
              reflection={session.reflection}
              onReflection={(text) => apply((s, t) => setReflection(s, text, t))}
            />
          )}
          {allDone && (
            <Card className="mt-6 border-success/40">
              <CardBody className="flex flex-wrap items-center gap-4 pt-5">
                <CheckCircle2 className="h-6 w-6 text-success" />
                <div className="flex-1">
                  <p className="font-medium">Every block is done.</p>
                  <p className="text-sm text-muted">Finish to record day {day.day} as complete and update your schedule.</p>
                </div>
                <Button onClick={finish} data-testid="finish-session">Complete day {day.day}</Button>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function BlockView({
  day,
  index,
  done,
  onDone,
  reflection,
  onReflection,
}: {
  day: CurriculumDay;
  index: number;
  done: boolean;
  onDone: () => void;
  reflection: string;
  onReflection: (t: string) => void;
}) {
  const apply = useStore((s) => s.apply);
  const state = useStore((s) => s.state);
  const block = day.blocks[index];
  const lesson = block.ref ? LESSON_BY_ID.get(block.ref) : day.lessonIds.map((id) => LESSON_BY_ID.get(id)).find(Boolean);
  const [frozenDue] = useState(() => dueCardIds(useStore.getState().state, new Date()).slice(0, 40));
  // Cards from today's lesson that are still brand new (never reviewed), frozen when the block opens.
  const [firstPassCards] = useState(() => {
    const st = useStore.getState().state;
    return lesson ? FLASHCARDS.filter((f) => f.lessonId === lesson.id && st.srs[f.id] && st.srs[f.id].reps === 0).map((f) => f.id) : [];
  });
  // Review-day question sets, frozen when the block opens so answering does not reshuffle them.
  const reviewObjectives = day.reviewObjectiveIds.length ? day.reviewObjectiveIds : day.objectiveIds;
  const [quizIds] = useState(() => {
    const scope = cumulativeScope(day);
    return cumulativeQuizIds(QUESTIONS, useStore.getState().state.attempts, scope.objectiveIds, scope.total);
  });
  const [remediation] = useState(() => {
    const st = useStore.getState().state;
    return remediationPlan(QUESTIONS, st.attempts, masteryAll(st, new Date()), reviewObjectives, 8);
  });

  // PBQs for a "weakest objectives" block, frozen when the block opens. PBQs already started in this session stay on the list.
  const [weakestPbqIds] = useState(() => {
    const st = useStore.getState().state;
    if (block.kind !== "pbq" || block.ref !== PBQ_WEAKEST_REF) return [];
    const scores = new Map(masteryAll(st, new Date()).map((m) => [m.objectiveId, m.score]));
    // Held back until submitted once: PBQs on an exam-mode set, and PBQs that open a mock exam.
    const reserved = new Set([...[...PBQ_SET_BY_ID.values()].filter((set) => set.mode === "exam").flatMap((set) => set.pbqIds), ...EXAM_FORM_OF_PBQ.keys()]);
    return pickWeakestPbqs({ pbqs: PBQS, attempts: st.pbqs, scoreByObjective: scores, count: WEAKEST_PBQ_COUNT, since: activeSession(st)?.startedAt, reserved });
  });

  const doneButton = ({ label = "Mark block complete", before }: { label?: string; before?: () => void } = {}) =>
    done ? (
      <p className="flex items-center gap-1.5 text-sm text-success"><CheckCircle2 className="h-4 w-4" /> Block complete</p>
    ) : (
      <Button
        onClick={() => {
          before?.();
          onDone();
        }}
        data-testid="complete-block"
      >
        {label}
      </Button>
    );

  const header = (
    <div className="mb-4">
      <p className="text-xs uppercase tracking-wide text-muted">{KIND_LABEL[block.kind]} · {block.minutes} min</p>
      <h2 className="text-xl font-semibold tracking-tight">{block.title}</h2>
    </div>
  );

  const missingLesson = (
    <Card>
      <CardBody className="space-y-3 pt-5 text-sm">
        <p className="font-medium text-warning">This lesson has not been written yet.</p>
        <p className="text-muted">
          It is planned (see the roadmap). Until it exists, study the official objective terms below with a trusted resource and use the AI tutor if you have
          it configured. Nothing here pretends to be the finished lesson.
        </p>
        {day.subtopicIds.map((sid) => {
          const obj = OBJECTIVE_BY_ID.get(sid.split(".").slice(0, 2).join("."));
          const sub = obj?.subtopics.find((s) => s.id === sid);
          return sub ? (
            <div key={sid} className="rounded-lg bg-surface-2 p-3">
              <p className="font-medium">{obj!.id} · {sub.heading}</p>
              {sub.terms.length > 0 && <p className="text-muted">{sub.terms.join(" · ")}</p>}
            </div>
          ) : null;
        })}
      </CardBody>
    </Card>
  );

  switch (block.kind) {
    case "review": {
      return (
        <div>
          {header}
          {frozenDue.length ? (
            <FlashcardReviewer cardIds={frozenDue} onDone={onDone} />
          ) : (
            <p className="mb-4 text-sm text-muted">
              No flashcards are due right now. {Object.keys(state.srs).length ? "Your deck is up to date." : "Cards are added to your deck as you complete lessons."}
            </p>
          )}
          <div className="mt-4">{doneButton()}</div>
        </div>
      );
    }
    case "learn": {
      if (lesson) {
        const cards = FLASHCARDS.filter((f) => f.lessonId === lesson.id).map((f) => f.id);
        return (
          <div>
            {/* The exercise normally has its own practice block. On a day without one (Day 50), show it inside the lesson. */}
            <LessonView lesson={lesson} visualsInline={!day.blocks.some((b) => b.kind === "practice")} />
            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6">
              {doneButton({ label: "I've finished the lesson", before: () => apply((s, t) => introduceCards(s, cards, t)) })}
              <span className="text-xs text-muted">
                {done ? `${cards.length} flashcards from this lesson are in your deck.` : `${cards.length} flashcards from this lesson will be added to your deck.`}
              </span>
            </div>
          </div>
        );
      }
      return <div>{header}{missingLesson}<div className="mt-4">{doneButton()}</div></div>;
    }
    case "practice": {
      return (
        <div>
          {header}
          {lesson ? (
            <div className="space-y-6">
              {lesson.visuals.map((v) => (
                <Card key={v.component}>
                  <CardHeader title={v.caption} description={v.teaches} />
                  <CardBody>
                    <LabVisual name={v.component} />
                  </CardBody>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">The interactive exercise for this day has not been built yet.</p>
          )}
          <div className="mt-4">{doneButton()}</div>
        </div>
      );
    }
    case "check": {
      // A check block that names a lesson is that lesson's knowledge check. One that names none is a cumulative quiz,
      // even on a day that also teaches a lesson (Day 50 teaches 5.6 and then closes Domain 5).
      const checked = block.ref ? LESSON_BY_ID.get(block.ref) : undefined;
      const ids = checked ? checked.checks.map((c) => c.questionId) : quizIds;
      return (
        <div>
          {header}
          {ids.length ? (
            <QuestionSet questionIds={ids} mode="feedback" context="session" onComplete={() => !done && onDone()} />
          ) : (
            <p className="text-sm text-muted">No practice questions exist for these objectives yet.</p>
          )}
          {!ids.length && <div className="mt-4">{doneButton()}</div>}
        </div>
      );
    }
    case "remediation": {
      return (
        <div>
          {header}
          {remediation && remediation.questionIds.length ? (
            <>
              <p className="mb-4 text-sm text-muted">
                Focus: objective {remediation.objectiveId}, {OBJECTIVE_BY_ID.get(remediation.objectiveId)?.title}. {remediation.reason} Questions you missed before come first.
              </p>
              <QuestionSet questionIds={remediation.questionIds} mode="feedback" context="session" onComplete={() => !done && onDone()} />
            </>
          ) : (
            <>
              <p className="text-sm text-muted">No practice questions exist for these objectives yet.</p>
              <div className="mt-4">{doneButton()}</div>
            </>
          )}
        </div>
      );
    }
    case "diagnostic": {
      const diag = QUESTIONS.filter((q) => q.pool === "diagnostic").sort((a, b) => (a.objectiveId === b.objectiveId ? a.id.localeCompare(b.id) : a.objectiveId.localeCompare(b.objectiveId, undefined, { numeric: true })));
      const half = Math.ceil(diag.length / 2);
      const ids = (block.ref === "diag-2" ? diag.slice(half) : diag.slice(0, half)).map((q) => q.id);
      return (
        <div>
          {header}
          <p className="mb-4 text-sm text-muted">
            Answer without notes. Feedback is held until the end, like the real exam. Guessing is fine; these answers only count lightly toward mastery.
            {` ${ids.length} questions.`}
          </p>
          <QuestionSet questionIds={ids} mode="exam" context="diagnostic" onComplete={() => !done && onDone()} />
        </div>
      );
    }
    case "exam": {
      const form = block.ref ? EXAM_FORM_BY_ID.get(block.ref) : undefined;
      const ready = !!form && formStatus(form, QUESTION_BY_ID, EXAM_SPEC, PBQ_BY_ID).ready;
      const sat = !!form && state.exams.some((x) => x.formId === form.id && x.submittedAt !== null);
      return (
        <div className="space-y-4">
          {header}
          {form ? <MockExam formId={form.id} sticky={false} /> : <p className="text-sm text-warning">This block does not name a mock exam.</p>}
          {sat ? (
            <div className="border-t border-border pt-4">{doneButton({ label: "Exam done: continue" })}</div>
          ) : (
            !ready && (
              <div className="space-y-2">
                <p className="text-sm text-muted">
                  Until this exam is written you can mark the block done and use the time for{" "}
                  <Link href="/flashcards" className="text-accent hover:underline">flashcards</Link> and the{" "}
                  <Link href="/questions" className="text-accent hover:underline">question bank</Link>.
                </p>
                {done ? null : <Button variant="secondary" onClick={onDone}>Mark block done</Button>}
              </div>
            )
          )}
        </div>
      );
    }
    case "reflect": {
      const sessionStart = activeSession(state)?.startedAt ?? "";
      const missed = state.attempts.filter((a) => a.at >= sessionStart && !a.correct);
      const newLessonCards = lesson ? firstPassCards : [];
      return (
        <div className="space-y-4">
          {header}
          {lesson && (
            <Card>
              <CardHeader title="Key points" />
              <CardBody>
                <ul className="list-disc space-y-1 pl-5 text-sm">{lesson.summary.map((s, i) => <li key={i}>{s}</li>)}</ul>
              </CardBody>
            </Card>
          )}
          {newLessonCards.length > 0 && (
            <Card>
              <CardHeader title="First recall of today's new flashcards" description="A quick first pass; FSRS schedules the next review from your ratings." />
              <CardBody>
                <FlashcardReviewer cardIds={newLessonCards} />
              </CardBody>
            </Card>
          )}
          <PbqSessionResults since={sessionStart} />
          <Card>
            <CardHeader title="Missed today" description="These objectives get extra review automatically." />
            <CardBody className="text-sm">
              {missed.length ? (
                <ul className="space-y-1">
                  {missed.map((a) => (
                    <li key={a.id}>{a.questionId} · objective {a.objectiveId}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">No misses this session.</p>
              )}
            </CardBody>
          </Card>
          <label className="block text-sm">
            <span className="text-muted">In your own words: what did you learn, and what is still fuzzy? (saved to Notes)</span>
            <textarea
              value={reflection}
              onChange={(e) => onReflection(e.target.value)}
              rows={5}
              className="mt-1 w-full rounded-lg border border-border bg-surface p-3 text-sm outline-none focus:border-accent"
            />
          </label>
          {doneButton()}
        </div>
      );
    }
    case "pbq": {
      const weakest = block.ref === PBQ_WEAKEST_REF;
      const set = block.ref ? PBQ_SET_BY_ID.get(block.ref) : undefined;
      const ids = weakest ? weakestPbqIds : (set?.pbqIds ?? []);
      const mode = weakest ? "exam" : (set?.mode ?? "guided");
      const sessionStart = activeSession(state)?.startedAt ?? "";
      const setDone = ids.length > 0 && ids.every((id) => state.pbqs.some((a) => a.pbqId === id && a.mode === mode && a.submittedAt !== null && a.submittedAt >= sessionStart));
      return (
        <div className="space-y-4">
          {header}
          {ids.length ? (
            <>
              {weakest && <p className="text-sm text-muted">Chosen from your weakest objectives. PBQs you have not submitted before come first.</p>}
              {/* No onComplete: finishing the set must not move on, or the last review and the set results would never be seen. */}
              <PbqSetRunner pbqIds={ids} mode={mode} since={sessionStart} />
              {setDone && <div className="border-t border-border pt-4">{doneButton({ label: "PBQs done: continue" })}</div>}
            </>
          ) : (
            <Card data-testid="pbq-not-written">
              <CardBody className="space-y-3 pt-5 text-sm">
                <p className="font-medium text-warning">The PBQs for this block have not been written yet.</p>
                <p className="text-muted">
                  Until they are, you can use the time for any PBQ on the{" "}
                  <Link href="/pbq" className="text-accent hover:underline">Performance-Based Qs</Link> page, or for{" "}
                  <Link href="/flashcards" className="text-accent hover:underline">flashcards</Link>, and then mark the block done.
                </p>
                {done ? null : <Button variant="secondary" onClick={onDone}>Mark block done</Button>}
              </CardBody>
            </Card>
          )}
        </div>
      );
    }
  }
}
