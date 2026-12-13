import { describe, expect, it } from "vitest";
import { initialState } from "@/lib/state/initial";
import {
  activeSession,
  completeBlock,
  completeSession,
  completedDays,
  deleteNote,
  introduceCards,
  pauseSession,
  recordAttempt,
  resumeSession,
  reviewCard,
  sessionElapsedMs,
  startSession,
  upsertNote,
} from "@/lib/state/actions";
import { exportState, importState, ImportError, parseStoredState } from "@/lib/storage/migrate";
import { computeMastery } from "@/lib/mastery/mastery";
import { MemoryAdapter } from "@/lib/storage/adapter";
import type { QuestionAttempt } from "@/lib/state/types";

const t0 = new Date("2027-01-04T15:00:00Z");
const at = (min: number) => new Date(t0.getTime() + min * 60_000);

describe("study sessions", () => {
  it("tracks active time across pause and resume, and resumes instead of duplicating", () => {
    let s = startSession(initialState(t0), 4, t0);
    s = pauseSession(s, at(10));
    expect(sessionElapsedMs(activeSession(s)!, at(30))).toBe(10 * 60_000);
    s = startSession(s, 4, at(30)); // resumes
    expect(s.sessions).toHaveLength(1);
    s = completeSession(s, at(35));
    expect(s.sessions[0].activeMs).toBe(15 * 60_000);
    expect(completedDays(s)).toEqual({ 4: "2027-01-04" });
    expect(activeSession(s)).toBeUndefined();
  });

  it("completing a block advances but never past the last block", () => {
    let s = startSession(initialState(t0), 4, t0);
    s = completeBlock(s, 0, t0);
    expect(activeSession(s)!.blockIndex).toBe(1);
    s = completeBlock(s, 0, t0);
    expect(activeSession(s)!.completedBlocks).toEqual([0]);
    for (let i = 0; i < 10; i++) s = completeBlock(s, i, t0);
    expect(activeSession(s)!.blockIndex).toBe(4);
  });

  it("a block can be marked complete without leaving it, so its result stays on screen", () => {
    let s = startSession(initialState(t0), 4, t0);
    s = completeBlock(s, 0, t0, { stay: true });
    expect(activeSession(s)!.completedBlocks).toEqual([0]);
    expect(activeSession(s)!.blockIndex).toBe(0);
  });

  it("resume after pause sets runningSince", () => {
    let s = startSession(initialState(t0), 4, t0);
    s = pauseSession(s, at(1));
    expect(activeSession(s)!.runningSince).toBeNull();
    s = resumeSession(s, at(2));
    expect(activeSession(s)!.runningSince).toBe(at(2).toISOString());
  });
});

describe("attempts, cards and notes", () => {
  it("records attempts with first-attempt tracking", () => {
    let s = initialState(t0);
    const a = recordAttempt(s, { questionId: "q-1-1-001", selected: ["z"], context: "lesson", ms: 1000 }, t0);
    s = a.state;
    expect(a.attempt.firstAttempt).toBe(true);
    const b = recordAttempt(s, { questionId: "q-1-1-001", selected: ["z"], context: "lesson", ms: 1000 }, at(1));
    expect(b.attempt.firstAttempt).toBe(false);
    expect(() => recordAttempt(s, { questionId: "nope", selected: [], context: "quiz", ms: 0 }, t0)).toThrow();
  });

  it("introduces cards idempotently and logs reviews", () => {
    let s = introduceCards(initialState(t0), ["fc-1-1-001", "fc-unknown"], t0);
    expect(Object.keys(s.srs)).toEqual(["fc-1-1-001"]);
    expect(introduceCards(s, ["fc-1-1-001"], t0)).toBe(s);
    s = reviewCard(s, "fc-1-1-001", "good", at(1));
    expect(s.reviewLog).toHaveLength(1);
    expect(s.reviewLog[0]).toMatchObject({ cardId: "fc-1-1-001", objectiveId: "1.1", rating: 3 });
    expect(s.srs["fc-1-1-001"].reps).toBe(1);
  });

  it("creates, edits and deletes notes", () => {
    let s = upsertNote(initialState(t0), { title: "PKI", body: "chain", tags: ["pki"] }, t0);
    const id = s.notes[0].id;
    s = upsertNote(s, { id, title: "PKI 2", body: "chain of trust", tags: [] }, at(1));
    expect(s.notes).toHaveLength(1);
    expect(s.notes[0]).toMatchObject({ title: "PKI 2", createdAt: t0.toISOString(), updatedAt: at(1).toISOString() });
    s = deleteNote(s, id, at(2));
    expect(s.notes).toHaveLength(0);
  });
});

