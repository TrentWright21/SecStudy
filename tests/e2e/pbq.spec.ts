import { expect, test, type Page } from "@playwright/test";
import { PBQS } from "../../content/pbqs";
import type { PbqPart } from "../../lib/pbq/schema";
import { modelResponse } from "../helpers/pbq";

const pbqById = new Map(PBQS.map((p) => [p.id, p]));

async function onboard(page: Page) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding/);
  await page.getByLabel(/What should we call you/).fill("Trent");
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByRole("button", { name: "Create my plan" }).click();
  await expect(page.getByRole("heading", { name: /Welcome back, Trent/ })).toBeVisible();
}

/** Enter the answer that earns every point for one part, using the screen the way a learner would. */
async function enterModelAnswer(page: Page, part: PbqPart) {
  const r = modelResponse(part);
  switch (r.kind) {
    case "match":
      for (const [slot, option] of Object.entries(r.map)) {
        await page.getByTestId(`pbq-option-${part.id}-${option}`).click();
        await page.getByTestId(`pbq-slot-${part.id}-${slot}`).getByRole("button").click();
      }
      return;
    case "order": {
      // The starting order is shuffled, so read it from the screen and move each step up into place.
      const prefix = `pbq-step-${part.id}-`;
      const current = await page.locator(`[data-testid^="${prefix}"]`).evaluateAll((els, p) => els.map((el) => el.getAttribute("data-testid")!.slice(p.length)), prefix);
      for (let pos = 0; pos < r.order.length; pos++) {
        const id = r.order[pos];
        for (let at = current.indexOf(id); at > pos; at--) {
          await page.getByTestId(`pbq-up-${part.id}-${id}`).click();
          [current[at - 1], current[at]] = [current[at], current[at - 1]];
        }
      }
      return;
    }
    case "select":
      for (const id of r.picked) await page.getByTestId(`pbq-item-${part.id}-${id}`).click();
      return;
    case "form":
      if (part.kind !== "form") return;
      for (const f of part.fields) {
        const box = page.getByTestId(`pbq-field-${part.id}-${f.id}`);
        if (f.type === "choice") await box.selectOption(r.values[f.id]);
        else await box.fill(r.values[f.id]);
      }
      return;
    case "firewall": {
      // Clear the table, then build the model rule list one rule at a time.
      const rows = page.getByTestId(`pbq-fw-${part.id}-rule`);
      for (let n = await rows.count(); n > 0; n--) await page.getByTestId(`pbq-fw-${part.id}-0-delete`).click();
      await expect(rows).toHaveCount(0);
      for (const [i, rule] of r.rules.entries()) {
        await page.getByTestId(`pbq-fw-${part.id}-add`).click();
        await page.getByTestId(`pbq-fw-${part.id}-${i}-action`).selectOption(rule.action);
        await page.getByTestId(`pbq-fw-${part.id}-${i}-src`).selectOption(rule.src);
        await page.getByTestId(`pbq-fw-${part.id}-${i}-dst`).selectOption(rule.dst);
        await page.getByTestId(`pbq-fw-${part.id}-${i}-port`).selectOption(String(rule.port));
      }
      return;
    }
  }
}

async function enterModelAnswers(page: Page, pbqId: string, partIds?: string[]) {
  for (const part of pbqById.get(pbqId)!.parts) {
    if (!partIds || partIds.includes(part.id)) await enterModelAnswer(page, part);
  }
}

async function openPbqBlock(page: Page, day: number) {
  await page.goto(`/today?day=${day}`);
  await page.getByTestId("start-session").click();
  await page.getByRole("navigation", { name: "Session blocks" }).getByRole("button", { name: /^PBQ/ }).click();
  await expect(page.getByTestId("pbq-set")).toBeVisible();
}

