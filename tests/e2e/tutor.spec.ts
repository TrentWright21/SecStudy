import { expect, test, type Page } from "@playwright/test";
import { screenProblems } from "../helpers/axe";
import { fullRecord, RECORD_LESSON } from "../helpers/full-record";
import { readState, writeState } from "../helpers/seed";
import { onboard } from "../helpers/session-page";
import { MOCK_REPLY, mockTutor } from "../helpers/tutor-mock";

/**
 * The tutor's screens with the tutor switched on. The built app keeps the real tutor off, so
 * every request to /api/tutor is answered by the test (tests/helpers/tutor-mock.ts): no provider
 * is contacted and nothing is billed. The last two tests use the real, switched-off tutor.
 */

async function seeded(page: Page) {
  await onboard(page);
  await writeState(page, fullRecord(await readState(page), new Date()));
}

test("the study coach asks only when pressed, sends the progress summary without the name, and keeps today's advice", async ({ page }) => {
  const tutor = await mockTutor(page);
  await seeded(page);
  await page.goto("/");
  const coach = page.getByTestId("study-coach");
  await expect(coach.getByRole("button", { name: "Ask the coach what to focus on today" })).toBeVisible();
  await expect(coach.getByTestId("coach-sent")).toContainText("sends your progress summary to stand-in (stand-in-model)");
  // Opening the dashboard costs nothing: no request is made until the button is pressed.
  expect(tutor.sent).toHaveLength(0);

  await coach.getByRole("button", { name: "Ask the coach what to focus on today" }).click();
  await expect(coach.getByTestId("coach-advice")).toContainText("clear the due flashcards");
  await expect(coach.getByTestId("coach-advice")).toContainText("not a prediction of your exam result");
  expect(tutor.sent).toHaveLength(1);
  const sent = tutor.sent[0];
  expect(sent.mode).toBe("coach");
  expect(sent.learner).toMatchObject({ studyDay: 13, daysDone: 12, daysToExam: 45 });
  expect(sent.learner?.weak.length).toBeGreaterThan(0);
  expect(sent.learner?.missed).toHaveLength(5);
  // The name given at onboarding is in the record and stays there.
  expect(JSON.stringify(sent)).not.toContain("Trent");
  expect(await screenProblems(page)).toEqual([]);

  // The advice is saved: it is there after a reload without another request.
  await page.waitForTimeout(700);
  await page.reload();
  await expect(coach.getByTestId("coach-advice")).toContainText("asked earlier today");
  expect(tutor.sent).toHaveLength(1);

  // It continues on the tutor page, where the conversation is listed as the coach's.
  await coach.getByRole("link", { name: "Continue in the tutor" }).click();
  await expect(page).toHaveURL(/\/tutor\?chat=/);
  await expect(page.getByRole("log")).toContainText("clear the due flashcards");
  await expect(page.getByTestId("saved-chats")).toContainText("Study coach");
});

test("with sharing turned off the chat sends no summary and the coach says what it needs", async ({ page }) => {
  const tutor = await mockTutor(page);
  await seeded(page);
  await page.goto("/tutor");
  const sentBox = page.getByTestId("tutor-sent");
  await sentBox.locator("summary").click();
  await expect(sentBox.getByTestId("tutor-sent-list")).toContainText("your progress summary");
  await sentBox.getByRole("checkbox", { name: /Include my progress summary/ }).uncheck();
  await expect(sentBox.getByTestId("tutor-sent-list")).not.toContainText("your progress summary");

  await page.getByLabel("Message the tutor").fill("What is a CRL?");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.getByRole("log")).toContainText("published on a schedule");
  expect(tutor.sent).toHaveLength(1);
  expect(tutor.sent[0].learner).toBeUndefined();
  expect(tutor.sent[0].note).toBeUndefined();

  await page.goto("/");
  const coach = page.getByTestId("study-coach");
  await expect(coach.getByTestId("coach-needs-sharing")).toBeVisible();
  await coach.getByRole("button", { name: "Turn sharing on" }).click();
  await expect(coach.getByRole("button", { name: "Ask the coach what to focus on today" })).toBeVisible();
  expect(tutor.sent).toHaveLength(1);
});

