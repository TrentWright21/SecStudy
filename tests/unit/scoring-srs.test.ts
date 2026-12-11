import { describe, expect, it } from "vitest";
import { scoreAnswer } from "@/lib/scoring/scoring";
import { newCardState, review, isDue, previewIntervals } from "@/lib/srs/fsrs";

describe("scoreAnswer", () => {
  it("scores single answers", () => {
    expect(scoreAnswer({ type: "single", correct: ["b"] }, ["b"])).toEqual({ correct: true, score: 1 });
    expect(scoreAnswer({ type: "single", correct: ["b"] }, ["a"])).toEqual({ correct: false, score: 0 });
    expect(scoreAnswer({ type: "single", correct: ["b"] }, [])).toEqual({ correct: false, score: 0 });
  });
  it("gives partial credit for multiple response and penalizes wrong picks", () => {
    const q = { type: "multiple" as const, correct: ["a", "b"] };
    expect(scoreAnswer(q, ["a", "b"])).toEqual({ correct: true, score: 1 });
    expect(scoreAnswer(q, ["a"]).score).toBe(0.5);
    expect(scoreAnswer(q, ["a", "c"]).score).toBe(0);
    expect(scoreAnswer(q, ["a", "b", "c", "d"]).score).toBe(0);
    expect(scoreAnswer(q, ["a", "b", "c"])).toEqual({ correct: false, score: 0.5 });
  });
});

describe("FSRS wrapper", () => {
  const now = new Date("2027-01-01T10:00:00Z");
  it("new cards are due immediately", () => {
    expect(isDue(newCardState("x", now), now)).toBe(true);
  });
  it("Good schedules later than Again, Easy later than Good", () => {
    const c = newCardState("x", now);
    const again = new Date(review(c, "again", now).next.due).getTime();
    const good = new Date(review(c, "good", now).next.due).getTime();
    const easy = new Date(review(c, "easy", now).next.due).getTime();
    expect(good).toBeGreaterThan(again);
    expect(easy).toBeGreaterThan(good);
  });
  it("intervals grow with successive Good reviews and state round-trips as JSON", () => {
    let c = newCardState("x", now);
    let t = now;
    const gaps: number[] = [];
    for (let i = 0; i < 5; i++) {
      const r = review(JSON.parse(JSON.stringify(c)), "good", t);
      c = r.next;
      const due = new Date(c.due);
      gaps.push(due.getTime() - t.getTime());
      t = due;
    }
    expect(gaps[4]).toBeGreaterThan(gaps[2]);
    expect(c.reps).toBe(5);
  });
  it("reports retrievability only for previously reviewed cards", () => {
    const c = newCardState("x", now);
    expect(review(c, "good", now).retrievability).toBeNull();
    const after = review(c, "good", now).next;
    const later = new Date(new Date(after.due).getTime());
    expect(review(after, "good", later).retrievability).toBeGreaterThan(0);
  });
  it("previews intervals for every rating", () => {
    const p = previewIntervals(newCardState("x", now), now);
    expect(Object.keys(p)).toEqual(["again", "hard", "good", "easy"]);
  });
});
