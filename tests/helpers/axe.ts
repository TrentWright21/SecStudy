/** Browser-test helpers shared by the sweeps that check screens with the accessibility checker. */
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

/** What the checker found, one line per rule, short enough to read in a failed run. */
export async function findings(page: Page) {
  const result = await new AxeBuilder({ page }).analyze();
  return result.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].html.replace(/\s+/g, " ").slice(0, 140)} ${(v.nodes[0].failureSummary ?? "").split("\n")[1]?.trim() ?? ""}`);
}

/** How far the page scrolls sideways, in pixels. Zero on a page that fits its screen. */
export const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** The checker's findings plus any sideways scrolling, for one screen. */
export async function screenProblems(page: Page): Promise<string[]> {
  const lines = await findings(page);
  const over = await sideways(page);
  if (over > 0) lines.push(`scrolls sideways by ${over}px`);
  return lines;
}