test("exam mode: nothing is revealed before submitting, partial credit after, and the result is tracked on its own", async ({ page }) => {
  await onboard(page);
  await page.goto("/pbq");
  await expect(page.getByTestId("pbq-stat-exam")).toHaveText("No data");
  await expect(page.getByTestId("pbq-status-pbq-2-001")).toHaveText("Not attempted yet.");

  await page.getByTestId("pbq-exam-pbq-2-001").click();
  const player = page.getByTestId("pbq-player");
  await expect(player).toHaveAttribute("data-mode", "exam");
  await expect(page.getByTestId("pbq-mode-note")).toContainText("no hints and no feedback until you submit");
  await expect(page.locator('[data-testid^="pbq-hint-button-"]')).toHaveCount(0);
  await expect(page.locator('[data-testid^="pbq-check-"]')).toHaveCount(0);

  // Part 1: two right lines and one wrong one. Nothing marks them right or wrong yet.
  for (const id of ["l03", "l04", "l05"]) await page.getByTestId(`pbq-item-lines-${id}`).click();
  await expect(page.getByTestId("pbq-item-lines-l03")).toHaveAttribute("data-state", "picked");
  await expect(page.getByTestId("pbq-item-lines-l05")).toHaveAttribute("data-state", "picked");
  // Parts 2 and 3 in full. Part 4 is left as it was found.
  await enterModelAnswers(page, "pbq-2-001", ["kinds", "read"]);
  // A part that says how many to choose allows no more than that.
  await expect(page.getByTestId("pbq-item-kinds-csrf")).toBeDisabled();
  await expect(player.getByText(/^Accepted:/)).toHaveCount(0);

  // The work in progress survives leaving the page.
  await page.getByTestId("pbq-back").click();
  await page.getByTestId("pbq-resume-pbq-2-001").click();
  await expect(page.getByTestId("pbq-item-lines-l04")).toHaveAttribute("aria-checked", "true");
  await expect(page.getByTestId("pbq-field-read-worked")).toHaveValue("4");

  await page.getByTestId("pbq-submit").click();
  await expect(page.getByRole("alert").filter({ hasText: "no answer yet" })).toContainText("Part 4 has no answer yet");
  await page.getByTestId("pbq-submit-confirm").click();

  // Review: 1 of 4 for the lines (two right, one wrong cancels one), 2 + 2 for the middle parts, 0 for the part left alone.
  const review = page.getByTestId("pbq-review");
  await expect(page.getByTestId("pbq-score")).toContainText("5 of 11 points (45%)");
  await expect(page.getByTestId("pbq-part-summary-lines")).toContainText("2 of 4 that apply were selected, with 1 wrong selection");
  await expect(page.getByTestId("pbq-part-summary-fixes")).toContainText("Left as it was found, so no credit.");
  await expect(review.getByTestId("pbq-item-lines-l03")).toHaveAttribute("data-state", "right");
  await expect(review.getByTestId("pbq-item-lines-l05")).toHaveAttribute("data-state", "wrong");
  await expect(review.getByTestId("pbq-item-lines-l06")).toHaveAttribute("data-state", "missed");
  await expect(review.getByTestId("pbq-item-lines-l03")).toBeDisabled();
  await expect(page.getByTestId("pbq-solution")).toContainText("parameterized queries");
  await expect(review).toContainText("CompTIA does not publish how its performance-based questions are scored");

  // The result is stored and survives a reload.
  await page.waitForTimeout(700);
  await page.reload();
  await page.goto("/pbq");
  await expect(page.getByTestId("pbq-status-pbq-2-001")).toHaveText("Exam mode: last 45%, best 45%.");
  await expect(page.getByTestId("pbq-stat-exam")).toHaveText("45%");
  await page.getByTestId("pbq-last-pbq-2-001").click();
  await expect(page.getByTestId("pbq-score")).toContainText("5 of 11 points");

  // PBQs have their own line on the readiness page and their own chart, apart from multiple-choice results.
  await page.goto("/readiness");
  await expect(page.getByText("80%+ average on 8 or more performance-based questions (PBQs) in exam mode")).toBeVisible();
  await expect(page.getByText(/First attempts in exam mode only: 45% average across 1 PBQ\(s\)\. At least 8 are needed\./)).toBeVisible();
  await page.goto("/analytics");
  await expect(page.getByTestId("pbq-trend")).toBeVisible();
  // The objectives page lists the PBQs that exercise each objective.
  await page.goto("/objectives");
  await page.locator('[id="obj-2.5"]').getByRole("button").first().click();
  await expect(page.getByRole("link", { name: "A web server log at Lakeside Outfitters" })).toHaveAttribute("href", "/pbq#pbq-2-001");
});

