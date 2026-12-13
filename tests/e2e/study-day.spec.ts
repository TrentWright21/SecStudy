import { expect, test, type Page } from "@playwright/test";
import { choiceOrder } from "../../lib/scoring/choice-order";

async function onboard(page: Page) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding/);
  await page.getByLabel(/What should we call you/).fill("Trent");
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByRole("button", { name: "Create my plan" }).click();
  await expect(page.getByRole("heading", { name: /Welcome back, Trent/ })).toBeVisible();
}

/** Answer every question in a feedback-mode set by picking the first choice(s). */
async function answerAll(page: Page) {
  for (let i = 0; i < 30; i++) {
    const q = page.getByTestId("question");
    if (!(await q.isVisible().catch(() => false))) return;
    const multi = (await q.getByRole("checkbox").count()) > 0;
    const choices = q.getByRole(multi ? "checkbox" : "radio");
    await choices.nth(0).click();
    if (multi) await choices.nth(1).click();
    await page.getByRole("button", { name: "Check answer" }).click();
    const next = page.getByRole("button", { name: /Next question|Finish/ });
    const label = await next.textContent();
    await next.click();
    if (label?.includes("Finish")) return;
  }
}

test("onboarding, a full Day 4 session, persistence, and AI disabled", async ({ page }) => {
  await onboard(page);

  // The tutor is off and the app says so honestly.
  await page.goto("/tutor");
  await expect(page.getByText("The tutor is turned off")).toBeVisible();

  // Day 4: CIA and AAA vertical slice.
  await page.goto("/today?day=4");
  await page.getByTestId("start-session").click();

  // Block 1: review (nothing due yet for a new learner).
  await expect(page.getByText(/No flashcards are due/)).toBeVisible();
  await page.getByTestId("complete-block").click();

  // Block 2: the lesson.
  await expect(page.getByRole("heading", { name: /CIA/ }).first()).toBeVisible();
  await page.getByRole("button", { name: "I've finished the lesson" }).click();

  // Block 3: interactive visuals.
  await expect(page.getByText(/AAA/).first()).toBeVisible();
  await page.getByTestId("complete-block").click();

  // Pause and reload: the session and its place survive.
  await page.getByTestId("pause").click();
  await expect(page.getByText(/Paused/)).toBeVisible();
  await page.waitForTimeout(700); // allow the debounced autosave
  await page.reload();
  await expect(page.getByTestId("resume")).toBeVisible();
  await page.getByTestId("resume").click();

  // Block 4: knowledge checks. Finishing the set marks the block complete and leaves the result on screen.
  await answerAll(page);
  await expect(page.getByTestId("set-summary")).toContainText(/\d of \d+ fully correct/);
  await expect(page.getByRole("heading", { name: "Scenario knowledge check" })).toBeVisible();
  // Moving on is the learner's choice.
  await page.getByTestId("next-block").click();

  // Block 5: reflect, with a first pass of the new flashcards.
  await expect(page.getByRole("heading", { name: "Summary, notes and weak areas" })).toBeVisible();
  const card = page.getByTestId("flashcard");
  await expect(card).toBeVisible();
  await page.getByRole("button", { name: "Show answer" }).click();
  await page.getByRole("group", { name: "Rate your recall" }).getByRole("button").nth(2).click();
  await page.getByLabel(/In your own words/).fill("CIA vs AAA is clear; non-repudiation needs review.");
  await page.getByTestId("complete-block").click();

  await page.getByTestId("finish-session").click();

  // Reload: completion, notes, deck and answers persist in IndexedDB.
  await page.reload();
  await page.goto("/notes");
  await expect(page.getByText("Day 4 reflection")).toBeVisible();
  await page.goto("/flashcards");
  await expect(page.getByText(/15/).first()).toBeVisible();
  await page.goto("/roadmap");
  await expect(page.getByRole("link", { name: /Day 4 Security goals.*Done/ })).toBeVisible();
  await page.goto("/analytics");
  await expect(page.getByRole("heading", { name: "Accuracy by domain" })).toBeVisible();
});

test("settings export produces a JSON file without secrets", async ({ page }) => {
  await onboard(page);
  await page.goto("/settings");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export JSON" }).click()]);
  const path = await download.path();
  const fs = await import("node:fs/promises");
  const text = await fs.readFile(path, "utf8");
  expect(JSON.parse(text).app).toBe("security-plus-academy");
  expect(text).not.toMatch(/api[_-]?key/i);
});

test("Day 5 lesson renders and the control grid gives feedback", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-1-1-controls");
  await expect(page.getByRole("heading", { name: /Control categories/ }).first()).toBeVisible();
  const grid = page.getByRole("radiogroup", { name: "Control category" });
  await grid.scrollIntoViewIfNeeded();
  await grid.getByRole("radio", { name: /Technical/ }).click();
  await page.getByRole("radiogroup", { name: "Control type" }).getByRole("radio", { name: "Preventive" }).click();
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByText("Technical / Preventive.")).toBeVisible();
  await expect(page.getByText("Score 1/1")).toBeVisible();
});

test("Day 19 log hunt and Day 13 CVSS builder work", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-2-5-malware-iocs");
  await expect(page.getByRole("heading", { name: /Malware and indicators of compromise/ }).first()).toBeVisible();
  const check = page.getByRole("button", { name: "Check my review" });
  await expect(check).toBeDisabled();
  await page.getByRole("button", { name: /security log cleared/ }).click();
  await page.getByRole("button", { name: /defender scan complete/ }).click();
  await check.click();
  await expect(page.getByText(/^1 of 10 found, 1 line flagged that is fine/)).toBeVisible();
  await expect(page.getByText("Log cleared", { exact: true })).toBeVisible();

  await page.goto("/modules/les-2-1-threat-intel-cvss");
  await page.getByRole("radiogroup", { name: "Confidentiality" }).getByRole("radio", { name: "High" }).click();
  await page.getByRole("radiogroup", { name: "Integrity" }).getByRole("radio", { name: "High" }).click();
  await page.getByRole("radiogroup", { name: "Availability" }).getByRole("radio", { name: "High" }).click();
  const result = page.locator('[aria-live="polite"]').filter({ hasText: "Base score" });
  await expect(result.getByText("CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H")).toBeVisible();
  await expect(result.getByText("9.8", { exact: true })).toBeVisible();
});

