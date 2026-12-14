/**
 * Pure state transitions. The zustand store (store.ts) calls these and then
 * persists. Keeping them pure makes them easy to unit test.
 */
import {
  CARD_NOTE_LIMIT,
  TUTOR_CHAT_LIMITS,
  type AppState,
  type ExamAttempt,
  type LabAttempt,
  type PbqAttempt,
  type QuestionAttempt,
  type StudySession,
  type TutorChat,
  type TutorTurn,
} from "./types";
import { BLUEPRINT, CURRICULUM, EXAM_FORM_BY_ID, LAB_BY_ID, PBQ_BY_ID, QUESTION_BY_ID } from "@/lib/content";
import { CUSTOM_REVIEW_TOPIC, cleanCustomCard, customCardForQuestion, customCardProblems, deckCard, type CustomCardInput } from "./cards";
import type { LabContext } from "@/lib/labs/schema";
import type { PbqMode } from "@/lib/pbq/schema";
import { initialResponse, isAnswered, sanitizeResponse } from "@/lib/pbq/response";
import * as exam from "@/lib/exams/attempt";
import { formStatus, MOCK_EXAM_PBQS, serveOrder, type ExamSpec } from "@/lib/exams/blueprint";
import { scoreAnswer } from "@/lib/scoring/scoring";
import { newCardState, review, type RatingName } from "@/lib/srs/fsrs";
import { localDate, toISODate } from "@/lib/scheduling/dates";
import { rescheduleProblem } from "@/lib/scheduling/schedule";

const uid = () => (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2));
/** A new record id. Call it from an event handler or an action, never while rendering. */
export const newId = uid;
const touch = (s: AppState, now: Date): AppState => ({ ...s, updatedAt: now.toISOString() });

// ---------------------------------------------------------------- sessions

export function activeSession(s: AppState): StudySession | undefined {
  return s.sessions.find((x) => x.completedAt === null);
}

export function sessionElapsedMs(x: StudySession, now: Date): number {
  return x.activeMs + (x.runningSince ? Math.max(0, now.getTime() - new Date(x.runningSince).getTime()) : 0);
}

export function startSession(s: AppState, templateDay: number, now: Date): AppState {
  const existing = activeSession(s);
  if (existing) {
    // Resume the unfinished session instead of creating a second one.
    if (existing.runningSince) return s;
    return resumeSession(s, now);
  }
  const session: StudySession = {
    id: uid(),
    templateDay,
    date: toISODate(now),
    startedAt: now.toISOString(),
    activeMs: 0,
    runningSince: now.toISOString(),
    blockIndex: 0,
    completedBlocks: [],
    completedAt: null,
    reflection: "",
  };
  return touch({ ...s, sessions: [...s.sessions, session] }, now);
}

function updateActive(s: AppState, now: Date, f: (x: StudySession) => StudySession): AppState {
  const a = activeSession(s);
  if (!a) return s;
  return touch({ ...s, sessions: s.sessions.map((x) => (x.id === a.id ? f(x) : x)) }, now);
}

export function pauseSession(s: AppState, now: Date): AppState {
  return updateActive(s, now, (x) =>
    x.runningSince ? { ...x, activeMs: sessionElapsedMs(x, now), runningSince: null } : x,
  );
}

export function resumeSession(s: AppState, now: Date): AppState {
  return updateActive(s, now, (x) => (x.runningSince ? x : { ...x, runningSince: now.toISOString() }));
}

/** Persist elapsed time without changing running state (called by autosave tick). */
export function checkpointSession(s: AppState, now: Date): AppState {
  return updateActive(s, now, (x) =>
    x.runningSince ? { ...x, activeMs: sessionElapsedMs(x, now), runningSince: now.toISOString() } : x,
  );
}

/**
 * Mark a block complete. The session then moves on to the next block, unless
 * `stay` is set: a block that has just shown a result (a quiz score) is marked
 * complete at once, so the result cannot be lost, and stays on screen until
 * the learner chooses to move on (goToBlock).
 */