test("guided practice: a hint, a check that marks only what was entered, then the full solution after submitting", async ({ page }) => {
  await onboard(page);
  await page.goto("/pbq");
  await page.getByTestId("pbq-guided-pbq-1-002").click();
  await expect(page.getByTestId("pbq-player")).toHaveAttribute("data-mode", "guided");

  // A hint is shown only when asked for.
  await expect(page.getByTestId("pbq-hint-issue")).toHaveCount(0);
  await page.getByTestId("pbq-hint-button-issue").click();
  await expect(page.getByTestId("pbq-hint-issue")).toContainText("Hint.");

  // A wrong placement: the check says it is wrong but does not give the answer away.
  await page.getByTestId("pbq-option-issuer-self").click();
  await page.getByTestId("pbq-slot-issuer-store").getByRole("button").click();
  await page.getByTestId("pbq-check-issuer").click();
  await expect(page.getByTestId("pbq-check-result-issuer")).toHaveText("0 of 3 placed correctly.");
  await expect(page.getByTestId("pbq-slot-issuer-store").getByText(/^Accepted:/)).toHaveCount(0);

  // Put everything right. The check confirms each part.
  await enterModelAnswers(page, "pbq-1-002");
  await page.getByTestId("pbq-check-issue").click();
  await expect(page.getByTestId("pbq-check-result-issue")).toHaveText("6 of 6 steps in the right position.");
  await page.getByTestId("pbq-check-issuer").click();
  await expect(page.getByTestId("pbq-check-result-issuer")).toHaveText("3 of 3 placed correctly.");

  await page.getByTestId("pbq-submit").click();
  await expect(page.getByTestId("pbq-score")).toContainText("11 of 11 points (100%)");
  await expect(page.getByTestId("pbq-guided-note")).toBeVisible();
  await expect(page.getByTestId("pbq-solution")).toBeVisible();

  // Guided results are kept apart: they do not count toward the exam-mode figures or readiness.
  await page.getByTestId("pbq-back").click();
  await expect(page.getByTestId("pbq-status-pbq-1-002")).toHaveText("Guided: last 100%.");
  await expect(page.getByTestId("pbq-stat-exam")).toHaveText("No data");
  await page.goto("/readiness");
  await expect(page.getByText(/No exam-mode PBQ submitted yet\./)).toBeVisible();
});

