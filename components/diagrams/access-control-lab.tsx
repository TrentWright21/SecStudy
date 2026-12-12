"use client";
/**
 * Day 39 lab: access control, MFA and passwords.
 * Part 1 configures role permissions and tests access decisions with lib/iam/rbac.
 * Part 2 names the access control model. Part 3 separates real MFA from one factor used twice.
 * Part 4 audits a password policy report with lib/iam/password-policy (rules from NIST SP 800-63B-4).
 * The organizations, people and settings are invented for the exercise.
 */
import { useState } from "react";
import { Check, X } from "lucide-react";
import { Button, cn } from "@/components/ui";
import { auditPasswordPolicy, type PasswordPolicy, type PolicyFinding } from "@/lib/iam/password-policy";
import { compareToRequired, decide, sodConflicts, type RbacModel } from "@/lib/iam/rbac";
import { LineFlagger, Sorter, type FlagLine } from "./kit";
import { useLabTask } from "@/components/labs/lab-context";

// ------------------------------------------------------------------ Part 1: RBAC

const PERMS = [
  { id: "invoice.view", label: "View invoices", verb: "view an invoice" },
  { id: "invoice.create", label: "Create invoices", verb: "create an invoice" },
  { id: "payment.approve", label: "Approve payments", verb: "approve a payment" },
  { id: "audit.view", label: "View audit log", verb: "view the audit log" },
  { id: "user.manage", label: "Manage user accounts", verb: "manage user accounts" },
] as const;

const ROLES = [
  { id: "clerk", label: "Accounts payable clerk", user: "d.okoye", job: "Enters supplier invoices and looks up existing ones." },
  { id: "manager", label: "Accounts payable manager", user: "s.lindqvist", job: "Reviews invoices and approves payments. Must not enter invoices: nobody may both raise and approve a payment." },
  { id: "auditor", label: "Auditor", user: "r.banerjee", job: "Reads invoices and the audit log. Changes nothing." },
  { id: "itadmin", label: "IT administrator", user: "t.alvarez", job: "Creates and disables user accounts. Has no business reason to see financial records." },
] as const;

const REQUIRED: Record<string, string[]> = {
  clerk: ["invoice.view", "invoice.create"],
  manager: ["invoice.view", "payment.approve"],
  auditor: ["invoice.view", "audit.view"],
  itadmin: ["user.manage"],
};

/** The configuration the learner inherits: grown by exception over the years. */
const INHERITED: Record<string, string[]> = {
  clerk: ["invoice.view", "invoice.create", "payment.approve"],
  manager: ["invoice.view", "invoice.create", "payment.approve", "audit.view"],
  auditor: ["invoice.view"],
  itadmin: ["invoice.view", "invoice.create", "payment.approve", "audit.view", "user.manage"],
};

const SOD_PAIRS = [["invoice.create", "payment.approve"]] as const;

const TESTS: { user: string; permission: string; expect: boolean }[] = [
  { user: "d.okoye", permission: "invoice.create", expect: true },
  { user: "d.okoye", permission: "payment.approve", expect: false },
  { user: "s.lindqvist", permission: "payment.approve", expect: true },
  { user: "s.lindqvist", permission: "invoice.create", expect: false },
  { user: "r.banerjee", permission: "audit.view", expect: true },
  { user: "r.banerjee", permission: "payment.approve", expect: false },
  { user: "t.alvarez", permission: "user.manage", expect: true },
  { user: "t.alvarez", permission: "invoice.view", expect: false },
];

const roleLabel = (id: string) => ROLES.find((r) => r.id === id)?.label ?? id;
const perm = (id: string) => PERMS.find((p) => p.id === id) ?? PERMS[0];

