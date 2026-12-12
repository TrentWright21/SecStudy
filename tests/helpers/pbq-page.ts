/** Browser-test helper: fill in a PBQ part on screen the way a learner would. Shared by the PBQ and mock exam specs. */
import { expect, type Page } from "@playwright/test";
import type { PbqPart } from "../../lib/pbq/schema";
import { modelResponse } from "./pbq";

/** Enter the answer that earns every point for one part, using the screen the way a learner would. */
export async function enterModelAnswer(page: Page, part: PbqPart) {
  const r = modelResponse(part);
  switch (r.kind) {
    case "match":
      for (const [slot, option] of Object.entries(r.map)) {
        await page.getByTestId(`pbq-option-${part.id}-${option}`).click();
        await page.getByTestId(`pbq-slot-${part.id}-${slot}`).getByRole("button").click();
      }
      return;
    case "order": {
      // The starting order is shuffled, so read it from the screen and move each step up into place.
      const prefix = `pbq-step-${part.id}-`;
      const current = await page.locator(`[data-testid^="${prefix}"]`).evaluateAll((els, p) => els.map((el) => el.getAttribute("data-testid")!.slice(p.length)), prefix);
      for (let pos = 0; pos < r.order.length; pos++) {
        const id = r.order[pos];
        for (let at = current.indexOf(id); at > pos; at--) {
          await page.getByTestId(`pbq-up-${part.id}-${id}`).click();
          [current[at - 1], current[at]] = [current[at], current[at - 1]];
        }
      }
      return;
    }
    case "select":
      for (const id of r.picked) await page.getByTestId(`pbq-item-${part.id}-${id}`).click();
      return;
    case "form":
      if (part.kind !== "form") return;
      for (const f of part.fields) {
        const box = page.getByTestId(`pbq-field-${part.id}-${f.id}`);
        if (f.type === "choice") await box.selectOption(r.values[f.id]);
        else await box.fill(r.values[f.id]);
      }
      return;
    case "firewall": {
      // Clear the table, then build the model rule list one rule at a time.
      const rows = page.getByTestId(`pbq-fw-${part.id}-rule`);
      for (let n = await rows.count(); n > 0; n--) await page.getByTestId(`pbq-fw-${part.id}-0-delete`).click();
      await expect(rows).toHaveCount(0);
      for (const [i, rule] of r.rules.entries()) {
        await page.getByTestId(`pbq-fw-${part.id}-add`).click();
        await page.getByTestId(`pbq-fw-${part.id}-${i}-action`).selectOption(rule.action);
        await page.getByTestId(`pbq-fw-${part.id}-${i}-src`).selectOption(rule.src);
        await page.getByTestId(`pbq-fw-${part.id}-${i}-dst`).selectOption(rule.dst);
        await page.getByTestId(`pbq-fw-${part.id}-${i}-port`).selectOption(String(rule.port));
      }
      return;
    }
  }
}