test("Domain 3 labs: DR strategy within budget, recovery metrics and data transformer", async ({ page }) => {
  await onboard(page);

  // Day 29: choose the cheapest strategy that meets each RTO.
  await page.goto("/modules/les-3-4-resilience");
  await expect(page.getByRole("heading", { name: /Resilience: sites, diversity and redundancy/ }).first()).toBeVisible();
  const plan = page.getByRole("button", { name: "Check my plan" });
  await expect(plan).toBeDisabled();
  const pick = async (system: string, strategy: string) => {
    const row = page.locator("div").filter({ has: page.getByText(system, { exact: true }) }).last();
    await row.getByRole("button", { name: strategy, exact: true }).click();
  };
  // Everything on a hot site meets every RTO but blows the budget.
  for (const s of ["Card payment processing", "Customer support portal", "Internal knowledge wiki", "Archived sales reports"]) await pick(s, "Hot site");
  await expect(page.getByText("Budget used: 240 of 100")).toBeVisible();
  await plan.click();
  await expect(page.getByText("Over budget.", { exact: true })).toBeVisible();
  await pick("Customer support portal", "Warm site");
  await pick("Internal knowledge wiki", "Cold site");
  await pick("Archived sales reports", "Backups only");
  await expect(page.getByText("Budget used: 100 of 100")).toBeVisible();
  await plan.click();
  await expect(page.getByText("Plan passes.", { exact: true })).toBeVisible();

  // Day 30: default calculator values give the lesson's worked example.
  await page.goto("/modules/les-3-4-backups-metrics");
  const calc = page.locator('[aria-live="polite"]').filter({ hasText: "MTBF = uptime" });
  await expect(calc.getByText("245 h")).toBeVisible();
  await expect(calc.getByText("5 h", { exact: true })).toBeVisible();
  await expect(calc.getByText("98.00%")).toBeVisible();
  // Nightly backups miss the order database's one-hour RPO.
  await expect(page.getByText(/Worst-case data loss: 24 h\. Misses the 1 h RPO/)).toBeVisible();

  // Day 28: masking shows only the last four card digits; hashing runs in the browser.
  await page.goto("/modules/les-3-3-data-protection");
  await page.getByRole("button", { name: "Masking", exact: true }).first().click();
  await expect(page.getByRole("cell", { name: "**** **** **** 9010" })).toBeVisible();
  await page.getByRole("button", { name: "Hashing", exact: true }).first().click();
  await expect(page.getByRole("cell", { name: "4000 1234 5678 9010" })).toHaveCount(0);
  await expect(page.getByRole("cell", { name: "**** **** **** 9010" })).toHaveCount(0);
});

test("Day 35 scan review lab works, and answer choices are shuffled out of file order", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-4-2-assets-identification");
  await expect(page.getByRole("heading", { name: /Asset management and finding vulnerabilities/ }).first()).toBeVisible();

  // Part 1: reconcile the scan with the inventory.
  await page.getByRole("radiogroup", { name: "Which responding address has no inventory record?" }).getByRole("radio", { name: "10.40.1.77" }).click();
  await expect(page.getByText("Unknown device.", { exact: true })).toBeVisible();
  await page.getByRole("radiogroup", { name: "Which in-service asset did the scan not reach?" }).getByRole("radio", { name: "web-01 (10.40.1.10)" }).click();
  await expect(page.getByText("Coverage gap.", { exact: true })).toBeVisible();
  await page.getByRole("radiogroup", { name: /recorded as decommissioned/ }).getByRole("radio", { name: "old-app-01 (10.40.1.40)" }).click();
  await expect(page.getByText("Reconciliation: 2 of 3 correct.")).toBeVisible();

  // Part 2: the first finding is confirmed by the scanner's own handshake.
  const triage = page.getByRole("radiogroup", { name: "What should happen to this finding?" });
  await expect(page.getByText(/TLS 1\.0 enabled/)).toBeVisible();
  await triage.getByRole("radio", { name: "Remediate" }).click();
  await expect(page.getByText(/The scanner demonstrated the weakness directly/)).toBeVisible();

  // Knowledge check: choices appear in the shuffled order, lettered by position, not in file order.
  await page.getByRole("button", { name: "Start knowledge check" }).click();
  const question = page.getByTestId("question");
  await expect(question).toHaveAttribute("data-question-id", "q-4-2-001");
  const fileOrder = [
    "Planning, acquisition, assignment, monitoring, disposal",
    "Acquisition, planning, monitoring, assignment, disposal",
    "Assignment, acquisition, planning, disposal, monitoring",
    "Planning, assignment, acquisition, disposal, monitoring",
  ];
  const expected = choiceOrder("q-4-2-001", 4, 0).map((i) => fileOrder[i]);
  const radios = question.getByRole("radio");
  await expect(radios).toHaveCount(4);
  for (let i = 0; i < 4; i++) await expect(radios.nth(i)).toHaveText(`${"abcd"[i]}${expected[i]}`);
  // Picking the correct text is marked correct wherever it is shown.
  await radios.filter({ hasText: fileOrder[0] }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Correct.", { exact: true })).toBeVisible();
});

