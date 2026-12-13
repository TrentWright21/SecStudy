import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { FLASHCARDS, LABS } from "../../lib/content";
import { fullRecord, RECORD_LESSON } from "../helpers/full-record";
import { readState, writeState } from "../helpers/seed";
import { onboard } from "../helpers/session-page";

/** Every page of the app, opened by its address with a study record behind it. */
const PAGES: [name: string, path: string][] = [
  ["dashboard", "/"],
  ["today", "/today"],
  ["roadmap", "/roadmap"],
  ["modules", "/modules"],
  ["lesson", `/modules/${RECORD_LESSON}`],
  ["objectives", "/objectives"],
  ["labs", "/labs"],
  ["lab", `/labs?lab=${LABS[0].id}`],
  ["pbq", "/pbq"],
  ["flashcards", "/flashcards"],
  ["flashcards, a card opened by a link", `/flashcards?card=${FLASHCARDS[3].id}`],
  ["questions", "/questions"],
  ["exams", "/exams"],
  ["tutor", "/tutor"],
  ["weak areas", "/weak-areas"],
  ["analytics", "/analytics"],
  ["readiness", "/readiness"],
  ["notes", "/notes"],
  ["acronyms", "/acronyms"],
  ["reference", "/reference"],
  ["reference, a section", "/reference?section=ports-protocols"],
  ["settings", "/settings"],
];

/** Screens that are reached by a click, each opened from its page. */
const STATES: [name: string, open: (page: Page) => Promise<void>][] = [
  [
    "a quiz question with its explanation",
    async (page) => {
      await page.goto("/questions");
      await page.getByTestId("start-quiz").click();
      const q = page.getByTestId("question");
      const multi = (await q.getByRole("checkbox").count()) > 0;
      await q.getByRole(multi ? "checkbox" : "radio").first().click();
      if (multi) await q.getByRole("checkbox").nth(1).click();
      await page.getByRole("button", { name: "Check answer" }).click();
      await expect(page.getByTestId("note-toggle")).toBeVisible();
    },
  ],
  [
    "a mock exam's results",
    async (page) => {
      await page.goto("/exams");
      await page.getByTestId("exam-form-mock-1").getByRole("button", { name: "View results" }).click();
      await expect(page.getByTestId("exam-results")).toBeVisible();
    },
  ],
  [
    "a flashcard with its answer showing",
    async (page) => {
      await page.goto("/flashcards");
      await page.getByRole("button", { name: /^Review \d+ due$/ }).click();
      await page.getByRole("button", { name: "Show answer" }).click();
      await expect(page.getByTestId("card-extras")).toBeVisible();
    },
  ],
  [
    "a PBQ in guided practice",
    async (page) => {
      await page.goto("/pbq");
      await page.locator('[data-testid^="pbq-guided-"]').first().click();
      await expect(page.getByTestId("pbq-back")).toBeVisible();
    },
  ],
  [
    "a study day in progress",
    async (page) => {
      await page.goto("/today");
      await page.getByTestId("start-session").click();
      await expect(page.getByTestId("pause")).toBeVisible();
    },
  ],
  [
    "a mock exam on its first performance-based question",
    async (page) => {
      await page.goto("/exams");
      await page.getByTestId("exam-form-mock-3").getByRole("button").first().click();
      await page.getByTestId("begin-exam").click();
      await expect(page.getByTestId("exam-position")).toBeVisible();
    },
  ],
];

