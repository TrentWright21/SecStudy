import { expect, test, type Page } from "@playwright/test";
import { FLASHCARDS, QUESTIONS, QUESTION_BY_ID, isPrerequisite } from "../../lib/content";
import { block, onboard } from "../helpers/session-page";

/** Answer the feedback-mode question on screen by the text of its choices, then move on. Returns the question. */
async function answer(page: Page, how: "right" | "wrong") {
  const el = page.getByTestId("question");
  const q = QUESTION_BY_ID.get((await el.getAttribute("data-question-id"))!)!;
  const role = q.type === "single" ? "radio" : "checkbox";
  const wanted = how === "right" ? q.choices.filter((c) => q.correct.includes(c.id)) : [q.choices.find((c) => !q.correct.includes(c.id))!];
  for (const c of wanted) await el.getByRole(role).filter({ has: page.getByText(c.text, { exact: true }) }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: /Next question|Finish/ }).click();
  return q;
}

test("Day 3: the prerequisite lesson, its packet exercise and its quiz run, and none of it reaches mastery or readiness", async ({ page }) => {
  const prerequisiteQuestions = QUESTIONS.filter((q) => isPrerequisite(q.objectiveId));
  const prerequisiteCards = FLASHCARDS.filter((c) => isPrerequisite(c.objectiveId));
  await onboard(page);
  await page.goto("/today?day=3");
  await expect(page.getByRole("main").getByText("Prerequisite", { exact: true })).toBeVisible();
  await page.getByTestId("start-session").click();

  // Block 1: nothing is due on a new deck. Block 2: the lesson says what it is and what it does not count toward.
  await page.getByTestId("complete-block").click();
  await expect(page.getByTestId("prerequisite-note")).toContainText("Not an SY0-801 exam objective");
  await expect(page.getByTestId("prerequisite-note")).toContainText("count toward no objective's mastery and no readiness benchmark");
  await expect(page.getByText("This lesson has not been written yet")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "The ports worth knowing by heart" })).toBeVisible();
  await page.getByTestId("complete-block").click();

  // Block 3: the packet exercise. A wrapper picked too early is refused; the order is TCP, IP, Ethernet.
  const journey = page.getByTestId("packet-journey");
  await expect(page.getByTestId("pdu")).toContainText("Built so far: data");
  await page.getByTestId("wrap-ip").click();
  await expect(journey.getByRole("status")).toContainText("Not yet. IP carries a transport segment");
  for (const id of ["tcp", "ip", "eth"]) await page.getByTestId(`wrap-${id}`).click();
  await expect(page.getByTestId("pdu-eth")).toContainText("source laptop MAC, destination gateway MAC");

  // Five stops, one answer each. The panel shows the headers as they arrive: new MAC addresses after the router, a new source after NAT.
  await page.getByTestId("read-mac").click();
  await page.getByTestId("journey-next").click();
  await page.getByTestId("read-ip").click();
  await page.getByTestId("journey-next").click();
  await expect(page.getByTestId("pdu-eth")).toContainText("source router MAC, destination firewall MAC");
  await expect(page.getByTestId("pdu-ip")).toContainText("source 10.44.7.25");
  await page.getByTestId("read-mac").click(); // wrong: a packet filter reads addresses, protocol and ports
  await expect(journey).toContainText("Not this one.");
  await expect(page.getByTestId("read-l4")).toContainText("(correct)");
  await page.getByTestId("journey-next").click();
  await expect(page.getByTestId("pdu-ip")).toContainText("source 198.51.100.44");
  await page.getByTestId("read-l7").click();
  await page.getByTestId("journey-next").click();
  await page.getByTestId("read-port").click();
  await page.getByTestId("journey-next").click();
  await expect(page.getByTestId("journey-score")).toContainText("6 of 8 steps right on the first try.");
  await page.getByTestId("complete-block").click();

  // Block 4: the lesson's own six questions, one answered wrongly. The result is filed under prerequisites, not under a domain.
  await expect(page.getByRole("progressbar", { name: "Question progress" })).toHaveAttribute("aria-valuemax", "6");
  const missed = await answer(page, "wrong");
  expect(isPrerequisite(missed.objectiveId)).toBe(true);
  for (let i = 1; i < 6; i++) await answer(page, "right");
  const summary = page.getByTestId("set-summary");
  await expect(summary).toContainText("5 of 6 fully correct");
  await expect(summary).toContainText("Prerequisites (not on the exam)");
  await page.getByTestId("next-block").click();

  // Block 5: the summary names the miss and says how it comes back.
  await expect(block(page, 5)).toHaveAttribute("aria-current", "step");
  await expect(page.getByRole("main")).toContainText("These are prerequisite questions, on no exam objective. The review that opens later study days brings them back, one a day, until each is answered right.");
  await expect(page.getByRole("main")).toContainText(missed.stem);
  await page.getByTestId("complete-block").click();
  await page.getByTestId("finish-session").click();

  // Six answers are saved, and no mastery figure or readiness benchmark has moved.
  await page.goto("/readiness");
  const readiness = page.getByRole("main");
  await expect(readiness).toContainText("0 of 27 objectives have 6+ distinct practice questions answered");
  await expect(readiness).toContainText("0 of 5 domains have mastery evidence so far.");
  await expect(readiness).toContainText("No first attempts outside the diagnostic yet.");
  await page.goto("/weak-areas");
  await expect(page.getByRole("main")).toContainText("No weak areas detected yet");

  // The lesson's cards are in the deck, and the bank offers its questions only under their own entry.
  await page.goto("/flashcards");
  await expect(page.getByRole("main")).toContainText(new RegExp(`${prerequisiteCards.length}\\s*/\\s*${FLASHCARDS.length} written`));
  await page.goto("/questions");
  const bank = page.getByRole("main");
  const exam = QUESTIONS.filter((q) => (q.pool === "practice" || q.pool === "lesson-check") && !isPrerequisite(q.objectiveId)).length;
  await expect(bank).toContainText(`${exam} matching`);
  await bank.getByRole("combobox").first().selectOption({ label: "Prerequisites (not on the exam)" });
  await expect(bank).toContainText(`${prerequisiteQuestions.length} matching`);
  await page.goto("/modules");
  await expect(page.getByRole("region", { name: "Prerequisites (not on the exam)" })).toContainText("Networking foundations for Security+");
});