export function completeBlock(s: AppState, blockIndex: number, now: Date, opts: { stay?: boolean } = {}): AppState {
  return updateActive(s, now, (x) => {
    const day = CURRICULUM.find((d) => d.day === x.templateDay);
    const last = (day?.blocks.length ?? 1) - 1;
    const completedBlocks = x.completedBlocks.includes(blockIndex) ? x.completedBlocks : [...x.completedBlocks, blockIndex];
    return { ...x, completedBlocks, blockIndex: opts.stay ? x.blockIndex : Math.min(last, Math.max(x.blockIndex, blockIndex + 1)) };
  });
}

export function goToBlock(s: AppState, blockIndex: number, now: Date): AppState {
  return updateActive(s, now, (x) => ({ ...x, blockIndex }));
}

export function setReflection(s: AppState, text: string, now: Date): AppState {
  return updateActive(s, now, (x) => ({ ...x, reflection: text.slice(0, 4000) }));
}

export function completeSession(s: AppState, now: Date): AppState {
  return updateActive(s, now, (x) => ({
    ...x,
    activeMs: sessionElapsedMs(x, now),
    runningSince: null,
    completedAt: now.toISOString(),
  }));
}

/** Template day -> local date completed, for the scheduler. */
export function completedDays(s: AppState): Record<number, string> {
  const out: Record<number, string> = {};
  for (const x of s.sessions) if (x.completedAt) out[x.templateDay] ??= localDate(x.completedAt);
  return out;
}

/**
 * Put a study day on a date chosen by hand. The other days are spread around
 * it (lib/scheduling/schedule.ts, rule 5). Nothing changes when the date
 * cannot be chosen (rescheduleProblem).
 */
export function rescheduleDay(s: AppState, templateDay: number, date: string, now: Date): AppState {
  const problem = rescheduleProblem({ curriculum: CURRICULUM, completed: completedDays(s), examDate: s.settings.examDate, today: toISODate(now), day: templateDay, date });
  if (problem || s.reschedules[String(templateDay)] === date) return s;
  return touch({ ...s, reschedules: { ...s.reschedules, [String(templateDay)]: date } }, now);
}

/** Give a study day back to the automatic plan. */
export function clearReschedule(s: AppState, templateDay: number, now: Date): AppState {
  if (!(String(templateDay) in s.reschedules)) return s;
  const reschedules = { ...s.reschedules };
  delete reschedules[String(templateDay)];
  return touch({ ...s, reschedules }, now);
}

// ---------------------------------------------------------------- questions

export function recordAttempt(
  s: AppState,
  args: { questionId: string; selected: string[]; context: QuestionAttempt["context"]; ms: number; confidence?: QuestionAttempt["confidence"] },
  now: Date,
): { state: AppState; attempt: QuestionAttempt } {
  const q = QUESTION_BY_ID.get(args.questionId);
  if (!q) throw new Error(`Unknown question ${args.questionId}`);
  const { correct, score } = scoreAnswer(q, args.selected);
  const attempt: QuestionAttempt = {
    id: uid(),
    questionId: q.id,
    objectiveId: q.objectiveId,
    selected: args.selected,
    correct,
    score,
    difficulty: q.difficulty,
    firstAttempt: !s.attempts.some((a) => a.questionId === q.id),
    confidence: args.confidence ?? null,
    context: args.context,
    at: now.toISOString(),
    ms: Math.max(0, Math.round(args.ms)),
  };
  return { state: touch({ ...s, attempts: [...s.attempts, attempt] }, now), attempt };
}

/** Bookmark a question, or remove its bookmark. The Question Bank can build a quiz from bookmarked questions. */
export function toggleQuestionBookmark(s: AppState, questionId: string, now: Date): AppState {
  if (!QUESTION_BY_ID.has(questionId)) return s;
  const had = s.bookmarks.questions.includes(questionId);
  const questions = had ? s.bookmarks.questions.filter((id) => id !== questionId) : [...s.bookmarks.questions, questionId];
  return touch({ ...s, bookmarks: { ...s.bookmarks, questions } }, now);
}

// ---------------------------------------------------------------- mock exams

/**
 * The exam blueprint the mock exams follow: question count, time and domain
 * weights from the official blueprint, plus this app's own number of
 * performance-based questions.
 */
