import { describe, expect, it } from "vitest";
import { FLASHCARD_BY_ID, QUESTION_BY_ID, QUESTIONS } from "@/lib/content";
import { addCustomCard, deleteCustomCard, introduceCards, reviewCard, toggleCardBookmark, updateCustomCard } from "@/lib/state/actions";
import { CUSTOM_REVIEW_TOPIC, cardDraftFromQuestion, cleanCustomCard, customCardForQuestion, customCardProblems, deckCard, isCustomCardId, type CustomCardInput } from "@/lib/state/cards";
import { dueCardIds, flashcardRetention, masteryAll } from "@/lib/state/derived";
import { initialState } from "@/lib/state/initial";
import { CUSTOM_CARD_LIMITS, SCHEMA_VERSION, type AppState } from "@/lib/state/types";
import { exportState, importState, ImportError, parseStoredState } from "@/lib/storage/migrate";

const t0 = new Date("2027-01-04T15:00:00Z");
const at = (min: number) => new Date(t0.getTime() + min * 60_000);
const days = (n: number) => at(n * 24 * 60);

const card = { front: "Which port does SSH use?", back: "TCP 22", note: "Secure Shell", objectiveId: "4.5" };

function withCard(s: AppState = initialState(t0), input: CustomCardInput = card, now = t0) {
  const r = addCustomCard(s, input, now);
  if (!r.cardId) throw new Error("card not added");
  return { state: r.state, id: r.cardId };
}

describe("writing a card of your own", () => {
  it("adds the card to the deck, due at once", () => {
    const { state, id } = withCard();
    expect(isCustomCardId(id)).toBe(true);
    expect(state.customCards).toEqual([{ id, ...card, questionId: null, createdAt: t0.toISOString(), updatedAt: t0.toISOString() }]);
    expect(state.srs[id]).toMatchObject({ cardId: id, reps: 0 });
    expect(dueCardIds(state, t0)).toEqual([id]);
    expect(deckCard(state, id)).toEqual({ id, front: card.front, back: card.back, note: card.note, kind: "custom", objectiveId: "4.5", custom: true, questionId: null });
  });

  it("trims the text and drops a topic or question that does not exist", () => {
    expect(cleanCustomCard({ front: "  a  ", back: "\nb\n", note: "  ", objectiveId: "9.9", questionId: "q-none" })).toEqual({ front: "a", back: "b", note: "", objectiveId: null, questionId: null });
    expect(cleanCustomCard({ front: "a", back: "b", objectiveId: "0.1" }).objectiveId).toBe("0.1");
    const { state, id } = withCard(undefined, { front: " A ", back: " B ", note: "", objectiveId: "nope" });
    expect(state.customCards[0]).toMatchObject({ front: "A", back: "B", note: "", objectiveId: null });
    expect(deckCard(state, id)!.note).toBeUndefined();
  });

  it("says what stops a card being saved, and saves nothing", () => {
    expect(customCardProblems(card)).toEqual([]);
    expect(customCardProblems({ front: "  ", back: "" })).toEqual(["Write the question for the front of the card.", "Write the answer for the back of the card."]);
    const long = "x".repeat(CUSTOM_CARD_LIMITS.front + 1);
    expect(customCardProblems({ front: long, back: long, note: "y".repeat(CUSTOM_CARD_LIMITS.note + 5) })).toEqual([
      `The front is ${CUSTOM_CARD_LIMITS.front + 1} characters; the limit is ${CUSTOM_CARD_LIMITS.front}.`,
      `The back is ${CUSTOM_CARD_LIMITS.back + 1} characters; the limit is ${CUSTOM_CARD_LIMITS.back}.`,
      `The note is ${CUSTOM_CARD_LIMITS.note + 5} characters; the limit is ${CUSTOM_CARD_LIMITS.note}.`,
    ]);
    // Text at the limit is accepted; spaces around it do not count.
    expect(customCardProblems({ front: ` ${"x".repeat(CUSTOM_CARD_LIMITS.front)} `, back: "b" })).toEqual([]);
    const s = initialState(t0);
    expect(addCustomCard(s, { front: "", back: "b" }, t0)).toEqual({ state: s, cardId: null });
    expect(addCustomCard(s, { front: long, back: "b" }, t0).state).toBe(s);
  });

  it("gives every card its own id, even when two are written in the same instant", () => {
    const a = withCard();
    const b = withCard(a.state, { ...card, front: "Second" });
    const c = withCard(deleteCustomCard(b.state, a.id, t0), { ...card, front: "Third" });
    expect(new Set([a.id, b.id, c.id]).size).toBe(3);
    expect(c.state.customCards.map((x) => x.front)).toEqual(["Second", "Third"]);
    expect(Object.keys(c.state.srs).sort()).toEqual([b.id, c.id].sort());
  });

  it("edits the text and topic, and keeps the schedule and the question it came from", () => {
    const q = QUESTIONS.find((x) => x.pool === "practice")!;
    const { state: made, id } = withCard(undefined, cardDraftFromQuestion(q));
    let state = made;
    state = reviewCard(state, id, "good", at(5));
    const schedule = state.srs[id];
    state = updateCustomCard(state, id, { front: "New front", back: "New back", note: "", objectiveId: null, questionId: "q-1-1-001" }, at(9));
    expect(state.customCards[0]).toMatchObject({ id, front: "New front", back: "New back", note: "", objectiveId: null, questionId: q.id, createdAt: t0.toISOString(), updatedAt: at(9).toISOString() });
    expect(state.srs[id]).toBe(schedule);
    // Text that cannot be saved, or a card that does not exist, changes nothing.
    expect(updateCustomCard(state, id, { front: "", back: "x" }, at(10))).toBe(state);
    expect(updateCustomCard(state, "cc-none", { front: "a", back: "b" }, at(10))).toBe(state);
  });

  it("deletes the card and its schedule, and keeps the reviews already logged", () => {
    const { state: made, id } = withCard();
    let state = made;
    state = reviewCard(state, id, "good", at(5));
    state = deleteCustomCard(state, id, at(6));
    expect(state.customCards).toEqual([]);
    expect(state.srs[id]).toBeUndefined();
    expect(state.reviewLog).toHaveLength(1);
    expect(deckCard(state, id)).toBeUndefined();
    expect(dueCardIds(state, days(30))).toEqual([]);
    expect(deleteCustomCard(state, id, at(7))).toBe(state);
    // A deleted card cannot be reviewed or brought back by id.
    expect(reviewCard(state, id, "good", at(8))).toBe(state);
    expect(introduceCards(state, [id], at(8))).toBe(state);
  });
});

