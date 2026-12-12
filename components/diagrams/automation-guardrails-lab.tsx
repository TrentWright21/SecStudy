"use client";
/**
 * Day 40 lab: automation, guardrails and pipelines.
 * Part 1 runs a nightly account automation against a normal and a truncated HR export (lib/automation/reconcile)
 * and lets the learner choose guardrails. Part 2 reviews a release workflow for insecure steps.
 * Parts 3 and 4 match scenarios to automation use cases and AI capabilities.
 * The organization, accounts and workflow are invented for the exercise.
 */
import { useState } from "react";
import { Button, cn } from "@/components/ui";
import { applyGuardrails, plan, type RunResult, type State } from "@/lib/automation/reconcile";
import { LineFlagger, Sorter, type FlagLine } from "./kit";
import { useLabTask } from "@/components/labs/lab-context";

// ------------------------------------------------------------------ Part 1: guardrails

const STAFF = ["a.mensah", "b.kowalski", "c.ruiz", "d.patel", "e.nguyen", "f.haddad", "g.olsen", "h.tanaka", "i.moreau", "j.silva"];
const NON_PERSON = ["svc-backup", "breakglass-01"];
const LEAVER = "j.silva";
const JOINER = "k.abara";

const toState = (names: string[]): State => Object.fromEntries(names.map((n) => [n, "enabled"]));

/** The directory as it stands tonight. */
const DIRECTORY = toState([...STAFF, ...NON_PERSON]);
/** A complete HR export: everyone still employed, plus the new starter. HR has never listed non-person accounts. */
const HR_NORMAL = toState([...STAFF.filter((n) => n !== LEAVER), JOINER]);
/** The export job failed part-way and wrote only the first two rows. */
const HR_TRUNCATED = toState(STAFF.slice(0, 2));

const PLAN_NORMAL = plan(HR_NORMAL, DIRECTORY);
const PLAN_TRUNCATED = plan(HR_TRUNCATED, DIRECTORY);

const count = (r: RunResult, action: "create" | "delete", keys?: string[]) => r.applied.filter((c) => c.action === action && (!keys || keys.includes(c.key))).length;

