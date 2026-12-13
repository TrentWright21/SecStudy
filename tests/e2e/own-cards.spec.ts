import { expect, test, type Page } from "@playwright/test";
import { EXAM_FORMS, FLASHCARDS, QUESTION_BY_ID } from "../../lib/content";
import { addCustomCard, introduceCards, reviewCard } from "../../lib/state/actions";
import { readState, sitForm, writeState } from "../helpers/seed";
import { onboard } from "../helpers/session-page";

const written = new RegExp(`0\\s*/\\s*${FLASHCARDS.length} written`);
const ago = (days: number) => new Date(Date.now() - days * 86_400_000);
const stat = (page: Page, label: string) => page.getByRole("main").getByText(label, { exact: true }).locator("..");

test("your own flashcards: write one, review it, edit it, find it and delete it, and none of it reaches the readiness figure", async ({ page }) => {
  await onboard(page);
  await page.goto("/flashcards");
  const own = page.getByTestId("own-cards");
  await expect(own.getByRole("heading")).toHaveText("Your own cards (0)");
  await expect(own).toContainText("they never count toward mastery or the readiness benchmarks");
  await expect(page.getByLabel("Filter by domain").locator("option", { hasText: "Your own cards" })).toHaveCount(0);

  // A card with nothing on it is not saved, and the form says why.
  await page.getByTestId("write-card").click();
  const form = own.getByTestId("custom-card-form");
  await form.getByRole("button", { name: "Add to my deck" }).click();
  await expect(own.getByTestId("custom-card-problems")).toContainText("Write the question for the front of the card.");
  await expect(own.getByTestId("custom-card-problems")).toContainText("Write the answer for the back of the card.");
  await expect(own.getByTestId("own-card")).toHaveCount(0);

  await form.getByLabel(/Front/).fill("Which port does SSH use?");
  await form.getByLabel(/Back/).fill("TCP 22");
  await form.getByLabel(/Note/).fill("It replaced Telnet on TCP 23.");
  await form.getByLabel(/Topic/).selectOption("4.5");
  await form.getByRole("button", { name: "Add to my deck" }).click();

  // The card is in the deck and due at once. It is counted apart from the written cards.
  await expect(own.getByRole("heading")).toHaveText("Your own cards (1)");
  await expect(own.getByTestId("own-card")).toContainText("Which port does SSH use?");
  await expect(own.getByTestId("own-card")).toContainText("0 reviews");
  await expect(page.getByTestId("own-count")).toHaveText("plus 1 of your own");
  await expect(page.getByRole("main")).toContainText(written);
  await expect(stat(page, "Due now")).toContainText("1");

  // It is reviewed like any card, under a filter of its own.
  await page.getByLabel("Filter by domain").selectOption({ label: "Your own cards" });
  await page.getByRole("button", { name: "Review 1 due" }).click();
  const card = page.getByTestId("flashcard");
  await expect(card).toHaveAttribute("data-card-id", /^cc-/);
  await expect(card).toContainText("your card");
  await expect(card).toContainText("4.5");
  await expect(card).not.toContainText("TCP 22");
  await page.getByRole("button", { name: "Show answer" }).click();
  await expect(card).toContainText("TCP 22");
  await expect(card).toContainText("It replaced Telnet on TCP 23.");
  await page.getByRole("group", { name: "Rate your recall" }).getByRole("button", { name: /Good/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Done: 1 review recorded." })).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(own.getByTestId("own-card")).toContainText("1 review ·");
  await expect(stat(page, "Due now")).toContainText("0");

  // Editing changes the text and keeps the schedule.
  await own.getByRole("button", { name: /^Edit card/ }).click();
  await own.getByLabel(/Front/).fill("Which TCP port does SSH listen on by default?");
  await own.getByRole("button", { name: "Save changes" }).click();
  await expect(own.getByTestId("own-card")).toContainText("Which TCP port does SSH listen on by default?");
  await expect(own.getByTestId("own-card")).toContainText("1 review ·");

  // Search finds it and lands on it, not on the list of written cards.
  await page.getByRole("button", { name: /Search objectives/ }).click();
  await page.getByLabel("Search query").fill("SSH listen on by default");
  const hit = page.getByRole("listbox", { name: "Results" }).getByRole("option").first();
  await expect(hit).toContainText("Your card");
  await hit.click();
  await expect(page).toHaveURL(/card=cc-/);
  await expect(own.getByTestId("own-card")).toHaveClass(/bg-accent/);
  await expect(page.getByText("All written cards")).toHaveCount(0);

  // History from earlier days: a second card of your own and one written card, each reviewed twice.
  let state = await readState(page);
  expect(state.customCards).toHaveLength(1);
  const older = addCustomCard(state, { front: "What does CIA stand for?", back: "Confidentiality, integrity, availability", objectiveId: "1.1" }, ago(12));
  state = introduceCards(older.state, ["fc-1-1-001"], ago(12));
  for (const id of [older.cardId!, "fc-1-1-001"]) state = reviewCard(state, id, "good", ago(10));
  state = reviewCard(state, older.cardId!, "again", ago(4));
  state = reviewCard(state, "fc-1-1-001", "good", ago(4));
  await writeState(page, state);

  // The readiness figure counts the written card only, and says what it left out.
  await page.goto("/readiness");
  const benchmarks = page.getByTestId("readiness-benchmarks");
  await expect(benchmarks).toContainText("100% of 1 reviews were recalled (rated Hard, Good or Easy). Reviews of your own cards (1) are not counted.");

  // Deleting asks first, and the choice survives a reload.
  await page.goto("/flashcards");
  await expect(own.getByRole("heading")).toHaveText("Your own cards (2)");
  await expect(page.getByTestId("own-count")).toHaveText("plus 2 of your own");
  const row = own.getByTestId("own-card").filter({ hasText: "What does CIA stand for?" });
  await row.getByRole("button", { name: /^Delete card/ }).click();
  await expect(row.getByRole("alertdialog")).toContainText("Delete this card and its review schedule?");
  await row.getByRole("button", { name: "Keep it" }).click();
  await expect(own.getByTestId("own-card")).toHaveCount(2);
  await row.getByRole("button", { name: /^Delete card/ }).click();
  await row.getByTestId("confirm-delete-card").click();
  await expect(own.getByRole("heading")).toHaveText("Your own cards (1)");
  await page.waitForTimeout(700);
  await page.reload();
  await expect(own.getByRole("heading")).toHaveText("Your own cards (1)");
  await expect(own.getByTestId("own-card")).toContainText("Which TCP port does SSH listen on by default?");
});

test("a flashcard made from a question: in a practice set, on Weak Areas and in a mock exam's review", async ({ page }) => {
  await onboard(page);
  await page.goto("/questions");
  await page.getByRole("button", { name: "Practice with feedback" }).click();

  // Miss the first question. Its explanation offers a card, drafted from the question.
  const el = page.getByTestId("question");
  const q = QUESTION_BY_ID.get((await el.getAttribute("data-question-id"))!)!;
  const role = q.type === "single" ? "radio" : "checkbox";
  const wrong = q.choices.find((c) => !q.correct.includes(c.id))!;
  await el.getByRole(role).filter({ has: page.getByText(wrong.text, { exact: true }) }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByTestId("make-card").click();
  const draft = page.getByTestId("custom-card-form");
  await expect(draft.getByLabel(/Front/)).toHaveValue(q.stem);
  await expect(draft.getByLabel(/Back/)).toHaveValue(q.choices.filter((c) => q.correct.includes(c.id)).map((c) => c.text).join("; "));
  await expect(draft.getByLabel(/Note/)).toHaveValue(q.explanation);
  await expect(draft.getByLabel(/Topic/)).toHaveValue(q.objectiveId);
  await draft.getByLabel(/Front/).fill("My own wording of the missed question");
  await draft.getByRole("button", { name: "Add to my deck" }).click();
  await expect(page.getByTestId("card-made")).toContainText("You have a flashcard made from this question.");
  await expect(page.getByTestId("make-card")).toHaveCount(0);

  // The next question has its own offer, answered right or wrong.
  await page.getByRole("button", { name: /Next question|Finish/ }).click();
  const second = QUESTION_BY_ID.get((await el.getAttribute("data-question-id"))!)!;
  expect(second.id).not.toBe(q.id);
  for (const c of second.choices.filter((x) => second.correct.includes(x.id))) await el.getByRole(second.type === "single" ? "radio" : "checkbox").filter({ has: page.getByText(c.text, { exact: true }) }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByTestId("make-card")).toBeVisible();
  await expect(page.getByTestId("card-made")).toHaveCount(0);

  // Weak Areas lists the miss and knows it already has a card. The link goes to the card.
  await page.goto("/weak-areas");
  const missed = page.getByRole("main").getByRole("listitem").filter({ hasText: q.stem.slice(0, 60) });
  await expect(missed.getByTestId("card-made")).toBeVisible();
  await expect(missed.getByTestId("make-card")).toHaveCount(0);
  await missed.getByRole("link", { name: "Your own cards" }).click();
  await expect(page).toHaveURL(/\/flashcards#own-cards$/);
  const own = page.getByTestId("own-cards");
  await expect(own.getByRole("heading")).toHaveText("Your own cards (1)");
  await expect(own.getByTestId("own-card")).toContainText("My own wording of the missed question");
  await expect(own.getByTestId("own-card")).toContainText("From a question");
  await expect(page.getByRole("button", { name: "Review 1 due" })).toBeEnabled();

  // A mock exam's review offers the same. A question that leans on an exhibit says the front needs rewriting.
  const form = EXAM_FORMS.find((f) => f.id === "mock-1")!;
  const state = sitForm(await readState(page), form.id, () => true, ago(2));
  const sitting = state.exams[state.exams.length - 1];
  const n = sitting.questionIds.findIndex((id) => QUESTION_BY_ID.get(id)!.exhibit) + 1;
  expect(n).toBeGreaterThan(0);
  const exhibit = QUESTION_BY_ID.get(sitting.questionIds[n - 1])!;
  await writeState(page, state);
  await page.goto("/exams");
  await page.getByTestId("exam-form-mock-1").getByRole("button", { name: "View results" }).click();
  const line = page.getByTestId("exam-results").locator("details").filter({ hasText: new RegExp(`Question ${n}(?!\\d)`) });
  await line.locator("summary").click();
  await expect(line.getByTestId("exam-question")).toHaveAttribute("data-question-id", exhibit.id);
  await line.getByTestId("make-card").click();
  await expect(line).toContainText("This question refers to an exhibit, which a card cannot show.");
  await expect(line.getByTestId("custom-card-form").getByLabel(/Front/)).toHaveValue(exhibit.stem);
  await line.getByTestId("custom-card-form").getByLabel(/Front/).fill("A front that stands by itself");
  await line.getByTestId("custom-card-form").getByRole("button", { name: "Add to my deck" }).click();
  await expect(line.getByTestId("card-made")).toBeVisible();
  await page.goto("/flashcards");
  await expect(own.getByRole("heading")).toHaveText("Your own cards (2)");
  await expect(own.getByTestId("own-card").first()).toContainText("A front that stands by itself");
});