test("Day 36 priority lab scores ten findings against the model and explains each one", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-4-3-vuln-prioritization");
  const check = page.getByRole("button", { name: "Check my priorities" });
  await expect(check).toBeDisabled();
  const groups = page.getByRole("radiogroup", { name: /^Priority for:/ });
  await expect(groups).toHaveCount(10);
  // Treating everything as an emergency matches only the four findings that really are.
  for (let i = 0; i < 10; i++) await groups.nth(i).getByRole("radio", { name: "Fix now" }).click();
  await check.click();
  await expect(page.getByText("4 of 10 match the model.")).toBeVisible();
  await expect(page.getByTestId("finding-lab")).toContainText("Scheduled. Critical severity +4, no known exploitation +0, isolated +0, low asset value +0 = 4 points.");
  await expect(page.getByTestId("finding-files")).toContainText("compensating control -2 = 7 points.");
  await expect(page.getByText("Fix order with context")).toBeVisible();
});

test("Day 37 SIEM lab: threshold and exclusion change true positives, false positives and misses", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-4-4-monitoring");
  const score = page.getByTestId("siem-score");
  // Default threshold of 3: both attacks, plus a forgetful user and a broken service account.
  await expect(score).toHaveText("Alerts: 4. True positives: 2. False positives: 2. Missed attacks: 0.");
  const threshold = page.getByRole("radiogroup", { name: "Failed sign-in threshold" });
  await threshold.getByRole("radio", { name: "25" }).click();
  await expect(score).toHaveText("Alerts: 0. True positives: 0. False positives: 0. Missed attacks: 2.");
  await expect(page.getByText(/Too quiet/)).toBeVisible();
  await threshold.getByRole("radio", { name: "5", exact: true }).click();
  await expect(score).toHaveText("Alerts: 3. True positives: 2. False positives: 1. Missed attacks: 0.");
  await page.getByRole("checkbox", { name: /Exclude svc-backup/ }).check();
  await expect(score).toHaveText("Alerts: 2. True positives: 2. False positives: 0. Missed attacks: 0.");
  await expect(page.getByText("Tuned: both attacks alert, and nothing else does.")).toBeVisible();
  await expect(page.getByText(/src=203\.0\.113\.77 failures=12 accounts=12 success_after=yes/)).toBeVisible();

  // Part 2: the spray that succeeded comes first.
  await page.getByRole("radiogroup", { name: "Alert to investigate first" }).getByRole("radio", { name: /198\.51\.100\.23/ }).click();
  await expect(page.getByText("The spray that ended in a success.", { exact: true })).toBeVisible();
});

test("Day 38 federation explorer: flows switch by tab, and the account review finds the five accounts", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-4-5-federation-sso");
  const result = page.getByTestId("flow-result");
  await expect(result).toContainText("signed XML assertion");
  await expect(page.getByText("Service provider (SP)", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "OAuth 2.0" }).click();
  await expect(result).toContainText("An access token");
  await expect(page.getByText("Resource owner", { exact: true })).toBeVisible();
  // A new protocol starts again at its first step.
  await expect(page.getByRole("button", { name: "1. Ask for authorization" })).toHaveAttribute("aria-current", "step");
  await page.getByRole("tab", { name: "OpenID Connect" }).click();
  await expect(result).toContainText("An ID token");

  // Part 2: LDAP is the answer for a directory lookup, and the wrong pick is explained.
  const protocol = page.getByRole("radiogroup", { name: "Which protocol or service fits best?" });
  await protocol.getByRole("radio", { name: "SAML" }).click();
  await expect(page.getByText("OAuth.", { exact: true })).toBeVisible();

  // Part 4: the review rules flag a leaver, an idle account, an ownerless service account, an ended contract and a used break-glass account.
  const check = page.getByRole("button", { name: "Check my review" });
  for (const name of ["j.rivera", "p.novak", "svc-legacy-ftp", "hvac-vendor", "breakglass-01"]) {
    await page.getByRole("button", { name: new RegExp(name.replace(".", "\\.")) }).click();
  }
  await check.click();
  await expect(page.getByText("5 of 5 found.", { exact: true })).toBeVisible();
  await expect(page.getByText("Holder has left, account still enabled")).toBeVisible();
  await expect(page.getByText("Contract ended, access still open; Inactive beyond the 90-day limit")).toBeVisible();
});

test("Day 39 access control lab: role permissions drive the access tests, cover creates a conflict, and the policy report has seven legacy settings", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-4-5-access-control");
  const score = page.getByTestId("rbac-score");
  await expect(score).toHaveText("Access tests passed: 4 of 8. Separation of duties conflicts: 3. Permissions beyond the job: 7. Permissions missing: 1.");
  const box = (name: string) => page.getByRole("checkbox", { name });
  await box("Accounts payable clerk: Approve payments").uncheck();
  await box("Accounts payable manager: Create invoices").uncheck();
  await box("Accounts payable manager: View audit log").uncheck();
  await box("Auditor: View audit log").check();
  for (const p of ["View invoices", "Create invoices", "Approve payments", "View audit log"]) await box(`IT administrator: ${p}`).uncheck();
  await expect(score).toHaveText("Access tests passed: 8 of 8. Separation of duties conflicts: 0. Permissions beyond the job: 0. Permissions missing: 0.");
  await expect(page.getByText(/Configured: every job can be done/)).toBeVisible();

  // Two clean roles held by one person add up to a conflict.
  await page.getByRole("checkbox", { name: /Holiday cover/ }).check();
  await expect(score).toHaveText("Access tests passed: 7 of 8. Separation of duties conflicts: 1. Permissions beyond the job: 0. Permissions missing: 0.");
  await expect(page.getByText(/s\.lindqvist can both create an invoice and approve a payment/)).toBeVisible();

  // Part 3: two secrets are one factor.
  await page.getByRole("radiogroup", { name: "Is this sign-in multifactor?" }).getByRole("radio", { name: "Single factor" }).click();
  await expect(page.getByText("Multifactor.", { exact: true })).toBeVisible();

  // Part 4: the audit function flags seven settings in the legacy policy.
  const keys = ["minimum_length", "maximum_length", "require_upper_lower_digit_symbol", "maximum_password_age_days", "check_new_password_against_blocklist", "allow_password_manager_autofill_paste", "show_hint_on_sign_in_page"];
  for (const key of keys) await page.getByRole("button", { name: new RegExp(key) }).click();
  await page.getByRole("button", { name: "Check my review" }).click();
  await expect(page.getByText("7 of 7 found.", { exact: true })).toBeVisible();
  await expect(page.getByText("Routine expiration", { exact: true })).toBeVisible();
});