describe("a card made from a question", () => {
  it("drafts the stem, the correct answer and the explanation", () => {
    const q = QUESTIONS.find((x) => x.type === "single" && !x.exhibit && x.pool === "practice")!;
    const d = cardDraftFromQuestion(q);
    expect(d).toMatchObject({ front: q.stem, back: q.choices.find((c) => c.id === q.correct[0])!.text, note: q.explanation, objectiveId: q.objectiveId, questionId: q.id, needsRewrite: false });
    expect(customCardProblems(d)).toEqual([]);
  });

  it("puts every correct answer of a multiple-response question on the back", () => {
    const q = QUESTIONS.find((x) => x.correct.length > 1)!;
    const back = cardDraftFromQuestion(q).back;
    for (const c of q.choices) expect(back.includes(c.text)).toBe(q.correct.includes(c.id));
  });

  it("flags a question whose stem needs its exhibit", () => {
    const q = QUESTIONS.find((x) => x.exhibit)!;
    expect(cardDraftFromQuestion(q).needsRewrite).toBe(true);
  });

  it("drafts a card that can be saved for every question in the app", () => {
    for (const q of QUESTIONS) {
      const d = cardDraftFromQuestion(q);
      expect(customCardProblems(d), q.id).toEqual([]);
      expect(d.back.length, q.id).toBeGreaterThan(0);
    }
  });

  it("keeps one card per question", () => {
    const q = QUESTION_BY_ID.get("q-1-1-001")!;
    const first = withCard(undefined, cardDraftFromQuestion(q));
    expect(customCardForQuestion(first.state, q.id)!.id).toBe(first.id);
    const again = addCustomCard(first.state, { ...cardDraftFromQuestion(q), front: "Another wording" }, at(3));
    expect(again).toEqual({ state: first.state, cardId: first.id });
    // Once the card is deleted the question can have a new one.
    const gone = deleteCustomCard(first.state, first.id, at(4));
    expect(customCardForQuestion(gone, q.id)).toBeUndefined();
    expect(addCustomCard(gone, cardDraftFromQuestion(q), at(5)).state.customCards).toHaveLength(1);
  });
});

