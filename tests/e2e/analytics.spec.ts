import { expect, test, type Page } from "@playwright/test";
import { EXAM_FORM_BY_ID, QUESTION_BY_ID } from "../../lib/content";
import { HISTORY_NOW, at, studyHistory } from "../helpers/analytics-history";
import { readState, sitForm, writeState } from "../helpers/seed";
import { onboard } from "../helpers/session-page";

// The learner is in U.S. Central time, and it is 9 AM on Tuesday, January 12, 2027.
test.use({ timezoneId: "America/Chicago" });

const card = (page: Page, id: string) => page.getByTestId(id);
const showTable = (page: Page, title: string) => page.getByRole("button", { name: `Show table: ${title}` }).click();
/** The cells of a table row, found by its first cell. */
const row = (scope: ReturnType<Page["getByTestId"]>, first: string) => scope.getByRole("row").filter({ has: scope.page().getByRole("rowheader", { name: first, exact: true }) });

async function seeded(page: Page, change: (s: Awaited<ReturnType<typeof readState>>) => Awaited<ReturnType<typeof readState>> = (s) => s) {
  await page.clock.install({ time: HISTORY_NOW });
  await onboard(page);
  await writeState(page, change(studyHistory(await readState(page))));
  await page.goto("/analytics");
  await expect(card(page, "weekly-report")).toBeVisible();
}