test("Day 40 automation lab: guardrails decide what a normal and a truncated run may change, and the release workflow has eight insecure steps", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-4-6-automation");
  const normal = page.getByTestId("auto-normal");
  const truncated = page.getByTestId("auto-truncated");
  // No guardrails: the flawed rule disables the non-person accounts every night, and a bad file locks out the company.
  await expect(normal).toHaveText("Normal night: 1 leaver disabled, 2 other accounts disabled, 1 new starter created, 0 changes waiting for approval.");
  await expect(truncated).toHaveText("Truncated export: 10 accounts disabled, 0 changes waiting for approval.");
  // A change limit alone trips on an ordinary night.
  await page.getByRole("checkbox", { name: /Change limit/ }).check();
  await expect(normal).toHaveText("Normal night: run halted, nothing changed.");
  await expect(truncated).toHaveText("Truncated export: run halted, nothing changed.");
  // Protected accounts plus the limit: routine work runs, the abnormal run stops.
  await page.getByRole("checkbox", { name: /Protected accounts/ }).check();
  await expect(normal).toHaveText("Normal night: 1 leaver disabled, 0 other accounts disabled, 1 new starter created, 0 changes waiting for approval.");
  await expect(truncated).toHaveText("Truncated export: run halted, nothing changed.");
  await expect(page.getByText(/Guardrails set: routine work runs unattended/)).toBeVisible();
  // Approving everything by hand is safe but defeats the purpose.
  await page.getByRole("checkbox", { name: /Manual approval/ }).check();
  await expect(normal).toHaveText("Normal night: 0 leavers disabled, 0 other accounts disabled, 0 new starters created, 2 changes waiting for approval.");
  await expect(page.getByText(/Guardrails set/)).toHaveCount(0);

  // Part 2: eight insecure steps in the release workflow.
  const steps = [/trigger: push to any branch/, /author may approve their own/, /on failure, continue/, /rebuild from source/, /approval: none/, /organization-wide admin token/, /print all environment variables/, /run after production deploy/];
  for (const name of steps) await page.getByRole("button", { name }).click();
  await page.getByRole("button", { name: "Check my review" }).click();
  await expect(page.getByText("8 of 8 found.", { exact: true })).toBeVisible();
});

