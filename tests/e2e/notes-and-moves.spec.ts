import { expect, test, type Page } from "@playwright/test";
import { CURRICULUM, FLASHCARDS, LESSON_BY_ID, QUESTION_BY_ID, topicLabel } from "../../lib/content";
import { introduceCards, reviewCard, setCardNote } from "../../lib/state/actions";
import { addDays, formatDate, toISODate } from "../../lib/scheduling/dates";
import { readState, sitForm, writeState } from "../helpers/seed";
import { choose, onboard } from "../helpers/session-page";

const ago = (days: number) => new Date(Date.now() - days * 86_400_000);
const shortDate = (iso: string) => formatDate(iso, { month: "short", day: "numeric", year: "numeric" });

test("a written card carries your note and shows its review history, in the reviewer, the card list and search", async ({ page }) => {
  await onboard(page);
  await page.goto("/flashcards");
  await page.getByRole("button", { name: "Browse all cards" }).click();
  const first = page.getByTestId("written-card").first();
  const cardId = (await first.getAttribute("data-card-id"))!;
  expect(cardId).toBe(FLASHCARDS[0].id);

  // A card that is not in the deck has no schedule to keep a note with.
  await expect(first.getByRole("button", { name: "Note and history" })).toHaveCount(0);
  await first.getByRole("button", { name: "Add to deck" }).click();
  await first.getByRole("button", { name: "Note and history" }).click();
  await expect(first.getByTestId("card-history")).toHaveText("No reviews of this card yet.");
  await first.getByRole("button", { name: "Hide" }).click();
  await expect(first.getByTestId("card-details")).toHaveCount(0);

  // In the reviewer the note is offered once the answer is showing. Typing digits in it rates nothing.
  await page.getByRole("button", { name: "Review 1 due" }).click();
  await expect(page.getByTestId("flashcard")).toHaveAttribute("data-card-id", cardId);
  await expect(page.getByTestId("card-extras")).toHaveCount(0);
  await page.getByRole("button", { name: "Show answer" }).click();
  const extras = page.getByTestId("card-extras");
  await extras.getByTestId("add-card-note").click();
  await extras.getByLabel("Your note on this card").pressSequentially("Layers 1 2 3 4: Please Do Not Throw");
  await extras.getByRole("button", { name: "Save note" }).click();
  await expect(extras.getByTestId("card-note")).toContainText("Layers 1 2 3 4: Please Do Not Throw");
  await expect(page.getByTestId("flashcard")).toHaveAttribute("data-card-id", cardId);
  await extras.getByText("Review history").click();
  await expect(extras.getByTestId("card-history")).toHaveText("No reviews of this card yet.");
  await page.getByRole("group", { name: "Rate your recall" }).getByRole("button", { name: /Good/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Done: 1 review recorded." })).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();

  // The list, still open behind the reviewer, marks the card and shows the note with the one review.
  await expect(first).toContainText("Has your note");
  await first.getByRole("button", { name: "Note and history" }).click();
  const details = first.getByTestId("card-details");
  await expect(details.getByTestId("card-note")).toContainText("Layers 1 2 3 4: Please Do Not Throw");
  const today = toISODate(new Date());
  await expect(details.getByTestId("card-history")).toContainText(`Reviewed 1 time since ${shortDate(today)}; rated Again 0 times.`);
  const rows = details.getByTestId("card-history").locator("tbody tr");
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("Good");
  await expect(rows.first()).toContainText("First review");

  // The note is edited in place, and it outlives a reload.
  await details.getByRole("button", { name: "Edit note" }).click();
  await details.getByLabel("Your note on this card").fill("Please Do Not Throw Sausage Pizza Away.");
  await details.getByRole("button", { name: "Save note" }).click();
  await expect(details.getByTestId("card-note")).toContainText("Sausage Pizza");
  await page.waitForTimeout(700);
  await page.reload();
  await expect(page.getByRole("button", { name: "Browse all cards" })).toBeVisible();

  // Search reads the note. From this same page, with the list closed, it opens the list on the card with its note showing.
  await page.getByRole("button", { name: /Search objectives/ }).click();
  await page.getByLabel("Search query").fill("Sausage Pizza");
  const hit = page.getByRole("listbox", { name: "Results" }).getByRole("option").first();
  await expect(hit).toContainText("Card note");
  await expect(hit).toContainText(FLASHCARDS[0].front);
  await hit.click();
  await expect(page).toHaveURL(new RegExp(`card=${cardId}`));
  await expect(first.getByTestId("card-note")).toContainText("Please Do Not Throw Sausage Pizza Away.");
  await expect(first).toContainText("Has your note");
  await expect(first).toBeInViewport();

  // Removing the note takes the mark off the card.
  await first.getByRole("button", { name: "Edit note" }).click();
  await first.getByRole("button", { name: "Remove note" }).click();
  await expect(first.getByTestId("card-note")).toHaveCount(0);
  await expect(first.getByTestId("add-card-note")).toBeVisible();
  await expect(first).not.toContainText("Has your note");

  // A card far down the list with a longer history: three reviews on three days, one of them forgotten.
  const other = FLASHCARDS[300].id;
  let state = introduceCards(await readState(page), [other], ago(12));
  state = reviewCard(state, other, "good", ago(10));
  state = reviewCard(state, other, "again", ago(4));
  state = reviewCard(state, other, "hard", ago(1));
  state = setCardNote(state, other, "Seeded note", ago(1));
  await writeState(page, state);
  await page.goto(`/flashcards?card=${other}`);
  const second = page.locator(`[data-testid="written-card"][data-card-id="${other}"]`);
  await expect(second).toBeInViewport();
  await expect(second.getByTestId("card-note")).toContainText("Seeded note");
  const history = second.getByTestId("card-history");
  await expect(history).toContainText(`Reviewed 3 times since ${shortDate(toISODate(ago(10)))}; rated Again 1 time.`);
  const lines = history.locator("tbody tr");
  await expect(lines).toHaveCount(3);
  // Newest first, each with the gap since the review before it.
  await expect(lines.nth(0)).toContainText(shortDate(toISODate(ago(1))));
  await expect(lines.nth(0)).toContainText("Hard");
  await expect(lines.nth(0)).toContainText("3 days");
  await expect(lines.nth(1)).toContainText("Again");
  await expect(lines.nth(1)).toContainText("6 days");
  await expect(lines.nth(1)).toContainText(/\d+%/);
  await expect(lines.nth(2)).toContainText("Good");
  await expect(lines.nth(2)).toContainText("First review");

  // The reviewer shows the same history under the answer when the card comes due.
  await page.getByRole("button", { name: /^Review \d+ due$/ }).click();
  await expect(page.getByTestId("flashcard")).toHaveAttribute("data-card-id", other);
  await page.getByRole("button", { name: "Show answer" }).click();
  await expect(page.getByTestId("card-extras").getByTestId("card-note")).toContainText("Seeded note");
  await page.getByTestId("card-extras").getByText("Review history").click();
  await expect(page.getByTestId("card-extras").getByTestId("card-history").locator("tbody tr")).toHaveCount(3);
});

test("a note added on a lesson, under an answered question and in a mock exam's review is listed on the Notes page with what it is about", async ({ page }) => {
  await onboard(page);
  const lesson = LESSON_BY_ID.get("les-1-3-pki-certificates")!;

  // On a lesson: the button opens a form named after the lesson. A note with no text is not saved.
  await page.goto(`/modules/${lesson.id}`);
  const onLesson = page.getByTestId("attach-note");
  await expect(onLesson.getByTestId("note-toggle")).toHaveText("Add a note on this lesson");
  await onLesson.getByTestId("note-toggle").click();
  const panel = onLesson.getByTestId("note-panel");
  await expect(panel.getByLabel("Note title")).toHaveValue(lesson.title);
  await expect(panel.getByRole("button", { name: "Save note" })).toBeDisabled();
  await panel.getByLabel(/Note text/).fill("Chain: **leaf**, intermediate, root.\n- CRL is a list");
  await panel.getByLabel("Tags, comma separated (optional)").fill("PKI, Certs, pki");
  await panel.getByRole("button", { name: "Save note" }).click();
  await expect(panel.getByRole("status")).toContainText("with a link back to this lesson");
  await expect(onLesson.getByTestId("note-toggle")).toHaveText("Your notes on this lesson (1)");
  const attached = panel.getByTestId("attached-note");
  await expect(attached.locator("strong")).toHaveText("leaf");
  await expect(attached).toContainText("#pki");
  await expect(attached).toContainText("#certs");
  await expect(attached.getByText("#pki")).toHaveCount(1);

  // Changing it keeps it one note; a second one is its own note.
  await attached.getByRole("button", { name: `Edit note: ${lesson.title}` }).click();
  await panel.getByLabel(/Note text/).fill("Chain: **leaf**, intermediate, root.\n- CRL is a list\n- OCSP asks about one certificate");
  await panel.getByRole("button", { name: "Save changes" }).click();
  await expect(panel.getByTestId("attached-note")).toHaveCount(1);
  await expect(panel.getByTestId("attached-note")).toContainText("OCSP asks about one certificate");
  await panel.getByRole("button", { name: "Write another note" }).click();
  await panel.getByLabel("Note title").fill("Wildcard scope");
  await panel.getByLabel(/Note text/).fill("A wildcard covers one level of subdomain only.");
  await panel.getByRole("button", { name: "Save note" }).click();
  await expect(onLesson.getByTestId("note-toggle")).toHaveText("Your notes on this lesson (2)");

  // On a question: nothing is offered until the answer is on screen.
  await page.goto("/questions");
  await page.getByTestId("start-quiz").click();
  await expect(page.getByTestId("question")).toBeVisible();
  await expect(page.getByTestId("note-toggle")).toHaveCount(0);
  const q = await choose(page, "wrong");
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByTestId("note-toggle")).toHaveText("Add a note on this question");
  await page.getByTestId("note-toggle").click();
  const onQuestion = page.getByTestId("note-panel");
  await expect(onQuestion.getByLabel("Note title")).toHaveValue(/^Question: /);
  await onQuestion.getByLabel(/Note text/).fill("I picked the distractor. Read the last line of the stem first.");
  await onQuestion.getByRole("button", { name: "Save note" }).click();
  await expect(onQuestion.getByRole("status")).toContainText("shown with this question and its answer");
  await expect(page.getByTestId("note-toggle")).toHaveText("Your notes on this question (1)");
  // The next question starts with no note of its own.
  await page.getByRole("button", { name: /Next question|Finish/ }).click();
  await choose(page, "right");
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByTestId("note-toggle")).toHaveText("Add a note on this question");

  // The Notes page lists all three, each with what it is about.
  await page.goto("/notes");
  const notes = page.getByTestId("note");
  await expect(notes).toHaveCount(3);
  const lessonNote = notes.filter({ hasText: "OCSP asks about one certificate" });
  await expect(lessonNote.getByTestId("note-about")).toHaveText(`Lesson: ${lesson.title}`);
  await expect(lessonNote.getByRole("link", { name: lesson.title })).toHaveAttribute("href", `/modules/${lesson.id}`);
  const questionNote = notes.filter({ hasText: "I picked the distractor." });
  const about = questionNote.getByTestId("note-about");
  await expect(about.locator("summary")).toContainText(topicLabel(q.objectiveId));
  await expect(about.locator("summary")).toContainText(q.stem.slice(0, 60));
  await about.locator("summary").click();
  const answer = q.choices.filter((c) => q.correct.includes(c.id)).map((c) => c.text).join("; ");
  await expect(about).toContainText(`Answer: ${answer}`);
  await expect(about).toContainText(q.explanation);

  // The filter picks notes by what they are on. A note written here is on neither.
  const filter = page.getByLabel("Attached to");
  await filter.selectOption({ label: "On a question" });
  await expect(notes).toHaveCount(1);
  await expect(notes).toContainText("I picked the distractor.");
  await filter.selectOption({ label: "On a lesson" });
  await expect(notes).toHaveCount(2);
  await filter.selectOption({ label: "On neither" });
  await expect(notes).toHaveCount(0);
  await expect(page.getByRole("main")).toContainText("Try another search, tag or filter.");
  await page.getByRole("button", { name: "New note" }).click();
  await page.getByLabel("Note title").fill("Exam day plan");
  await page.getByLabel("Note body").fill("Flag the PBQs and come back to them.");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(notes).toHaveCount(1);
  await expect(notes.getByTestId("note-about")).toHaveCount(0);
  await filter.selectOption({ label: "All notes" });
  await expect(notes).toHaveCount(4);

  // The export says what each note is on.
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export Markdown" }).click()]);
  const fs = await import("node:fs/promises");
  const markdown = await fs.readFile(await download.path(), "utf8");
  expect(markdown).toContain(`Lesson: ${lesson.title}`);
  expect(markdown).toContain(`Question (${topicLabel(q.objectiveId)}): ${q.stem}`);
  expect(markdown).toContain("# Exam day plan");

  // A link can open the page on one kind of note, and the lesson shows its notes again.
  await page.waitForTimeout(700);
  await page.goto("/notes?attached=question");
  await expect(page.getByLabel("Attached to")).toHaveValue("question");
  await expect(notes).toHaveCount(1);
  await page.goto(`/modules/${lesson.id}`);
  await expect(page.getByTestId("note-toggle")).toHaveText("Your notes on this lesson (2)");

  // A mock exam's review offers a note on each question too.
  const state = sitForm(await readState(page), "mock-1", () => true, ago(2));
  const sitting = state.exams[state.exams.length - 1];
  const examQuestion = QUESTION_BY_ID.get(sitting.questionIds[0])!;
  await writeState(page, state);
  await page.goto("/exams");
  await page.getByTestId("exam-form-mock-1").getByRole("button", { name: "View results" }).click();
  const line = page.getByTestId("exam-results").locator("details").filter({ hasText: /Question 1(?!\d)/ });
  await line.locator("summary").click();
  await expect(line.getByTestId("exam-question")).toHaveAttribute("data-question-id", examQuestion.id);
  await line.getByTestId("note-toggle").click();
  await line.getByLabel(/Note text/).fill("Missed in mock 1: slow down on this topic.");
  await line.getByRole("button", { name: "Save note" }).click();
  await expect(line.getByTestId("note-toggle")).toHaveText("Your notes on this question (1)");
  await page.goto("/notes?attached=question");
  await expect(notes).toHaveCount(2);
  await expect(notes.filter({ hasText: "Missed in mock 1" }).getByTestId("note-about").locator("summary")).toContainText(examQuestion.stem.slice(0, 60));
});