export const EXAM_SPEC: ExamSpec = {
  questions: BLUEPRINT.maxQuestions,
  minutes: BLUEPRINT.durationMinutes,
  domains: BLUEPRINT.domains.map((d) => ({ id: d.id, weight: d.weight })),
  pbqs: MOCK_EXAM_PBQS,
};

/** The mock exam in progress, if any. Only one can be open at a time. */
export function openExam(s: AppState): ExamAttempt | undefined {
  return s.exams.find((x) => x.submittedAt === null);
}

function updateOpenExam(s: AppState, now: Date, f: (x: ExamAttempt) => ExamAttempt): AppState {
  const a = openExam(s);
  if (!a) return s;
  const next = f(a);
  return next === a ? s : touch({ ...s, exams: s.exams.map((x) => (x.id === a.id ? next : x)) }, now);
}

/**
 * Start a mock exam. Does nothing if another exam is open or the form does not
 * match the blueprint exactly (a form is never topped up from practice
 * questions). The form's performance-based questions come first, in the
 * form's order, each starting from the same state a standalone attempt would.
 */
export function startExam(s: AppState, args: { formId: string; mode: ExamAttempt["mode"]; id?: string }, now: Date): AppState {
  if (openExam(s)) return s;
  const form = EXAM_FORM_BY_ID.get(args.formId);
  if (!form || !formStatus(form, QUESTION_BY_ID, EXAM_SPEC, PBQ_BY_ID).ready) return s;
  const id = args.id ?? uid();
  const pbqs = form.pbqIds.flatMap((pbqId) => {
    const pbq = PBQ_BY_ID.get(pbqId);
    return pbq ? [{ id: pbq.id, responses: Object.fromEntries(pbq.parts.map((p) => [p.id, initialResponse(pbq.id, p)])) }] : [];
  });
  const attempt = exam.newAttempt(
    { id, formId: form.id, mode: args.mode, questionIds: serveOrder(form.questionIds, id), limitMs: EXAM_SPEC.minutes * 60_000, pbqs },
    now,
  );
  return touch({ ...s, exams: [...s.exams, attempt] }, now);
}

/** Save what was entered for one part of one of the exam's performance-based questions. Anything the part does not offer is dropped. */
export function answerExamPbq(s: AppState, args: { pbqId: string; partId: string; response: unknown }, now: Date): AppState {
  const part = PBQ_BY_ID.get(args.pbqId)?.parts.find((p) => p.id === args.partId);
  const clean = part ? sanitizeResponse(part, args.response) : null;
  if (!part || !clean) return s;
  return updateOpenExam(s, now, (x) => exam.answerPbqPart(x, args.pbqId, part.id, clean, now));
}

/** True when any part of any of the sitting's performance-based questions has been changed from how it was found. */
function examPbqTouched(a: ExamAttempt): boolean {
  return a.pbqIds.some((pbqId) => {
    const pbq = PBQ_BY_ID.get(pbqId);
    return !!pbq && pbq.parts.some((p) => isAnswered(pbq.id, p, a.pbqResponses[pbqId]?.[p.id]));
  });
}

/** Save the selection for one exam question. Choices that are not on the question are dropped. */
export function answerExam(s: AppState, questionId: string, selected: string[], now: Date): AppState {
  const q = QUESTION_BY_ID.get(questionId);
  if (!q) return s;
  const valid = selected.filter((c) => q.choices.some((x) => x.id === c));
  const picked = q.type === "single" ? valid.slice(-1) : valid;
  return updateOpenExam(s, now, (x) => exam.answer(x, questionId, picked, now));
}

/** Flag or unflag a question or a performance-based question of the open exam. */
export function toggleExamFlag(s: AppState, itemId: string, now: Date): AppState {
  return updateOpenExam(s, now, (x) => exam.toggleFlag(x, itemId));
}

/** Move to an item of the open exam. Positions count the performance-based questions first, then the questions. */
export function goToExamQuestion(s: AppState, index: number, now: Date): AppState {
  return updateOpenExam(s, now, (x) => exam.goTo(x, index, now));
}

export function pauseExam(s: AppState, now: Date): AppState {
  return updateOpenExam(s, now, (x) => exam.pause(x, now));
}

export function resumeExam(s: AppState, now: Date): AppState {
  return updateOpenExam(s, now, (x) => exam.resume(x, now));
}