test("Day 41 incident walkthrough: the life cycle steps through, and the custody log has four broken entries", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-4-7-ir-prep-investigation");
  await expect(page.getByText("Preparation · Govern, Identify, Protect")).toBeVisible();
  await page.getByRole("button", { name: "5. Preserve the evidence" }).click();
  await expect(page.getByText(/capture each PC's memory, then image its disk/)).toBeVisible();
  await page.getByRole("button", { name: "8. Learn" }).click();
  await expect(page.getByText("Post-incident activity · Identify (Improvement)")).toBeVisible();

  // Part 2: a facilitated discussion is a tabletop, not a simulation.
  await page.getByRole("radiogroup", { name: "Which preparation activity is this?" }).getByRole("radio", { name: "Simulation" }).click();
  await expect(page.getByText("Tabletop exercise.", { exact: true })).toBeVisible();

  // Part 4: the custody checker flags an unrecorded handler, an out-of-order entry, an unsigned transfer and a changed hash.
  for (const name of [/13:15\s+examined/, /12:50\s+stored/, /16:20\s+transferred/, /17:45\s+examined/]) await page.getByRole("button", { name }).click();
  await page.getByRole("button", { name: "Check my review" }).click();
  await expect(page.getByText("4 of 4 found.", { exact: true })).toBeVisible();
  await expect(page.getByText("Hash differs from the one taken at collection", { exact: true })).toBeVisible();
  await expect(page.getByText(/The log says T\. Alvarez had the item, yet it arrives from D\. Okoye/)).toBeVisible();
});

test("Day 42 ransomware decision lab: each decision changes the outcome, and the draft report has seven weak lines", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-4-7-ir-containment-post");
  const outcome = page.getByTestId("ir-outcome");
  await expect(outcome).toHaveText("0 of 6 decisions made. The outcome appears when all six are chosen.");

  // A hasty response: cut the power, wipe, pay quietly, restore at once, say nothing, blame someone.
  await page.getByRole("radio", { name: /Pull the power/ }).check();
  await page.getByRole("radio", { name: /Wipe and reimage/ }).check();
  await page.getByRole("radio", { name: /IT manager pays/ }).check();
  await page.getByRole("radio", { name: /Restore the backup onto the servers immediately/ }).check();
  await page.getByRole("radio", { name: /Say nothing outside the response team/ }).check();
  await expect(outcome).toHaveText("5 of 6 decisions made. The outcome appears when all six are chosen.");
  await page.getByRole("radio", { name: /start disciplinary action/ }).check();
  await expect(outcome).toHaveText("Machines encrypted: 4. Evidence kept: none. Way in: never found. Second attack: yes. Ransom paid: yes. Reporting deadline: missed. Improvements tracked: 0.");
  await expect(page.getByText("Attacked again.", { exact: true })).toBeVisible();
  await expect(page.getByText("One person paid.", { exact: true })).toBeVisible();

  // The response the lesson teaches.
  await page.getByRole("radio", { name: /Disconnect the four machines/ }).check();
  await page.getByRole("radio", { name: /Capture memory and a disk image/ }).check();
  await page.getByRole("radio", { name: /Pass the demand to leadership/ }).check();
  await page.getByRole("radio", { name: /Remove the attacker's access and fix the way in/ }).check();
  await page.getByRole("radio", { name: /Follow the communication plan/ }).check();
  await page.getByRole("radio", { name: /Hold a lessons-learned meeting/ }).check();
  await expect(outcome).toHaveText("Machines encrypted: 4. Evidence kept: memory and disk. Way in: found and closed. Second attack: no. Ransom paid: no. Reporting deadline: met. Improvements tracked: 3.");
  await expect(page.getByText("Sound response.", { exact: true })).toBeVisible();

  // One change: wipe without capturing evidence, and the way in is never found even though everything else is right.
  await page.getByRole("radio", { name: /Wipe and reimage/ }).check();
  await expect(outcome).toHaveText("Machines encrypted: 4. Evidence kept: none. Way in: never found. Second attack: yes. Ransom paid: no. Reporting deadline: met. Improvements tracked: 1.");
  // Leaving the machines connected lets the encryption spread.
  await page.getByRole("radio", { name: /Leave everything connected/ }).check();
  await expect(outcome).toContainText("Machines encrypted: 19.");

  // Part 2: cutting a laptop off from the network is containment, not eradication.
  await page.getByRole("radiogroup", { name: "Which stage of the response is this?" }).getByRole("radio", { name: "Eradication" }).click();
  await expect(page.getByText("Containment.", { exact: true })).toBeVisible();

  // Part 4: seven lines of the draft report fall short.
  const weak = [/Timeline\s+to be reconstructed/, /Root cause\s+a dispatcher/, /Responsible\s+J\. Mercer/, /Action 2\s+improve security awareness/, /Evidence\s+disk images/, /Distribution\s+all staff/, /Follow-up\s+none planned/];
  for (const name of weak) await page.getByRole("button", { name }).click();
  await page.getByRole("button", { name: "Check my review" }).click();
  await expect(page.getByText("7 of 7 found.", { exact: true })).toBeVisible();
  await expect(page.getByText("Stops at the first cause", { exact: true })).toBeVisible();
});

test("Day 43 investigation lab: converting to UTC repairs the timeline, four entries are abnormal, and the evidence supports a takeover", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-4-8-investigation-data");
  const status = page.getByTestId("tl-status");
  // Sorted by printed time, local and UTC entries are interleaved wrongly and a correlation rule reports something impossible.
  await expect(status).toHaveText(
    "Sorted by the time printed in each log. 10 of 12 entries are out of their true position, and the correlation rules report files read from a VPN address after its session had closed.",
  );
  const merged = page.getByRole("list", { name: "Merged timeline" }).getByRole("listitem");
  await expect(merged).toHaveCount(12);
  await expect(merged.nth(7)).toContainText("17:47 door exit: p.lindqvist");
  await expect(merged.last()).toContainText("19:40 files read 1,240 files");

  await page.getByRole("checkbox", { name: "Convert every source to UTC before sorting" }).check();
  await expect(status).toHaveText("Sorted in UTC. Every entry is in its true position, and the impossible sequence has gone.");

  // The corrected timeline: the badge exit (15:47 UTC) now comes before the remote sign-in, and four entries are abnormal.
  await expect(page.getByRole("button", { name: /15:47\s+door\s+exit: p\.lindqvist/ })).toBeVisible();
  for (const name of [/17:31\s+sign-in\s+FAILED x6/, /17:33\s+sign-in\s+ok/, /17:40\s+files\s+read 1,240 files/, /17:58\s+flow\s+2\.1 GB/]) await page.getByRole("button", { name }).click();
  await page.getByRole("button", { name: "Check my review" }).click();
  await expect(page.getByText("4 of 4 found.", { exact: true })).toBeVisible();
  await expect(page.getByText("Success straight after the failures; Four MFA prompts before one was approved", { exact: true })).toBeVisible();

  await page.getByRole("radio", { name: /copied the files from their desk/ }).check();
  await expect(page.getByText("Not supported.", { exact: true })).toBeVisible();
  await page.getByRole("radio", { name: /probably taken over/ }).check();
  await expect(page.getByText("Supported.", { exact: true })).toBeVisible();

  // Part 1: volume of data over time is a flow question, not a packet capture question.
  await page.getByRole("radiogroup", { name: "Which data source answers this question best?" }).getByRole("radio", { name: "Packet capture" }).click();
  await expect(page.getByText("NetFlow/IPFIX.", { exact: true })).toBeVisible();
  // Part 4: an interview with a named employee goes through HR.
  await page.getByRole("radiogroup", { name: "Which stakeholder does the investigator need?" }).getByRole("radio", { name: "Legal" }).click();
  await expect(page.getByText("Human Resources (HR).", { exact: true })).toBeVisible();
});

test("Day 45 governance exercise: wording identifies the document level, and the register review finds seven document-control problems", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-5-1-governance");
  // Part 1: numbered steps are a procedure, whatever the reader picks.
  const part1 = page.getByRole("region", { name: "Sort statements into the governance hierarchy" });
  await part1.getByRole("radiogroup", { name: "Which kind of document does this sentence come from?" }).getByRole("radio", { name: "Policy" }).click();
  await expect(part1.getByText("Procedure.", { exact: true })).toBeVisible();
  // Part 2: an outside researcher's question is answered by the vulnerability disclosure policy.
  const part2 = page.getByRole("region", { name: "Match situations to policies" });
  await part2.getByRole("radiogroup", { name: "Which policy answers this question?" }).getByRole("radio", { name: "Vulnerability disclosure" }).click();
  await expect(part2.getByText("Vulnerability disclosure.", { exact: true })).toBeVisible();
  // Part 3: a protocol specification is an RFC, not an advisory.
  const part3 = page.getByRole("region", { name: "Match needs to guidance documents and plans" });
  await part3.getByRole("radiogroup", { name: "Which document fits?" }).getByRole("radio", { name: "Advisory" }).click();
  await expect(part3.getByText("RFC.", { exact: true })).toBeVisible();

  // Part 4: seven of the twelve registered documents have a document-control problem.
  for (const name of [/POL-03\s+policy/, /STD-01\s+standard/, /STD-02\s+standard/, /STD-03\s+standard/, /PRO-02\s+procedure/, /GDL-02\s+guideline/, /PRO-03\s+procedure/])
    await page.getByRole("button", { name }).click();
  await page.getByRole("button", { name: "Check my review" }).click();
  await expect(page.getByText("7 of 7 found.", { exact: true })).toBeVisible();
  await expect(page.getByText("Policy approved at too low a level", { exact: true })).toBeVisible();
  await expect(page.getByText("Rests on the wrong level", { exact: true })).toBeVisible();
});