/** The date a Roadmap row shows, as printed ("Thu, Dec 17"). */
async function rowDate(page: Page, day: number) {
  const text = await page.getByTestId(`roadmap-day-${day}`).innerText();
  return /(Mon|Tue|Wed|Thu|Fri|Sat|Sun), [A-Z][a-z]+ \d+/.exec(text)![0];
}
const rowDateOf = (iso: string) => formatDate(iso, { weekday: "short", month: "short", day: "numeric" });

test("a study day moved by hand: the Roadmap takes the date, the other days close up, and the app serves the moved day", async ({ page }) => {
  await onboard(page);
  await page.goto("/roadmap");
  const row = (n: number) => page.getByTestId(`roadmap-day-${n}`);
  const openMove = (n: number) => row(n).getByRole("button", { name: `Move day ${n}: choose a date`, exact: true }).click();
  await expect(row(5)).toBeVisible();
  await expect(page.getByRole("main")).not.toContainText("Moved by you");
  const day5Before = await rowDate(page, 5);
  const day7Before = await rowDate(page, 7);

  // The form allows today up to the day before the exam, and says why another date is refused.
  await openMove(5);
  const form = row(5).getByTestId("move-day-form");
  const input = form.getByLabel("Move day 5 to");
  const today = toISODate(new Date());
  await expect(input).toHaveAttribute("min", today);
  const last = (await input.getAttribute("max"))!;
  const move5 = form.getByRole("button", { name: "Move day 5", exact: true });
  await input.fill(addDays(last, 1));
  await expect(form.getByRole("alert")).toHaveText("Choose a date before your exam date. To study later than that, move the exam date in Settings.");
  await expect(move5).toBeDisabled();
  await input.fill(addDays(today, -1));
  await expect(form.getByRole("alert")).toHaveText("That date has passed. Choose today or a later date.");
  await expect(move5).toBeDisabled();
  await form.getByRole("button", { name: "Cancel" }).click();
  await expect(row(5).getByTestId("move-day-form")).toHaveCount(0);
  await expect(page.getByRole("main")).not.toContainText("Moved by you");

  // Day 5 goes to the last date allowed. Day 6 takes the date day 5 had, and day 7 the one day 6 had.
  const day6Before = await rowDate(page, 6);
  await openMove(5);
  await input.fill(last);
  await move5.click();
  await expect(row(5).getByTestId("move-day-form")).toHaveCount(0);
  await expect(row(5)).toContainText("Moved by you");
  expect(await rowDate(page, 5)).toBe(rowDateOf(last));
  expect(await rowDate(page, 6)).toBe(day5Before);
  expect(await rowDate(page, 7)).toBe(day6Before);
  expect(day7Before).not.toBe(day6Before);
  await expect(row(6)).not.toContainText("Moved by you");

  // A day moved to today is the day the app serves: on the dashboard and on Today's Session.
  const day9 = CURRICULUM.find((d) => d.day === 9)!;
  await openMove(9);
  await row(9).getByLabel("Move day 9 to").fill(today);
  await row(9).getByRole("button", { name: "Move day 9", exact: true }).click();
  await expect(row(9)).toContainText("Moved by you");
  await expect(row(9)).toContainText("Today");
  expect(await rowDate(page, 9)).toBe(rowDateOf(today));
  await page.waitForTimeout(700);
  await page.goto("/");
  await expect(page.getByRole("main")).toContainText("9 / 60");
  await expect(page.getByRole("main")).toContainText(`Recommended next: Start day 9: ${day9.title}`);
  await page.goto("/today");
  await expect(page.getByRole("heading", { name: day9.title })).toBeVisible();
  await expect(page.getByRole("main")).not.toContainText("This is not your next scheduled day");
  await page.goto("/today?day=1");
  await expect(page.getByRole("main")).toContainText("This is not your next scheduled day (that is day 9). You can still study it.");

  // The move survives a reload, and can be handed back to the automatic plan.
  await page.goto("/roadmap");
  await expect(row(9)).toContainText("Moved by you");
  await expect(row(5)).toContainText("Moved by you");
  await openMove(9);
  await expect(row(9).getByRole("button", { name: "Move day 9", exact: true })).toBeDisabled();
  await row(9).getByRole("button", { name: "Back to the automatic plan" }).click();
  await expect(row(9)).not.toContainText("Moved by you");
  await expect(row(5)).toContainText("Moved by you");
  await page.goto("/");
  await expect(page.getByRole("main")).toContainText("1 / 60");
  await expect(page.getByRole("main")).toContainText("Recommended next: Start day 1:");
});