export function checkpointExam(s: AppState, now: Date): AppState {
  return updateOpenExam(s, now, (x) => exam.checkpoint(x, now));
}

export function reopenExam(s: AppState, now: Date): AppState {
  return updateOpenExam(s, now, (x) => exam.reopen(x, now));
}

/** True while nothing has been entered in the exam: no answer saved and no performance-based part changed. */
export function examUntouched(a: ExamAttempt): boolean {
  return Object.keys(a.answers).length === 0 && !examPbqTouched(a);
}

/** Remove an exam that was started by mistake. Allowed only before anything is entered. */
export function cancelExam(s: AppState, now: Date): AppState {
  const a = openExam(s);
  if (!a || !examUntouched(a)) return s;
  return touch({ ...s, exams: s.exams.filter((x) => x.id !== a.id) }, now);
}

/**
 * Submit the open exam. Each answered question is also recorded as a question
 * attempt (context "exam") so mastery and weak areas learn from it. Unanswered
 * questions count against the exam result but are not evidence about an
 * objective, so they are not recorded as attempts.
 *
 * Each performance-based question is recorded as an exam-mode PBQ attempt, so
 * the PBQ results, the PBQ benchmark and mastery see it exactly as they see a
 * PBQ sat on its own. That includes one left untouched: its solution is shown
 * with the results, so it can no longer be a first attempt anywhere else, and
 * like any PBQ submitted untouched it stands as a zero.
 */
export function submitExam(s: AppState, now: Date): AppState {
  const a = openExam(s);
  if (!a) return s;
  const done = exam.submit(a, now);
  const at = done.submittedAt ?? now.toISOString();
  const seen = new Set(s.attempts.map((x) => x.questionId));
  const attempts: QuestionAttempt[] = [];
  for (const id of done.questionIds) {
    const q = QUESTION_BY_ID.get(id);
    const selected = done.answers[id];
    if (!q || !selected?.length) continue;
    const { correct, score } = scoreAnswer(q, selected);
    attempts.push({
      id: uid(),
      questionId: q.id,
      objectiveId: q.objectiveId,
      selected,
      correct,
      score,
      difficulty: q.difficulty,
      firstAttempt: !seen.has(q.id),
      confidence: null,
      context: "exam",
      at,
      ms: done.timeMs[id] ?? 0,
    });
    seen.add(q.id);
  }
  const pbqs: PbqAttempt[] = done.pbqIds.flatMap((pbqId) => {
    const pbq = PBQ_BY_ID.get(pbqId);
    if (!pbq) return [];
    return [
      {
        id: exam.examPbqAttemptId(done.id, pbq.id),
        pbqId: pbq.id,
        mode: "exam" as const,
        responses: Object.fromEntries(pbq.parts.map((p) => [p.id, done.pbqResponses[pbq.id]?.[p.id] ?? initialResponse(pbq.id, p)])),
        hints: [],
        checks: 0,
        startedAt: done.startedAt,
        updatedAt: at,
        activeMs: done.timeMs[pbq.id] ?? 0,
        submittedAt: at,
      },
    ];
  });
  return touch({ ...s, exams: s.exams.map((x) => (x.id === a.id ? done : x)), attempts: [...s.attempts, ...attempts], pbqs: [...s.pbqs, ...pbqs] }, now);
}

// ---------------------------------------------------------------- PBQs

/** The unfinished attempt at this PBQ, if any. At most one per PBQ is open. */
export function openPbq(s: AppState, pbqId: string): PbqAttempt | undefined {
  return s.pbqs.find((x) => x.pbqId === pbqId && x.submittedAt === null);
}

const addMs = (x: PbqAttempt, ms: number | undefined): number => x.activeMs + Math.max(0, Math.round(ms ?? 0));

function updatePbq(s: AppState, attemptId: string, now: Date, f: (x: PbqAttempt) => PbqAttempt): AppState {
  const a = s.pbqs.find((x) => x.id === attemptId);
  if (!a || a.submittedAt !== null) return s;
  const next = f(a);
  return next === a ? s : touch({ ...s, pbqs: s.pbqs.map((x) => (x.id === a.id ? { ...next, updatedAt: now.toISOString() } : x)) }, now);
}