test("Day 46 risk lab: the arithmetic is checked, and the best treatment for each register risk brings everything inside the appetite", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-5-2-risk-management");
  // Part 1: $40,000 x 0.25, once in 20 years. A wrong ALE is caught, then corrected.
  const p1 = page.getByRole("group", { name: "Problem 1" });
  const check = p1.getByRole("button", { name: "Check problem 1" });
  await expect(check).toBeDisabled();
  await p1.getByLabel("SLE ($)").fill("10,000");
  await p1.getByLabel("ARO (times a year)").fill("0.05");
  await p1.getByLabel("ALE ($ a year)").fill("5000");
  await check.click();
  await expect(p1.getByRole("status")).toContainText("Not yet. Look again at ALE.");
  await p1.getByLabel("ALE ($ a year)").fill("500");
  await check.click();
  await expect(p1.getByRole("status")).toContainText("Correct. SLE = $40,000 × 0.25 = $10,000. ARO = 1 ÷ 20 = 0.05. ALE = $10,000 × 0.05 = $500 a year.");
  // The working is hidden after a wrong answer until it is asked for.
  const p2 = page.getByRole("group", { name: "Problem 2" });
  await p2.getByLabel("SLE ($)").fill("8000");
  await p2.getByLabel("ARO (times a year)").fill("0.33");
  await p2.getByLabel("ALE ($ a year)").fill("2640");
  await p2.getByRole("button", { name: "Check problem 2" }).click();
  await expect(p2.getByRole("status")).toContainText("Not yet. Look again at ARO and ALE.");
  await p2.getByRole("button", { name: "Show the working for problem 2" }).click();
  await expect(p2.getByRole("status")).toContainText("ARO = 3, because it happens 3 times a year. ALE = $8,000 × 3 = $24,000 a year.");

  // Part 2: accepting the flood risk fails on the single loss, not the yearly average; insurance is the best choice.
  const summary = page.getByTestId("risk-summary");
  await expect(summary).toHaveText("0 of 4 risks treated.");
  const risk = (id: string) => page.getByRole("article", { name: new RegExp(`^${id} `) });
  await risk("R-01").getByRole("radio", { name: /^Accept\./ }).check();
  await expect(risk("R-01").getByRole("status")).toContainText("Outside the appetite. Not allowed: a single loss of $1,000,000 is more than the $250,000 the company will absorb.");
  await risk("R-01").getByRole("radio", { name: /^Transfer\./ }).check();
  await expect(risk("R-01").getByRole("status")).toContainText("Best choice. In all it costs $25,000 a year");
  await risk("R-02").getByRole("radio", { name: /^Accept\./ }).check();
  await risk("R-03").getByRole("radio", { name: /^Accept\./ }).check();
  await expect(risk("R-03").getByRole("status")).toContainText("Allowed, but costs more. It stays inside the appetite, but costs $15,000 a year in all, against $9,000 for the best option.");
  // Insurance does not cure a breach of contract.
  await risk("R-04").getByRole("radio", { name: /^Transfer\./ }).check();
  await expect(risk("R-04").getByRole("status")).toContainText("Not allowed: the company would still be in breach of its contract.");
  await expect(summary).toHaveText("2 of 4 best choices. Expected loss falls from $76,500 to $20,000 a year, for $36,000 a year in treatment costs. 1 risk is still outside the appetite.");
  await risk("R-03").getByRole("radio", { name: /^Mitigate\./ }).check();
  await risk("R-04").getByRole("radio", { name: /^Avoid\./ }).check();
  await expect(summary).toHaveText("4 of 4 best choices. Expected loss falls from $76,500 to $8,500 a year, for $32,000 a year in treatment costs. Every risk is now inside the appetite.");

  // Part 3: insurance is transfer. Part 4: low, medium and high ratings are qualitative analysis.
  const part3 = page.getByRole("region", { name: "Name the treatment" });
  await part3.getByRole("radiogroup", { name: "Which risk treatment is this?" }).getByRole("radio", { name: "Mitigate" }).click();
  await expect(part3.getByText("Transfer.", { exact: true })).toBeVisible();
  const part4 = page.getByRole("region", { name: "Name the term" });
  await part4.getByRole("radiogroup", { name: "Which risk term is this?" }).getByRole("radio", { name: "Qualitative analysis" }).click();
  await expect(part4.getByText("Qualitative analysis.", { exact: true })).toBeVisible();
});