/** What the checker found, one line per rule, short enough to read in a failed run. */
async function findings(page: Page) {
  const result = await new AxeBuilder({ page }).analyze();
  return result.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].html.replace(/\s+/g, " ").slice(0, 140)} ${(v.nodes[0].failureSummary ?? "").split("\n")[1]?.trim() ?? ""}`);
}

/**
 * Collects what the browser refused under the content security policy (lib/security/headers.ts) and any
 * error a page threw, so a header that breaks a screen fails the sweep that opens every screen.
 */
function troubles(page: Page) {
  const seen: string[] = [];
  page.on("console", (m) => {
    if (/Content Security Policy/i.test(m.text())) seen.push(m.text().slice(0, 200));
  });
  page.on("pageerror", (e) => seen.push(`page error: ${e.message.slice(0, 200)}`));
  return seen;
}

const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function load(page: Page, theme: "dark" | "light") {
  await onboard(page);
  await writeState(page, fullRecord(await readState(page), new Date(), theme));
}

/** Open every page and state; return the checker's findings and any sideways scrolling, by screen. */
async function sweep(page: Page) {
  const found: Record<string, string[]> = {};
  const check = async (name: string) => {
    await expect(page.getByRole("main").getByRole("heading").first()).toBeVisible();
    // Charts and deferred sections draw after the first paint.
    await page.waitForTimeout(400);
    const lines = await findings(page);
    const over = await sideways(page);
    if (over > 0) lines.push(`scrolls sideways by ${over}px`);
    if (lines.length) found[name] = lines;
  };
  for (const [name, path] of PAGES) {
    await page.goto(path);
    await check(name);
  }
  for (const [name, open] of STATES) {
    await open(page);
    await check(name);
  }
  return found;
}

test.describe("on a phone, dark theme", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("no screen fails the accessibility checker or scrolls sideways", async ({ page }) => {
    test.setTimeout(240_000);
    const trouble = troubles(page);
    await load(page, "dark");
    expect(await sweep(page)).toEqual({});
    expect(trouble).toEqual([]);
  });
});

test.describe("on a desktop, light theme", () => {
  test.use({ viewport: { width: 1280, height: 900 } });
  test("no screen fails the accessibility checker or scrolls sideways", async ({ page }) => {
    test.setTimeout(240_000);
    const trouble = troubles(page);
    await load(page, "light");
    await expect(page.locator("html")).toHaveClass(/light/);
    expect(await sweep(page)).toEqual({});
    expect(trouble).toEqual([]);
  });
});

test("onboarding passes the accessibility checker in each step, on a phone too", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding/);
  const found: Record<string, string[]> = {};
  for (let step = 1; step <= 4; step++) {
    await expect(page.getByRole("heading").first()).toBeVisible();
    const lines = await findings(page);
    const over = await sideways(page);
    if (over > 0) lines.push(`scrolls sideways by ${over}px`);
    if (lines.length) found[`step ${step}`] = lines;
    if (step === 1) await page.getByLabel(/What should we call you/).fill("Trent");
    if (step < 4) await page.getByRole("button", { name: /Continue/ }).click();
  }
  expect(found).toEqual({});
});

test("the app can be used from the keyboard: skip link, search, a quiz question and a flashcard", async ({ page }) => {
  await load(page, "dark");
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Welcome back/ })).toBeVisible();

  // The first Tab stop is the skip link, and it moves focus past the sidebar into the page.
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#main")).toBeFocused();
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest("main")))).toBe(true);

  // Ctrl+K opens the search with the cursor in it; arrows pick a result, Enter goes there, Escape closes.
  await page.keyboard.press("Control+k");
  const query = page.getByLabel("Search query");
  await expect(query).toBeFocused();
  await page.keyboard.type("risk");
  const options = page.getByRole("listbox", { name: "Results" }).getByRole("option");
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowDown");
  await expect(options.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(options.first()).toHaveAttribute("aria-selected", "false");
  await page.keyboard.press("ArrowUp");
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Enter");
  await expect(query).toHaveCount(0);
  await expect(page).not.toHaveURL(/:3100\/$/);
  await page.goto("/flashcards");
  await expect(page.getByRole("button", { name: /^Review \d+ due$/ })).toBeVisible();
  await page.keyboard.press("Control+k");
  await expect(query).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(query).toHaveCount(0);

  // A flashcard: Space flips it, a digit rates it, and the next card comes up.
  await page.getByRole("button", { name: /^Review \d+ due$/ }).focus();
  await page.keyboard.press("Enter");
  const card = page.getByTestId("flashcard");
  const firstCard = await card.getAttribute("data-card-id");
  await expect(page.getByRole("group", { name: "Rate your recall" })).toHaveCount(0);
  await page.locator("body").press("Space");
  await expect(page.getByRole("group", { name: "Rate your recall" })).toBeVisible();
  await page.locator("body").press("3");
  await expect(card).not.toHaveAttribute("data-card-id", firstCard!);

  // A quiz question: Tab reaches the choices, Space picks one, and the Check button is reached and pressed by keyboard.
  await page.goto("/questions");
  await page.getByTestId("start-quiz").focus();
  await page.keyboard.press("Enter");
  const question = page.getByTestId("question");
  await expect(question).toBeVisible();
  const multi = (await question.getByRole("checkbox").count()) > 0;
  const choices = question.getByRole(multi ? "checkbox" : "radio");
  await choices.first().focus();
  await page.keyboard.press("Space");
  await expect(choices.first()).toBeChecked();
  if (multi) {
    await choices.nth(1).focus();
    await page.keyboard.press("Space");
  }
  const checkAnswer = page.getByRole("button", { name: "Check answer" });
  for (let i = 0; i < 12 && !(await checkAnswer.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await expect(checkAnswer).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("note-toggle")).toBeVisible();
});
