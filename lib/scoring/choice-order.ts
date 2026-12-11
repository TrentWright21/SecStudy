/**
 * Display order for a question's answer choices.
 *
 * Content files usually list the correct answer first, so choices must never be
 * shown in file order. The order is a deterministic shuffle seeded by the
 * question id and a salt (the number of earlier attempts at the question): it
 * is stable while a question is on screen and changes from one attempt to the next.
 * Pure: no Math.random, so server and client render the same order.
 */
function hash(text: string): number {
  // FNV-1a, 32-bit.
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A permutation of 0..count-1 for this question and salt. */
export function choiceOrder(questionId: string, count: number, salt: number | string = 0): number[] {
  if (!Number.isInteger(count) || count < 0) throw new RangeError("count must be a non-negative integer");
  const rand = mulberry32(hash(`${questionId}#${salt}`));
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** The choices in display order. */
export function orderChoices<T>(questionId: string, choices: readonly T[], salt: number | string = 0): T[] {
  return choiceOrder(questionId, choices.length, salt).map((i) => choices[i]);
}