test("a note goes to the tutor only when it is attached, and the page says so", async ({ page }) => {
  const tutor = await mockTutor(page);
  await seeded(page);
  await page.goto("/tutor");
  // Nothing is attached at first, so the note starter is not offered.
  await expect(page.getByRole("button", { name: "Review my attached note" })).toHaveCount(0);
  const sentBox = page.getByTestId("tutor-sent");
  await sentBox.locator("summary").click();
  await sentBox.getByLabel("Attach one of my notes").selectOption({ label: "PKI chain" });
  await expect(sentBox.getByTestId("tutor-sent-list")).toContainText('the note "PKI chain"');

  await page.getByRole("button", { name: "Review my attached note" }).click();
  await expect(page.getByRole("log")).toContainText("a CRL is not live");
  expect(tutor.sent).toHaveLength(1);
  expect(tutor.sent[0]).toMatchObject({ mode: "review-note", note: { title: "PKI chain", body: "Chain: **leaf**, intermediate, root.\n- CRL is a list" } });
  // The other note in the record was not sent.
  expect(JSON.stringify(tutor.sent[0])).not.toContain("Read the last line first.");
});

for (const [name, viewport] of [
  ["a desktop", { width: 1280, height: 900 }],
  ["a phone", { width: 390, height: 844 }],
] as const) {
  test(`on ${name}, the lesson panel opens beside the lesson, adds a suggested flashcard, and keeps its conversation`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const tutor = await mockTutor(page);
    await seeded(page);
    await page.goto(`/modules/${RECORD_LESSON}`);
    const toggle = page.getByTestId("open-tutor-panel");
    const panel = page.getByTestId("tutor-panel");
    await expect(panel).toBeHidden();
    await toggle.click();
    await expect(panel).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(panel.getByLabel("Message the tutor")).toBeFocused();
    if (viewport.width >= 1200) {
      // The lesson is still readable beside the panel: its heading is not under it.
      const heading = await page.getByRole("main").getByRole("heading", { level: 1 }).boundingBox();
      const box = await panel.boundingBox();
      expect(heading!.x + heading!.width).toBeLessThanOrEqual(box!.x);
    }

    await panel.getByRole("button", { name: "Make flashcards" }).click();
    await expect(panel.getByTestId("suggested-cards").getByRole("listitem")).toHaveCount(2);
    expect(tutor.sent[0]).toMatchObject({ mode: "flashcards", lessonId: RECORD_LESSON });
    // After a starter is pressed the keyboard is in the message box, not lost.
    await expect(panel.getByLabel("Message the tutor")).toBeFocused();

    const add = panel.getByRole("button", { name: "Add to my cards: What does a CRL list?" });
    await add.focus();
    await page.keyboard.press("Enter");
    const added = panel.getByRole("button", { name: "In your cards: What does a CRL list?" });
    await expect(added).toBeFocused();
    expect(await screenProblems(page)).toEqual([]);

    // Escape closes the panel and returns to the button that opened it; the conversation stays.
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(toggle).toBeFocused();
    await toggle.click();
    await expect(panel.getByRole("log")).toContainText("What does OCSP stapling change?");

    // It is saved with the lesson and comes back after a reload, and the card is in the deck.
    await page.waitForTimeout(700);
    await page.reload();
    await toggle.click();
    await expect(panel.getByRole("log")).toContainText("What does OCSP stapling change?");
    await expect(panel.getByRole("button", { name: "In your cards: What does a CRL list?" })).toBeVisible();
    const state = await readState(page);
    const card = state.customCards.find((c) => c.front === "What does a CRL list?");
    expect(card).toMatchObject({ back: "Certificates revoked before their expiry date.", objectiveId: "1.3" });
    expect(card?.note).toMatch(/Suggested by the AI tutor/);
    expect(state.tutor.chats.filter((c) => c.place === "lesson" && c.lessonId === RECORD_LESSON)).toHaveLength(1);
  });
}