function RbacConfigurator() {
  const [grants, setGrants] = useState<Record<string, string[]>>(INHERITED);
  const [cover, setCover] = useState(false);

  const model: RbacModel = {
    roles: grants,
    assignments: Object.fromEntries(ROLES.map((r) => [r.user, r.id === "manager" && cover ? ["manager", "clerk"] : [r.id]])),
  };
  const results = TESTS.map((t) => {
    const d = decide(model, t.user, t.permission);
    return { ...t, ...d, pass: d.allowed === t.expect };
  });
  const passed = results.filter((r) => r.pass).length;
  const conflicts = sodConflicts(model, SOD_PAIRS);
  const { missing, excess } = compareToRequired(grants, REQUIRED);
  const done = passed === TESTS.length && conflicts.length === 0 && missing.length === 0 && excess.length === 0;
  // The tests re-run on every change, so a lab needs a moment to grade: the learner submits the configuration.
  // One point per access test, plus one each for no conflict, nothing extra and nothing missing.
  const [submitted, setSubmitted] = useState<number | null>(null);
  const points = passed + (conflicts.length === 0 ? 1 : 0) + (excess.length === 0 ? 1 : 0) + (missing.length === 0 ? 1 : 0);
  const report = useLabTask("rbac-configure", () => [
    ...ROLES.map((r) => ({ text: `${r.label}: ${r.job}`, answer: REQUIRED[r.id].map((id) => perm(id).label).join(", "), why: "Only what the job description calls for." })),
    {
      text: "Holiday cover: also give s.lindqvist the clerk role",
      answer: "Leave it off",
      why: "One person holding both roles could create an invoice and approve its payment, which breaks separation of duties even though each role is clean on its own.",
    },
  ]);

  const toggle = (role: string, permission: string) =>
    setGrants((g) => {
      const have = g[role] ?? [];
      return { ...g, [role]: have.includes(permission) ? have.filter((p) => p !== permission) : [...have, permission] };
    });

  return (
    <section className="space-y-4" aria-label="Configure role-based permissions">
      <h4 className="text-sm font-semibold">Part 1: configure the roles, then test the decisions</h4>
      <p className="text-sm text-muted">
        Pinecrest Timber (fictional) has a finance application whose role permissions grew by exception over several years. Read each job description, then tick only the permissions that job needs.
        The access tests below rerun on every change.
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {ROLES.map((r) => (
          <li key={r.id} className="rounded-lg border border-border p-3 text-xs">
            <p className="font-semibold">
              {r.label} <span className="font-normal text-muted">({r.user})</span>
            </p>
            <p className="mt-0.5 text-muted">{r.job}</p>
          </li>
        ))}
      </ul>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-xs">
          <caption className="bg-surface-2 px-3 py-2 text-left text-xs font-semibold">Role permissions</caption>
          <thead className="text-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                Role
              </th>
              {PERMS.map((p) => (
                <th key={p.id} scope="col" className="px-2 py-2 text-center font-medium">
                  {p.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROLES.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <th scope="row" className="px-3 py-2 font-medium">
                  {r.label}
                </th>
                {PERMS.map((p) => (
                  <td key={p.id} className="px-2 py-2 text-center">
                    <input type="checkbox" aria-label={`${r.label}: ${p.label}`} checked={(grants[r.id] ?? []).includes(p.id)} onChange={() => toggle(r.id, p.id)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={cover} onChange={(e) => setCover(e.target.checked)} className="mt-1" />
        <span>Holiday cover: also give s.lindqvist the clerk role for two weeks</span>
      </label>
      <div className="space-y-3" aria-live="polite">
        <p className="text-sm font-medium" data-testid="rbac-score">
          Access tests passed: {passed} of {TESTS.length}. Separation of duties conflicts: {conflicts.length}. Permissions beyond the job: {excess.length}. Permissions missing: {missing.length}.
        </p>
        <ul className="grid gap-1.5 lg:grid-cols-2">
          {results.map((r) => (
            <li key={`${r.user}-${r.permission}`} className={cn("flex items-start gap-2 rounded-lg border p-2 text-xs", r.pass ? "border-border" : "border-danger/50")}>
              {r.pass ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" aria-hidden /> : <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger" aria-hidden />}
              <span>
                <b>{r.user}</b> tries to {perm(r.permission).verb}. Expected: {r.expect ? "allow" : "deny"}. Decision:{" "}
                {r.allowed ? `allow, through the role ${r.via.map(roleLabel).join(" and ")}` : "deny, because none of the user's roles grants it"}.
                <span className="sr-only"> {r.pass ? "Test passed." : "Test failed."}</span>
              </span>
            </li>
          ))}
        </ul>
        {conflicts.map((c) => (
          <p key={c.user} className="rounded-lg border border-dashed border-danger/50 p-2 text-xs text-danger">
            Separation of duties: {c.user} can both {perm(c.pair[0]).verb} and {perm(c.pair[1]).verb}, so one person could pay a supplier they invented.
          </p>
        ))}
        {cover && (
          <p className="text-xs text-muted">
            Each role may be clean on its own, yet one person holding two roles gets the sum of both. Give the cover to someone who doesn&apos;t approve payments, or make the extra role time-limited
            and have a second person approve anything she enters.
          </p>
        )}
        {done ? (
          <p className="text-sm font-medium text-success">Configured: every job can be done, nothing extra is granted, and nobody can both raise and approve a payment.</p>
        ) : (
          <p className="text-sm text-muted">
            {missing.length > 0 ? "Someone can't do their job: a needed permission is missing. " : ""}
            {excess.length > 0 ? "Least privilege: some roles still hold permissions their job description doesn't call for." : ""}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          onClick={() => {
            setSubmitted(points);
            report({ right: points, total: TESTS.length + 3 });
          }}
        >
          Submit this configuration
        </Button>
        <span className="text-xs text-muted" role="status">
          {submitted === null
            ? "Submit when the tests pass and nothing extra is granted. As a lab task, the first configuration you submit is the one that is graded."
            : `Submitted with ${submitted} of ${TESTS.length + 3} checks met.`}
        </span>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ Part 4: password policy report

const POLICY: PasswordPolicy = {
  minLength: 8,
  usedOnlyWithMfa: false,
  maxLength: 16,
  compositionRules: true,
  expiryDays: 60,
  blocklistCheck: false,
  allowPasswordManagers: false,
  hintsAtSignIn: true,
  forceChangeOnCompromise: true,
};

const POLICY_FIX: Record<PolicyFinding, { title: string; fix: string }> = {
  "too-short": {
    title: "Minimum length too short",
    fix: "A password used as the only factor needs at least 15 characters. Eight is acceptable only where the password is always combined with a second factor. Length adds more strength than any other rule.",
  },
  "max-too-low": { title: "Maximum length too low", fix: "Permit at least 64 characters, so that passphrases and passwords generated by a password manager fit." },
  "composition-rules": {
    title: "Composition rules",
    fix: "Don't require mixtures of character types. People satisfy such rules in predictable ways, so they add little. Rely on length and the blocklist.",
  },
  "periodic-expiry": {
    title: "Routine expiration",
    fix: "Don't force changes on a schedule; people make small, guessable edits to the old password. Force a change only when there is evidence of compromise.",
  },
  "no-blocklist": {
    title: "No check against known-bad passwords",
    fix: "Compare every new password with a blocklist of commonly used, expected and compromised passwords, and reject matches.",
  },
  "blocks-password-managers": {
    title: "Password managers blocked",
    fix: "Allow password managers, autofill and paste. Blocking them pushes people towards short passwords they can type and reuse.",
  },
  hints: { title: "Hint available before sign-in", fix: "Remove it. A hint shown to someone who has not authenticated helps an attacker as much as the user." },
  "no-change-on-compromise": { title: "No forced change after compromise", fix: "When there is evidence a password has been compromised, force a change." },
};

const FOUND = new Set(auditPasswordPolicy(POLICY));
const row = (key: string, value: string) => `${key.padEnd(40)} = ${value}`;
const line = (text: string, finding?: PolicyFinding): FlagLine =>
  finding && FOUND.has(finding) ? { text, finding: { title: POLICY_FIX[finding].title, category: "SP 800-63B-4, section 3.1.1.2", fix: POLICY_FIX[finding].fix } } : { text };

const POLICY_LINES: FlagLine[] = [
  line(row("password_is_the_only_factor", POLICY.usedOnlyWithMfa ? "no" : "yes (most staff accounts)")),
  line(row("minimum_length", String(POLICY.minLength)), "too-short"),
  line(row("maximum_length", String(POLICY.maxLength)), "max-too-low"),
  line(row("require_upper_lower_digit_symbol", POLICY.compositionRules ? "yes" : "no"), "composition-rules"),
  line(row("maximum_password_age_days", POLICY.expiryDays === null ? "none" : String(POLICY.expiryDays)), "periodic-expiry"),
  line(row("check_new_password_against_blocklist", POLICY.blocklistCheck ? "yes" : "no"), "no-blocklist"),
  line(row("allow_password_manager_autofill_paste", POLICY.allowPasswordManagers ? "yes" : "no"), "blocks-password-managers"),
  line(row("show_hint_on_sign_in_page", POLICY.hintsAtSignIn ? "yes" : "no"), "hints"),
  line(row("force_change_on_evidence_of_compromise", POLICY.forceChangeOnCompromise ? "yes" : "no"), "no-change-on-compromise"),
  line(row("storage", "salted, deliberately slow password hash")),
  line(row("failed_attempts_before_delay", "10")),
];

// ------------------------------------------------------------------ component

export function AccessControlLab() {
  return (
    <div className="space-y-8">
      <RbacConfigurator />
      <section className="space-y-4" aria-label="Name the access control model">
        <h4 className="text-sm font-semibold">Part 2: which access control model?</h4>
        <Sorter task="access-models"
          prompt="Which access control model is this?"
          buckets={["Role-based", "Rule-based", "Time-based", "Mandatory", "Discretionary", "Just-in-time"]}
          items={[
            {
              text: "A nurse can open patient charts because she is in the Nursing group. When she transfers to billing, her group changes and her access changes with it.",
              answer: 0,
              why: "Access follows the job. Permissions are attached to roles, and people are placed in roles.",
            },
            {
              text: "Documents carry labels such as Secret and users hold clearances. The system compares the two, and not even a document's author can share it with someone who lacks the clearance.",
              answer: 3,
              why: "A central authority sets the policy and labels enforce it. Users, including owners, cannot change who gets access.",
            },
            {
              text: "The person who created a shared folder decides who else may read or edit it.",
              answer: 4,
              why: "Access is at the discretion of the owner, who can grant rights to others.",
            },
            {
              text: "A firewall permits connections to the database only from the application servers' subnet. The same list applies to every connection, whoever the user is.",
              answer: 1,
              why: "A set of rules written by an administrator is evaluated for every request. Identity and job are not part of the decision.",
            },
            {
              text: "Contractor accounts can sign in only between 07:00 and 18:00 on weekdays.",
              answer: 2,
              why: "The decision depends on the clock. A stolen contractor password is useless at 03:00.",
            },
            {
              text: "An administrator has no standing rights. She requests elevation for a change, it is approved, and the rights disappear after two hours.",
              answer: 5,
              why: "Privilege is granted when needed and removed afterwards, so there is no permanent administrator account to steal.",
            },
            {
              text: "On a hardened Linux server, a policy written by the security team confines the web server process. Even the root user cannot override it.",
              answer: 3,
              why: "The policy is enforced on every subject and cannot be changed by the users it applies to, which is what makes it mandatory.",
            },
            {
              text: "A user opens the sharing settings of her own spreadsheet and gives a colleague edit rights.",
              answer: 4,
              why: "The owner chose who gets access. Easy to use, and the reason permissions drift when nobody reviews them.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Decide whether a sign-in is multifactor">
        <h4 className="text-sm font-semibold">Part 3: two factors, or one factor twice?</h4>
        <Sorter task="mfa-or-not"
          prompt="Is this sign-in multifactor?"
          buckets={["Multifactor", "Single factor"]}
          items={[
            {
              text: "A password, then a six-digit code from an authenticator app on the user's phone.",
              answer: 0,
              why: "Something you know plus something you have. The app is a soft token generating a one-time password.",
            },
            {
              text: "A password, then the answer to a security question.",
              answer: 1,
              why: "Both are things you know. An attacker who can phish or guess one kind of secret can get the other.",
            },
            {
              text: "A smart card inserted in a reader, then a PIN.",
              answer: 0,
              why: "Something you have (the card, a hard token) plus something you know (the PIN).",
            },
            {
              text: "A fingerprint scan, then a face scan.",
              answer: 1,
              why: "Both are things you are. Two samples of one factor type are still one factor.",
            },
            {
              text: "A hardware security key that must be touched with an enrolled fingerprint before it responds.",
              answer: 0,
              why: "Something you have (the key) unlocked by something you are (the fingerprint).",
            },
            {
              text: "A password, then a four-digit PIN.",
              answer: 1,
              why: "Two things you know. Adding a second secret of the same type is not a second factor.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Audit the password policy report">
        <h4 className="text-sm font-semibold">Part 4: read the password policy report</h4>
        <LineFlagger task="password-policy"
          lines={POLICY_LINES}
          fixLabel="Change"
          intro="Harborview Dental (fictional) exported the password settings of its directory. Several are habits that current NIST guidance (SP 800-63B-4) now tells verifiers to avoid. Select every setting that conflicts with that guidance."
        />
      </section>
    </div>
  );
}