describe("export, import and migration", () => {
  it("round-trips an export", () => {
    let s = startSession(initialState(t0), 4, t0);
    s = upsertNote(s, { title: "x", body: "y", tags: [] }, t0);
    const back = importState(exportState(s, t0));
    expect(back).toEqual(s);
  });

  it("accepts a bare state document", () => {
    const s = initialState(t0);
    expect(parseStoredState(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it("rejects bad input with readable errors", () => {
    expect(() => importState("not json")).toThrow(ImportError);
    expect(() => importState("{}")).toThrow(/schemaVersion/);
    expect(() => importState(JSON.stringify({ ...initialState(t0), schemaVersion: 99 }))).toThrow(/newer version/);
    expect(() => importState(JSON.stringify({ ...initialState(t0), settings: { minutesPerDay: 1 } }))).toThrow(/validation/);
  });

  it("export never contains API key fields", () => {
    expect(exportState(initialState(t0))).not.toMatch(/api[_-]?key/i);
  });

  it("memory adapter persists and validates", async () => {
    const a = new MemoryAdapter();
    expect(await a.load()).toBeNull();
    const s = initialState(t0);
    await a.save(s);
    expect(await a.load()).toEqual(s);
    await a.clear();
    expect(await a.load()).toBeNull();
  });
});

describe("mastery", () => {
  const attempt = (i: number, correct: boolean, difficulty: QuestionAttempt["difficulty"] = "intermediate", context: QuestionAttempt["context"] = "quiz"): QuestionAttempt => ({
    id: `a${i}`,
    questionId: `q-1-1-${String(i).padStart(3, "0")}`,
    objectiveId: "1.1",
    selected: [],
    correct,
    score: correct ? 1 : 0,
    difficulty,
    firstAttempt: true,
    confidence: null,
    context,
    at: t0.toISOString(),
    ms: 1000,
  });
  const base = { objectiveId: "1.1", cards: [], reviews: [], lessonStarted: false, now: t0 };

  it("reports not-started with no evidence", () => {
    const m = computeMastery({ ...base, attempts: [] });
    expect(m.level).toBe("not-started");
    expect(m.score).toBeNull();
  });

  it("caps high scores without enough evidence", () => {
    const few = computeMastery({ ...base, attempts: [1, 2, 3, 4].map((i) => attempt(i, true)) });
    expect(few.score).toBe(100);
    expect(few.level).toBe("developing");
    const noHard = computeMastery({ ...base, attempts: Array.from({ length: 12 }, (_, i) => attempt(i, true)) });
    expect(noHard.level).toBe("proficient");
    const full = computeMastery({ ...base, attempts: Array.from({ length: 12 }, (_, i) => attempt(i, true, i < 3 ? "exam" : "intermediate")) });
    expect(full.level).toBe("mastered");
  });

  it("weights diagnostic answers weakly and does not count them as evidence", () => {
    const m = computeMastery({ ...base, attempts: [attempt(1, false, "intermediate", "diagnostic")] });
    expect(m.distinctQuestions).toBe(0);
    expect(m.level).toBe("introduced");
  });

  it("flags review-needed when no correct answer for 3+ weeks", () => {
    const m = computeMastery({ ...base, now: new Date(t0.getTime() + 30 * 86_400_000), attempts: Array.from({ length: 8 }, (_, i) => attempt(i, true)) });
    expect(m.level).toBe("review-needed");
  });
});