/**
 * Start a PBQ. An unfinished attempt in the same mode is kept and resumed. An
 * unfinished attempt in the other mode is replaced: the learner asked for a
 * different kind of attempt, and guided work must not carry into exam mode.
 */
export function startPbq(s: AppState, args: { pbqId: string; mode: PbqMode; id?: string }, now: Date): AppState {
  const pbq = PBQ_BY_ID.get(args.pbqId);
  if (!pbq) return s;
  const open = openPbq(s, pbq.id);
  if (open?.mode === args.mode) return s;
  const iso = now.toISOString();
  const attempt: PbqAttempt = {
    id: args.id ?? uid(),
    pbqId: pbq.id,
    mode: args.mode,
    responses: Object.fromEntries(pbq.parts.map((p) => [p.id, initialResponse(pbq.id, p)])),
    hints: [],
    checks: 0,
    startedAt: iso,
    updatedAt: iso,
    activeMs: 0,
    submittedAt: null,
  };
  return touch({ ...s, pbqs: [...s.pbqs.filter((x) => x.id !== open?.id), attempt] }, now);
}

/** Save what the learner entered for one part. Anything the part does not offer is dropped. `ms` is time on screen since the last save. */
export function answerPbq(s: AppState, args: { attemptId: string; partId: string; response: unknown; ms?: number }, now: Date): AppState {
  return updatePbq(s, args.attemptId, now, (x) => {
    const part = PBQ_BY_ID.get(x.pbqId)?.parts.find((p) => p.id === args.partId);
    const clean = part ? sanitizeResponse(part, args.response) : null;
    if (!part || !clean) return x;
    return { ...x, responses: { ...x.responses, [part.id]: clean }, activeMs: addMs(x, args.ms) };
  });
}

/** Record that a hint was opened. Refused in exam mode, where nothing is revealed before submission. */
export function revealPbqHint(s: AppState, attemptId: string, partId: string, now: Date): AppState {
  return updatePbq(s, attemptId, now, (x) => {
    if (x.mode !== "guided" || x.hints.includes(partId)) return x;
    if (!PBQ_BY_ID.get(x.pbqId)?.parts.some((p) => p.id === partId)) return x;
    return { ...x, hints: [...x.hints, partId] };
  });
}

/** Record that a part was checked before submission. Refused in exam mode. */
export function notePbqCheck(s: AppState, attemptId: string, now: Date): AppState {
  return updatePbq(s, attemptId, now, (x) => (x.mode === "guided" ? { ...x, checks: x.checks + 1 } : x));
}

/** Add time on screen without changing an answer (the task was left or the tab was hidden). */
export function tickPbq(s: AppState, attemptId: string, ms: number, now: Date): AppState {
  return updatePbq(s, attemptId, now, (x) => (Math.round(ms) > 0 ? { ...x, activeMs: addMs(x, ms) } : x));
}

export function submitPbq(s: AppState, attemptId: string, ms: number, now: Date): AppState {
  return updatePbq(s, attemptId, now, (x) => ({ ...x, activeMs: addMs(x, ms), submittedAt: now.toISOString() }));
}

/** Throw away an unfinished attempt. Submitted attempts are history and stay. */
export function discardPbq(s: AppState, attemptId: string, now: Date): AppState {
  const a = s.pbqs.find((x) => x.id === attemptId);
  if (!a || a.submittedAt !== null) return s;
  return touch({ ...s, pbqs: s.pbqs.filter((x) => x.id !== a.id) }, now);
}

// ---------------------------------------------------------------- labs

/** The lab attempt that is still being worked on, if any. At most one per lab is open. */
export function openLab(s: AppState, labId: string): LabAttempt | undefined {
  return s.labs.find((x) => x.labId === labId && x.finishedAt === null);
}

interface LabRef {
  labId: string;
  /** The run this belongs to. An attempt with this id is created when there is none. */
  attemptId: string;
  taskId: string;
  context: LabContext;
}

/**
 * Apply a change to one run of a lab, creating its attempt on first use. A new
 * attempt replaces any other unfinished attempt at the same lab. A finished
 * attempt is history: `f` is told so and may only return it unchanged or with
 * a retry counted.
 */
