import { expect, test, type Page } from "@playwright/test";
import { FLASHCARDS, LESSON_BY_ID, REFERENCE_LIBRARY, REFERENCE_SECTION_BY_ID } from "../../lib/content";
import { block, onboard } from "../helpers/session-page";

const section = (page: Page) => page.getByTestId("reference-section");
const tile = (page: Page, id: string) => page.getByTestId(`reference-tile-${id}`);
const panel = (page: Page) => page.getByTestId("reference-panel");
const ports = REFERENCE_SECTION_BY_ID.get("ports-protocols")!;
const risk = REFERENCE_SECTION_BY_ID.get("risk-formulas")!;

test("reference page: themed sections taken from the lessons, search, and links from Objectives and the search box", async ({ page }) => {
  await onboard(page);
  await page.goto("/reference");

  // Every section has a tile, the acronym dictionary has one, and nothing is open yet.
  const library = page.getByTestId("reference-library");
  for (const s of REFERENCE_LIBRARY) await expect(tile(page, s.id)).toContainText(s.title);
  await expect(library.getByRole("navigation", { name: "Library sections" }).getByRole("link")).toHaveCount(REFERENCE_LIBRARY.length + 1);
  await expect(tile(page, "acronyms")).toContainText(`${FLASHCARDS.filter((f) => f.kind === "acronym").length} acronyms`);
  await expect(section(page)).toHaveCount(0);

  // Opening a section puts it in the address and on screen: its objectives, its lessons with their days, its lines.
  await tile(page, "ports-protocols").click();
  await expect(page).toHaveURL(/\/reference\?section=ports-protocols#section$/);
  await expect(section(page)).toHaveAttribute("data-section", "ports-protocols");
  await expect(section(page).getByRole("heading", { name: "Ports and protocols" })).toBeInViewport();
  await expect(tile(page, "ports-protocols")).toHaveAttribute("aria-current", "true");
  await expect(page.getByTestId("reference-topics")).toHaveText(["Prerequisite", "1.3", "1.1", "4.5", "4.4", "4.1"].join(""));
  const networking = LESSON_BY_ID.get("les-0-1-networking-foundations")!;
  await expect(page.getByTestId("reference-lessons")).toContainText(`${networking.title} (Day 3)`);
  await expect(page.getByTestId("reference-lessons").getByRole("link", { name: networking.title })).toHaveAttribute("href", "/modules/les-0-1-networking-foundations");
  await expect(page.getByTestId("reference-facts").getByRole("term")).toHaveCount(ports.facts!.rows.length);
  await expect(page.getByTestId("reference-facts")).toContainText("RDP (Windows remote desktop): TCP 3389.");
  await expect(page.getByTestId("reference-comparisons").getByRole("listitem")).toHaveCount(ports.comparisons.length);
  await expect(page.getByTestId("reference-terms").getByRole("term")).toHaveCount(ports.terms.length);
  // A line is the lesson's own words.
  const tcp = networking.terminology.find((t) => t.term === "TCP")!;
  await expect(page.getByTestId("reference-terms")).toContainText(tcp.definition);

  // Searching narrows the tiles to the sections that contain the text, and the open section to its matching lines.
  await page.getByLabel("Search the library").fill("ldap");
  await expect(page.getByTestId("reference-search-status")).toHaveText("2 of 14 sections contain it. Open one to see the matching lines.");
  await expect(library.getByRole("navigation", { name: "Library sections" }).getByRole("link")).toHaveCount(2);
  await expect(page.getByTestId("reference-terms").getByRole("term")).toHaveText(["LDAP 4.5"]);
  await expect(page.getByTestId("reference-facts").getByRole("term")).toHaveText(["LDAP and LDAPS ports"]);
  await expect(page.getByTestId("reference-comparisons")).toHaveCount(0);
  await page.getByRole("button", { name: "Show the whole section" }).click();
  await expect(page.getByTestId("reference-terms").getByRole("term")).toHaveCount(ports.terms.length);
  await page.getByLabel("Search the library").fill("no such thing anywhere");
  await expect(page.getByTestId("reference-search-status")).toContainText("No section contains that.");
  await expect(section(page)).toContainText("Nothing in this section matches the search.");
  await page.getByRole("button", { name: "Clear the library search" }).click();

  // The A to Z glossary below still searches every term of every lesson.
  await page.getByLabel("Search glossary").fill("honeytoken");
  await expect(page.locator("#glossary").getByRole("term")).toHaveCount(1);
  await expect(page.locator("#glossary").getByRole("term")).toContainText("Honeytoken");

  // An objective lists the sections that draw on it, and the link opens that section.
  await page.goto("/objectives");
  await page.locator("#obj-5\\.2").getByRole("button").first().click();
  const links = page.getByTestId("obj-reference-5.2").getByRole("link");
  await expect(links).toHaveText(["Risk formulas and recovery metrics"]);
  await links.first().click();
  await expect(page).toHaveURL(/\/reference\?section=risk-formulas#section$/);
  await expect(section(page).getByRole("heading", { name: "Risk formulas and recovery metrics" })).toBeInViewport();
  await expect(page.getByTestId("reference-facts").getByRole("term")).toHaveCount(risk.facts!.rows.length);
  await expect(page.getByTestId("reference-facts")).toContainText("Annualized loss expectancy = SLE × ARO.");

  // The search box finds a section by name.
  await page.getByRole("button", { name: /Search objectives, lessons, cards/ }).click();
  await page.getByLabel("Search query").fill("tool comparisons");
  await expect(page.getByRole("option").first()).toContainText("Reference");
  await page.getByLabel("Search query").press("Enter");
  await expect(page).toHaveURL(/\/reference\?section=tool-comparisons#section$/);
  await expect(section(page)).toHaveAttribute("data-section", "tool-comparisons");

  // The acronym dictionary is one click away, and points back.
  await page.goto("/reference");
  await tile(page, "acronyms").click();
  await expect(page).toHaveURL(/\/acronyms$/);
  await expect(page.getByRole("main").getByRole("link", { name: "Reference library" })).toHaveAttribute("href", "/reference");
});

test("a lesson opens the library in a panel: its own section first, and the study session keeps its place", async ({ page }) => {
  await onboard(page);
  await page.goto("/today?day=3");
  await page.getByTestId("start-session").click();
  await page.getByTestId("complete-block").click(); // nothing is due on a new deck
  const lessonHeading = page.getByRole("heading", { name: "The ports worth knowing by heart" });
  await expect(lessonHeading).toBeVisible();
  await expect(block(page, 2)).toHaveAttribute("aria-current", "step");

  // The panel opens on the first section that draws on this lesson and says which lines are from here.
  await page.getByTestId("open-reference").click();
  await expect(panel(page)).toBeVisible();
  await expect(panel(page).getByRole("button", { name: "Close the reference library" })).toBeFocused();
  await expect(panel(page).getByTestId("reference-section")).toHaveAttribute("data-section", "ports-protocols");
  await expect(panel(page).getByTestId("reference-lessons")).toContainText("this lesson (Day 3)");
  const picker = panel(page).getByLabel("Section", { exact: true });
  await expect(picker.locator('optgroup[label="Draws on this lesson"] option')).toHaveText(["Ports and protocols", "Network security technologies"]);
  await expect(picker.locator('optgroup[label="Other sections"] option')).toHaveCount(REFERENCE_LIBRARY.length - 2);

  // Any other section can be read without leaving the lesson, and searched.
  await picker.selectOption("risk-formulas");
  await expect(panel(page).getByRole("heading", { name: "Risk formulas and recovery metrics" })).toBeVisible();
  await panel(page).getByLabel("Find in this section").fill("exposure factor");
  await expect(panel(page).getByTestId("reference-facts").getByRole("term")).toHaveText(["SLE formula"]);
  await expect(panel(page).getByTestId("reference-terms").getByRole("term")).toHaveText([/^Exposure factor \(EF\)/, /^Single loss expectancy \(SLE\)/]);

  // Escape closes it, focus goes back to the button, and the session is on the same block of the same lesson.
  await page.keyboard.press("Escape");
  await expect(panel(page)).toHaveCount(0);
  await expect(page.getByTestId("open-reference")).toBeFocused();
  await expect(lessonHeading).toBeVisible();
  await expect(block(page, 2)).toHaveAttribute("aria-current", "step");
  await expect(page.getByTestId("complete-block")).toBeVisible();

  // Outside a session the lesson page has the same button; a click beside the panel closes it.
  await page.goto("/modules/les-4-7-ir-prep-investigation");
  await page.getByTestId("open-reference").click();
  await expect(panel(page).getByTestId("reference-section")).toHaveAttribute("data-section", "incident-response");
  await page.mouse.click(20, 300);
  await expect(panel(page)).toHaveCount(0);

  // From the panel, the same section opens on the Reference page.
  await page.getByTestId("open-reference").click();
  await panel(page).getByRole("link", { name: "Open this section on the Reference page" }).click();
  await expect(page).toHaveURL(/\/reference\?section=incident-response#section$/);
  await expect(section(page).getByRole("heading", { name: "Incident response procedures" })).toBeInViewport();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the longest section and the lesson panel fit the screen without sideways scrolling", async ({ page }) => {
    await onboard(page);
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await page.goto("/reference?section=governance-compliance#section");
    // A link from elsewhere lands on the section, not at the top of the page.
    await expect(section(page).getByRole("heading", { name: "Governance and compliance" })).toBeInViewport();
    expect(await overflow()).toBe(0);
    await page.goto("/modules/les-5-3-third-party");
    await page.getByTestId("open-reference").click();
    await expect(panel(page).getByTestId("reference-section")).toHaveAttribute("data-section", "governance-compliance");
    expect(await overflow()).toBe(0);
    await panel(page).getByRole("button", { name: "Close the reference library" }).click();
    await expect(panel(page)).toHaveCount(0);
  });
});