test("Day 11 runs its two guided PBQs inside the study session and stays on the results until the learner moves on", async ({ page }) => {
  await onboard(page);
  await openPbqBlock(page, 11);
  await expect(page.getByRole("heading", { name: "PBQ: certificate troubleshooting" })).toBeVisible();
  await expect(page.getByTestId("pbq-set")).toContainText("2 PBQs · about 15 minutes");
  await page.getByTestId("pbq-set-start").click();

  // First PBQ, answered in full. Its review appears at once in guided practice.
  await expect(page.getByTestId("pbq-player")).toHaveAttribute("data-pbq-id", "pbq-1-001");
  await expect(page.getByTestId("pbq-player")).toContainText("PBQ 1 of 2");
  await enterModelAnswers(page, "pbq-1-001");
  await page.getByTestId("pbq-submit").click();
  await expect(page.getByTestId("pbq-review")).toHaveAttribute("data-pbq-id", "pbq-1-001");
  await expect(page.getByTestId("pbq-score")).toContainText("10 of 10 points (100%)");
  await expect(page.getByTestId("pbq-set-next")).toHaveText("Next PBQ (2 of 2)");
  await page.getByTestId("pbq-set-next").click();

  // Second PBQ with only one part answered: partial credit.
  await expect(page.getByTestId("pbq-player")).toHaveAttribute("data-pbq-id", "pbq-1-002");
  await enterModelAnswers(page, "pbq-1-002", ["issuer"]);
  await page.getByTestId("pbq-submit").click();
  await expect(page.getByRole("alert").filter({ hasText: "no answer yet" })).toContainText("Parts 1, 3 have no answer yet");
  await page.getByTestId("pbq-submit-confirm").click();

  // The session does not jump to the next block: the last review is still on screen.
  await expect(page.getByTestId("pbq-review")).toHaveAttribute("data-pbq-id", "pbq-1-002");
  await expect(page.getByTestId("pbq-score")).toContainText("3 of 11 points");
  await page.getByTestId("pbq-set-next").click();
  await expect(page.getByTestId("pbq-set-score")).toContainText("13 of 21 points");
  await expect(page.getByTestId("pbq-set-row-pbq-1-001")).toContainText("10 of 10 (100%)");

  // Moving on is the learner's choice.
  await page.getByTestId("complete-block").click();
  await expect(page.getByRole("heading", { name: "Domain 1: cumulative quiz" })).toBeVisible();
});

test("Day 54 runs an exam-mode set: a firewall rule table is graded by what it does, and results wait until the last PBQ", async ({ page }) => {
  await onboard(page);
  await openPbqBlock(page, 54);
  await expect(page.getByTestId("pbq-set")).toContainText("Exam mode");
  await page.getByTestId("pbq-set-start").click();

  // The mail relay firewall: rebuild the table as the model rule list, and answer the questions.
  const player = page.getByTestId("pbq-player");
  await expect(player).toHaveAttribute("data-pbq-id", "pbq-4-006");
  await expect(player).toHaveAttribute("data-mode", "exam");
  await expect(page.locator('[data-testid^="pbq-hint-button-"]')).toHaveCount(0);
  await enterModelAnswers(page, "pbq-4-006");
  await expect(page.getByTestId("pbq-fw-rules-rule")).toHaveCount(3);
  await page.getByTestId("pbq-submit").click();

  // No result yet: the next PBQ opens straight away.
  await expect(player).toHaveAttribute("data-pbq-id", "pbq-4-007");
  await expect(page.getByTestId("pbq-review")).toHaveCount(0);
  await expect(page.getByTestId("pbq-score")).toHaveCount(0);
  await enterModelAnswers(page, "pbq-4-007", ["lines"]);
  await page.getByTestId("pbq-submit").click();
  await page.getByTestId("pbq-submit-confirm").click();

  // Both results appear together, each with its own review.
  await expect(page.getByTestId("pbq-set-results")).toBeVisible();
  await expect(page.getByTestId("pbq-set-score")).toContainText("16 of 23 points");
  await expect(page.getByTestId("pbq-set-row-pbq-4-006")).toContainText("10 of 10 (100%)");
  await expect(page.getByTestId("pbq-set-row-pbq-4-007")).toContainText("6 of 13 (46%)");
  await page.getByTestId("pbq-set-open-pbq-4-006").click();
  await expect(page.getByTestId("pbq-review")).toContainText("One rule table that meets every requirement");

  await page.getByTestId("complete-block").click();
  await expect(page.getByRole("heading", { name: "Domains 2 and 4: cumulative quiz" })).toBeVisible();

  // Two exam-mode first attempts now count toward the PBQ benchmark.
  await page.waitForTimeout(700);
  await page.goto("/readiness");
  await expect(page.getByText(/First attempts in exam mode only: \d+% average across 2 PBQ\(s\)\. At least 8 are needed\./)).toBeVisible();
});