test("analytics: every figure comes from the stored record, and the filters narrow it", async ({ page, context }) => {
  await seeded(page);

  // The last 30 days by default; the whole study period starts at the plan's start date.
  await expect(card(page, "filter-summary")).toContainText("(30 days), all topics");
  await page.getByRole("button", { name: "Entire study period" }).click();
  await expect(card(page, "filter-summary")).toContainText("Jan 4, 2027 to Jan 12, 2027 (9 days), all topics");
  await expect(card(page, "stat-time")).toContainText("3 h 30 min");
  await expect(card(page, "stat-days")).toContainText("67%");
  await expect(card(page, "stat-days")).toContainText("4 of 6 planned days");
  await expect(card(page, "stat-answers")).toContainText("67% credit, 2 fully correct");
  await expect(card(page, "stat-reviews")).toContainText("67% recalled of 3 seen before");

  // The weekly report: this week so far, then last week, with its four lists.
  const report = card(page, "weekly-report");
  await expect(report).toContainText("Mon Jan 11 to Sun Jan 17, in progress: counted through Tue Jan 12.");
  await expect(card(page, "report-achievements")).toContainText("Completed 2 study days: Day 5 and 6.");
  await expect(card(page, "report-achievements")).toContainText("Studied 80 minutes on the timer against 60 planned.");
  await expect(card(page, "report-missed")).toContainText("None. Every goal the plan set for this week was met.");
  await expect(card(page, "report-weak")).toContainText("from your whole history, not this week's answers");
  await report.getByRole("button", { name: "Last week" }).click();
  await expect(report).toContainText("Mon Jan 4 to Sun Jan 10.");
  await expect(card(page, "report-figures")).toContainText("2 h 10 min");
  await expect(card(page, "report-achievements")).toContainText("Completed 3 study days: Day 1, 2 and 4.");
  await expect(card(page, "report-missed")).toContainText("No study recorded on 1 planned day: Wed Jan 6.");
  await expect(card(page, "report-missed")).toContainText("Studied but did not complete a study day on Thu Jan 7.");
  await expect(card(page, "report-missed")).toContainText("Timed study was 130 minutes against 300 planned (60 a day on 5 planned days).");
  await expect(card(page, "report-weak")).toContainText(/1\.1 .+: 67% credit over 3 answers this week\./);
  await expect(card(page, "report-adjustments")).toContainText("You have 55 study sessions left");
  await expect(card(page, "report-adjustments").getByRole("link", { name: "Quiz on 1.1" })).toHaveAttribute("href", "/questions?objective=1.1");
  // The report can be copied as plain text.
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await report.getByRole("button", { name: "Copy as text" }).click();
  await expect(report.getByRole("button", { name: "Copied" })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("Weekly progress report: Mon Jan 4 to Sun Jan 10, 2027");
  expect(copied).toContain("Missed goals\n- No study recorded on 1 planned day: Wed Jan 6.");

  // Study time: a chart, the same numbers as a table, and a value on hover.
  const minutes = card(page, "chart-minutes");
  await minutes.getByRole("img").hover();
  await expect(page.getByText("timed study", { exact: true })).toBeVisible();
  await showTable(page, "Study minutes per day");
  await expect(row(minutes, "Mon Jan 4")).toContainText("60");
  await expect(row(minutes, "Wed Jan 6")).toContainText("0");
  await expect(row(minutes, "Mon Jan 11")).toContainText("80");
  await showTable(page, "Weekly consistency");
  await expect(row(card(page, "chart-weeks"), "Mon Jan 4").getByRole("cell")).toHaveText(["5", "5", "3", "130"]);
  await expect(row(card(page, "chart-weeks"), "Mon Jan 11 (so far)").getByRole("cell")).toHaveText(["2", "1", "2", "80"]);
  await expect(card(page, "time-bars")).toContainText("1.0 General Security Concepts2 h");
  await expect(card(page, "time-bars")).toContainText("Diagnostic, review and mock exam days1 h 30 min");

  // Day by day against the plan: each date has its status, and pointing at one says which.
  const strip = card(page, "day-strip");
  await expect(card(page, "chart-daily")).toContainText("A study day was completed on 4 of 6 planned days: 67%.");
  for (const [status, n] of [["completed", 4], ["missed", 1], ["studied", 1], ["pending", 1], ["extra", 1], ["rest", 1]] as const) await expect(strip.locator(`[data-status="${status}"]`)).toHaveCount(n);
  await strip.locator('[data-status="missed"]').hover();
  await expect(card(page, "day-readout")).toHaveText("Wed Jan 6: Planned, nothing recorded.");
  await strip.locator('[data-status="completed"]').last().hover();
  await expect(card(page, "day-readout")).toHaveText("Mon Jan 11: Study day completed (Day 5, 6).");

  // Mastery as it stands today: 1.1 has a score, everything else has none yet.
  const heat = card(page, "mastery-heatmap");
  await expect(heat.getByRole("link")).toHaveCount(27);
  await expect(heat.locator('a[data-step="0"]')).toHaveCount(26);
  const cell = heat.getByRole("link", { name: /^1\.1 / });
  await expect(cell).toHaveAttribute("href", "/objectives#obj-1.1");
  await cell.focus();
  await expect(card(page, "heatmap-readout")).toContainText(/^1\.1 .+, 3 different questions answered\.$/);
  await expect(card(page, "radar-list")).toContainText("2.0 Threats, Vulnerabilities, and Attacksno score yet");

  // Question accuracy, with the concepts missed most.
  await expect(page.getByRole("heading", { name: "Accuracy by domain" })).toBeVisible();
  await showTable(page, "Accuracy by domain");
  await expect(row(card(page, "chart-accuracy-domain"), "1.0 General Security Concepts").getByRole("cell")).toHaveText(["67%", "3", "2"]);
  await expect(row(card(page, "chart-accuracy-domain"), "2.0 Threats, Vulnerabilities, and Attacks").getByRole("cell")).toHaveText(["no answers", "0", "0"]);
  await expect(card(page, "accuracy-meters").getByRole("meter")).toHaveCount(27);
  await expect(card(page, "missed-concepts").getByRole("row")).toHaveCount(2);
  await expect(card(page, "missed-concepts").getByRole("link", { name: /Practice/ })).toHaveAttribute("href", "/questions?objective=1.1&show=missed");
  await expect(card(page, "chart-calibration")).toContainText("1 of 3 answers had no confidence marked.");

  // Nothing submitted yet: the exam and PBQ charts say so instead of drawing an empty plot.
  await expect(card(page, "chart-exams")).toContainText("No mock exam submitted in this range.");
  await expect(card(page, "pbq-trend")).toContainText("No PBQ submitted in this range and topic.");
  await expect(card(page, "chart-recall")).toContainText("The line at 85% is the readiness benchmark.");

  // Pace: where the plan ends, and where the last 14 days' pace would end.
  await expect(card(page, "pace-done")).toContainText("5 of 60");
  await expect(card(page, "pace-plan")).toContainText("Mar 5, 2027");
  await expect(card(page, "pace-plan")).toContainText("1 day before your exam on Mar 6, 2027");
  await expect(card(page, "pace-projection")).toContainText("Jun 15, 2027");
  await expect(card(page, "pace-projection")).toContainText("5 study days in 14 days, 2.5 a week: 101 days after your exam");

  // A domain, then an objective: time is the chosen topic's share, and the question cards follow.
  await page.getByLabel("Exam domain", { exact: true }).selectOption("1");
  await expect(card(page, "filter-summary")).toContainText("(9 days), domain 1.0");
  await expect(card(page, "stat-time")).toContainText("2 h");
  await expect(row(minutes, "Mon Jan 4")).toContainText("0");
  await expect(row(minutes, "Mon Jan 11")).toContainText("80");
  await expect(page.getByRole("heading", { name: "Accuracy by domain" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Study time by objective" })).toBeVisible();
  await expect(card(page, "accuracy-meters").getByRole("meter")).toHaveCount(3);
  await expect(heat.getByRole("link")).toHaveCount(3);
  await page.getByLabel("Objective", { exact: true }).selectOption("1.2");
  await expect(card(page, "filter-summary")).toContainText("objective 1.2");
  await expect(card(page, "stat-time")).toContainText("30 min");
  await expect(row(minutes, "Mon Jan 11")).toContainText("30");
  await expect(card(page, "chart-time")).toContainText("30 min on study days that teach 1.2");
  await expect(card(page, "stat-answers")).toContainText("no answers");
  await expect(card(page, "chart-missed")).toContainText("No answers in this range and topic.");
  // Consistency follows the plan, not a topic.
  await expect(card(page, "chart-daily")).toContainText("4 of 6 planned days");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(card(page, "filter-summary")).toContainText("(30 days), all topics");

  // A range that leaves last week's first days out.
  await page.getByRole("button", { name: "Last 7 days" }).click();
  await expect(card(page, "filter-summary")).toContainText("Jan 6, 2027 to Jan 12, 2027 (7 days)");
  await expect(card(page, "stat-time")).toContainText("2 h");
  await expect(card(page, "stat-days")).toContainText("2 of 4 planned days");

  // On a phone the page does not scroll sideways.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(card(page, "weekly-report")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("analytics: mock exams and their PBQs are charted, and an evening's study lands on that evening", async ({ page }) => {
  const form = EXAM_FORM_BY_ID.get("mock-1")!;
  const on41 = form.questionIds.filter((id) => QUESTION_BY_ID.get(id)!.objectiveId === "4.1").length;
  await seeded(page, (s) => {
    // Mock exam 1 on Saturday with every question on 4.1 missed, then the same form again on Monday with all right.
    s = sitForm(s, "mock-1", (objectiveId) => objectiveId === "4.1", at("2027-01-09", "16:00"));
    return sitForm(s, "mock-1", () => false, at("2027-01-11", "18:00"));
  });
  await page.getByRole("button", { name: "Entire study period" }).click();

  const exams = card(page, "chart-exams");
  await expect(exams).toContainText("A raw percentage, not CompTIA's scaled score: the two cannot be converted.");
  await expect(exams).toContainText("First sitting of a form");
  await expect(exams).toContainText("Repeat of a form (questions already seen)");
  await showTable(page, "Practice exam scores");
  const first = Math.round(((90 - on41) / 90) * 100);
  await expect(row(exams, "#1 Mock exam 1").getByRole("cell")).toHaveText(["Sat Jan 9", `${first}% (${90 - on41})`, "90", "First"]);
  await expect(row(exams, "#2 Mock exam 1").getByRole("cell")).toHaveText(["Mon Jan 11", "100% (90)", "90", "Repeat"]);
  await expect(card(page, "stat-assessments")).toContainText("last one 100% fully correct; 6 PBQs submitted");
  // The PBQs that open each sitting are on the PBQ chart, in exam mode.
  await showTable(page, "Performance-based question results");
  await expect(card(page, "pbq-trend").getByRole("row")).toHaveCount(7);
  // Exam answers count in question accuracy on the day the exam was submitted.
  await expect(card(page, "stat-answers")).toContainText("183");

  // Narrowed to 4.1: the first sitting got none of its questions, the second all of them.
  await page.getByLabel("Objective", { exact: true }).selectOption("4.1");
  await expect(row(exams, "#1 Mock exam 1").getByRole("cell")).toHaveText(["Sat Jan 9", "0% (0)", String(on41), "First"]);
  await expect(row(exams, "#2 Mock exam 1").getByRole("cell")).toHaveText(["Mon Jan 11", `100% (${on41})`, String(on41), "Repeat"]);
  await expect(exams).toContainText("counting only questions on objective 4.1");

  // It is 9 AM. Study day 7 done this evening, from 7:30 PM to 8:15 PM Central, is already tomorrow in UTC.
  await page.clock.setFixedTime(new Date("2027-01-13T02:20:00Z"));
  const { completeSession, startSession } = await import("../../lib/state/actions");
  const s = await readState(page);
  const started = startSession(s, 7, new Date("2027-01-13T01:30:00Z"));
  // The browser stamps a session with the local date. This test process runs in UTC, so set it by hand.
  const tonight = { ...started, sessions: started.sessions.map((x) => (x.completedAt ? x : { ...x, date: "2027-01-12" })) };
  await writeState(page, completeSession(tonight, new Date("2027-01-13T02:15:00Z")));
  await page.goto("/analytics");
  await page.getByRole("button", { name: "Entire study period" }).click();
  await expect(card(page, "filter-summary")).toContainText("Jan 4, 2027 to Jan 12, 2027 (9 days)");
  await card(page, "day-strip").locator('[data-status="completed"]').last().hover();
  await expect(card(page, "day-readout")).toHaveText("Tue Jan 12: Study day completed (Day 7).");
  await expect(card(page, "report-achievements")).toContainText("Completed 3 study days: Day 5, 6 and 7.");
  // The dashboard's streak counts tonight too: Friday, Monday and Tuesday (the weekend is not a planned day).
  await page.goto("/");
  await expect(page.getByRole("main")).toContainText(/Study streak\s*3 days/);
});

test("analytics: an empty record shows no charts", async ({ page }) => {
  await onboard(page);
  await page.goto("/analytics");
  await expect(page.getByText("No activity yet")).toBeVisible();
  await expect(page.getByTestId("weekly-report")).toHaveCount(0);
});
