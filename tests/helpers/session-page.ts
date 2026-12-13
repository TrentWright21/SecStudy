import { expect, type Page } from "@playwright/test";

/** Go through onboarding with the default choices, ending on the dashboard. */
export async function onboard(page: Page) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding/);
  await page.getByLabel(/What should we call you/).fill("Trent");
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByRole("button", { name: "Create my plan" }).click();
  await expect(page.getByRole("heading", { name: /Welcome back, Trent/ })).toBeVisible();
}

/** The nth block (from 1) in the session's block list. */
export const block = (page: Page, n: number) => page.getByRole("navigation", { name: "Session blocks" }).getByRole("button").nth(n - 1);

/** Answer every question in a feedback-mode set by picking the first choice(s). Returns how many were answered. */
export async function answerAll(page: Page) {
  for (let n = 1; n <= 40; n++) {
    const q = page.getByTestId("question");
    const multi = (await q.getByRole("checkbox").count()) > 0;
    const choices = q.getByRole(multi ? "checkbox" : "radio");
    await choices.nth(0).click();
    if (multi) await choices.nth(1).click();
    await page.getByRole("button", { name: "Check answer" }).click();
    const next = page.getByRole("button", { name: /Next question|Finish/ });
    const label = await next.textContent();
    await next.click();
    if (label?.includes("Finish")) return n;
  }
  return 40;
}

/**
 * Select the right answer, or one wrong choice, of the question on screen, by the text of its choices
 * (their order is shuffled). Nothing is submitted. Returns the question.
 */
export async function choose(page: Page, how: "right" | "wrong") {
  const { QUESTION_BY_ID } = await import("../../lib/content");
  const el = page.getByTestId("question");
  const q = QUESTION_BY_ID.get((await el.getAttribute("data-question-id"))!)!;
  const role = q.type === "single" ? "radio" : "checkbox";
  const wanted = how === "right" ? q.choices.filter((c) => q.correct.includes(c.id)) : [q.choices.find((c) => !q.correct.includes(c.id))!];
  for (const c of wanted) await el.getByRole(role).filter({ has: page.getByText(c.text, { exact: true }) }).click();
  return q;
}