function withLabAttempt(s: AppState, ref: LabRef, now: Date, f: (x: LabAttempt, fresh: boolean) => LabAttempt): AppState {
  const lab = LAB_BY_ID.get(ref.labId);
  if (!lab || !ref.attemptId || !lab.tasks.some((t) => t.id === ref.taskId)) return s;
  const iso = now.toISOString();
  const existing = s.labs.find((x) => x.id === ref.attemptId);
  if (existing && existing.labId !== lab.id) return s;
  const base: LabAttempt = existing ?? { id: ref.attemptId, labId: lab.id, context: ref.context, results: {}, hints: [], revealed: [], startedAt: iso, updatedAt: iso, finishedAt: null };
  const changed = f(base, !existing);
  if (changed === base) return s;
  const done = lab.tasks.every((t) => changed.results[t.id]);
  const next: LabAttempt = { ...changed, updatedAt: iso, finishedAt: changed.finishedAt ?? (done ? iso : null) };
  const labs = existing ? s.labs.map((x) => (x.id === existing.id ? next : x)) : [...s.labs.filter((x) => !(x.labId === lab.id && x.finishedAt === null)), next];
  return touch({ ...s, labs }, now);
}

/**
 * Record what a simulation reported for one task. The first completed try of
 * a task in an attempt is its graded result; a later try only counts as a
 * retry. A report that makes no sense (no checks, more right than there were)
 * is dropped.
 */
export function recordLabTask(s: AppState, args: LabRef & { right: number; total: number }, now: Date): AppState {
  const { right, total } = args;
  if (!Number.isInteger(right) || !Number.isInteger(total) || total < 1 || total > 500 || right < 0 || right > total) return s;
  return withLabAttempt(s, args, now, (x) => {
    const had = x.results[args.taskId];
    if (had) return { ...x, results: { ...x.results, [args.taskId]: { ...had, retries: had.retries + 1 } } };
    if (x.finishedAt !== null) return x;
    return { ...x, results: { ...x.results, [args.taskId]: { right, total, retries: 0, at: now.toISOString() } } };
  });
}

/** Record that a task's hint was opened. */
export function revealLabHint(s: AppState, args: LabRef, now: Date): AppState {
  return withLabAttempt(s, args, now, (x) => (x.finishedAt !== null || x.hints.includes(args.taskId) ? x : { ...x, hints: [...x.hints, args.taskId] }));
}

/** Record that a task's solution was opened before the task was graded. Opening it afterwards records nothing. */
export function revealLabSolution(s: AppState, args: LabRef, now: Date): AppState {
  return withLabAttempt(s, args, now, (x) =>
    x.finishedAt !== null || x.results[args.taskId] || x.revealed.includes(args.taskId) ? x : { ...x, revealed: [...x.revealed, args.taskId] },
  );
}

/** Throw away an unfinished lab attempt. Finished attempts are history and stay. */
export function discardLab(s: AppState, attemptId: string, now: Date): AppState {
  const a = s.labs.find((x) => x.id === attemptId);
  if (!a || a.finishedAt !== null) return s;
  return touch({ ...s, labs: s.labs.filter((x) => x.id !== a.id) }, now);
}

// ---------------------------------------------------------------- flashcards

/** Add cards to the learner's deck (idempotent). Called when a lesson introduces them. */
export function introduceCards(s: AppState, cardIds: string[], now: Date): AppState {
  const srs = { ...s.srs };
  let changed = false;
  for (const id of cardIds) {
    if (!srs[id] && deckCard(s, id)) {
      srs[id] = newCardState(id, now);
      changed = true;
    }
  }
  return changed ? touch({ ...s, srs }, now) : s;
}

export function reviewCard(s: AppState, cardId: string, rating: RatingName, now: Date): AppState {
  const card = deckCard(s, cardId);
  const st = s.srs[cardId] ?? newCardState(cardId, now);
  if (!card) return s;
  // A learner's own card is logged under a topic of its own, so that its reviews never reach an objective's mastery.
  const objectiveId = card.custom || card.objectiveId === null ? CUSTOM_REVIEW_TOPIC : card.objectiveId;
  const { next, retrievability } = review(st, rating, now);
  const ratingNum = { again: 1, hard: 2, good: 3, easy: 4 }[rating];
  return touch(
    {
      ...s,
      srs: { ...s.srs, [cardId]: next },
      reviewLog: [...s.reviewLog, { cardId, objectiveId, rating: ratingNum, at: now.toISOString(), retrievability }],
    },
    now,
  );
}