test("the tutor page keeps conversations, continues one, and deletes them", async ({ page }) => {
  const tutor = await mockTutor(page);
  await seeded(page);
  await page.goto("/tutor");
  await expect(page.getByTestId("saved-chats")).toHaveCount(0);
  await page.getByLabel("Focus objective").selectOption("1.3");
  await page.getByLabel("Message the tutor").fill("What is a CRL?");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("log")).toContainText("published on a schedule");
  await expect(page.getByTestId("tutor-requests-left")).toContainText("39 of 40 requests left today");
  expect(tutor.sent[0]).toMatchObject({ mode: "teach", objectiveId: "1.3", history: [] });

  // A second question carries the first exchange as history.
  await page.getByLabel("Message the tutor").fill("And OCSP?");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("log").getByText("And OCSP?")).toBeVisible();
  await expect.poll(() => tutor.sent.length).toBe(2);
  expect(tutor.sent[1].history).toEqual([
    { role: "user", content: "What is a CRL?" },
    { role: "assistant", content: MOCK_REPLY.default },
  ]);

  const saved = page.getByTestId("saved-chats");
  await expect(saved.getByRole("listitem")).toHaveCount(1);
  await expect(saved).toContainText("Tutor page, objective 1.3");
  await expect(saved).toContainText("4 messages");
  expect(await screenProblems(page)).toEqual([]);

  // A new conversation empties the box; the saved one can be opened and continued.
  await page.getByRole("button", { name: "New conversation" }).click();
  await expect(page.getByRole("log")).toContainText("Ask about any Security+ topic");
  await saved.locator("summary").click();
  await saved.getByRole("button", { name: "Continue this conversation" }).click();
  await expect(page.getByRole("log").getByText("And OCSP?")).toBeVisible();
  await expect(page.getByLabel("Focus objective")).toHaveValue("1.3");

  await saved.getByRole("button", { name: "Delete all" }).click();
  await saved.getByRole("button", { name: "Delete all 1" }).click();
  await expect(page.getByTestId("saved-chats")).toHaveCount(0);
  await expect(page.getByRole("log")).toContainText("Ask about any Security+ topic");
  await page.waitForTimeout(700);
  expect((await readState(page)).tutor.chats).toEqual([]);
});

test("Settings shows the usage figures the server reports, with a spending estimate only when prices are set", async ({ page }) => {
  const tutor = await mockTutor(page, { limit: 25, prices: { inputPerMTok: 4, outputPerMTok: 20 } });
  await seeded(page);
  await page.goto("/tutor");
  await page.getByLabel("Message the tutor").fill("What is a CRL?");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("log")).toContainText("published on a schedule");
  expect(tutor.sent).toHaveLength(1);

  await page.goto("/settings");
  const usage = page.getByTestId("ai-usage");
  await expect(usage.getByTestId("ai-availability")).toContainText("Enabled");
  await expect(usage.getByTestId("ai-settings")).toContainText("stand-in, stand-in-model");
  await expect(usage.getByTestId("ai-settings")).toContainText("25 requests a day, replies up to 1,200 tokens");
  await expect(usage.getByTestId("ai-requests-today")).toContainText("1 of 25");
  await expect(usage.getByTestId("ai-requests-today")).toContainText("24 left");
  await expect(usage.getByTestId("ai-input-today")).toContainText("1,500");
  await expect(usage.getByTestId("ai-output-today")).toContainText("60");
  // 1,500 input tokens at $4 and 60 output tokens at $20 a million is $0.0072.
  await expect(usage.getByTestId("ai-cost-today")).toContainText("under $0.01");
  await expect(usage.getByTestId("ai-cost-today")).toContainText("Not your bill");
  await expect(usage.getByTestId("ai-token-source")).toHaveText("Of 1 request: 1 counted by the provider.");
  await expect(usage.getByRole("table")).toContainText("7-day total");
  await expect(usage).toContainText("They are not your provider's bill");
  expect(await screenProblems(page)).toEqual([]);
});

test("without prices the usage card makes no spending estimate", async ({ page }) => {
  await mockTutor(page);
  await seeded(page);
  await page.goto("/settings");
  const usage = page.getByTestId("ai-usage");
  await expect(usage.getByTestId("ai-cost-today")).toContainText("No estimate");
  await expect(usage.getByTestId("ai-cost-today")).toContainText("the app holds no price list");
  await expect(usage.getByRole("columnheader", { name: "Estimated spending" })).toHaveCount(0);
  await expect(usage).toContainText("AI_PRICE_INPUT_PER_MTOK");
});

