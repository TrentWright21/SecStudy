/**
 * Mock exam attempt: timing, answering, flagging, navigation and submission.
 *
 * Pure transitions on one ExamAttempt record. Two modes share one clock model:
 *   - realistic: the clock starts once and never stops, even if the page is
 *     closed. When it runs out the attempt is submitted as it stands.
 *   - split: the same exam time, but the clock can be paused between sittings.
 *
 * Elapsed exam time = activeMs + (now - runningSince), capped at the limit.
 *
 * A sitting is a list of items: the performance-based questions first, then
 * the multiple-choice questions. `index` points into that list, and time on
 * screen is recorded per item.
 */
import type { ExamAttempt } from "@/lib/state/types";
import type { PbqResponse, PbqResponses } from "@/lib/pbq/schema";

const ms = (iso: string) => new Date(iso).getTime();

/**
 * The id of the PBQ attempt that a submitted sitting records for one of its
 * performance-based questions. Derived, so the results page can find the
 * record without the sitting storing a second list.
 */
export function examPbqAttemptId(examId: string, pbqId: string): string {
  return `${examId}:${pbqId}`;
}

/** Every item of the sitting in the order served: performance-based questions, then questions. */
export function examItems(a: ExamAttempt): string[] {
  return [...a.pbqIds, ...a.questionIds];
}

export function examElapsedMs(a: ExamAttempt, now: Date): number {
  const running = a.runningSince ? Math.max(0, now.getTime() - ms(a.runningSince)) : 0;
  return Math.min(a.limitMs, a.activeMs + running);
}

export function examRemainingMs(a: ExamAttempt, now: Date): number {
  return a.limitMs - examElapsedMs(a, now);
}

export function isSubmitted(a: ExamAttempt): boolean {
  return a.submittedAt !== null;
}

export function isPaused(a: ExamAttempt): boolean {
  return !isSubmitted(a) && a.runningSince === null;
}

/** True when an open attempt has used all its time and must be submitted. */
export function isTimeUp(a: ExamAttempt, now: Date): boolean {
  return !isSubmitted(a) && examRemainingMs(a, now) <= 0;
}

/**
 * True while an exam is being sat: open, not paused and, for a one-sitting
 * exam, still inside its time. The tutor is refused while this holds.
 */
export function isBeingSat(a: ExamAttempt, now: Date): boolean {
  if (isSubmitted(a) || isPaused(a)) return false;
  return a.mode === "split" || !isTimeUp(a, now);
}

/** Answers can change only while the clock is running and time is left. */
export function canAnswer(a: ExamAttempt, now: Date): boolean {
  return !isSubmitted(a) && !isPaused(a) && !isTimeUp(a, now);
}

/** The instant the running clock reaches the limit; null while paused or submitted. */
function deadline(a: ExamAttempt): number | null {
  return a.runningSince ? ms(a.runningSince) + (a.limitMs - a.activeMs) : null;
}

export function newAttempt(
  args: {
    id: string;
    formId: string;
    mode: ExamAttempt["mode"];
    questionIds: string[];
    limitMs: number;
    /** Performance-based questions that open the sitting, each with the response it starts from. */
    pbqs?: { id: string; responses: PbqResponses }[];
  },
  now: Date,
): ExamAttempt {
  if (args.questionIds.length === 0) throw new RangeError("an exam needs at least one question");
  const pbqs = args.pbqs ?? [];
  if (new Set([...pbqs.map((p) => p.id), ...args.questionIds]).size !== pbqs.length + args.questionIds.length) throw new RangeError("an exam cannot list an item twice");
  const iso = now.toISOString();
  return {
    id: args.id,
    formId: args.formId,
    mode: args.mode,
    questionIds: [...args.questionIds],
    answers: {},
    pbqIds: pbqs.map((p) => p.id),
    pbqResponses: Object.fromEntries(pbqs.map((p) => [p.id, { ...p.responses }])),
    flagged: [],
    timeMs: {},
    index: 0,
    shownAt: iso,
    limitMs: args.limitMs,
    startedAt: iso,
    activeMs: 0,
    runningSince: iso,
    submittedAt: null,
    expired: false,
  };
}

