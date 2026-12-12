"use client";
/**
 * Day 36 lab: prioritize ten vulnerabilities, then decide where reports belong.
 * The scoring model is a teaching aid (lib/vuln/prioritize.ts), not a standard.
 * The organization, assets and findings are invented for this exercise.
 */
import { useState, type ReactNode } from "react";
import { Check, X } from "lucide-react";
import { Button, cn } from "@/components/ui";
import { severity } from "@/lib/cvss/cvss31";
import { prioritize, type PriorityInput, type Tier } from "@/lib/vuln/prioritize";
import { Sorter } from "./kit";
import { useLabTask } from "@/components/labs/lab-context";

interface Finding extends PriorityInput {
  id: string;
  title: string;
  asset: string;
  note?: string;
}

const FINDINGS: Finding[] = [
  { id: "store", title: "SQL injection in the order search", asset: "Online store (takes customer payments)", cvss: 9.8, knownExploited: false, exposure: "internet", criticality: "high", compensatingControl: false, note: "Found and exploited by the penetration testers." },
  { id: "lab", title: "Remote code execution in a build tool", asset: "lab-test-07 (test network with no route to anything else)", cvss: 9.8, knownExploited: false, exposure: "isolated", criticality: "low", compensatingControl: false },
  { id: "browser", title: "Memory corruption in the web browser", asset: "240 staff laptops", cvss: 8.8, knownExploited: true, exposure: "internet", criticality: "medium", compensatingControl: false, note: "Triggered by visiting a malicious web page." },
  { id: "files", title: "Remote code execution in the file sharing service", asset: "file-01 (company file server)", cvss: 8.8, knownExploited: true, exposure: "internal", criticality: "high", compensatingControl: true, note: "A firewall rule already blocks the vulnerable port from every network except the backup server." },
  { id: "vpn", title: "Remote code execution in the VPN gateway", asset: "vpn-gw-01 (remote access for all staff)", cvss: 8.1, knownExploited: true, exposure: "internet", criticality: "high", compensatingControl: false },
  { id: "hrdb", title: "Privilege escalation in the database engine", asset: "hr-db-01 (payroll and personnel records)", cvss: 7.8, knownExploited: false, exposure: "internal", criticality: "high", compensatingControl: false },
  { id: "wiki", title: "Denial of service in the wiki software", asset: "Internal wiki", cvss: 7.5, knownExploited: false, exposure: "internal", criticality: "medium", compensatingControl: false },
  { id: "dc", title: "Privilege escalation in the directory service", asset: "dc-01 (domain controller)", cvss: 7.2, knownExploited: true, exposure: "internal", criticality: "high", compensatingControl: false },
  { id: "cms", title: "Cross-site scripting in a website plugin", asset: "Brochure website (no logins, no customer data)", cvss: 6.1, knownExploited: false, exposure: "internet", criticality: "low", compensatingControl: false },
  { id: "printer", title: "Information disclosure in printer firmware", asset: "print-02 (warehouse printer)", cvss: 5.3, knownExploited: false, exposure: "internal", criticality: "low", compensatingControl: false },
];

const TIERS: { id: Tier; label: string; meaning: string }[] = [
  { id: "now", label: "Fix now", meaning: "Emergency change: days, not weeks." },
  { id: "cycle", label: "Next patch cycle", meaning: "The normal monthly cycle." },
  { id: "scheduled", label: "Scheduled", meaning: "Routine maintenance, tracked until done." },
];
const TIER_LABEL: Record<Tier, string> = { now: "Fix now", cycle: "Next patch cycle", scheduled: "Scheduled" };
const EXPOSURE_TEXT = { internet: "Internet-facing", internal: "Internal only", isolated: "Isolated" } as const;

const RESULTS = Object.fromEntries(FINDINGS.map((f) => [f.id, prioritize(f)]));
const BY_CVSS = [...FINDINGS].sort((a, b) => b.cvss - a.cvss);
const BY_CONTEXT = [...FINDINGS].sort((a, b) => RESULTS[b.id].points - RESULTS[a.id].points || b.cvss - a.cvss);
const PASS = 8;

function Chip({ children, tone }: { children: ReactNode; tone?: "danger" | "success" }) {
  return (
    <span className={cn("rounded border px-1.5 py-0.5 text-[11px]", tone === "danger" ? "border-danger/50 text-danger" : tone === "success" ? "border-success/50 text-success" : "border-border text-muted")}>
      {children}
    </span>
  );
}

