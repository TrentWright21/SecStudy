/**
 * Browser-test helper: give the app a history without clicking through it.
 * The state is exported from the Settings page, changed with the app's own
 * pure state functions, and imported again through the Settings page.
 */
import { expect, type Page } from "@playwright/test";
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

export { sitForm } from "./sittings";
