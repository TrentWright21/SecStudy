import { describe, expect, it } from "vitest";
import { choiceOrder, orderChoices } from "@/lib/scoring/choice-order";
import { QUESTIONS } from "@/lib/content";

describe("answer choice display order", () => {
  it("returns a permutation and is deterministic for the same question and salt", () => {
    const a = choiceOrder("q-1-1-001", 4);
    expect([...a].sort()).toEqual([0, 1, 2, 3]);
    expect(choiceOrder("q-1-1-001", 4)).toEqual(a);
    expect(orderChoices("q-1-1-001", ["w", "x", "y", "z"]).slice().sort()).toEqual(["w", "x", "y", "z"]);
  });

  it("changes the order between attempts for at least some salts", () => {
    const orders = new Set(Array.from({ length: 8 }, (_, salt) => choiceOrder("q-1-1-001", 4, salt).join("")));
    expect(orders.size).toBeGreaterThan(1);
  });

  it("handles zero and one choice, and rejects invalid counts", () => {
    expect(choiceOrder("q", 0)).toEqual([]);
    expect(choiceOrder("q", 1)).toEqual([0]);
    expect(() => choiceOrder("q", -1)).toThrow(RangeError);
  });

  it("does not leave the correct answer in a predictable position across the question bank", () => {
    const single = QUESTIONS.filter((q) => q.type === "single" && q.choices.length === 4);
    expect(single.length).toBeGreaterThan(100);
    const counts = [0, 0, 0, 0];
    for (const q of single) {
      const shown = orderChoices(q.id, q.choices);
      counts[shown.findIndex((c) => c.id === q.correct[0])]++;
    }
    for (const n of counts) {
      expect(n / single.length).toBeGreaterThan(0.15);
      expect(n / single.length).toBeLessThan(0.35);
    }
  });
});
