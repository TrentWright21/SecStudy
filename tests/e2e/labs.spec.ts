import { expect, test, type Locator, type Page } from "@playwright/test";

async function onboard(page: Page) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding/);
  await page.getByLabel(/What should we call you/).fill("Trent");
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByRole("button", { name: "Create my plan" }).click();
  await expect(page.getByRole("heading", { name: /Welcome back, Trent/ })).toBeVisible();
}

/** Work through a sorting exercise, choosing the named group for each item in turn. */
async function sort(scope: Locator, prompt: string, answers: string[]) {
  const group = scope.getByRole("radiogroup", { name: prompt });
  for (let i = 0; i < answers.length; i++) {
    await group.getByRole("radio", { name: answers[i], exact: true }).click();
    await scope.getByRole("button", { name: i + 1 === answers.length ? "See score" : "Next", exact: true }).click();
  }
}

/** The rule set that passes all seven firewall tests: the block rule first, then the two missing allow rules. */
async function buildFirewall(scope: Locator) {
  await scope.getByRole("button", { name: "Move rule 2 up" }).click();
  await scope.getByRole("button", { name: /Add rule: ALLOW\s+jump server \(mgmt\) → web server \(DMZ\)\s+port 22/ }).click();
  await scope.getByRole("button", { name: /Add rule: ALLOW\s+web server \(DMZ\) → database \(restricted\)\s+port 5432/ }).click();
  await expect(scope.getByText(/^7 of 7 tests behave as required\./)).toBeVisible();
}

const CONTROLS = ["EDR", "MDM", "WAF", "NAC", "WIPS", "NAC"];
const METRICS = ["RTO", "RPO", "MTTR", "MTBF", "RPO", "RTO"];

test("the Labs page lists every lab, and a lab that is passed is saved and shown under its objective", async ({ page }) => {
  await onboard(page);
  await page.goto("/labs");
  await expect(page.getByRole("heading", { name: "Interactive Labs" })).toBeVisible();
  await expect(page.getByTestId("lab-stat-passed")).toHaveText("0 of 41");
  await expect(page.locator('[data-testid^="lab-card-"]')).toHaveCount(41);
  await expect(page.getByTestId("lab-status-lab-4-002")).toHaveText("Not started.");

  // The domain filter narrows the list.
  await page.locator("#lab-domain").selectOption("5");
  await expect(page.locator('[data-testid^="lab-card-"]')).toHaveCount(6);
  await page.locator("#lab-domain").selectOption("all");

  await page.getByTestId("lab-open-lab-4-002").click();
  const lab = page.getByTestId("lab-lab-4-002");
  await expect(lab.getByRole("heading", { name: "Write a firewall rule set that passes seven tests" })).toBeVisible();
  await expect(lab.getByText(/Exam objective 4\.1:/)).toBeVisible();
  await expect(lab.getByTestId("lab-grade")).toHaveText("No task graded yet.");
  await expect(lab.getByTestId("lab-result-firewall-rules")).toHaveText("Not graded yet.");
  await expect(lab.getByTestId("lab-task-firewall-rules")).toContainText("Pass mark: 100%.");
  await expect(lab.getByTestId("lab-task-defense-controls")).toContainText("Pass mark: 80%.");

  // A hint is free: it is recorded, and the task can still be met.
  await lab.getByTestId("lab-hint-firewall-rules").click();
  await expect(lab.getByText(/Read the failing tests, not the catalog/)).toBeVisible();

  // Task 1: build the rule set and submit it.
  await buildFirewall(lab);
  await lab.getByRole("button", { name: "Submit rule set" }).click();
  await expect(lab.getByTestId("lab-result-firewall-rules")).toHaveText("7 of 7 right (100%). Met. Hint used.");
  await expect(lab.getByTestId("lab-grade")).toHaveText("1 of 2 tasks graded so far, 1 met.");

  // Task 2: the sorting exercise, one item wrong on purpose (5 of 6 is 83%, above the pass mark).
  await sort(lab, "Which control fits the need best?", [...CONTROLS.slice(0, 5), "EDR"]);
  await expect(lab.getByTestId("lab-result-defense-controls")).toHaveText("5 of 6 right (83%). Met.");
  await expect(lab.getByTestId("lab-grade")).toHaveText("Lab passed: all 2 tasks met.");

  // After grading, the solution opens without a warning and shows the simulation's own answer key.
  await lab.getByTestId("lab-solution-firewall-rules").click();
  await expect(lab.getByTestId("lab-solution-text-firewall-rules")).toContainText("First match wins");
  await expect(lab.getByText("Answer key from the simulation").first()).toBeVisible();

  // The attempt survives a reload and shows on the list.
  await page.waitForTimeout(700); // allow the debounced autosave
  await page.reload();
  await expect(page.getByTestId("lab-stat-passed")).toHaveText("1 of 41");
  await expect(page.getByTestId("lab-status-lab-4-002")).toContainText(/^Passed on .+\. Finished 1 time\.$/);

  // The coverage matrix lists the lab under its objective, with its status.
  await page.goto("/objectives");
  await page.getByRole("button", { name: /^4\.1/ }).click();
  const labs = page.getByTestId("obj-labs-4.1");
  await expect(labs.getByRole("link", { name: "Write a firewall rule set that passes seven tests" })).toBeVisible();
  await expect(labs.getByText("Write a firewall rule set that passes seven tests · passed")).toBeVisible();
  await expect(labs.getByText("Harden a server before it goes live · not started")).toBeVisible();
});