test("Day 47 third-party exercise: requests and agreements are matched, and the registry review finds seven vendors that break the policy", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-5-3-third-party");
  // Part 1: a defined requirement that needs only a price is an RFQ, not an RFP.
  const part1 = page.getByRole("region", { name: "Choose the request to send" });
  await part1.getByRole("radiogroup", { name: "Which request fits this stage of buying?" }).getByRole("radio", { name: "RFP" }).click();
  await expect(part1.getByText("RFQ.", { exact: true })).toBeVisible();
  // Part 2: confidentiality before a bid is an NDA.
  const part2 = page.getByRole("region", { name: "Match situations to agreement types" });
  await part2.getByRole("radiogroup", { name: "Which agreement is this?" }).getByRole("radio", { name: "NDA" }).click();
  await expect(part2.getByText("NDA.", { exact: true })).toBeVisible();
  // Part 3: the life cycle has seven stages to put in order.
  await expect(page.getByRole("region", { name: "Order the vendor life cycle", exact: true }).getByRole("listitem")).toHaveCount(7);

  // Part 4: seven of the eleven vendors break the third-party policy; Tallybook is a near miss that does not.
  const part4 = page.getByRole("region", { name: "Review the vendor registry" });
  for (const name of [/V-02\s+Ledgerline Payroll/, /V-03\s+Brightmail/, /V-04\s+Fennel IT Services/, /V-05\s+Northlink Telecom/, /V-07\s+Vaultkeep Backup/, /V-09\s+Paystream/, /V-11\s+Rosterly/])
    await part4.getByRole("button", { name }).click();
  await expect(part4.getByRole("button", { name: /V-08\s+Tallybook\s+important\s+confidential\s+2025-03\s+2027-02\s+yes\s+1 of 6\s+home/ })).toBeVisible();
  await part4.getByRole("button", { name: "Check my review" }).click();
  await expect(part4.getByText("7 of 7 found.", { exact: true })).toBeVisible();
  await expect(part4.getByText("No independent attestation; No right-to-audit clause", { exact: true })).toBeVisible();
  await expect(part4.getByText("Service level missed repeatedly", { exact: true })).toBeVisible();
});

test("Day 48 privacy exercise: requests are triaged by identity, role and what must be kept, and consequences and terms are sorted", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-5-4-compliance-privacy");
  // Part 1: an erasure request from an unknown address is not acted on until identity is confirmed.
  const part1 = page.getByRole("region", { name: "Triage the privacy requests", exact: true });
  const actions = part1.getByRole("radiogroup", { name: "What should the privacy team do?" });
  await expect(part1.getByText("Reply due by 2027-01-01.")).toBeVisible();
  await actions.getByRole("radio", { name: "Erase and tell recipients" }).click();
  await expect(part1.getByRole("status")).toContainText("Confirm identity first.");
  await part1.getByRole("button", { name: "Next" }).click();
  // An objection to direct marketing stops that use; the invoices stay.
  await actions.getByRole("radio", { name: "Stop the processing" }).click();
  await expect(part1.getByRole("status")).toContainText("An objection to direct marketing is absolute.");
  await part1.getByRole("button", { name: "Next" }).click();
  // Erasure meets a legal duty to keep invoices: keep those, erase the rest, explain.
  await expect(part1.getByText("Invoices, for seven years under tax law")).toBeVisible();
  await actions.getByRole("radio", { name: "Keep what must be kept, and explain" }).click();
  await expect(part1.getByRole("status")).toContainText("comply with a legal obligation");
  await part1.getByRole("button", { name: "Next" }).click();
  // Lakeside is only the processor for the partner's loyalty scheme.
  await actions.getByRole("radio", { name: "Pass to the controller" }).click();
  await expect(part1.getByRole("status")).toContainText("Here Lakeside is a processor.");

  // Part 2: a fine is a financial consequence.
  const part2 = page.getByRole("region", { name: "Name the consequence", exact: true });
  await part2.getByRole("radiogroup", { name: "Which consequence of non-compliance is this?" }).getByRole("radio", { name: "Financial" }).click();
  await expect(part2.getByRole("status")).toContainText("Financial.");
  // Part 3: signing that you have read a policy is an acknowledgement, not an attestation.
  const part3 = page.getByRole("region", { name: "Name the compliance term", exact: true });
  await part3.getByRole("radiogroup", { name: "Which compliance term is this?" }).getByRole("radio", { name: "Attestation" }).click();
  await expect(part3.getByRole("status")).toContainText("Acknowledgement.");
});

