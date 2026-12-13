import { expect, test } from "@playwright/test";
import { CURRICULUM, FLASHCARDS, LESSON_BY_ID, QUESTION_BY_ID } from "../../lib/content";
import { completeSession, introduceCards, recordAttempt, reviewCard, startSession } from "../../lib/state/actions";
import { dailyReviewFor } from "../../lib/state/derived";
import type { AppState } from "../../lib/state/types";
import { readState, writeState } from "../helpers/seed";
import { block, choose, onboard } from "../helpers/session-page";

const DAY = 86_400_000;
const plan = (n: number) => CURRICULUM.find((d) => d.day === n)!;

/**
 * Days 1 to 7 studied on the seven evenings before today. One Day 3 question is missed, and all but one of
 * Day 6's check (objective 1.2) is wrong, so 1.2 is weak. `dueCards` cards were reviewed a week ago and are due.
 */
function sevenDays(base: AppState, dueCards: number): AppState {
  let s = base;
  for (let n = 1; n <= 7; n++) {
    const start = new Date(Date.now() - (8 - n) * DAY - 2 * 3_600_000);
    s = startSession(s, n, start);
    const checks = plan(n).lessonIds.flatMap((id) => LESSON_BY_ID.get(id)!.checks.map((c) => c.questionId));
    checks.forEach((id, i) => {
      const q = QUESTION_BY_ID.get(id)!;
      const right = n === 3 ? i !== 1 : n === 6 ? i === 0 : true;
      const wrong = q.choices.find((c) => !q.correct.includes(c.id))!.id;
      s = recordAttempt(s, { questionId: id, selected: right ? q.correct : [wrong], context: "session", ms: 30_000 }, new Date(start.getTime() + (20 + i) * 60_000)).state;
    });
    s = completeSession(s, new Date(start.getTime() + 55 * 60_000));
  }
  const cards = FLASHCARDS.filter((f) => plan(4).lessonIds.includes(f.lessonId))
    .slice(0, dueCards)
    .map((f) => f.id);
  s = introduceCards(s, cards, new Date(Date.now() - 8 * DAY));
  for (const id of cards) s = reviewCard(s, id, "good", new Date(Date.now() - 7 * DAY));
  return s;
}

test("Day 8's review block serves the due flashcards, then questions on a weak topic, the plan's topic and a missed prerequisite, each with its reason", async ({ page }) => {
  await onboard(page);
  const seeded = sevenDays(await readState(page), 3);
  await writeState(page, seeded);
  // What the rule gives for this record, worked out here by the same function the page uses.
  const expected = dailyReviewFor(seeded, plan(8), new Date())!;
  expect(expected.picks.map((p) => [p.objectiveId, p.why])).toEqual([["1.2", "weak"], ["1.1", "planned"], ["0.1", "prerequisite"]]);
  expect(expected.questionIds).toHaveLength(5);

  await page.goto("/today?day=8");
  await page.getByTestId("start-session").click();

  // Flashcards first; the questions are announced but not shown yet.
  await expect(page.getByRole("heading", { name: "1. Flashcards that are due" })).toBeVisible();
  await expect(page.getByTestId("review-next")).toContainText("Then: 5 review questions on 1.2 and 1.1.");
  await expect(page.getByTestId("daily-review")).toHaveCount(0);
  for (let i = 0; i < 3; i++) {
    await page.getByRole("button", { name: "Show answer" }).click();
    await page.getByRole("button", { name: /^Good/ }).click();
  }
  await expect(page.getByText("Done: 3 reviews recorded.")).toBeVisible();

  // Then the questions, with the reason for each topic.
  const review = page.getByTestId("daily-review");
  await expect(review.getByRole("heading", { name: "2. Review questions on earlier topics" })).toBeVisible();
  await expect(review.locator('[data-testid^="review-pick-"]')).toHaveCount(3);
  const weak = page.getByTestId("review-pick-1.2");
  await expect(weak).toContainText("Weak");
  await expect(weak).toContainText(/Mastery score \d+% from 6 different questions, which is Learning: below Proficient\. Last practised 2 days ago\. 2 questions here\./);
  const planned = page.getByTestId("review-pick-1.1");
  await expect(planned).toContainText("On today's plan");
  await expect(planned).toContainText("Day 8's plan comes back to it. First taught on Day 4, 4 days ago. 2 questions here.");
  const prerequisite = page.getByTestId("review-pick-0.1");
  await expect(prerequisite).toContainText("Prerequisite: Networking foundations");
  await expect(prerequisite).toContainText("You missed this question from Day 3 the last time you answered it. It is prerequisite material and counts toward no score. 1 question here.");
  for (const p of expected.picks) await expect(page.getByTestId(`review-pick-${p.objectiveId}`)).toContainText(p.reason);

  // The questions come in the rule's order: the two topics in turn, the prerequisite question last.
  await expect(page.getByRole("progressbar", { name: "Question progress" })).toHaveAttribute("aria-valuemax", "5");
  for (let i = 0; i < 5; i++) {
    await expect(page.getByTestId("question")).toHaveAttribute("data-question-id", expected.questionIds[i]);
    await choose(page, "right");
    await page.getByRole("button", { name: "Check answer" }).click();
    // Exact, because the block's skip button also has "finish" in its name.
    await page.getByRole("button", { name: i === 4 ? "Finish" : "Next question", exact: true }).click();
  }

  // The result stays on screen by topic, the block is complete, and the way on is the Continue button.
  const summary = page.getByTestId("set-summary");
  await expect(summary).toContainText("5 of 5 fully correct");
  await expect(summary).toContainText(/1\.2 .+2 of 2 fully correct/);
  await expect(summary).toContainText(/Prerequisite.+1 of 1 fully correct/);
  await expect(block(page, 1)).toHaveAttribute("data-done", "true");
  await expect(page.getByTestId("complete-block")).toHaveCount(0);
  await page.getByTestId("next-block").click();
  await expect(block(page, 2)).toHaveAttribute("aria-current", "step");

  // The five answers are in the record, and the prerequisite question no longer comes back.
  const after = await readState(page);
  const given = after.attempts.slice(-5);
  expect(given.map((a) => a.questionId)).toEqual(expected.questionIds);
  expect(given.every((a) => a.correct && a.context === "session")).toBe(true);
  expect(dailyReviewFor(completeSession(after, new Date()), plan(9), new Date(Date.now() + DAY))!.picks.some((p) => p.why === "prerequisite")).toBe(false);
});

