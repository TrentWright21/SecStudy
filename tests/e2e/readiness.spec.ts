import { expect, test, type Page } from "@playwright/test";
import { HISTORY_NOW, at, studyHistory } from "../helpers/analytics-history";
import { readState, sitForm, writeState } from "../helpers/seed";
import { onboard } from "../helpers/session-page";

// The learner is in U.S. Central time, and it is 9 AM on Tuesday, January 12, 2027.
test.use({ timezoneId: "America/Chicago" });

const card = (page: Page, id: string) => page.getByTestId(id);
/** A table row, found by its row header. */
const row = (scope: ReturnType<Page["getByTestId"]>, first: string) => scope.getByRole("row").filter({ has: scope.page().getByRole("rowheader", { name: first, exact: true }) });

type State = Awaited<ReturnType<typeof readState>>;
async function seeded(page: Page, change: (s: State) => State) {
  await page.clock.install({ time: HISTORY_NOW });
  await onboard(page);
  await writeState(page, change(await readState(page)));
  await page.goto("/readiness");
  await expect(card(page, "readiness-overall")).toBeVisible();
}

test("readiness: the overall count, the actions, the areas, each domain and objective, and coverage come from the stored record", async ({ page }) => {
  await seeded(page, studyHistory);

  // Overall: a count of benchmarks, with each one named and marked. Two can be judged so far and neither is met.
  const overall = card(page, "readiness-overall");
  await expect(card(page, "readiness-headline")).toHaveText("0 of 6 benchmarks met");
  await expect(overall).toHaveAttribute("data-state", "in-progress");
  await expect(overall).toContainText("2 not met, 4 not measurable yet.");
  await expect(overall).toContainText("It is not a score and does not predict a result.");
  await expect(card(page, "readiness-countdown")).toHaveText("53 days until your exam on Mar 6, 2027.");
  await expect(overall.getByRole("listitem")).toHaveCount(6);
  await expect(overall.locator('li[data-verdict="not-met"]')).toHaveText(["Flashcard recallNot met", "Unseen questionsNot met"]);
  await expect(overall.locator('li[data-verdict="no-data"]')).toHaveCount(4);
  await expect(overall.getByRole("listitem").filter({ hasText: "Mock exams" }).getByRole("img", { name: "Not measurable yet" })).toBeVisible();
  await expect(card(page, "readiness-benchmarks").getByRole("listitem")).toHaveCount(6);

  // Actions, in their fixed order, each with somewhere to go.
  const actions = card(page, "readiness-actions");
  await expect(actions.getByRole("listitem")).toHaveCount(5);
  expect(await actions.getByRole("listitem").evaluateAll((els) => els.map((e) => e.getAttribute("data-action")))).toEqual(["plan", "evidence", "domains", "recall", "unseen"]);
  await expect(actions.locator('[data-action="plan"]')).toContainText("The plan no longer fits one session a day: 55 study days are left before the exam.");
  await expect(actions.getByRole("link", { name: "Adjust the plan" })).toHaveAttribute("href", "/settings");
  await expect(actions.locator('[data-action="evidence"]')).toContainText("2 objectives you have been taught but answered fewer than 6 different questions on: 1.1, 1.2.");
  await expect(actions.locator('[data-action="evidence"]').getByRole("link")).toHaveAttribute("href", "/questions?objective=1.1");
  await expect(actions.locator('[data-action="recall"]')).toContainText("Flashcard recall is under 85%.");
  await expect(actions.locator('[data-action="unseen"]')).toContainText("3 of the 100 first attempts needed are in.");
  await expect(actions.getByRole("link", { name: "Unseen questions" })).toHaveAttribute("href", "/questions?show=unseen");

  // Areas: 1.1 is weak and thin on evidence; 1.2 has been taught and never practised.
  const areas = card(page, "readiness-areas");
  expect(await areas.locator("li[data-objective]").evaluateAll((els) => els.map((e) => e.getAttribute("data-objective")))).toEqual(["1.1", "1.2"]);
  await expect(areas.locator('[data-objective="1.1"]')).toContainText(/Mastery is \d+% \(developing\)\./);
  await expect(areas.locator('[data-objective="1.1"]')).toContainText("Taught, but only 3 of the 6 different questions needed are answered.");
  await expect(areas.locator('[data-objective="1.1"]').getByRole("link", { name: "Review lesson" })).toHaveAttribute("href", "/modules/les-1-1-cia-aaa");
  await expect(areas.locator('[data-objective="1.2"]')).toContainText("Taught, but only 0 of the 6 different questions needed are answered.");
  await expect(areas.locator('[data-objective="1.2"]').getByRole("link", { name: "Practice questions" })).toHaveAttribute("href", "/questions?objective=1.2");

  // By domain: only domain 1 has evidence, and it is below the line.
  const domains = card(page, "readiness-domains");
  const d1 = row(domains, "1.0 General Security Concepts").getByRole("cell");
  await expect(d1).toHaveText(["16%", /^\d+%$/, "0 of 3", "none yet", "Below"]);
  await expect(row(domains, "4.0 Security Operations").getByRole("cell")).toHaveText(["27%", "no evidence", "0 of 8", "none yet", "No evidence yet"]);
  await expect(domains).toContainText("The mock exam column fills in once a full-length mock exam is submitted.");

  // By objective: the heatmap, and a table that adds taught and evidence.
  const objectives = card(page, "readiness-objectives");
  await expect(objectives.getByRole("link")).toHaveCount(27);
  await page.getByRole("button", { name: "Show table: Objective mastery" }).click();
  await expect(row(objectives, "1.1 Explain security concepts and controls").getByRole("cell")).toHaveText(["Developing", /^\d+%$/, "3", "Yes", "No"]);
  await expect(row(objectives, "1.3 Explain the importance of using appropriate cryptographic solutions").getByRole("cell")).toHaveText(["Not started", "no score yet", "0", "Day 7, 8, 9, 10", "No"]);

  // Coverage.
  await expect(card(page, "coverage-days")).toContainText("5 of 60");
  await expect(card(page, "coverage-lessons")).toContainText("0 of 43");
  await expect(card(page, "coverage-taught")).toContainText("2 of 27");
  await expect(card(page, "coverage-evidence")).toContainText("0 of 27");
  await expect(card(page, "coverage-plan")).toContainText("the last study day falls on Mar 5, 2027, 1 day before your exam.");

  // Trends: no exam yet, and one week of first attempts.
  await expect(card(page, "readiness-exams")).toContainText("No mock exam submitted yet.");
  const unseen = card(page, "readiness-unseen");
  await expect(unseen).toContainText("3 first attempts in all.");
  await unseen.getByRole("img").hover();
  await page.getByRole("button", { name: "Show table: Unseen-question accuracy by week" }).click();
  await expect(row(unseen, "Mon Jan 4").getByRole("cell")).toHaveText(["67%", "3"]);
  await expect(row(unseen, "Mon Jan 11").getByRole("cell")).toHaveText(["none", "0"]);

  // On a phone the page does not scroll sideways.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(card(page, "readiness-overall")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("readiness: a mock exam fills the domain column, the areas, the next action and the trend, and the dashboard carries the summary", async ({ page }) => {
  const missed = (o: string, n: number) => (o === "4.1" && n < 3) || (o === "2.5" && n < 2) || (o === "3.2" && n < 1);
  await seeded(page, (s) => sitForm(studyHistory(s), "mock-1", missed, at("2027-01-12", "10:00")));

  await expect(card(page, "readiness-headline")).toHaveText(/^\d of 6 benchmarks met$/);
  await expect(page.getByText("First sittings only, newest first: 93% (84 of 90). 1 reached 85%. At least 2 sittings are needed.")).toBeVisible();

  const domains = card(page, "readiness-domains");
  const exam = (name: string) => row(domains, name).getByRole("cell").nth(3);
  await expect(exam("1.0 General Security Concepts")).toHaveText("100% (14 of 14)");
  await expect(exam("2.0 Threats, Vulnerabilities, and Attacks")).toHaveText("91% (20 of 22)");
  await expect(exam("3.0 Security Architecture")).toHaveText("94% (16 of 17)");
  await expect(exam("4.0 Security Operations")).toHaveText("88% (21 of 24)");
  await expect(exam("5.0 Security Program Management and Oversight")).toHaveText("100% (13 of 13)");
  await expect(domains).toContainText("fully correct in Mock exam 1, submitted Jan 12, 2027");

  const areas = card(page, "readiness-areas");
  await expect(areas.locator('[data-objective="4.1"]')).toContainText("Mock exam 1: 3 of 5 questions missed.");
  await expect(areas.locator('[data-objective="2.5"]')).toContainText("Mock exam 1: 2 of 7 questions missed.");
  await expect(areas.locator("li[data-objective]")).toHaveCount(8);
  await expect(areas).toContainText(/\d+ more objectives? (is|are) listed by these rules\./);

  const actions = card(page, "readiness-actions");
  await expect(actions.locator('[data-action="mock"]')).toContainText("then sit Mock exam 2, which you have not seen. 1 of the 2 sittings needed at 85% is in.");
  await expect(actions.getByRole("link", { name: "Practice Exams" })).toHaveAttribute("href", "/exams");
  await expect(actions.locator('[data-action="pbq"]')).toContainText("Do 5 more PBQs in exam mode.");

  const exams = card(page, "readiness-exams");
  await page.getByRole("button", { name: "Show table: Practice exam scores" }).click();
  await expect(row(exams, "#1 Mock exam 1").getByRole("cell")).toHaveText(["Tue Jan 12", "93% (84)", "90", "First"]);
  await page.getByRole("button", { name: "Show table: Unseen-question accuracy by week" }).click();
  await expect(row(card(page, "readiness-unseen"), "Mon Jan 11").getByRole("cell")).toHaveText(["93%", "90"]);

  // The dashboard: the exam average over first sittings, the benchmark count, and the objectives taught.
  await page.goto("/");
  await expect(card(page, "dash-exam-average")).toContainText("93%");
  await expect(card(page, "dash-exam-average")).toContainText("fully correct, over 1 first sitting");
  await expect(card(page, "dash-readiness")).toContainText(/\d of 6 met/);
  await expect(card(page, "dash-readiness")).toContainText("A count of checks, not a prediction.");
  await expect(card(page, "dash-coverage")).toContainText("2 of 27");
  await card(page, "dash-readiness").getByRole("link").click();
  await expect(page).toHaveURL(/\/readiness$/);
});

test("readiness: an empty record says nothing can be judged, and points to the course", async ({ page }) => {
  await onboard(page);
  await page.goto("/readiness");
  await expect(card(page, "readiness-headline")).toHaveText("0 of 6 benchmarks met");
  await expect(card(page, "readiness-overall")).toHaveAttribute("data-state", "nothing-yet");
  await expect(card(page, "readiness-overall")).toContainText("None of the benchmarks can be measured yet.");
  await expect(card(page, "readiness-actions").getByRole("listitem")).toHaveCount(1);
  await expect(card(page, "readiness-actions")).toContainText("Finish the course: 60 study days are left of 60.");
  await expect(card(page, "readiness-areas")).toContainText("Nothing is listed yet, because no question has been answered.");
  await expect(card(page, "readiness-unseen")).toContainText("Nothing to draw yet");
  await page.goto("/");
  await expect(card(page, "dash-exam-average")).toContainText("None yet");
  await expect(card(page, "dash-readiness")).toContainText("0 of 6 met");
});