test("opening a solution before a task is graded means the task cannot be met; running the lab again starts a new attempt", async ({ page }) => {
  await onboard(page);
  await page.goto("/labs?lab=lab-3-008");
  const lab = page.getByTestId("lab-lab-3-008");
  await expect(lab.getByRole("heading", { name: "Work with RPO, RTO, MTBF and MTTR" })).toBeVisible();
  await expect(lab.getByTestId("lab-restart")).toBeDisabled();

  // Asking for the solution first brings a warning; nothing is recorded until it is confirmed.
  await lab.getByTestId("lab-solution-recovery-metrics").click();
  await expect(lab.getByText(/If you open its solution now, the task cannot count as met in this attempt/)).toBeVisible();
  await lab.getByRole("button", { name: "Keep working" }).click();
  await expect(lab.getByTestId("lab-restart")).toBeDisabled();
  await lab.getByTestId("lab-solution-recovery-metrics").click();
  await lab.getByTestId("lab-solution-confirm-recovery-metrics").click();
  await expect(lab.getByTestId("lab-solution-text-recovery-metrics")).toBeVisible();
  await expect(lab.getByTestId("lab-restart")).toBeEnabled();

  // Every answer right, and the task still does not count.
  await sort(lab, "Which metric or term is being described?", METRICS);
  await expect(lab.getByTestId("lab-result-recovery-metrics")).toHaveText("6 of 6 right (100%). Not counted: the solution was opened before this task was graded.");
  await expect(lab.getByTestId("lab-grade")).toHaveText("Lab finished, not passed: 0 of 1 task met.");

  // A second run is a new attempt, and the first stays as history.
  await lab.getByTestId("lab-restart").click();
  await expect(lab.getByTestId("lab-grade")).toHaveText("No task graded yet.");
  await sort(lab, "Which metric or term is being described?", METRICS);
  await expect(lab.getByTestId("lab-result-recovery-metrics")).toHaveText("6 of 6 right (100%). Met.");
  await expect(lab.getByTestId("lab-grade")).toHaveText("Lab passed: the task was met.");
  await page.getByTestId("lab-back").click();
  await expect(page.getByTestId("lab-status-lab-3-008")).toContainText(/^Passed on .+\. Finished 2 times\.$/);
});

test("work done on a simulation in a lesson is recorded as a lab attempt, and an unfinished attempt can be thrown away", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-4-1-endpoint-network-defenses");
  const strip = page.getByTestId("lab-strip-lab-4-002");
  await expect(strip).toContainText("This exercise is also a graded lab with 2 tasks");
  await expect(strip).toContainText("No task graded yet.");

  // Submit the rule set as it is found: two allow rules are missing and the block rule is below the rule it should override.
  await page.getByRole("button", { name: "Submit rule set" }).click();
  await expect(page.getByText("Submitted with 4 of 7 tests behaving as required.")).toBeVisible();
  await expect(strip).toContainText("1 of 2 tasks graded so far, 0 met.");

  // Fixing it and submitting again is practice: the first submission stands.
  await buildFirewall(page.locator("main"));
  await page.getByRole("button", { name: "Submit rule set" }).click();
  await expect(page.getByText("Submitted with 7 of 7 tests behaving as required.")).toBeVisible();
  await expect(strip).toContainText("1 of 2 tasks graded so far, 0 met.");

  await strip.getByRole("link", { name: "Open it in Labs" }).click();
  await expect(page).toHaveURL(/\/labs\?lab=lab-4-002/);
  const lab = page.getByTestId("lab-lab-4-002");
  await expect(lab.getByTestId("lab-result-firewall-rules")).toHaveText("4 of 7 right (57%). Not met: the pass mark is 100%.");
  await page.getByTestId("lab-back").click();
  await expect(page.getByTestId("lab-status-lab-4-002")).toHaveText("In progress: 1 of 2 tasks graded.");
  await expect(page.getByTestId("lab-open-lab-4-002")).toHaveText("Continue");

  // Starting over discards the unfinished attempt.
  await page.getByTestId("lab-open-lab-4-002").click();
  await lab.getByTestId("lab-restart").click();
  await expect(lab.getByTestId("lab-result-firewall-rules")).toHaveText("Not graded yet.");
  await page.getByTestId("lab-back").click();
  await expect(page.getByTestId("lab-status-lab-4-002")).toHaveText("Not started.");
});

test("a study day's practice block runs the lab's simulation and records what is done there", async ({ page }) => {
  await onboard(page);
  await page.goto("/today?day=30");
  await page.getByTestId("start-session").click();
  await page.getByTestId("complete-block").click(); // review: nothing due
  await page.getByRole("button", { name: "I've finished the lesson" }).click();

  const strip = page.getByTestId("lab-strip-lab-3-008");
  await expect(strip).toBeVisible();
  await sort(page.locator("main"), "Which metric or term is being described?", METRICS);
  await expect(strip).toContainText("Lab passed: the task was met.");

  await page.goto("/labs");
  await expect(page.getByTestId("lab-status-lab-3-008")).toContainText(/^Passed on .+\. Finished 1 time\.$/);
});
