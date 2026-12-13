/**
 * Browser-test helper: give the app a history without clicking through it.
 * The state is exported from the Settings page, changed with the app's own
 * pure state functions, and imported again through the Settings page.
 */
import { expect, type Page } from "@playwright/test";
import { QUESTION_BY_ID } from "../../lib/content";
import { answerExam, goToExamQuestion, openExam, startExam, submitExam } from "../../lib/state/actions";
import type { AppState } from "../../lib/state/types";
import { exportState, importState } from "../../lib/storage/migrate";

/** The state the browser holds now, read from a Settings export. */
export async function readState(page: Page): Promise<AppState> {
  await page.goto("/settings");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export JSON" }).click()]);
  const fs = await import("node:fs/promises");
  return importState(await fs.readFile(await download.path(), "utf8"));
}

/** Replace the browser's state through the Settings import. */
export async function writeState(page: Page, state: AppState) {
  await page.goto("/settings");
  await page.locator('input[type="file"]').setInputFiles({ name: "seed.json", mimeType: "application/json", buffer: Buffer.from(exportState(state)) });
  // The message appears once the imported state has been written to IndexedDB.
  await expect(page.getByText("Import complete. Your previous data was replaced.")).toBeVisible();
}

/**
 * Sit a mock exam form and submit it. `miss(objectiveId, nth)` says whether the
 * nth question of an objective (from 0, in the order served) is answered wrong.
 */
export function sitForm(s: AppState, formId: string, miss: (objectiveId: string, nth: number) => boolean, start: Date, minutes = 80): AppState {
  s = startExam(s, { formId, mode: "realistic" }, start);
  // Leave the performance-based questions untouched and go to the first question, so the time is not counted as time on a PBQ.
  s = goToExamQuestion(s, openExam(s)!.pbqIds.length, start);
  const seen = new Map<string, number>();
  for (const id of openExam(s)!.questionIds) {
    const q = QUESTION_BY_ID.get(id)!;
    const nth = seen.get(q.objectiveId) ?? 0;
    seen.set(q.objectiveId, nth + 1);
    const wrong = q.choices.find((c) => !q.correct.includes(c.id))!.id;
    s = answerExam(s, id, miss(q.objectiveId, nth) ? [wrong] : q.correct, start);
  }
  return submitExam(s, new Date(start.getTime() + minutes * 60_000));
}