function Prioritizer() {
  const [picks, setPicks] = useState<Record<string, Tier>>({});
  const [checked, setChecked] = useState(false);
  const complete = FINDINGS.every((f) => picks[f.id]);
  const right = FINDINGS.filter((f) => picks[f.id] === RESULTS[f.id].tier).length;
  // In a lab, the priorities are graded when they are first checked.
  const report = useLabTask("vuln-priorities", () =>
    FINDINGS.map((f) => {
      const r = RESULTS[f.id];
      return { text: `${f.title}: ${f.asset}`, answer: TIER_LABEL[r.tier], why: `${r.parts.map((p) => `${p.label} ${p.points >= 0 ? "+" : ""}${p.points}`).join(", ")} = ${r.points} points.` };
    }),
  );

  return (
    <section className="space-y-4" aria-label="Prioritize ten vulnerabilities">
      <h4 className="text-sm font-semibold">Part 1: ten findings, one patch team</h4>
      <p className="text-sm text-muted">
        Lakeside Outfitters (fictional) has these ten open findings, listed by CVSS score. Give each one a priority. Read the context, not only the score.
      </p>
      <ul className="grid gap-1 text-xs text-muted sm:grid-cols-3">
        {TIERS.map((t) => (
          <li key={t.id}>
            <b className="text-text">{t.label}</b>: {t.meaning}
          </li>
        ))}
      </ul>
      <ol className="space-y-3">
        {FINDINGS.map((f) => {
          const r = RESULTS[f.id];
          const ok = picks[f.id] === r.tier;
          return (
            <li key={f.id} className="rounded-lg border border-border p-3" data-testid={`finding-${f.id}`}>
              <p className="text-sm font-medium">{f.title}</p>
              <p className="text-xs text-muted">{f.asset}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Chip>
                  CVSS {f.cvss.toFixed(1)} {severity(f.cvss)}
                </Chip>
                <Chip tone={f.knownExploited ? "danger" : undefined}>{f.knownExploited ? "Exploited in the wild (KEV)" : "No known exploitation"}</Chip>
                <Chip>{EXPOSURE_TEXT[f.exposure]}</Chip>
                <Chip>Asset value: {f.criticality}</Chip>
                {f.compensatingControl && <Chip tone="success">Compensating control</Chip>}
              </div>
              {f.note && <p className="mt-2 text-xs">{f.note}</p>}
              <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={`Priority for: ${f.title}`}>
                {TIERS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={picks[f.id] === t.id}
                    disabled={checked}
                    onClick={() => setPicks((p) => ({ ...p, [f.id]: t.id }))}
                    className={cn(
                      "rounded-md border px-3 py-1.5 text-xs transition-colors",
                      picks[f.id] === t.id ? "border-accent bg-accent/10" : "border-border hover:bg-surface-2",
                      checked && t.id === r.tier && "border-success/60 bg-success/15",
                      checked && picks[f.id] === t.id && !ok && "border-danger/60 bg-danger/10",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {checked && (
                <p className="mt-2 flex items-start gap-2 text-xs" role="status">
                  {ok ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" aria-hidden /> : <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger" aria-hidden />}
                  <span>
                    <b>{TIER_LABEL[r.tier]}.</b> {r.parts.map((p) => `${p.label} ${p.points >= 0 ? "+" : ""}${p.points}`).join(", ")} = {r.points} points.
                  </span>
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {!checked ? (
        <Button
          onClick={() => {
            setChecked(true);
            report({ right, total: FINDINGS.length });
          }}
          disabled={!complete}
        >
          Check my priorities
        </Button>
      ) : (
        <div className="space-y-4" aria-live="polite">
          <p className="text-sm font-medium">
            {right} of {FINDINGS.length} match the model. {right >= PASS ? "Lab passed." : `Aim for ${PASS}. Read the breakdowns and try again.`}
          </p>
          <div className="grid gap-4 text-xs sm:grid-cols-2">
            <div>
              <p className="mb-1 font-semibold">Fix order by CVSS alone</p>
              <ol className="list-decimal space-y-0.5 pl-5 text-muted">
                {BY_CVSS.map((f) => (
                  <li key={f.id}>
                    {f.asset.split(" (")[0]} ({f.cvss.toFixed(1)})
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <p className="mb-1 font-semibold">Fix order with context</p>
              <ol className="list-decimal space-y-0.5 pl-5 text-muted">
                {BY_CONTEXT.map((f) => (
                  <li key={f.id}>
                    {f.asset.split(" (")[0]} ({RESULTS[f.id].points} points)
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <p className="text-xs text-muted">
            How this lab scores: severity band (Low 1 to Critical 4), plus 3 if exploited in the wild, plus exposure (internet 2, internal 1, isolated 0), plus asset value (high 2, medium 1, low 0), minus 2 for an
            effective compensating control. 8 or more is fix now; 5 to 7 is the next cycle. This is a teaching model, not a standard: real programs write their own rules.
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              setPicks({});
              setChecked(false);
            }}
          >
            Try again
          </Button>
        </div>
      )}
    </section>
  );
}

export function PriorityLab() {
  return (
    <div className="space-y-8">
      <Prioritizer />
      <section className="space-y-4" aria-label="Reporting channels">
        <h4 className="text-sm font-semibold">Part 2: where does this report belong?</h4>
        <Sorter task="report-channels"
          prompt="Which kind of reporting is this?"
          buckets={["Internal reporting", "Bug bounty program", "Responsible disclosure"]}
          items={[
            {
              text: "Each month, system owners receive their open findings with due dates, and leadership sees how many critical findings are overdue.",
              answer: 0,
              why: "Reporting inside the organization: owners get what they must fix, and management gets trends, overdue items and accepted risks.",
            },
            {
              text: "A company invites outside researchers to test its public website within a published scope and pays rewards that grow with severity.",
              answer: 1,
              why: "A bug bounty pays for valid, impactful findings. The payment is what separates it from a disclosure policy.",
            },
            {
              text: "A company's website has a page that says how to report a security flaw, which testing is allowed, and that good-faith reporters won't face legal action. No payment is offered.",
              answer: 2,
              why: "A responsible (vulnerability) disclosure policy gives outsiders a safe, clear way to report. It doesn't have to pay anything.",
            },
            {
              text: "The penetration test report is presented to the security steering group, and each finding is assigned to an owner with a deadline.",
              answer: 0,
              why: "A penetration test report is an internal document. Its findings enter the same remediation process as scan findings.",
            },
            {
              text: "An administrator discovers a flaw in a vendor's product. She reports it privately to the vendor and agrees not to publish details until a fix is available.",
              answer: 2,
              why: "Responsible disclosure works in both directions: tell the party who can fix it first, and publish only after users can protect themselves.",
            },
            {
              text: "A researcher receives a payment after reporting an account takeover flaw through the company's published rewards program.",
              answer: 1,
              why: "A reward paid for a qualifying report under published rules is a bug bounty.",
            },
          ]}
        />
      </section>
    </div>
  );
}