export function toggleCardBookmark(s: AppState, cardId: string, now: Date): AppState {
  const st = s.srs[cardId];
  if (!st) return s;
  return touch({ ...s, srs: { ...s.srs, [cardId]: { ...st, bookmarked: !st.bookmarked } } }, now);
}

/**
 * Save the learner's personal note on a card in their deck (a written card or
 * one of their own). The text is trimmed and cut at the limit; an empty note
 * removes it. The note is kept through reviews (see toState in lib/srs/fsrs.ts).
 */
export function setCardNote(s: AppState, cardId: string, text: string, now: Date): AppState {
  const st = s.srs[cardId];
  if (!st) return s;
  const note = text.trim().slice(0, CARD_NOTE_LIMIT);
  if (note === st.note) return s;
  return touch({ ...s, srs: { ...s.srs, [cardId]: { ...st, note } } }, now);
}

/**
 * Add one of the learner's own cards. It joins the deck at once and is due
 * straight away. Nothing is added when the text cannot be saved (see
 * customCardProblems); a question that already has a card keeps that card.
 */
export function addCustomCard(s: AppState, input: CustomCardInput, now: Date): { state: AppState; cardId: string | null } {
  if (customCardProblems(input).length) return { state: s, cardId: null };
  const c = cleanCustomCard(input);
  const existing = c.questionId ? customCardForQuestion(s, c.questionId) : undefined;
  if (existing) return { state: s, cardId: existing.id };
  const stamp = now.getTime().toString(36);
  let n = s.customCards.length + 1;
  while (s.customCards.some((x) => x.id === `cc-${stamp}-${n}`)) n++;
  const id = `cc-${stamp}-${n}`;
  const iso = now.toISOString();
  const state = touch({ ...s, customCards: [...s.customCards, { id, ...c, createdAt: iso, updatedAt: iso }], srs: { ...s.srs, [id]: newCardState(id, now) } }, now);
  return { state, cardId: id };
}

/** Change the text or topic of one of the learner's own cards. Its schedule and its link to a question are kept. */
export function updateCustomCard(s: AppState, cardId: string, input: CustomCardInput, now: Date): AppState {
  const card = s.customCards.find((x) => x.id === cardId);
  if (!card || customCardProblems(input).length) return s;
  const c = cleanCustomCard({ ...input, questionId: card.questionId });
  return touch({ ...s, customCards: s.customCards.map((x) => (x.id === cardId ? { ...x, ...c, updatedAt: now.toISOString() } : x)) }, now);
}

/** Remove one of the learner's own cards and its schedule. Reviews already logged stay in the history. */
export function deleteCustomCard(s: AppState, cardId: string, now: Date): AppState {
  if (!s.customCards.some((x) => x.id === cardId)) return s;
  const srs = { ...s.srs };
  delete srs[cardId];
  return touch({ ...s, customCards: s.customCards.filter((x) => x.id !== cardId), srs }, now);
}

// ---------------------------------------------------------------- lessons

export function touchLesson(s: AppState, lessonId: string, section: string | null, now: Date): AppState {
  const prev = s.lessons[lessonId];
  const sectionsViewed = prev ? [...prev.sectionsViewed] : [];
  if (section && !sectionsViewed.includes(section)) sectionsViewed.push(section);
  if (prev && prev.sectionsViewed.length === sectionsViewed.length) return s;
  return touch(
    {
      ...s,
      lessons: {
        ...s.lessons,
        [lessonId]: { lessonId, startedAt: prev?.startedAt ?? now.toISOString(), completedAt: prev?.completedAt ?? null, activeMs: prev?.activeMs ?? 0, sectionsViewed },
      },
    },
    now,
  );
}

