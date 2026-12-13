import { expect, test, type Page } from "@playwright/test";
import { FLASHCARDS, QUESTION_BY_ID } from "../../lib/content";
import { introduceCards, recordAttempt } from "../../lib/state/actions";
import { diagnosticQuestionIds } from "../../lib/state/derived";
import { readState, sitForm, writeState } from "../helpers/seed";
import { answerAll, block, onboard } from "../helpers/session-page";

/** Answer the diagnostic question on screen by the text of its choices, optionally marking a confidence level first. */
async function answerDiagnostic(page: Page, how: "right" | "wrong", confidence?: "low" | "medium" | "high") {
  const el = page.getByTestId("question");
  const q = QUESTION_BY_ID.get((await el.getAttribute("data-question-id"))!)!;
  const role = q.type === "single" ? "radio" : "checkbox";
  const wanted = how === "right" ? q.choices.filter((c) => q.correct.includes(c.id)) : [q.choices.find((c) => !q.correct.includes(c.id))!];
  for (const c of wanted) await el.getByRole(role).filter({ has: page.getByText(c.text, { exact: true }) }).click();
  if (confidence) await el.getByRole("group", { name: "Confidence" }).getByRole("button", { name: confidence }).click();
  await el.getByRole("button", { name: "Save answer" }).click();
  return q;
}

test("Day 1: the orientation states the verified exam facts, the diagnostic ends on its result, and the confidence check compares marks with answers", async ({ page }) => {
  await onboard(page);
  await page.goto("/today?day=1");
  await page.getByTestId("start-session").click();

  // Block 1: the orientation, built from the blueprint and the plan, with its sources.
  const intro = page.getByTestId("orientation");
  await expect(intro).toContainText("CompTIA Security+ V8, code SY0-801");
  await expect(intro).toContainText("At most 90: multiple-choice and performance-based");
  await expect(intro).toContainText("750 on a scale of 100 to 900");
  await expect(intro).toContainText("4.0 Security Operations");
  await expect(intro).toContainText("it never shows a chance of passing");
  await expect(intro).toContainText("Days 52, 55 and 58 are full mock exams");
  await expect(intro).toContainText("Day 3 is a refresher on networking foundations. It is not an exam objective");
  await expect(intro).not.toContainText("Not written yet");
  await expect(intro.getByRole("link", { name: "What Is a Performance-Based Question?" })).toHaveAttribute("href", /comptia\.org/);
  await expect(page.getByText("This lesson has not been written yet")).toHaveCount(0);
  await page.getByRole("button", { name: "Start the diagnostic" }).click();

  // Block 2: 25 questions with no feedback. Two answers are marked high confidence (one right, one wrong) and one low and wrong.
  await expect(page.getByRole("progressbar", { name: "Question progress" })).toHaveAttribute("aria-valuemax", "25");
  await answerDiagnostic(page, "right", "high");
  const sureButWrong = await answerDiagnostic(page, "wrong", "high");
  await answerDiagnostic(page, "wrong", "low");
  for (let i = 3; i < 25; i++) await answerDiagnostic(page, "right");

  // The result is shown and the session stays on the block until the learner continues.
  await expect(page.getByTestId("set-summary")).toContainText("23 of 25 fully correct");
  await expect(page.getByRole("heading", { name: "Diagnostic assessment, part 1" })).toBeVisible();
  await page.getByTestId("next-block").click();

  // Block 3: confidence against results, from today's answers.
  const check = page.getByTestId("confidence-check");
  await expect(check).toContainText("Today: 23 of 25 diagnostic answers fully correct. You marked your confidence on 3 of them.");
  await expect(page.getByTestId("confidence-high")).toContainText("1 of 2 correct");
  await expect(page.getByTestId("confidence-medium")).toContainText("not used");
  await expect(page.getByTestId("confidence-low")).toContainText("0 of 1 correct");
  await expect(check).toContainText("Sure, and wrong (1)");
  const row = page.getByTestId(`answer-${sureButWrong.id}`);
  await row.getByRole("button", { name: "Review" }).click();
  await expect(row.getByTestId("exam-question")).toContainText(sureButWrong.explanation);
  await page.getByLabel(/What felt familiar today/).fill("Control types felt familiar.");
  await page.getByTestId("complete-block").click();
  await page.getByTestId("finish-session").click();
  await page.goto("/notes");
  await expect(page.getByText("Day 1 reflection")).toBeVisible();
});

test("Day 2: the closing block shows the diagnostic's results by domain and objective and lets every answer be reviewed", async ({ page }) => {
  await onboard(page);
  // Both halves answered: every fifth question wrong.
  let state = await readState(page);
  const ids = [...diagnosticQuestionIds(1), ...diagnosticQuestionIds(2)];
  const start = Date.now() - 3 * 3600_000;
  ids.forEach((id, i) => {
    const q = QUESTION_BY_ID.get(id)!;
    const wrong = q.choices.find((c) => !q.correct.includes(c.id))!.id;
    state = recordAttempt(state, { questionId: id, selected: i % 5 === 0 ? [wrong] : q.correct, context: "diagnostic", ms: 30_000, confidence: null }, new Date(start + i * 30_000)).state;
  });
  await writeState(page, state);

  await page.goto("/today?day=2");
  await page.getByTestId("start-session").click();
  await block(page, 2).click();
  await expect(page.getByRole("heading", { name: "Review diagnostic results and initial mastery estimates" })).toBeVisible();
  const review = page.getByTestId("diagnostic-review");
  await expect(review).toContainText("All 50 diagnostic questions answered.");
  await expect(page.getByTestId("diagnostic-score")).toHaveText("40 of 50 fully correct (80%)");
  await expect(review).toContainText("5.0 Security Program Management and Oversight");
  await expect(page.getByTestId("diagnostic-objective-1.1")).toContainText("from Day 4");
  await expect(review.locator('[data-testid^="diagnostic-objective-"]')).toHaveCount(27);

  // The missed answers are listed first; each opens with the key and the explanation.
  await expect(page.getByTestId("answer-list").locator('[data-testid^="answer-"]')).toHaveCount(10);
  const first = QUESTION_BY_ID.get(ids[0])!;
  const row = page.getByTestId(`answer-${first.id}`);
  await row.getByRole("button", { name: "Review" }).click();
  await expect(row.getByTestId("exam-question")).toContainText(first.explanation);
  await review.getByRole("button", { name: "All (50)" }).click();
  await expect(page.getByTestId("answer-list").locator('[data-testid^="answer-"]')).toHaveCount(50);
  // The plain list of missed question ids is not shown here.
  await expect(page.getByText("Missed today")).toHaveCount(0);
});

