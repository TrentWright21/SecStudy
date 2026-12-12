import { expect, test, type Page } from "@playwright/test";
import { EXAM_FORMS, MOCK_QUESTIONS } from "../../content/exams/forms";
import { PBQS } from "../../content/pbqs";
import type { Pbq } from "../../lib/pbq/schema";
import { modelResponse } from "../helpers/pbq";
import { enterModelAnswer } from "../helpers/pbq-page";

const byId = new Map(MOCK_QUESTIONS.map((q) => [q.id, q]));
const pbqById = new Map(PBQS.map((p) => [p.id, p]));
/** The performance-based questions that open a form, in the order served. */
const pbqsOf = (formId: string): Pbq[] => EXAM_FORMS.find((f) => f.id === formId)!.pbqIds.map((id) => pbqById.get(id)!);
const points = (p: Pbq) => p.parts.reduce((n, part) => n + part.points, 0);
const START_TEXT = "3 performance-based questions and 90 multiple-choice questions in 90 minutes";

async function onboard(page: Page) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding/);
  await page.getByLabel(/What should we call you/).fill("Trent");
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByRole("button", { name: "Create my plan" }).click();
  await expect(page.getByRole("heading", { name: /Welcome back, Trent/ })).toBeVisible();
}

/** Select choices on the question on screen by their text, so the shuffled order does not matter. */
async function pick(page: Page, how: "right" | "wrong") {
  const el = page.getByTestId("exam-question");
  const q = byId.get((await el.getAttribute("data-question-id"))!)!;
  const role = q.type === "single" ? "radio" : "checkbox";
  const wanted = how === "right" ? q.choices.filter((c) => q.correct.includes(c.id)) : [q.choices.find((c) => !q.correct.includes(c.id))!];
  for (const c of wanted) {
    await el.getByRole(role).filter({ has: page.getByText(c.text, { exact: true }) }).click();
  }
}

/** A sitting opens on its performance-based questions. Jump past them to the first multiple-choice question. */
async function toFirstQuestion(page: Page) {
  await expect(page.getByTestId("exam-position")).toHaveText("Performance-based question 1 of 3");
  await page.getByTestId("exam-runner").getByRole("button", { name: /^Question 1, / }).click();
  await expect(page.getByTestId("exam-position")).toHaveText("Question 1 of 90");
}

async function openMockExam1(page: Page) {
  await page.goto("/exams");
  await page.getByTestId("exam-form-mock-1").getByRole("button", { name: "Open" }).click();
  await expect(page.getByTestId("exam-start")).toBeVisible();
}