test("Day 49 audit exercise: an intrusion is mapped to three models, a pivot finds a second victim, and a sampled control fails", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-5-5-audits-pentests");
  // Part 1: the upload that raised the alert is the last Kill Chain step, and the beacon is command and control.
  const part1 = page.getByRole("region", { name: "Map the intrusion to the Kill Chain", exact: true });
  const steps = part1.getByRole("radiogroup", { name: "Which Kill Chain step is this?" });
  await expect(steps.getByRole("radio")).toHaveCount(7);
  await steps.getByRole("radio", { name: "Delivery" }).click();
  await expect(part1.getByRole("status")).toContainText("Actions on Objectives.");
  await part1.getByRole("button", { name: "Next" }).click();
  await steps.getByRole("radio", { name: "Command and Control" }).click();
  await expect(part1.getByRole("status")).toContainText("defender's last best chance");

  // Part 2: the scheduled task is Persistence in ATT&CK; the timeline summary is computed from the events.
  const part2 = page.getByRole("region", { name: "Name the ATT&CK tactic", exact: true });
  await expect(part2.getByText("Installation", { exact: true })).toBeVisible();
  await part2.getByRole("radiogroup", { name: "Which ATT&CK tactic is this?" }).getByRole("radio", { name: "Persistence" }).click();
  await expect(part2.getByRole("status")).toContainText("Persistence.");
  await part2.getByText("Show the reconstructed timeline (open after Parts 1 and 2)").click();
  await expect(part2.getByTestId("detection-summary")).toHaveText(
    "First noticed at step 7 of 7 (Actions on Objectives). 6 earlier steps and 9 events went unseen. The same events use 7 Kill Chain steps and 10 ATT&CK tactics.",
  );

  // Part 3: the macro spreadsheet is a capability, and pivoting on the server finds a laptop nobody had reported.
  const part3 = page.getByRole("region", { name: "Sort the facts onto the Diamond Model", exact: true });
  await part3.getByRole("radiogroup", { name: "Which corner of the diamond is this?" }).getByRole("radio", { name: "Infrastructure" }).click();
  await expect(part3.getByRole("status")).toContainText("Capability.");
  const pivots = page.getByRole("region", { name: "Pivot from a known element", exact: true });
  await pivots.getByRole("button", { name: "Search the proxy logs for the server 203.0.113.45" }).click();
  await expect(pivots.getByRole("status")).toContainText("3 records share this infrastructure.");
  await expect(pivots.getByRole("status")).toContainText("Operations laptop OPS-LT-03");

  // Part 4: full information up front is a known environment test.
  const part4 = page.getByRole("region", { name: "Classify the test", exact: true });
  await part4.getByRole("radiogroup", { name: "Which term describes this?" }).getByRole("radio", { name: "Known environment", exact: true }).click();
  await expect(part4.getByRole("status")).toContainText("Known environment.");

  // Part 5: three of the twenty sampled leavers deviate, which is 15% against a tolerable 5%.
  const part5 = page.getByRole("region", { name: "Test a control by sampling", exact: true });
  for (const name of [/L-053\s+21 Mar\s+30 Mar\s+9/, /L-125.*still active/, /L-197/]) await part5.getByRole("button", { name }).click();
  await part5.getByRole("button", { name: "Check my review" }).click();
  await expect(part5.getByText("3 of 3 found.", { exact: true })).toBeVisible();
  await part5.getByRole("radiogroup", { name: "What does the sample show?" }).getByRole("radio", { name: "Supports relying on the control" }).click();
  await expect(part5.getByText(/3 of 20 is 15%, above the tolerable 5%\. A sample of 20 could contain at most 1\./)).toBeVisible();
});

test("Day 50 awareness exercise: delivery methods, simulation results, behavior risk scores and topics", async ({ page }) => {
  await onboard(page);
  await page.goto("/modules/les-5-6-awareness");
  // Part 1: assigning a tracked module with reminders is what an LMS does.
  const part1 = page.getByRole("region", { name: "Choose how to deliver the training", exact: true });
  await part1.getByRole("radiogroup", { name: "Which delivery method is this?" }).getByRole("radio", { name: "Self-service portal" }).click();
  await expect(part1.getByRole("status")).toContainText("LMS.");

  // Part 2: the rates are computed from the campaign data, and the harder September email is not comparable with June.
  const part2 = page.getByRole("region", { name: "Read the phishing simulation results", exact: true });
  await expect(part2.getByTestId("campaign-q1")).toContainText("All staff: clicked 19%, reported 14%");
  await expect(part2.getByTestId("campaign-q3")).toContainText("Finance: clicked 35%, reported 50%");
  await expect(part2.getByTestId("campaign-q3")).toContainText("All staff: clicked 20%, reported 40%");
  const claims = part2.getByRole("radiogroup", { name: "Do the results support this statement?" });
  await claims.getByRole("radio", { name: "Supported", exact: true }).click();
  await expect(part2.getByRole("status")).toContainText("Clicks fell from 19% to 13%, and reports rose from 14% to 30%.");
  await part2.getByRole("button", { name: "Next" }).click();
  await claims.getByRole("radio", { name: "Supported", exact: true }).click();
  await expect(part2.getByRole("status")).toContainText("Not supported.");
  await expect(part2.getByRole("status")).toContainText("from 13% to 20%");

  // Part 3: three clicks out of four scores 11 (high) and calls for corrective training, not targeted.
  const part3 = page.getByRole("region", { name: "Score behavior risk and choose the training", exact: true });
  await expect(part3.getByText("11 (high)", { exact: true })).toBeVisible();
  await part3.getByRole("radiogroup", { name: "Which training does this person need next?" }).getByRole("radio", { name: "Targeted" }).click();
  await expect(part3.getByRole("status")).toContainText("Corrective.");

  // Part 4: a supplier's changed bank details is business email compromise.
  const part4 = page.getByRole("region", { name: "Match the situation to the training topic", exact: true });
  await part4.getByRole("radiogroup", { name: "Which training topic covers this?" }).getByRole("radio", { name: "Social engineering" }).click();
  await expect(part4.getByRole("status")).toContainText("Business email compromise.");
});

test("Day 50 session: after the awareness lesson, the check block is an 18-question Domain 5 cumulative quiz", async ({ page }) => {
  await onboard(page);
  await page.goto("/today?day=50");
  await page.getByTestId("start-session").click();
  // Block 1: review (nothing due yet for a new learner).
  await expect(page.getByText(/No flashcards are due/)).toBeVisible();
  await page.getByTestId("complete-block").click();
  // Block 2: the lesson.
  await expect(page.getByRole("heading", { name: /Security awareness/ }).first()).toBeVisible();
  // Day 50 has no separate practice block, so the exercise is shown inside the lesson.
  await expect(page.getByRole("region", { name: "Choose how to deliver the training", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "I've finished the lesson" }).click();
  // Block 3: three questions from each of the six Domain 5 objectives, not only the lesson's six checks.
  await expect(page.getByRole("heading", { name: "Domain 5 cumulative quiz" })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Question progress" })).toHaveAttribute("aria-valuemax", "18");
  await expect(page.getByTestId("question")).toBeVisible();
});
