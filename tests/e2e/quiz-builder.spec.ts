import { expect, test } from "@playwright/test";
import { QUESTIONS, QUESTION_BY_ID, isPrerequisite } from "../../lib/content";
import { recordAttempt } from "../../lib/state/actions";
import { readState, writeState } from "../helpers/seed";
import { choose, onboard } from "../helpers/session-page";

const bank = QUESTIONS.filter((q) => (q.pool === "practice" || q.pool === "lesson-check") && !isPrerequisite(q.objectiveId));

test("a custom quiz: feedback after each question, every answer in the results, a retry of the misses, and bookmarks", async ({ page }) => {
  await onboard(page);
  await page.goto("/questions");
  const builder = page.getByTestId("quiz-builder");
  const size = page.getByTestId("quiz-size");
  await expect(size).toHaveText(`${bank.length} matching, quiz uses 10`);
  await expect(builder.getByLabel("Topics").locator("option", { hasText: "Your weak topics (none yet)" })).toBeDisabled();

  await builder.getByLabel("Number of questions").fill("3");
  await expect(size).toHaveText(`${bank.length} matching, quiz uses 3`);
  await page.getByTestId("start-quiz").click();
  await expect(page.getByTestId("quiz-terms")).toHaveText("3 questions · feedback after each question · no time limit");
  await expect(page.getByTestId("quiz-clock")).toHaveCount(0);

  // The first question is missed and bookmarked; the other two are answered right.
  const first = await choose(page, "wrong");
  await page.getByTestId("bookmark-question").click();
  await expect(page.getByTestId("bookmark-question")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "Next question" }).click();
  for (const last of [false, true]) {
    await choose(page, "right");
    await page.getByRole("button", { name: "Check answer" }).click();
    await page.getByRole("button", { name: last ? "Finish" : "Next question" }).click();
  }

  // The results list every question; a line opens to the key, the rationales and the explanation.
  const results = page.getByTestId("quiz-results");
  await expect(results).toContainText("2 of 3 fully correct");
  await expect(results.getByTestId("quiz-line")).toHaveCount(3);
  const line = results.getByTestId("quiz-line").first();
  await expect(line).toHaveAttribute("data-verdict", "missed");
  await line.locator("summary").click();
  await expect(line.getByTestId("exam-question")).toHaveAttribute("data-question-id", first.id);
  await expect(line).toContainText(first.explanation);
  await expect(line.getByTestId("make-card")).toBeVisible();
  await expect(line.getByTestId("bookmark-question")).toHaveAttribute("aria-pressed", "true");

  // "Quiz the 1 I missed" serves that question again; answered right, nothing is left to retry.
  await page.getByTestId("retry-missed").click();
  await expect(page.getByTestId("quiz-terms")).toContainText("1 question ·");
  expect((await choose(page, "right")).id).toBe(first.id);
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(results).toContainText("1 of 1 fully correct");
  await expect(page.getByTestId("retry-missed")).toHaveCount(0);
  await page.getByRole("button", { name: "Back to the bank" }).click();

  // The bank now knows three questions as answered, none as missed last time, and one as bookmarked.
  const which = builder.getByLabel("Which questions");
  await which.selectOption("unseen");
  await expect(size).toContainText(`${bank.length - 3} matching`);
  await which.selectOption("missed");
  await expect(size).toHaveText("0 matching, quiz uses 0");
  await expect(page.getByTestId("start-quiz")).toBeDisabled();
  await which.selectOption({ label: "Bookmarked (1)" });
  await expect(size).toHaveText("1 matching, quiz uses 1");
  const list = page.getByRole("list", { name: "Matching questions" });
  await expect(list.getByRole("listitem")).toHaveCount(1);
  await expect(list).toContainText(first.stem.slice(0, 50));
  // Removing the bookmark in the list empties the filter, and the page says how to bookmark.
  await list.getByTestId("bookmark-question").click();
  await expect(size).toHaveText("0 matching, quiz uses 0");
  await expect(page.getByRole("main")).toContainText("You have not bookmarked a question yet.");
});