describe("reviewing a card of your own", () => {
  it("schedules it like any card and logs the review under its own topic", () => {
    const { state: made, id } = withCard();
    let state = made;
    state = reviewCard(state, id, "good", at(1));
    expect(state.srs[id].reps).toBe(1);
    expect(new Date(state.srs[id].due).getTime()).toBeGreaterThan(at(1).getTime());
    expect(state.reviewLog).toEqual([{ cardId: id, objectiveId: CUSTOM_REVIEW_TOPIC, rating: 3, at: at(1).toISOString(), retrievability: null }]);
    expect(dueCardIds(state, at(2))).toEqual([]);
    expect(dueCardIds(state, days(60))).toEqual([id]);
    state = toggleCardBookmark(state, id, at(3));
    expect(state.srs[id].bookmarked).toBe(true);
  });

  it("never moves an objective's mastery, whatever topic the card is filed under", () => {
    const before = initialState(t0);
    const { state: made, id } = withCard(before, { ...card, objectiveId: "1.1" });
    let state = made;
    for (let i = 1; i <= 6; i++) state = reviewCard(state, id, "easy", days(i * 3));
    expect(masteryAll(state, days(20))).toEqual(masteryAll(before, days(20)));
    // The same reviews on a written card of that objective do move it.
    let written = introduceCards(before, ["fc-1-1-001"], t0);
    for (let i = 1; i <= 6; i++) written = reviewCard(written, "fc-1-1-001", "easy", days(i * 3));
    expect(written.reviewLog[0].objectiveId).toBe(FLASHCARD_BY_ID.get("fc-1-1-001")!.objectiveId);
    expect(masteryAll(written, days(20))).not.toEqual(masteryAll(before, days(20)));
  });

  it("is left out of the readiness benchmark for flashcard recall, which says how many reviews it left out", () => {
    const { state: made, id } = withCard();
    let state = made;
    state = introduceCards(state, ["fc-1-1-001", "fc-1-1-002"], t0);
    // First reviews have no predicted recall, so they are not counted for either kind.
    for (const c of [id, "fc-1-1-001", "fc-1-1-002"]) state = reviewCard(state, c, "good", at(1));
    expect(flashcardRetention(state, at(2))).toEqual({ n: 0, recall: null, own: 0 });
    state = reviewCard(state, id, "again", days(5));
    state = reviewCard(state, id, "again", days(6));
    state = reviewCard(state, "fc-1-1-001", "good", days(5));
    state = reviewCard(state, "fc-1-1-002", "again", days(5));
    expect(flashcardRetention(state, days(7))).toEqual({ n: 2, recall: 0.5, own: 2 });
    // Reviews older than 30 days drop out.
    expect(flashcardRetention(state, days(40))).toEqual({ n: 0, recall: null, own: 0 });
  });

  it("skips a schedule whose card no longer exists instead of blocking the due queue", () => {
    const { state, id } = withCard();
    const orphan: AppState = { ...state, customCards: [] };
    expect(dueCardIds(orphan, at(1))).toEqual([]);
    expect(dueCardIds(introduceCards(orphan, ["fc-1-1-001"], t0), at(1))).toEqual(["fc-1-1-001"]);
    expect(dueCardIds(state, at(1))).toEqual([id]);
  });
});

describe("saved progress", () => {
  it("is at the version that holds the learner's own cards", () => {
    expect(SCHEMA_VERSION).toBeGreaterThanOrEqual(6);
    expect(initialState(t0).customCards).toEqual([]);
  });

  it("migrates a version 5 progress file by adding an empty list of own cards", () => {
    const s = reviewCard(introduceCards(initialState(t0), ["fc-1-1-001"], t0), "fc-1-1-001", "good", at(1));
    const v5 = JSON.parse(JSON.stringify({ ...s, schemaVersion: 5 })) as Record<string, unknown>;
    delete v5.customCards;
    const back = parseStoredState(v5);
    expect(back.schemaVersion).toBe(SCHEMA_VERSION);
    expect(back.customCards).toEqual([]);
    expect(back.srs).toEqual(s.srs);
    expect(back.reviewLog).toEqual(s.reviewLog);
  });

  it("round-trips own cards, their schedules and their reviews through export and import", () => {
    const { state: made, id } = withCard(undefined, cardDraftFromQuestion(QUESTION_BY_ID.get("q-1-1-001")!));
    let state = made;
    state = withCard(state, { front: "Line one\nline two", back: "Ünïcode ✓", note: "" }, at(1)).state;
    state = reviewCard(state, id, "hard", at(2));
    const back = importState(exportState(state, at(3)));
    expect(back.customCards).toEqual(state.customCards);
    expect(back.srs).toEqual(state.srs);
    expect(back.reviewLog).toEqual(state.reviewLog);
  });

  it("rejects a file whose own cards are malformed", () => {
    const { state } = withCard();
    const bad = (change: Record<string, unknown>) => JSON.stringify({ ...state, customCards: [{ ...state.customCards[0], ...change }] });
    expect(() => importState(bad({ id: "fc-1-1-001" }))).toThrow(ImportError);
    expect(() => importState(bad({ front: "" }))).toThrow(ImportError);
    expect(() => importState(bad({ back: "x".repeat(CUSTOM_CARD_LIMITS.back + 1) }))).toThrow(ImportError);
  });
});