export function completeLesson(s: AppState, lessonId: string, activeMs: number, now: Date): AppState {
  const prev = s.lessons[lessonId];
  return touch(
    {
      ...s,
      lessons: {
        ...s.lessons,
        [lessonId]: {
          lessonId,
          startedAt: prev?.startedAt ?? now.toISOString(),
          completedAt: prev?.completedAt ?? now.toISOString(),
          activeMs: (prev?.activeMs ?? 0) + Math.max(0, Math.round(activeMs)),
          sectionsViewed: prev?.sectionsViewed ?? [],
        },
      },
    },
    now,
  );
}

// ---------------------------------------------------------------- notes

export function upsertNote(
  s: AppState,
  note: { id?: string; title: string; body: string; tags: string[]; lessonId?: string | null; questionId?: string | null },
  now: Date,
): AppState {
  const iso = now.toISOString();
  if (note.id && s.notes.some((n) => n.id === note.id)) {
    return touch({ ...s, notes: s.notes.map((n) => (n.id === note.id ? { ...n, ...note, id: n.id, lessonId: note.lessonId ?? n.lessonId, questionId: note.questionId ?? n.questionId, updatedAt: iso } : n)) }, now);
  }
  return touch(
    {
      ...s,
      notes: [
        ...s.notes,
        { id: uid(), title: note.title, body: note.body, tags: note.tags, lessonId: note.lessonId ?? null, questionId: note.questionId ?? null, createdAt: iso, updatedAt: iso },
      ],
    },
    now,
  );
}

export function deleteNote(s: AppState, id: string, now: Date): AppState {
  return touch({ ...s, notes: s.notes.filter((n) => n.id !== id) }, now);
}

// ---------------------------------------------------------------- AI tutor

/** Turn the progress summary that goes with tutor requests on or off. */
export function setTutorShareProgress(s: AppState, on: boolean, now: Date): AppState {
  if (s.tutor.shareProgress === on) return s;
  return touch({ ...s, tutor: { ...s.tutor, shareProgress: on } }, now);
}

const clipText = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/**
 * Save a tutor conversation, or update it when the id is already saved. The
 * title is the learner's first message. Only the newest turns and the newest
 * conversations are kept (TUTOR_CHAT_LIMITS); the study coach keeps one
 * conversation, its latest. A conversation with no learner message is not saved.
 */
export function saveTutorChat(
  s: AppState,
  chat: { id: string; place: TutorChat["place"]; lessonId?: string | null; objectiveId?: string | null; turns: readonly TutorTurn[] },
  now: Date,
): AppState {
  const turns = chat.turns
    .filter((t) => t.content.trim() !== "")
    .slice(-TUTOR_CHAT_LIMITS.turns)
    .map((t) => ({ role: t.role, content: clipText(t.content, TUTOR_CHAT_LIMITS.turnChars) }));
  const first = turns.find((t) => t.role === "user");
  if (!chat.id || !first) return s;
  const iso = now.toISOString();
  const old = s.tutor.chats.find((c) => c.id === chat.id);
  const saved: TutorChat = {
    id: chat.id,
    place: chat.place,
    lessonId: chat.lessonId ?? null,
    objectiveId: chat.objectiveId ?? null,
    title: clipText(first.content.replace(/\s+/g, " ").trim(), TUTOR_CHAT_LIMITS.title),
    turns,
    createdAt: old?.createdAt ?? iso,
    updatedAt: iso,
  };
  const others = s.tutor.chats.filter((c) => c.id !== chat.id && !(chat.place === "coach" && c.place === "coach"));
  return touch({ ...s, tutor: { ...s.tutor, chats: [...others, saved].slice(-TUTOR_CHAT_LIMITS.chats) } }, now);
}

export function deleteTutorChat(s: AppState, id: string, now: Date): AppState {
  if (!s.tutor.chats.some((c) => c.id === id)) return s;
  return touch({ ...s, tutor: { ...s.tutor, chats: s.tutor.chats.filter((c) => c.id !== id) } }, now);
}

/** Delete every saved tutor conversation. The sharing choice is kept. */
export function clearTutorChats(s: AppState, now: Date): AppState {
  if (s.tutor.chats.length === 0) return s;
  return touch({ ...s, tutor: { ...s.tutor, chats: [] } }, now);
}
