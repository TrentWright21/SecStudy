// A card's review dates are the learner's local dates; this file runs in U.S. Central time.
process.env.TZ = "America/Chicago";

import { describe, expect, it } from "vitest";
import { addCustomCard, deleteCustomCard, introduceCards, reviewCard, setCardNote, toggleCardBookmark } from "@/lib/state/actions";
import { cardHistory } from "@/lib/state/cards";
import { initialState } from "@/lib/state/initial";
import { CARD_NOTE_LIMIT, type AppState } from "@/lib/state/types";
import { exportState, importState } from "@/lib/storage/migrate";

const CARD = "fc-1-1-016";
const OTHER = "fc-1-1-017";
const t0 = new Date("2027-01-04T18:00:00Z"); // noon Central on Monday, January 4
const inDeck = (s: AppState = initialState(t0)) => introduceCards(s, [CARD, OTHER], t0);

describe("a personal note on a card", () => {
  it("is saved on a card in the deck, trimmed, and stamps the change", () => {
    const later = new Date("2027-01-04T19:00:00Z");
    const s = setCardNote(inDeck(), CARD, "  Think TMOP: technical, managerial, operational, physical.\n", later);
    expect(s.srs[CARD].note).toBe("Think TMOP: technical, managerial, operational, physical.");
    expect(s.srs[OTHER].note).toBe("");
    expect(s.updatedAt).toBe(later.toISOString());
  });

  it("is not saved on a card that is not in the deck, or on a card that does not exist", () => {
    const s = initialState(t0);
    expect(setCardNote(s, CARD, "note", t0)).toBe(s);
    expect(setCardNote(s, "fc-9-9-999", "note", t0)).toBe(s);
  });

  it("is cut at the limit, and an unchanged note changes nothing", () => {
    const long = setCardNote(inDeck(), CARD, "x".repeat(CARD_NOTE_LIMIT + 50), t0);
    expect(long.srs[CARD].note).toHaveLength(CARD_NOTE_LIMIT);
    const s = setCardNote(inDeck(), CARD, "same", t0);
    expect(setCardNote(s, CARD, " same ", new Date("2027-01-05T18:00:00Z"))).toBe(s);
  });

  it("is removed by saving an empty note", () => {
    const s = setCardNote(setCardNote(inDeck(), CARD, "note", t0), CARD, "   ", t0);
    expect(s.srs[CARD].note).toBe("");
  });

  it("stays through reviews and a bookmark, and through an export and import", () => {
    let s = setCardNote(inDeck(), CARD, "keep me", t0);
    s = reviewCard(s, CARD, "good", new Date("2027-01-04T18:05:00Z"));
    s = reviewCard(s, CARD, "again", new Date("2027-01-06T18:05:00Z"));
    s = toggleCardBookmark(s, CARD, new Date("2027-01-06T18:06:00Z"));
    expect(s.srs[CARD]).toMatchObject({ note: "keep me", bookmarked: true, reps: 2 });
    expect(importState(exportState(s)).srs[CARD].note).toBe("keep me");
  });

  it("can be put on one of the learner's own cards too, apart from the card's own note", () => {
    const added = addCustomCard(initialState(t0), { front: "Front", back: "Back", note: "The card's note" }, t0);
    const s = setCardNote(added.state, added.cardId!, "A second thought", t0);
    expect(s.srs[added.cardId!].note).toBe("A second thought");
    expect(s.customCards[0].note).toBe("The card's note");
  });
});

describe("a card's review history", () => {
  // Monday noon, Monday 8 PM (already Tuesday in UTC), Thursday, and the Thursday a week later.
  const times = ["2027-01-04T18:00:00Z", "2027-01-05T02:00:00Z", "2027-01-07T18:00:00Z", "2027-01-14T18:00:00Z"];
  const ratings = ["good", "again", "hard", "easy"] as const;
  const reviewed = times.reduce((s, t, i) => reviewCard(s, CARD, ratings[i], new Date(t)), reviewCard(inDeck(), OTHER, "good", t0));

  it("lists every review of that card and no other, newest first, by the learner's local date", () => {
    const h = cardHistory(reviewed, CARD);
    expect(h.reviews.map((r) => r.date)).toEqual(["2027-01-14", "2027-01-07", "2027-01-04", "2027-01-04"]);
    expect(h.reviews.map((r) => r.rating)).toEqual(["easy", "hard", "again", "good"]);
    expect(h.again).toBe(1);
    expect(cardHistory(reviewed, OTHER).reviews).toHaveLength(1);
  });

  it("gives the days since the review before, and no figure for the first", () => {
    expect(cardHistory(reviewed, CARD).reviews.map((r) => r.daysSincePrevious)).toEqual([7, 3, 0, null]);
  });

  it("gives the recall predicted before each review, and none for the first review of a new card", () => {
    const [latest, , , first] = cardHistory(reviewed, CARD).reviews;
    expect(first.retrievability).toBeNull();
    expect(latest.retrievability).toBeGreaterThan(0);
    expect(latest.retrievability).toBeLessThanOrEqual(1);
  });

  it("is empty for a card never reviewed", () => {
    expect(cardHistory(inDeck(), CARD)).toEqual({ reviews: [], again: 0 });
    expect(cardHistory(reviewed, "fc-9-9-999")).toEqual({ reviews: [], again: 0 });
  });

  it("covers the learner's own cards, and outlives a deleted one", () => {
    const added = addCustomCard(initialState(t0), { front: "Front", back: "Back" }, t0);
    const id = added.cardId!;
    const s = reviewCard(reviewCard(added.state, id, "again", new Date(times[0])), id, "good", new Date(times[2]));
    expect(cardHistory(s, id).reviews.map((r) => r.rating)).toEqual(["good", "again"]);
    expect(cardHistory(deleteCustomCard(s, id, new Date(times[3])), id).reviews).toHaveLength(2);
  });
});
