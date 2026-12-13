/**
 * The Question Bank's quiz builder: which questions match the learner's
 * choices, which of them a quiz draws, and how long a timed quiz allows.
 * Pure functions; the screen is app/(app)/questions/page.tsx.
 *
 * The bank is the practice and lesson-check pools only. The diagnostic pool
 * is kept for the baseline, and the mock pool is reserved for the practice
 * exams so their questions stay unseen.
 */
import { BLUEPRINT, OBJECTIVE_BY_ID, PREREQUISITE_BY_ID, QUESTIONS, isPrerequisite } from "@/lib/content";
import type { Question } from "@/lib/content/schemas";
import type { AppState } from "@/lib/state/types";

export const PRACTICE_BANK: Question[] = QUESTIONS.filter((q) => q.pool === "practice" || q.pool === "lesson-check");
export const inPracticeBank = (q: Pick<Question, "pool">) => q.pool === "practice" || q.pool === "lesson-check";

/** Scope values besides a domain id: every exam domain, the learner's weak objectives, the prerequisite topics. */
export const ALL_SCOPE = "all";
export const WEAK_SCOPE = "weak";
export const PREREQUISITE_SCOPE = "0";

export const DIFFICULTIES = ["foundational", "intermediate", "advanced", "exam"] as const;
export const SHOWS = ["all", "unseen", "missed", "bookmarked"] as const;
export type QuizShow = (typeof SHOWS)[number];

export interface QuizFilter {
  /** "all" (the five exam domains), "weak", a domain id, or "0" for the prerequisite topics. */
  scope: string;
  /** "all" or one objective (or prerequisite topic) inside the scope. */
  objective: string;
  /** "all" or one difficulty. */
  difficulty: string;
  show: QuizShow;
}

export const DEFAULT_FILTER: QuizFilter = { scope: ALL_SCOPE, objective: "all", difficulty: "all", show: "all" };

/** What the filters read from the learner's history. */
export interface QuizHistory {
  /** Each answered question's latest result, from any part of the app. */
  lastCorrect: Map<string, boolean>;
  bookmarked: Set<string>;
  /** Objectives on the Weak Areas list. */
  weak: Set<string>;
}

export function quizHistory(s: Pick<AppState, "attempts" | "bookmarks">, weakObjectiveIds: Iterable<string>): QuizHistory {
  const lastCorrect = new Map<string, boolean>();
  for (const a of s.attempts) lastCorrect.set(a.questionId, a.correct);
  return { lastCorrect, bookmarked: new Set(s.bookmarks.questions), weak: new Set(weakObjectiveIds) };
}

/**
 * The bank questions that match the filter, in bank order. "All domains"
 * means the five exam domains: prerequisite questions are served only under
 * their own scope, so a mixed quiz never holds a question that is on no exam
 * objective.
 */
export function matchingQuestions(f: QuizFilter, h: QuizHistory, bank: Question[] = PRACTICE_BANK): Question[] {
  return bank.filter((q) => {
    const inScope = f.scope === ALL_SCOPE ? !isPrerequisite(q.objectiveId) : f.scope === WEAK_SCOPE ? h.weak.has(q.objectiveId) : q.domain === f.scope;
    if (!inScope) return false;
    if (f.objective !== "all" && q.objectiveId !== f.objective) return false;
    if (f.difficulty !== "all" && q.difficulty !== f.difficulty) return false;
    if (f.show === "unseen") return !h.lastCorrect.has(q.id);
    if (f.show === "missed") return h.lastCorrect.get(q.id) === false;
    if (f.show === "bookmarked") return h.bookmarked.has(q.id);
    return true;
  });
}

/** The objectives (or prerequisite topics) the objective filter offers under a scope. */
export function scopeObjectiveIds(scope: string, h: Pick<QuizHistory, "weak">): string[] {
  if (scope === PREREQUISITE_SCOPE) return [...PREREQUISITE_BY_ID.keys()];
  const ids = BLUEPRINT.objectives.map((o) => o.id);
  if (scope === WEAK_SCOPE) return ids.filter((id) => h.weak.has(id));
  return scope === ALL_SCOPE ? ids : ids.filter((id) => id.startsWith(scope + "."));
}

export const QUIZ_SIZE = { min: 1, max: 90, default: 10 } as const;
export const clampQuizSize = (n: number) => Math.max(QUIZ_SIZE.min, Math.min(QUIZ_SIZE.max, Math.round(Number.isFinite(n) ? n : QUIZ_SIZE.default)));

/** Draw a quiz: `count` of the matching questions (or all of them when there are fewer), in random order. */
export function drawQuiz(matching: Pick<Question, "id">[], count: number, rng: () => number = Math.random): string[] {
  const ids = matching.map((q) => q.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, clampQuizSize(count));
}

export type QuizTimer = "none" | "pace" | "custom";
export const TIMERS: QuizTimer[] = ["none", "pace", "custom"];
export const CUSTOM_MINUTES = { min: 1, max: 180, default: 15 } as const;
export const clampMinutes = (n: number) => Math.max(CUSTOM_MINUTES.min, Math.min(CUSTOM_MINUTES.max, Math.round(Number.isFinite(n) ? n : CUSTOM_MINUTES.default)));

/**
 * The exam's average time per question: its time limit divided by its largest
 * number of questions (both from the official blueprint). The real exam's
 * performance-based questions take longer than this, which leaves less for
 * each multiple-choice question; a quiz at this pace is not a tighter drill
 * than the exam.
 */
export const examPaceMs = () => (BLUEPRINT.durationMinutes * 60_000) / BLUEPRINT.maxQuestions;

/** A quiz's time limit in milliseconds, or null when it is untimed. */
export function quizLimitMs(timer: QuizTimer, questions: number, customMinutes: number = CUSTOM_MINUTES.default): number | null {
  if (timer === "none" || questions <= 0) return null;
  return timer === "pace" ? Math.round(examPaceMs() * questions) : clampMinutes(customMinutes) * 60_000;
}

/**
 * A filter read from a link's query string (?objective=2.5, ?scope=weak,
 * ?show=missed, ?difficulty=exam). Anything that names nothing real is
 * ignored. An objective sets its own domain as the scope.
 */
export function filterFromQuery(get: (key: string) => string | null): QuizFilter {
  const f = { ...DEFAULT_FILTER };
  const scope = get("scope");
  if (scope === WEAK_SCOPE || scope === PREREQUISITE_SCOPE || BLUEPRINT.domains.some((d) => d.id === scope)) f.scope = scope!;
  const objective = get("objective");
  if (objective && OBJECTIVE_BY_ID.has(objective)) {
    f.objective = objective;
    if (f.scope !== WEAK_SCOPE) f.scope = objective.split(".")[0];
  } else if (objective && PREREQUISITE_BY_ID.has(objective)) {
    f.objective = objective;
    f.scope = PREREQUISITE_SCOPE;
  }
  const difficulty = get("difficulty");
  if ((DIFFICULTIES as readonly string[]).includes(difficulty ?? "")) f.difficulty = difficulty!;
  const show = get("show");
  if ((SHOWS as readonly string[]).includes(show ?? "")) f.show = show as QuizShow;
  return f;
}