test("a refused request shows the server's reason and hands the question back", async ({ page }) => {
  await mockTutor(page, { refuse: { status: 429, error: "Daily AI limit of 40 requests reached. It resets at midnight." } });
  await seeded(page);
  await page.goto("/tutor");
  await page.getByLabel("Message the tutor").fill("What is a CRL?");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("log").getByRole("alert")).toHaveText("Daily AI limit of 40 requests reached. It resets at midnight.");
  // The question is not left in the conversation as if it had been answered; it is back in the box to send again.
  await expect(page.getByLabel("Message the tutor")).toHaveValue("What is a CRL?");
  await expect(page.getByRole("log")).toContainText("Ask about any Security+ topic");
  await expect(page.getByTestId("saved-chats")).toHaveCount(0);
});

test.describe("in the light theme", () => {
  test("the coach's advice, a conversation, the lesson panel and the usage card pass the accessibility checker", async ({ page }) => {
    await mockTutor(page, { prices: { inputPerMTok: 4, outputPerMTok: 20 } });
    await onboard(page);
    await writeState(page, fullRecord(await readState(page), new Date(), "light"));
    await expect(page.locator("html")).toHaveClass(/light/);
    const found: Record<string, string[]> = {};
    const check = async (name: string) => {
      const lines = await screenProblems(page);
      if (lines.length) found[name] = lines;
    };

    await page.goto("/");
    await page.getByTestId("study-coach").getByRole("button", { name: "Ask the coach what to focus on today" }).click();
    await expect(page.getByTestId("coach-advice")).toContainText("clear the due flashcards");
    await check("dashboard with the coach's advice");

    await page.goto("/tutor");
    await page.getByRole("button", { name: "Make flashcards on this objective" }).click();
    await expect(page.getByTestId("suggested-cards")).toBeVisible();
    await page.getByTestId("tutor-sent").locator("summary").click();
    await page.getByTestId("saved-chats").locator("summary").first().click();
    await check("tutor page with a conversation, what is sent, and a saved conversation open");

    await page.goto(`/modules/${RECORD_LESSON}`);
    await page.getByTestId("open-tutor-panel").click();
    await page.getByTestId("tutor-panel").getByRole("button", { name: "Summarize this lesson" }).click();
    await expect(page.getByTestId("tutor-panel").getByRole("log")).toContainText("published on a schedule");
    await check("lesson with the tutor panel open");

    await page.goto("/settings");
    await expect(page.getByTestId("ai-requests-today")).toContainText("3 of 40");
    await check("settings with usage figures");
    expect(found).toEqual({});
  });
});

test("the tutor panel and the coach stay off while a mock exam is being sat", async ({ page }) => {
  const tutor = await mockTutor(page);
  await seeded(page);
  await page.goto("/exams");
  await page.getByTestId("exam-form-mock-3").getByRole("button").first().click();
  await page.getByTestId("begin-exam").click();
  await expect(page.getByTestId("exam-position")).toBeVisible();
  await page.waitForTimeout(700);

  await page.goto(`/modules/${RECORD_LESSON}`);
  await page.getByTestId("open-tutor-panel").click();
  await expect(page.getByTestId("tutor-panel-blocked")).toBeVisible();
  await expect(page.getByTestId("tutor-panel").getByLabel("Message the tutor")).toHaveCount(0);
  await page.goto("/");
  await expect(page.getByTestId("study-coach")).toContainText("The coach is off while a mock exam");
  await page.goto("/tutor");
  await expect(page.getByTestId("tutor-exam-block")).toBeVisible();
  expect(tutor.sent).toHaveLength(0);
});

test("with the tutor off (the real setting in the built app) nothing offers it and every page says so", async ({ page }) => {
  await seeded(page);
  await page.goto("/");
  await expect(page.getByTestId("coach-off")).toContainText("The AI coach is off");
  await expect(page.getByTestId("study-coach").getByRole("button")).toHaveCount(0);
  // The rule-based next step is there without it.
  await expect(page.getByRole("link", { name: /Recommended next:/ })).toBeVisible();

  await page.goto(`/modules/${RECORD_LESSON}`);
  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText(/AI tutor unavailable/).first()).toBeVisible();
  await expect(page.getByTestId("open-tutor-panel")).toHaveCount(0);

  await page.goto("/settings");
  const usage = page.getByTestId("ai-usage");
  await expect(usage.getByTestId("ai-availability")).toContainText("Disabled");
  await expect(usage.getByTestId("ai-requests-today")).toContainText("0 of 100");
});