test("a timed quiz ends when its clock runs out, and questions not answered by then are not saved", async ({ page }) => {
  await page.clock.install();
  await onboard(page);
  await page.goto("/questions");
  const builder = page.getByTestId("quiz-builder");
  const size = page.getByTestId("quiz-size");
  const domain2 = bank.filter((q) => q.domain === "2").length;

  await builder.getByLabel("Topics").selectOption("2");
  await builder.getByLabel("Number of questions").fill("5");
  await builder.getByLabel("Answers shown").selectOption("end");
  await builder.getByLabel("Time limit").selectOption("pace");
  await expect(size).toHaveText(`${domain2} matching, quiz uses 5 in 5:00`);
  await expect(page.getByTestId("timer-note")).toContainText("one minute a question");
  await expect(page.getByTestId("timer-note")).toContainText("The quiz ends when the clock reaches zero.");
  // A limit of one's own choosing.
  await builder.getByLabel("Time limit").selectOption("custom");
  await builder.getByLabel("Minutes").fill("7");
  await expect(size).toHaveText(`${domain2} matching, quiz uses 5 in 7:00`);
  await builder.getByLabel("Time limit").selectOption("pace");

  await page.getByTestId("start-quiz").click();
  await expect(page.getByTestId("quiz-terms")).toHaveText("5 questions · answers shown at the end · 5:00 time limit");
  await expect(page.getByTestId("quiz-clock")).toHaveText(/5:00 left|4:59 left/);

  // Two answers, with no feedback after either, then the clock runs down.
  await choose(page, "right");
  await page.getByRole("button", { name: "Save answer" }).click();
  await expect(page.getByTestId("question")).toContainText("Question 2 of 5");
  await expect(page.getByText(/^Correct\./)).toHaveCount(0);
  await choose(page, "wrong");
  await page.getByRole("button", { name: "Save answer" }).click();
  await expect(page.getByTestId("question")).toContainText("Question 3 of 5");
  await page.clock.fastForward("03:30");
  await expect(page.getByTestId("quiz-clock")).toHaveText(/1:(30|29|28) left/);
  await page.clock.fastForward("01:40");

  const results = page.getByTestId("quiz-results");
  await expect(results).toContainText("1 of 5 fully correct");
  await expect(results).toContainText("5:00 used");
  await expect(page.getByTestId("quiz-timed-out")).toContainText("Time ran out with 3 questions unanswered.");
  await expect(results.getByTestId("quiz-line")).toHaveCount(5);
  await expect(results.locator('[data-testid="quiz-line"][data-verdict="unanswered"]')).toHaveCount(3);
  // An unanswered question does not open: its answer stays unseen.
  await expect(results.locator('[data-testid="quiz-line"][data-verdict="unanswered"] details')).toHaveCount(0);
  await expect(results.locator("details")).toHaveCount(2);
  await page.getByRole("button", { name: "Back to the bank" }).click();

  // Only the two answers given were saved.
  await builder.getByLabel("Which questions").selectOption("unseen");
  await expect(size).toContainText(`${domain2 - 2} matching`);
  const state = await readState(page);
  expect(state.attempts).toHaveLength(2);
  expect(state.attempts.map((a) => a.correct)).toEqual([true, false]);
});

test("Weak Areas opens the bank on an objective, and the weak-topic scope draws from the Weak Areas list", async ({ page }) => {
  await onboard(page);
  // Six wrong answers on objective 2.5 put it on the Weak Areas list.
  const on25 = bank.filter((q) => q.objectiveId === "2.5");
  let state = await readState(page);
  for (const q of on25.slice(0, 6)) {
    const wrong = QUESTION_BY_ID.get(q.id)!.choices.find((c) => !q.correct.includes(c.id))!.id;
    state = recordAttempt(state, { questionId: q.id, selected: [wrong], context: "quiz", ms: 20_000 }, new Date(Date.now() - 3600_000)).state;
  }
  await writeState(page, state);

  await page.goto("/weak-areas");
  const focus = page.getByRole("main").getByRole("listitem").filter({ hasText: "Practice questions" });
  await expect(focus).toHaveCount(1);
  await focus.getByRole("link", { name: "Practice questions" }).click();
  await expect(page).toHaveURL(/\/questions\?objective=2\.5$/);
  const builder = page.getByTestId("quiz-builder");
  const size = page.getByTestId("quiz-size");
  await expect(builder.getByLabel("Topics")).toHaveValue("2");
  await expect(builder.getByLabel("Objective")).toHaveValue("2.5");
  await expect(size).toContainText(`${on25.length} matching`);

  // The weak-topic scope holds the same objective, and narrows to the six missed questions.
  await builder.getByLabel("Topics").selectOption({ label: "Your weak topics (1 objective)" });
  await expect(builder.getByLabel("Objective").locator("option")).toHaveText(["All weak objectives", /^2\.5 /]);
  await expect(size).toContainText(`${on25.length} matching`);
  await builder.getByLabel("Which questions").selectOption("missed");
  await expect(size).toHaveText("6 matching, quiz uses 6");
  await page.getByTestId("start-quiz").click();
  await expect(page.getByTestId("quiz-terms")).toContainText("6 questions ·");
  expect((await choose(page, "right")).objectiveId).toBe("2.5");
});