test("with no card due the questions come at once; the cards can be left for later; the questions can be skipped", async ({ page }) => {
  await onboard(page);
  const base = await readState(page);

  // No card is due: the questions are there from the start.
  await writeState(page, sevenDays(base, 0));
  await page.goto("/today?day=8");
  await page.getByTestId("start-session").click();
  await expect(page.getByText("No flashcards are due right now.")).toBeVisible();
  await expect(page.getByTestId("daily-review")).toBeVisible();
  await expect(page.getByTestId("review-next")).toHaveCount(0);
  // Skipping them finishes the block and moves on, as marking any block complete does.
  await page.getByRole("button", { name: "Skip these questions and finish the block" }).click();
  await expect(block(page, 1)).toHaveAttribute("data-done", "true");
  await expect(block(page, 2)).toHaveAttribute("aria-current", "step");

  // Cards are due, and the learner leaves them: the questions come up, the cards stay due.
  await writeState(page, sevenDays(base, 2));
  await page.goto("/today?day=8");
  await page.getByTestId("start-session").click();
  await expect(page.getByRole("button", { name: "Show answer" })).toBeVisible();
  await page.getByTestId("skip-cards").click();
  await expect(page.getByTestId("cards-skipped")).toContainText("Left for later. The cards stay due");
  await expect(page.getByRole("button", { name: "Show answer" })).toHaveCount(0);
  await expect(page.getByTestId("daily-review")).toBeVisible();
  await expect(page.getByTestId("question")).toBeVisible();
  await page.goto("/flashcards");
  await expect(page.getByRole("button", { name: "Review 2 due" })).toBeVisible();
});

test("a day with nothing to review yet shows the flashcards alone", async ({ page }) => {
  await onboard(page);
  // Days 1 to 3 done with nothing missed: Day 4 has no earlier exam topic and no missed prerequisite question.
  let s = await readState(page);
  for (let n = 1; n <= 3; n++) {
    const start = new Date(Date.now() - (4 - n) * DAY - 2 * 3_600_000);
    s = startSession(s, n, start);
    for (const id of plan(n).lessonIds.flatMap((x) => LESSON_BY_ID.get(x)!.checks.map((c) => c.questionId))) {
      s = recordAttempt(s, { questionId: id, selected: QUESTION_BY_ID.get(id)!.correct, context: "session", ms: 30_000 }, new Date(start.getTime() + 20 * 60_000)).state;
    }
    s = completeSession(s, new Date(start.getTime() + 55 * 60_000));
  }
  await writeState(page, s);
  await page.goto("/today?day=4");
  await page.getByTestId("start-session").click();
  await expect(page.getByText("No flashcards are due right now.")).toBeVisible();
  await expect(page.getByTestId("daily-review")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "1. Flashcards that are due" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Mark block complete" })).toBeVisible();
});
