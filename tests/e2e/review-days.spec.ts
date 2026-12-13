import { expect, test } from "@playwright/test";
import { readState, sitForm, writeState } from "../helpers/seed";
import { answerAll, block, onboard } from "../helpers/session-page";

/** Mock exam 1 has 7 questions on 2.5, 5 on 4.1 and 4 on 3.2: these misses make them its three weakest objectives, in that order. */
const misses = (o: string, nth: number) => (o === "2.5" && nth < 5) || (o === "4.1" && nth < 3) || (o === "3.2" && nth < 2) || (o === "1.3" && nth < 1);

test("Day 53 drills the three weakest objectives of mock exam 1, then quizzes them, and each result stays on screen", async ({ page }) => {
  await onboard(page);
  await writeState(page, sitForm(await readState(page), "mock-1", misses, new Date(Date.now() - 26 * 3600_000)));

  await page.goto("/today?day=53");
  await page.getByTestId("start-session").click();
  await page.getByTestId("complete-block").click(); // review: nothing due

  // Block 2: the drill names the exam it was read from and the three objectives, weakest first.
  const plan = page.getByTestId("drill-plan");
  await expect(plan).toContainText("These come from mock exam 1, submitted");
  await expect(plan.locator('[data-testid^="drill-target-"]')).toHaveCount(3);
  await expect(page.getByTestId("drill-target-2.5")).toContainText("Missed 5 of 7 on the exam. 6 practice questions here.");
  await expect(page.getByTestId("drill-target-4.1")).toContainText("Missed 3 of 5 on the exam. 5 practice questions here.");
  await expect(page.getByTestId("drill-target-3.2")).toContainText("Missed 2 of 4 on the exam. 5 practice questions here.");
  await expect(page.getByRole("progressbar", { name: "Question progress" })).toHaveAttribute("aria-valuemax", "16");
  expect(await answerAll(page)).toBe(16);

  // The result is shown by objective, the block is marked complete, and the session stays on it.
  const summary = page.getByTestId("set-summary");
  await expect(summary).toContainText(/\d+ of 16 fully correct/);
  await expect(summary).toContainText(/2\.5 .+\d of 6 fully correct/);
  await expect(summary).toContainText(/4\.1 .+\d of 5 fully correct/);
  await expect(page.getByRole("heading", { name: "Targeted remediation on mock exam 1 misses" })).toBeVisible();
  await page.getByTestId("next-block").click();

  // Block 3: twelve questions on the same three objectives.
  await expect(page.getByRole("heading", { name: "Weak-topic quiz" })).toBeVisible();
  await expect(page.getByTestId("quiz-scope")).toContainText("12 questions on the objectives this day drills: 2.5, 4.1, 3.2.");
  await expect(page.getByRole("progressbar", { name: "Question progress" })).toHaveAttribute("aria-valuemax", "12");
  expect(await answerAll(page)).toBe(12);
  await expect(page.getByTestId("set-summary")).toContainText(/\d+ of 12 fully correct/);
  // The last block has nothing to continue to: the day can be completed.
  await expect(page.getByTestId("next-block")).toHaveCount(0);
  await page.getByTestId("finish-session").click();
  await page.goto("/roadmap");
  await expect(page.getByRole("link", { name: /Day 53 Remediation from mock exam 1.*Done/ })).toBeVisible();
});

test("without a submitted mock exam, Day 56 says so and drills the three lowest mastery scores", async ({ page }) => {
  await onboard(page);
  await page.goto("/today?day=56");
  await page.getByTestId("start-session").click();
  await block(page, 2).click();
  const plan = page.getByTestId("drill-plan");
  await expect(plan).toContainText("You have not submitted mock exam 2 yet, so these are the objectives with your lowest mastery scores instead.");
  await expect(plan.locator('[data-testid^="drill-target-"]')).toHaveCount(3);
  await expect(plan).toContainText("No mastery evidence yet.");
  // A 35-minute block serves fourteen questions.
  await expect(plan).toContainText("14 practice questions in all");
  await expect(page.getByRole("progressbar", { name: "Question progress" })).toHaveAttribute("aria-valuemax", "14");
});

test("Day 60's mixed quiz serves twenty questions never answered before, split over the domains", async ({ page }) => {
  await onboard(page);
  await page.goto("/today?day=60");
  await page.getByTestId("start-session").click();
  await block(page, 2).click();
  await expect(page.getByRole("heading", { name: "Short mixed quiz, unseen questions" })).toBeVisible();
  await expect(page.getByTestId("quiz-scope")).toContainText("20 questions split over the five domains by their exam weights. You have not answered any of them before.");
  await expect(page.getByRole("progressbar", { name: "Question progress" })).toHaveAttribute("aria-valuemax", "20");
  await expect(page.getByTestId("question")).toBeVisible();
});