/** Credit the item on screen with the time since it was shown (never past the deadline). */
function settle(a: ExamAttempt, now: Date): ExamAttempt {
  if (!a.shownAt || isSubmitted(a)) return a;
  const end = Math.min(now.getTime(), deadline(a) ?? now.getTime());
  const spent = Math.max(0, end - ms(a.shownAt));
  const id = examItems(a)[a.index];
  if (id === undefined) return { ...a, shownAt: now.toISOString() };
  return { ...a, timeMs: { ...a.timeMs, [id]: (a.timeMs[id] ?? 0) + spent }, shownAt: now.toISOString() };
}

/** Save a selection. An empty selection clears the answer. */
export function answer(a: ExamAttempt, questionId: string, selected: string[], now: Date): ExamAttempt {
  if (!canAnswer(a, now) || !a.questionIds.includes(questionId)) return a;
  const unique = [...new Set(selected)];
  const answers = { ...a.answers };
  if (unique.length) answers[questionId] = unique;
  else delete answers[questionId];
  return { ...a, answers };
}

/**
 * Save what was entered for one part of a performance-based question. The
 * caller has already dropped anything the part does not offer.
 */
export function answerPbqPart(a: ExamAttempt, pbqId: string, partId: string, response: PbqResponse, now: Date): ExamAttempt {
  if (!canAnswer(a, now) || !a.pbqIds.includes(pbqId)) return a;
  return { ...a, pbqResponses: { ...a.pbqResponses, [pbqId]: { ...a.pbqResponses[pbqId], [partId]: response } } };
}

/** Flag or unflag a question or a performance-based question. */
export function toggleFlag(a: ExamAttempt, itemId: string): ExamAttempt {
  if (isSubmitted(a) || !examItems(a).includes(itemId)) return a;
  return { ...a, flagged: a.flagged.includes(itemId) ? a.flagged.filter((x) => x !== itemId) : [...a.flagged, itemId] };
}

/** Move to an item by its position in `examItems`. */
export function goTo(a: ExamAttempt, index: number, now: Date): ExamAttempt {
  if (isSubmitted(a) || isPaused(a) || !Number.isInteger(index) || index < 0 || index >= a.pbqIds.length + a.questionIds.length || index === a.index) return a;
  return { ...settle(a, now), index };
}

/** Stop the clock between sittings. Only a split exam can be paused. */
export function pause(a: ExamAttempt, now: Date): ExamAttempt {
  if (a.mode !== "split" || isSubmitted(a) || isPaused(a)) return a;
  const settled = settle(a, now);
  return { ...settled, activeMs: examElapsedMs(a, now), runningSince: null, shownAt: null };
}

export function resume(a: ExamAttempt, now: Date): ExamAttempt {
  if (!isPaused(a)) return a;
  const iso = now.toISOString();
  return { ...a, runningSince: iso, shownAt: iso };
}

/**
 * Bank the running time of a split exam without stopping the clock, so little
 * is lost if the page closes before it can pause. A realistic exam needs no
 * checkpoint: its clock is the wall clock.
 */
export function checkpoint(a: ExamAttempt, now: Date): ExamAttempt {
  if (a.mode !== "split" || isSubmitted(a) || isPaused(a)) return a;
  const settled = settle(a, now);
  return { ...settled, activeMs: examElapsedMs(a, now), runningSince: now.toISOString() };
}

/**
 * A split exam found running when the page loads was left open without a
 * pause. The time since the last checkpoint is not counted.
 */
export function reopen(a: ExamAttempt, now: Date): ExamAttempt {
  if (a.mode !== "split" || isSubmitted(a) || isPaused(a)) return a;
  const iso = now.toISOString();
  return { ...a, runningSince: iso, shownAt: iso };
}

/** Close the attempt. If the clock had already run out, it is recorded as expired at the deadline. */
export function submit(a: ExamAttempt, now: Date): ExamAttempt {
  if (isSubmitted(a)) return a;
  const due = deadline(a);
  const expired = due !== null && now.getTime() >= due;
  const settled = settle(a, now);
  return {
    ...settled,
    activeMs: examElapsedMs(a, now),
    runningSince: null,
    shownAt: null,
    submittedAt: new Date(expired ? due : now.getTime()).toISOString(),
    expired,
  };
}

/**
 * A duration as minutes and seconds, e.g. "84:07". Time remaining rounds up
 * (so a fresh 90-minute exam reads 90:00 and 0:00 appears only when time is
 * up); time used rounds down.
 */
export function formatClock(durationMs: number, round: "up" | "down" = "down"): string {
  const seconds = Math.max(0, round === "up" ? Math.ceil(durationMs / 1000) : Math.floor(durationMs / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