/** Mock exam 1 has 7 questions on 2.5, 5 on 4.1 and 4 on 3.2: these misses make them its three weakest objectives, in that order. */
const misses = (o: string, nth: number) => (o === "2.5" && nth < 5) || (o === "4.1" && nth < 3) || (o === "3.2" && nth < 2) || (o === "1.3" && nth < 1);

test("the closing blocks of Days 52, 59 and 60 show the remediation plan, the flashcard sprint, the exam-day checklist and the readiness benchmarks", async ({ page }) => {
  await onboard(page);
  // A submitted mock exam 1, and the flashcards of Domains 1 and 5 in the deck since five days ago.
  let state = sitForm(await readState(page), "mock-1", misses, new Date(Date.now() - 26 * 3600_000), 84);
  const deck = FLASHCARDS.filter((f) => f.objectiveId.startsWith("1.") || f.objectiveId.startsWith("5."));
  state = introduceCards(state, deck.map((f) => f.id), new Date(Date.now() - 5 * 86_400_000));
  const sprintCards = (cards: typeof FLASHCARDS) => cards.filter((f) => f.kind === "acronym" || f.kind === "port" || f.kind === "formula").length;
  await writeState(page, state);

  // Day 52: the closing block reads the day's exam and names the three objectives Day 53 drills.
  await page.goto("/today?day=52");
  await page.getByTestId("start-session").click();
  await block(page, 2).click();
  const plan = page.getByTestId("exam-plan");
  await expect(plan).toContainText("79 of 90 questions fully correct (88%)");
  await expect(plan).toContainText("Day 53 drills these three objectives with 16 practice questions.");
  await expect(plan.locator('[data-testid^="plan-target-"]')).toHaveCount(3);
  await expect(page.getByTestId("plan-target-2.5")).toContainText("Missed 5 of 7 on the exam.");
  await expect(page.getByTestId("plan-target-2.5").getByRole("link").first()).toHaveAttribute("href", /\/modules\/les-2-5-/);
  await expect(page.getByText("Missed today")).toHaveCount(0);
  // Finish the day: the exam was already submitted, so its block can be continued past.
  await block(page, 1).click();
  await page.getByTestId("complete-block").click();
  await page.getByTestId("complete-block").click();
  await page.getByTestId("finish-session").click();
  await expect(page.getByTestId("finish-session")).toHaveCount(0);

  // Day 59: the flashcard block serves acronym, port and formula cards from the deck.
  await page.goto("/today?day=59");
  await page.getByTestId("start-session").click();
  const inDeck = sprintCards(deck);
  await expect(page.getByTestId("sprint-scope")).toContainText(`of the ${inDeck} acronym, port and formula cards in your deck`);
  await expect(page.getByTestId("sprint-scope")).toContainText(`${sprintCards(FLASHCARDS) - inDeck} more such cards belong to lessons you have not finished`);
  await expect(page.getByTestId("flashcard")).toContainText(/acronym|port|formula/);
  // The closing block is the checklist, with the pacing record of the sitting.
  await block(page, 3).click();
  const examDay = page.getByTestId("exam-day");
  await expect(examDay).toContainText("You have 90 minutes for at most 90 questions");
  await expect(examDay).toContainText("none of it is a CompTIA rule");
  await expect(page.getByTestId("pace-mock-1")).toContainText("79 of 90 correct · 84 of 90 minutes used");
  // Finish the day. Mock exam 3 was not sat, so the drill says so and reads the latest sitting there is: twelve questions.
  await block(page, 1).click();
  await page.getByTestId("complete-block").click();
  await expect(page.getByTestId("drill-plan")).toContainText("You have not submitted mock exam 3, so these come from mock exam 1");
  await expect(page.getByRole("progressbar", { name: "Question progress" })).toHaveAttribute("aria-valuemax", "12");
  expect(await answerAll(page)).toBe(12);
  await page.getByTestId("next-block").click();
  await expect(examDay).toBeVisible();
  await page.getByTestId("complete-block").click();
  await page.getByTestId("finish-session").click();
  await expect(page.getByTestId("finish-session")).toHaveCount(0);

  // Day 60: the closing block is the readiness benchmarks, with the mock exam counted.
  await page.goto("/today?day=60");
  await page.getByTestId("start-session").click();
  await block(page, 3).click();
  const readiness = page.getByTestId("readiness-review");
  await expect(readiness.getByTestId("readiness-benchmarks").getByRole("listitem")).toHaveCount(6);
  await expect(readiness).toContainText("First sittings only, newest first: 88% (79 of 90). 1 reached 85%. At least 2 sittings are needed.");
  await expect(readiness).toContainText("this app shows no predicted score and no chance of passing");
});