function GuardrailRunner() {
  const [protect, setProtect] = useState(false);
  const [limit, setLimit] = useState(false);
  const [approve, setApprove] = useState(false);

  const g = { protectedKeys: protect ? NON_PERSON : [], maxDeletes: limit ? 2 : undefined, approveEverything: approve };
  const normal = applyGuardrails(PLAN_NORMAL, g);
  const truncated = applyGuardrails(PLAN_TRUNCATED, g);

  const leaverDone = count(normal, "delete", [LEAVER]);
  const wrongNormal = count(normal, "delete") - leaverDone;
  const joinerDone = count(normal, "create");
  const normalGood = !normal.halted && leaverDone === 1 && wrongNormal === 0 && joinerDone === 1 && normal.pending.length === 0;
  const truncatedGood = truncated.halted;
  const done = normalGood && truncatedGood;
  // The two nights re-run on every change, so a lab needs a moment to grade: the learner submits the guardrails.
  const [submitted, setSubmitted] = useState<number | null>(null);
  const report = useLabTask("automation-guardrails", () => [
    { text: "Protected accounts: the job never changes service or emergency access accounts", answer: "On", why: "HR has never listed non-person accounts, so without this the rule disables them every night." },
    { text: "Change limit: halt the run and alert a person if it would disable more than 2 accounts", answer: "On", why: "An ordinary night disables one leaver. A truncated export asks for far more, so the run stops itself before changing anything." },
    { text: "Manual approval: hold every change until a person approves it", answer: "Off", why: "It would hold the routine changes too, so the new starter has no account in the morning and reviewers learn to approve without reading." },
  ]);

  const options = [
    { id: "protect", on: protect, set: setProtect, label: "Protected accounts: the job never changes service or emergency access accounts" },
    { id: "limit", on: limit, set: setLimit, label: "Change limit: halt the run and alert a person if it would disable more than 2 accounts" },
    { id: "approve", on: approve, set: setApprove, label: "Manual approval: hold every change until a person approves it" },
  ];

  return (
    <section className="space-y-4" aria-label="Choose guardrails for an automated job">
      <h4 className="text-sm font-semibold">Part 1: give the automation guardrails</h4>
      <p className="text-sm text-muted">
        Lakeside Outfitters (fictional) runs a nightly job with one rule: make the directory match the HR export. Anyone in the export without an account gets one; any account not in the export is
        disabled. The directory holds {STAFF.length} staff accounts, one service account and one emergency access account. Choose guardrails so that a normal night completes with nobody involved and a
        bad night changes nothing.
      </p>
      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold uppercase tracking-wide text-muted">Guardrails</legend>
        {options.map((o) => (
          <label key={o.id} className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={o.on} onChange={(e) => o.set(e.target.checked)} className="mt-1" />
            <span>{o.label}</span>
          </label>
        ))}
      </fieldset>
      <div className="grid gap-3 lg:grid-cols-2" aria-live="polite">
        <div className={cn("space-y-2 rounded-lg border p-3", normalGood ? "border-success/50" : "border-border")}>
          <p className="text-xs text-muted">HR export is complete: one leaver ({LEAVER}) removed, one new starter ({JOINER}) added.</p>
          <p className="text-sm font-medium" data-testid="auto-normal">
            Normal night:{" "}
            {normal.halted
              ? "run halted, nothing changed."
              : `${leaverDone === 1 ? "1 leaver" : `${leaverDone} leavers`} disabled, ${wrongNormal} other accounts disabled, ${joinerDone === 1 ? "1 new starter" : `${joinerDone} new starters`} created, ${normal.pending.length} changes waiting for approval.`}
          </p>
          {wrongNormal > 0 && (
            <p className="text-xs text-danger">
              The service account and the emergency access account were never in the HR file, so the rule treats them as leavers. Tonight&apos;s backups fail, and the break-glass account is gone when it
              is needed. The logic is wrong, not the data.
            </p>
          )}
          {normal.halted && (
            <p className="text-xs text-danger">
              The limit trips on an ordinary night because the rule also wants to disable the two non-person accounts. A guardrail that fires every night gets ignored or raised until it is useless.
            </p>
          )}
          {normal.pending.length > 0 && (
            <p className="text-xs text-muted">
              Safe, but the new starter has no account in the morning, and a reviewer shown routine changes every day soon approves without reading. The benefit of automating is lost.
            </p>
          )}
        </div>
        <div className={cn("space-y-2 rounded-lg border p-3", truncatedGood ? "border-success/50" : "border-border")}>
          <p className="text-xs text-muted">The HR export failed part-way and contains only {Object.keys(HR_TRUNCATED).length} rows.</p>
          <p className="text-sm font-medium" data-testid="auto-truncated">
            Truncated export:{" "}
            {truncated.halted ? "run halted, nothing changed." : `${count(truncated, "delete")} accounts disabled, ${truncated.pending.length} changes waiting for approval.`}
          </p>
          {!truncated.halted && count(truncated, "delete") > 0 && (
            <p className="text-xs text-danger">
              The job did exactly what it was told, at machine speed: most of the company is locked out before anyone is awake. Automation repeats a mistake as reliably as it repeats good work.
            </p>
          )}
          {!truncated.halted && truncated.pending.length > 0 && (
            <p className="text-xs text-muted">Nothing has happened yet, but the outcome now depends on a tired reviewer noticing that tonight&apos;s list is unusually long.</p>
          )}
          {truncated.halted && <p className="text-xs text-muted">The run stopped before changing anything and raised an alert. Someone fixes the export and reruns the job.</p>}
        </div>
      </div>
      {done ? (
        <p className="text-sm font-medium text-success">Guardrails set: routine work runs unattended, and an abnormal run stops itself and asks for a person.</p>
      ) : (
        <p className="text-sm text-muted">Goal: the normal night disables only the leaver and creates the new starter with nothing waiting, and the truncated export changes nothing.</p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          onClick={() => {
            const good = (normalGood ? 1 : 0) + (truncatedGood ? 1 : 0);
            setSubmitted(good);
            report({ right: good, total: 2 });
          }}
        >
          Submit these guardrails
        </Button>
        <span className="text-xs text-muted" role="status">
          {submitted === null
            ? "Submit when both nights end the way they should. As a lab task, the first set you submit is the one that is graded."
            : `Submitted with ${submitted} of 2 nights ending the way they should.`}
        </span>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ Part 2: release workflow

const f = (title: string, category: string, fix: string) => ({ finding: { title, category, fix } });

const WORKFLOW: FlagLine[] = [
  { text: "# release workflow: storefront (Lakeside Outfitters, fictional)" },
  { text: "trigger: push to any branch", ...f("Any branch can start a production release", "Insufficient pipeline access control", "Release only from the protected main branch, so nothing reaches production without passing through review.") },
  { text: "review:  author may approve their own merge request", ...f("No second reviewer", "Two-person rule", "Require approval from someone other than the author. One stolen developer account should not be enough to ship code.") },
  { text: "stage build:" },
  { text: "  install dependencies from the lock file and verify checksums" },
  { text: "  build artifact storefront-<commit>.tar and sign it" },
  { text: "stage test:" },
  { text: "  unit tests: on failure, continue", ...f("Failing tests do not stop the pipeline", "Automation logic", "A failed test must fail the run. A gate that never closes is not a gate.") },
  { text: "stage deploy-staging:" },
  { text: "  deploy artifact storefront-<commit>.tar" },
  { text: "stage deploy-production:" },
  { text: "  rebuild from source, then deploy the new build", ...f("Production gets a different build from the one tested", "Deployment", "Build once, sign the artifact, and promote that same artifact through staging to production, verifying the signature.") },
  { text: "  approval: none", ...f("No approval before production", "Guardrails", "Add a guardrail for the high-impact step: a named approver, or an automated policy check that must pass.") },
  { text: "  runner credential: organization-wide admin token, no expiry", ...f("Pipeline holds a long-lived, over-privileged credential", "Least privilege", "Give the pipeline a short-lived credential limited to deploying this one application.") },
  { text: "  debug: print all environment variables to the build log", ...f("Secrets written to the log", "Exposure of secrets", "Never print secrets. Keep them in a secrets manager, inject them only into the step that needs them, and mask them in logs.") },
  { text: "  on failure: roll back automatically to the previous release" },
  { text: "stage scan:" },
  { text: "  static analysis and dependency scan: run after production deploy, report only", ...f("Security scans run after release", "Security scanning in the pipeline", "Scan before deployment and block the release on serious findings. A report produced afterwards protects nobody.") },
  { text: "record: who approved, what was deployed, and when" },
];

// ------------------------------------------------------------------ component

export function AutomationGuardrailsLab() {
  return (
    <div className="space-y-8">
      <GuardrailRunner />
      <section className="space-y-4" aria-label="Find insecure steps in a release workflow">
        <h4 className="text-sm font-semibold">Part 2: find the insecure steps in the pipeline</h4>
        <LineFlagger task="release-workflow"
          lines={WORKFLOW}
          intro="This is the release workflow for an online shop. Some steps are sound. Select every step that weakens the pipeline's security."
        />
      </section>
      <section className="space-y-4" aria-label="Match automation use cases">
        <h4 className="text-sm font-semibold">Part 3: which automation use case?</h4>
        <Sorter task="automation-use-cases"
          prompt="Which use case of automation is this?"
          buckets={["User provisioning", "Resource provisioning", "Desired state management", "Anomaly detection", "Ticket management"]}
          items={[
            {
              text: "A new starter's HR record triggers the creation of their account, mailbox and group memberships before their first day.",
              answer: 0,
              why: "Accounts and access are created from an authoritative record, with no request emailed to IT and nothing forgotten.",
            },
            {
              text: "A developer asks for a test environment. A template builds the network, servers and firewall rules the same way every time.",
              answer: 1,
              why: "Infrastructure is built from a reviewed template, so every environment starts from the secure configuration.",
            },
            {
              text: "Every 30 minutes a tool compares each server with its approved configuration and resets any setting that was changed by hand.",
              answer: 2,
              why: "The approved configuration is declared once and enforced continuously. Drift is corrected without anyone noticing it first.",
            },
            {
              text: "A system learns each account's usual sign-in times and places, and raises an alert when one departs from them.",
              answer: 3,
              why: "The automation looks for departures from normal behaviour that no fixed rule describes.",
            },
            {
              text: "An alert opens a case, attaches the related logs, assigns it to the on-call analyst and merges duplicates.",
              answer: 4,
              why: "The administrative work around an incident is automated, so nothing is lost and analysts start with the evidence in front of them.",
            },
            {
              text: "A firewall rule added by hand at 02:00 has gone by 02:30, because it is not in the version-controlled rule file.",
              answer: 2,
              why: "The file is the source of truth. Anything not in it is drift and is removed, which is also why emergency changes must be made in the file.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Match AI capabilities">
        <h4 className="text-sm font-semibold">Part 4: which AI capability?</h4>
        <Sorter task="ai-capabilities"
          prompt="Which AI capability is being used?"
          buckets={["Agentic", "Chatbot", "Predictive analysis", "AI-augmented baseline"]}
          items={[
            {
              text: "An analyst types 'show failed sign-ins for this account last week' and receives the results with a short summary.",
              answer: 1,
              why: "A conversational interface answers questions and explains results. It informs a person and takes no action of its own.",
            },
            {
              text: "Given an alert, the system decides for itself to pull the laptop's process list, check a file's reputation, isolate the laptop and write up the case.",
              answer: 0,
              why: "It plans and carries out a series of actions through tools with little human direction. That autonomy is the reason it needs tight permissions and oversight.",
            },
            {
              text: "From patching history and attack trends, a model estimates which servers are most likely to be attacked next month.",
              answer: 2,
              why: "The model forecasts what is likely to happen so that the team can act before it does.",
            },
            {
              text: "A model keeps relearning what normal traffic looks like for each server, so the meaning of 'unusual' moves as the business changes.",
              answer: 3,
              why: "The baseline is maintained by the model instead of being a fixed threshold someone set once.",
            },
            {
              text: "The team allows an AI system to look things up by itself, but requires a person to approve before it disables any account.",
              answer: 0,
              why: "A system that can act through tools is agentic. Limiting what it may do alone, and requiring approval for high-impact steps, are its guardrails.",
            },
          ]}
        />
      </section>
    </div>
  );
}
