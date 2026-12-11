/**
 * Pure state transitions. The zustand store (store.ts) calls these and then
 * persists. Keeping them pure makes them easy to unit test.
 */
import type { AppState, QuestionAttempt, StudySession } from "./types";
import { CURRICULUM, FLASHCARD_BY_ID, QUESTION_BY_ID } from "@/lib/content";
import { scoreAnswer } from "@/lib/scoring/scoring";
import { newCardState, review, type RatingName } from "@/lib/srs/fsrs";
import { toISODate } from "@/lib/scheduling/dates";

const uid = () => (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2));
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

export function completeBlock(s: AppState, blockIndex: number, now: Date): AppState {
  return updateActive(s, now, (x) => {
    const day = CURRICULUM.find((d) => d.day === x.templateDay);
    const last = (day?.blocks.length ?? 1) - 1;
    const completedBlocks = x.completedBlocks.includes(blockIndex) ? x.completedBlocks : [...x.completedBlocks, blockIndex];
    return { ...x, completedBlocks, blockIndex: Math.min(last, Math.max(x.blockIndex, blockIndex + 1)) };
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

/** Template day -> date completed, for the scheduler. */
export function completedDays(s: AppState): Record<number, string> {
  const out: Record<number, string> = {};
  for (const x of s.sessions) if (x.completedAt) out[x.templateDay] ??= x.completedAt.slice(0, 10);
  return out;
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

// ---------------------------------------------------------------- flashcards

/** Add cards to the learner's deck (idempotent). Called when a lesson introduces them. */
export function introduceCards(s: AppState, cardIds: string[], now: Date): AppState {
  const srs = { ...s.srs };
  let changed = false;
  for (const id of cardIds) {
    if (!srs[id] && FLASHCARD_BY_ID.has(id)) {
      srs[id] = newCardState(id, now);
      changed = true;
    }
  }
  return changed ? touch({ ...s, srs }, now) : s;
}

export function reviewCard(s: AppState, cardId: string, rating: RatingName, now: Date): AppState {
  const card = FLASHCARD_BY_ID.get(cardId);
  const st = s.srs[cardId] ?? newCardState(cardId, now);
  if (!card) return s;
  const { next, retrievability } = review(st, rating, now);
  const ratingNum = { again: 1, hard: 2, good: 3, easy: 4 }[rating];
  return touch(
    {
      ...s,
      srs: { ...s.srs, [cardId]: next },
      reviewLog: [...s.reviewLog, { cardId, objectiveId: card.objectiveId, rating: ratingNum, at: now.toISOString(), retrievability }],
    },
    now,
  );
}

export function toggleCardBookmark(s: AppState, cardId: string, now: Date): AppState {
  const st = s.srs[cardId];
  if (!st) return s;
  return touch({ ...s, srs: { ...s.srs, [cardId]: { ...st, bookmarked: !st.bookmarked } } }, now);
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