test("a full mock exam: performance-based questions first, then answer, flag, navigate, submit and review the results", async ({ page }) => {
  test.setTimeout(300_000);
  await onboard(page);
  const [pbq1, pbq2, pbq3] = pbqsOf("mock-1");

  // The exam's performance-based questions are held back from practice and are not named until the exam has been sat.
  await page.goto("/pbq");
  await expect(page.getByTestId("pbq-held")).toContainText("15 more PBQs are held back for the mock exams");
  for (const p of [pbq1, pbq2, pbq3]) await expect(page.getByTestId(`pbq-card-${p.id}`)).toHaveCount(0);
  await page.goto("/objectives");
  await page.locator(`[id="obj-${pbq2.objectiveIds[0]}"]`).getByRole("button").first().click();
  await expect(page.getByTestId(`obj-pbq-held-${pbq2.id}`)).toContainText("One held back for Mock exam 1");
  await expect(page.getByText(pbq2.title)).toHaveCount(0);

  await page.goto("/exams");
  await expect(page.getByTestId("exam-form-mock-1").getByText("Ready", { exact: true })).toBeVisible();
  await expect(page.getByTestId("exam-form-mock-2").getByText("Ready", { exact: true })).toBeVisible();
  await expect(page.getByTestId("exam-form-mock-3").getByText("Ready", { exact: true })).toBeVisible();
  await expect(page.getByTestId("exam-form-mock-4").getByText("Ready", { exact: true })).toBeVisible();
  await expect(page.getByTestId("exam-form-mock-5").getByText("Ready", { exact: true })).toBeVisible();
  await expect(page.getByText("Not written yet", { exact: true })).toHaveCount(0);
  await expect(page.getByTestId("exam-benchmark")).toContainText("You have not completed a full mock exam yet.");

  await page.getByTestId("exam-form-mock-1").getByRole("button", { name: "Open" }).click();
  const start = page.getByTestId("exam-start");
  await expect(start).toContainText(START_TEXT);
  await expect(page.getByTestId("exam-rules")).toContainText("The exam opens with 3 performance-based questions, then the 90 questions. All share one clock.");
  await expect(start.getByRole("radio", { name: /One sitting/ })).toHaveAttribute("aria-checked", "true");
  await page.getByTestId("begin-exam").click();

  // The sitting opens on the first performance-based question, on the same clock as the questions.
  await expect(page.getByTestId("exam-position")).toHaveText("Performance-based question 1 of 3");
  await expect(page.getByTestId("exam-clock")).toHaveText(/^(90:00|89:5\d)$/);
  await expect(page.getByRole("button", { name: "Pause exam" })).toHaveCount(0); // one sitting: no pause
  await expect(page.getByTestId("exam-progress")).toHaveText("0 of 90 answered · 0 of 3 PBQs complete");
  const task = page.getByTestId("exam-pbq");
  await expect(task).toHaveAttribute("data-pbq-id", pbq1.id);
  await expect(task).toContainText(pbq1.title);
  await expect(page.getByTestId("exam-pbq-note")).toContainText("scored when you submit the exam");
  // Nothing names the topic, and there are no hints, checks or a separate submit.
  await expect(task.getByText(/^Obj\. \d/)).toHaveCount(0);
  await expect(task.locator('[data-testid^="pbq-hint-button-"], [data-testid^="pbq-check-"]')).toHaveCount(0);
  await expect(page.getByTestId("pbq-submit")).toHaveCount(0);

  // PBQ 1 in full, PBQ 2 with only its first part, PBQ 3 untouched and flagged.
  for (const part of pbq1.parts) await enterModelAnswer(page, part);
  await expect(page.getByTestId("exam-progress")).toHaveText("0 of 90 answered · 1 of 3 PBQs complete");
  await expect(page.getByTestId("exam-jump-pbq-1")).toHaveAccessibleName(`Performance-based question 1, ${pbq1.parts.length} of ${pbq1.parts.length} parts answered`);

  // Work on a performance-based question counts as an answer: the exam can no longer be discarded.
  await page.getByRole("button", { name: "Review and submit" }).click();
  await expect(page.getByText("cancel this exam")).toHaveCount(0);
  await page.getByRole("button", { name: "Back to the questions" }).click();

  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByTestId("exam-position")).toHaveText("Performance-based question 2 of 3");
  await expect(task).toHaveAttribute("data-pbq-id", pbq2.id);
  await enterModelAnswer(page, pbq2.parts[0]);
  await expect(page.getByTestId("exam-jump-pbq-2")).toHaveAccessibleName(`Performance-based question 2, 1 of ${pbq2.parts.length} parts answered`);
  await expect(page.getByTestId("exam-progress")).toHaveText("0 of 90 answered · 1 of 3 PBQs complete");

  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByTestId("exam-position")).toHaveText("Performance-based question 3 of 3");
  await expect(task).toHaveAttribute("data-pbq-id", pbq3.id);
  await page.getByRole("button", { name: "Flag for review" }).click();
  await expect(page.getByTestId("exam-jump-pbq-3")).toHaveAccessibleName(`Performance-based question 3, 0 of ${pbq3.parts.length} parts answered, flagged`);
  await page.getByRole("button", { name: "Next" }).click();

  // 80 right, 5 wrong, 5 left unanswered. Flag the third question.
  for (let i = 0; i < 90; i++) {
    await expect(page.getByTestId("exam-position")).toHaveText(`Question ${i + 1} of 90`);
    if (i < 80) await pick(page, "right");
    else if (i < 85) await pick(page, "wrong");
    if (i === 2) {
      await page.getByRole("button", { name: "Flag for review" }).click();
      await expect(page.getByRole("button", { name: "Flagged for review" })).toHaveAttribute("aria-pressed", "true");
    }
    if (i === 0) {
      // No feedback while the exam is open.
      await expect(page.getByTestId("exam-question").getByText(/^Correct\./)).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Check answer" })).toHaveCount(0);
    }
    if (i < 89) await page.getByRole("button", { name: "Next" }).click();
  }
  await expect(page.getByTestId("exam-progress")).toHaveText("85 of 90 answered · 1 of 3 PBQs complete · 2 flagged");
  await expect(page.getByRole("button", { name: "Next" })).toBeDisabled();

  // Jump back with the navigator: the saved answer is still selected.
  await page.getByRole("button", { name: "Question 3, answered, flagged" }).click();
  await expect(page.getByTestId("exam-position")).toHaveText("Question 3 of 90");
  await expect(page.getByTestId("exam-question").locator('[aria-checked="true"]').first()).toBeVisible();

  // The work on a performance-based question is kept too.
  await page.getByTestId("exam-jump-pbq-1").click();
  await expect(page.getByTestId("exam-position")).toHaveText("Performance-based question 1 of 3");
  const formPart = pbq1.parts.find((x) => x.kind === "form");
  if (formPart?.kind !== "form") throw new Error("the first PBQ of mock exam 1 is expected to have a form part");
  const entered = modelResponse(formPart);
  if (entered.kind !== "form") throw new Error("a form part has a form response");
  for (const f of formPart.fields) await expect(page.getByTestId(`pbq-field-${formPart.id}-${f.id}`)).toHaveValue(entered.values[f.id]);

  // The exam in progress survives a reload.
  await page.waitForTimeout(700);
  await page.reload();
  await page.goto("/exams");
  await expect(page.getByText("Mock exam 1 is in progress.")).toBeVisible();
  await expect(page.getByTestId("exam-form-mock-1").getByText("In progress", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Continue exam" }).click();
  await expect(page.getByTestId("exam-progress")).toHaveText("85 of 90 answered · 1 of 3 PBQs complete · 2 flagged");
  await expect(page.getByTestId("exam-jump-pbq-2")).toHaveAccessibleName(`Performance-based question 2, 1 of ${pbq2.parts.length} parts answered`);

  // Review screen, then submit with a confirmation.
  await page.getByRole("button", { name: "Review and submit" }).click();
  await expect(page.getByRole("heading", { name: "Review before you submit" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Performance-based questions with untouched parts" }).getByRole("button")).toHaveText(["PBQ 2", "PBQ 3"]);
  await expect(page.getByRole("list", { name: "Unanswered questions" }).getByRole("button")).toHaveCount(5);
  await expect(page.getByRole("list", { name: "Flagged items" }).getByRole("button")).toHaveText(["PBQ 3", "3"]);
  await expect(page.getByText("cancel this exam")).toHaveCount(0); // answers exist, so it cannot be discarded

  const untouched = pbq2.parts.length - 1 + pbq3.parts.length;
  await page.getByRole("button", { name: "Submit exam" }).click();
  const confirm = page.getByRole("alertdialog");
  await expect(confirm).toContainText("5 questions are unanswered and will be scored as incorrect.");
  await expect(confirm).toContainText(`${untouched} parts of the performance-based questions are untouched and will earn nothing.`);
  await confirm.getByRole("button", { name: "Keep working" }).click();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  await expect(page.getByTestId("exam-results")).toHaveCount(0);
  await page.getByRole("button", { name: "Submit exam" }).click();
  await page.getByTestId("confirm-submit").click();

  // Results: raw counts only. The 90 questions are scored exactly as before.
  const results = page.getByTestId("exam-results");
  await expect(results.getByRole("heading", { name: "Mock exam 1 results" })).toBeVisible();
  await expect(page.getByTestId("result-correct")).toContainText("80 of 90");
  await expect(page.getByTestId("result-correct")).toContainText("89%");
  await expect(page.getByTestId("result-unanswered")).toContainText("5");

  // The performance-based section is reported on its own: full marks, part marks and nothing.
  const earned = points(pbq1) + pbq2.parts[0].points;
  const possible = points(pbq1) + points(pbq2) + points(pbq3);
  const sectionPct = Math.round((earned / possible) * 100);
  await expect(page.getByTestId("result-pbq")).toContainText(`${sectionPct}%`);
  await expect(page.getByTestId("result-pbq")).toContainText(`${earned} of ${possible} points on 3 tasks`);
  await expect(page.getByTestId("result-two-kinds")).toContainText("reported separately and are not added into one score");
  await expect(page.getByTestId("exam-pbq-score")).toContainText(`${earned} of ${possible} points`);
  await expect(page.getByTestId(`exam-pbq-row-${pbq1.id}`)).toHaveText(`${points(pbq1)} of ${points(pbq1)} (100%)`);
  await expect(page.getByTestId(`exam-pbq-row-${pbq2.id}`)).toHaveText(
    `${pbq2.parts[0].points} of ${points(pbq2)} (${Math.round((pbq2.parts[0].points / points(pbq2)) * 100)}%)`,
  );
  await expect(page.getByTestId(`exam-pbq-row-${pbq3.id}`)).toHaveText(`0 of ${points(pbq3)} (0%)`);
  await expect(page.getByTestId("exam-pbq-benchmark-note")).toContainText("all 3 count toward the PBQ benchmark");
  // Each one opens its full review with the worked solution, the untouched one included.
  await page.getByTestId(`exam-pbq-open-${pbq1.id}`).click();
  await expect(page.getByTestId("pbq-review")).toHaveAttribute("data-pbq-id", pbq1.id);
  await expect(page.getByTestId("pbq-score")).toContainText("(100%)");
  await page.getByTestId(`exam-pbq-open-${pbq3.id}`).click();
  await expect(page.getByTestId("pbq-review")).toHaveAttribute("data-pbq-id", pbq3.id);
  await expect(page.getByTestId("pbq-score")).toContainText("(0%)");
  await expect(page.getByTestId("pbq-solution")).toBeVisible();
  await page.getByTestId(`exam-pbq-open-${pbq3.id}`).click();
  await expect(page.getByTestId("pbq-review")).toHaveCount(0);
  for (const d of ["1", "2", "3", "4", "5"]) await expect(page.getByTestId(`result-domain-${d}`)).toBeVisible();
  await expect(results).toContainText("does not estimate a scaled score or a chance of passing");
  await expect(results.getByText(/\b\d{3} ?\/ ?900\b/)).toHaveCount(0);

  // Review: ten missed (five wrong, five unanswered), one flagged, ninety in all.
  const filters = results.getByRole("group", { name: "Questions to show" });
  await expect(filters.getByRole("button", { name: "Missed (10)" })).toHaveAttribute("aria-pressed", "true");
  await expect(results.locator("details")).toHaveCount(10);
  const firstMissed = results.locator("details").first();
  await firstMissed.locator("summary").click();
  await expect(firstMissed.getByTestId("exam-question")).toBeVisible();
  // The key's rationale is shown in review. A multiple-response question has two, and the order of questions is random per sitting.
  await expect(firstMissed.getByText(/^Correct\./).first()).toBeVisible();
  await filters.getByRole("button", { name: "Flagged (1)" }).click();
  await expect(results.locator("details")).toHaveCount(1);
  await expect(results.locator("details").first()).toContainText("Question 3");
  await filters.getByRole("button", { name: "All (90)" }).click();
  await expect(results.locator("details")).toHaveCount(90);

  // The sitting is saved and shows up across the app.
  await page.waitForTimeout(700);
  await page.reload();
  await page.goto("/exams");
  const form = page.getByTestId("exam-form-mock-1");
  await expect(form).toContainText("Sat 1 time.");
  await expect(form).toContainText("80 of 90 fully correct (89%)");
  await expect(page.getByTestId("exam-benchmark")).toContainText("So far 1 of your last 1 first sitting reached it.");
  await form.getByRole("button", { name: "View results" }).click();
  await expect(page.getByTestId("result-correct")).toContainText("80 of 90");

  // The three performance-based questions are now open for practice, with the exam's result as their first exam-mode attempt.
  const average = Math.round(((1 + pbq2.parts[0].points / points(pbq2) + 0) / 3) * 100);
  await page.goto("/pbq");
  await expect(page.getByTestId("pbq-held")).toContainText("12 more PBQs are held back for the mock exams");
  await expect(page.getByTestId(`pbq-card-${pbq1.id}`)).toContainText("From Mock exam 1");
  await expect(page.getByTestId(`pbq-status-${pbq1.id}`)).toHaveText("Exam mode: last 100%, best 100%.");
  await expect(page.getByTestId(`pbq-status-${pbq3.id}`)).toHaveText("Exam mode: last 0%, best 0%.");
  await expect(page.getByTestId("pbq-stat-exam")).toHaveText(`${average}%`);
  await page.goto("/objectives");
  await page.locator(`[id="obj-${pbq2.objectiveIds[0]}"]`).getByRole("button").first().click();
  await expect(page.getByRole("link", { name: pbq2.title })).toBeVisible();

  await page.goto("/readiness");
  await expect(page.getByText("First sittings only, newest first: 89% (80 of 90). 1 reached 85%. At least 2 sittings are needed.")).toBeVisible();
  await expect(page.getByText(new RegExp(`First attempts in exam mode only: ${average}% average across 3 PBQ\\(s\\)\\. At least 8 are needed\\.`))).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("89% correct")).toBeVisible();
});

test("split sittings: cancel before the first answer, pause stops the clock, and a paused exam survives a reload", async ({ page }) => {
  await onboard(page);
  await openMockExam1(page);

  // Start, then cancel before answering: nothing is recorded.
  await page.getByRole("radio", { name: /Split sittings/ }).click();
  await page.getByTestId("begin-exam").click();
  await expect(page.getByRole("button", { name: "Pause exam" })).toBeVisible();
  await page.getByRole("button", { name: "Review and submit" }).click();
  await page.getByRole("button", { name: "cancel this exam" }).click();
  await expect(page.getByTestId("exam-start")).toBeVisible();

  // Start again, answer one question, pause.
  await page.getByRole("radio", { name: /Split sittings/ }).click();
  await page.getByTestId("begin-exam").click();
  await toFirstQuestion(page);
  await pick(page, "right");
  await expect(page.getByTestId("exam-progress")).toHaveText("1 of 90 answered · 0 of 3 PBQs complete");
  await page.getByRole("button", { name: "Pause exam" }).click();
  await expect(page.getByText("Exam paused.")).toBeVisible();
  await expect(page.getByTestId("exam-question")).toHaveCount(0); // questions are hidden while paused
  await expect(page.getByTestId("exam-pbq")).toHaveCount(0);
  const frozen = await page.getByTestId("exam-clock").textContent();
  await page.waitForTimeout(2200);
  await expect(page.getByTestId("exam-clock")).toHaveText(frozen!);

  // Reload: still paused, with the same time left and the answer kept.
  await page.reload();
  await page.goto("/exams");
  await expect(page.getByText("The clock is paused.")).toBeVisible();
  await page.getByRole("button", { name: "Continue exam" }).click();
  await expect(page.getByText("Exam paused.")).toBeVisible();
  await expect(page.getByTestId("exam-clock")).toHaveText(frozen!);
  await page.getByRole("button", { name: "Resume exam" }).first().click();
  await expect(page.getByTestId("exam-question")).toBeVisible();
  await expect(page.getByTestId("exam-progress")).toHaveText("1 of 90 answered · 0 of 3 PBQs complete");

  // No other exam can be started while this one is open.
  await page.goto("/exams");
  await expect(page.getByTestId("exam-form-mock-1").getByRole("button", { name: "Continue" })).toBeEnabled();
});

test("Day 52 runs mock exam 1 inside the study session", async ({ page }) => {
  await onboard(page);

  await page.goto("/today?day=52");
  await page.getByTestId("start-session").click();
  await expect(page.getByRole("heading", { name: "Mock exam 1, realistic mode" })).toBeVisible();
  await expect(page.getByTestId("exam-start")).toBeVisible();
  await expect(page.getByRole("button", { name: "Exam done: continue" })).toHaveCount(0);
  await page.getByTestId("begin-exam").click();
  await expect(page.getByTestId("exam-pbq")).toHaveAttribute("data-pbq-id", pbqsOf("mock-1")[0].id);
  await toFirstQuestion(page);
  await pick(page, "right");

  await page.getByRole("button", { name: "Review and submit" }).click();
  await page.getByRole("button", { name: "Submit exam" }).click();
  await expect(page.getByRole("alertdialog")).toContainText("89 questions are unanswered");
  await page.getByTestId("confirm-submit").click();
  await expect(page.getByTestId("result-correct")).toContainText("1 of 90");
  await expect(page.getByTestId("result-unanswered")).toContainText("89");
  // The untouched performance-based questions stand as zeros, apart from the questions.
  await expect(page.getByTestId("result-pbq")).toContainText(`0 of ${pbqsOf("mock-1").reduce((n, p) => n + points(p), 0)} points on 3 tasks`);

  // The session moves on only after the exam has been submitted.
  await page.getByRole("button", { name: "Exam done: continue" }).click();
  await expect(page.getByRole("heading", { name: "Review results and remediation plan" })).toBeVisible();

  // The Practice Exams page shows the same sitting.
  await page.goto("/exams");
  await expect(page.getByTestId("exam-form-mock-1")).toContainText("1 of 90 fully correct (1%)");
  await expect(page.getByTestId("exam-form-mock-2").getByText("Ready", { exact: true })).toBeVisible();
});

test("Day 55 runs mock exam 2, a different set of 90 questions from mock exam 1", async ({ page }) => {
  await onboard(page);

  // Note the first question of mock exam 1, then leave it unstarted.
  await openMockExam1(page);
  await page.getByTestId("begin-exam").click();
  await toFirstQuestion(page);
  const firstOfMock1 = await page.getByTestId("exam-question").getAttribute("data-question-id");
  expect(firstOfMock1).toMatch(/^q-\d-\d-1\d\d$/);
  await page.getByRole("button", { name: "Review and submit" }).click();
  await page.getByRole("button", { name: "cancel this exam" }).click();

  await page.goto("/today?day=55");
  await page.getByTestId("start-session").click();
  await expect(page.getByRole("heading", { name: "Mock exam 2, realistic mode" })).toBeVisible();
  await expect(page.getByTestId("exam-not-ready")).toHaveCount(0);
  await expect(page.getByTestId("exam-start")).toContainText(START_TEXT);
  await page.getByTestId("begin-exam").click();
  // Mock exam 2 opens with its own performance-based questions, none of them mock exam 1's.
  const mock2Pbqs = pbqsOf("mock-2").map((p) => p.id);
  expect(mock2Pbqs.filter((id) => pbqsOf("mock-1").some((p) => p.id === id))).toEqual([]);
  await expect(page.getByTestId("exam-pbq")).toHaveAttribute("data-pbq-id", mock2Pbqs[0]);
  await toFirstQuestion(page);
  // Mock exam 2's reserved questions are numbered from 201.
  await expect(page.getByTestId("exam-question")).toHaveAttribute("data-question-id", /^q-\d-\d-2\d\d$/);
  await pick(page, "right");
  await expect(page.getByTestId("exam-progress")).toHaveText("1 of 90 answered · 0 of 3 PBQs complete");

  await page.getByRole("button", { name: "Review and submit" }).click();
  await page.getByRole("button", { name: "Submit exam" }).click();
  await page.getByTestId("confirm-submit").click();
  await expect(page.getByTestId("result-correct")).toContainText("1 of 90");
  await page.getByRole("button", { name: "Exam done: continue" }).click();
  await expect(page.getByRole("heading", { name: "Review results and remediation plan" })).toBeVisible();

  await page.goto("/exams");
  await expect(page.getByTestId("exam-form-mock-2")).toContainText("1 of 90 fully correct (1%)");
  await expect(page.getByTestId("exam-form-mock-1").getByText("Ready", { exact: true })).toBeVisible();
});

test("Day 58 runs mock exam 3, a third set of 90 questions", async ({ page }) => {
  await onboard(page);

  await page.goto("/today?day=58");
  await page.getByTestId("start-session").click();
  await expect(page.getByRole("heading", { name: "Mock exam 3, realistic mode" })).toBeVisible();
  await expect(page.getByTestId("exam-not-ready")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Mark block done" })).toHaveCount(0);
  await expect(page.getByTestId("exam-start")).toContainText(START_TEXT);
  await page.getByTestId("begin-exam").click();
  await expect(page.getByTestId("exam-pbq")).toHaveAttribute("data-pbq-id", pbqsOf("mock-3")[0].id);
  await toFirstQuestion(page);
  // Mock exam 3's reserved questions are numbered from 301.
  await expect(page.getByTestId("exam-question")).toHaveAttribute("data-question-id", /^q-\d-\d-3\d\d$/);
  await pick(page, "right");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByTestId("exam-question")).toHaveAttribute("data-question-id", /^q-\d-\d-3\d\d$/);
  await pick(page, "wrong");
  await expect(page.getByTestId("exam-progress")).toHaveText("2 of 90 answered · 0 of 3 PBQs complete");

  await page.getByRole("button", { name: "Review and submit" }).click();
  await page.getByRole("button", { name: "Submit exam" }).click();
  await expect(page.getByRole("alertdialog")).toContainText("88 questions are unanswered");
  await page.getByTestId("confirm-submit").click();
  await expect(page.getByTestId("exam-results").getByRole("heading", { name: "Mock exam 3 results" })).toBeVisible();
  await expect(page.getByTestId("result-correct")).toContainText("1 of 90");
  await page.getByRole("button", { name: "Exam done: continue" }).click();
  await expect(page.getByRole("heading", { name: "Review results", exact: true })).toBeVisible();

  await page.goto("/exams");
  await expect(page.getByTestId("exam-form-mock-3")).toContainText("1 of 90 fully correct (1%)");
  await expect(page.getByTestId("exam-form-mock-5").getByText("Ready", { exact: true })).toBeVisible();
});
