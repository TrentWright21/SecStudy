"use client";
/**
 * Day 26: act as the policy decision point (policy engine + administrator)
 * for access requests, then match secure-access technologies to needs.
 * Decision logic follows NIST SP 800-207: per-session access based on
 * identity, device state and resource, with no implicit trust from location.
 */
import { useState } from "react";
import { Button, cn } from "@/components/ui";
import { Feedback, Sorter } from "./kit";
import { useFirstTries } from "@/components/labs/lab-context";

const DECISIONS = ["Allow", "Require step-up MFA", "Deny"] as const;

interface Request {
  who: string;
  facts: { label: string; value: string; bad?: boolean }[];
  resource: string;
  answer: number;
  why: string;
}

const REQUESTS: Request[] = [
  {
    who: "Priya, accounts payable",
    resource: "Invoice approval app (sensitive)",
    facts: [
      { label: "Authentication", value: "Password + phishing-resistant MFA, 10 minutes ago" },
      { label: "Device", value: "Company laptop in inventory, patched, EDR healthy" },
      { label: "Location", value: "Head office network" },
      { label: "Role", value: "Approver for invoices" },
    ],
    answer: 0,
    why: "Identity is strongly verified, the device is known and healthy, and her role needs this resource. Every signal checks out, so this session is allowed (and only to this app). Note that being on the office network is not what earned the trust.",
  },
  {
    who: "Marco, engineering",
    resource: "Source code repository",
    facts: [
      { label: "Authentication", value: "Password + MFA" },
      { label: "Device", value: "Company laptop, but missing two months of OS patches", bad: true },
      { label: "Location", value: "Head office network" },
      { label: "Role", value: "Developer on this project" },
    ],
    answer: 2,
    why: "Device health is part of the decision. An unpatched device fails posture, so access is denied (or sent to remediation) even though he is on the office network and authenticated. Zero Trust grants no implicit trust from network location.",
  },
  {
    who: "Dana, HR",
    resource: "Payroll records (highly sensitive)",
    facts: [
      { label: "Authentication", value: "Single-sign-on session from 9 hours ago, password only", bad: true },
      { label: "Device", value: "Company laptop in inventory, healthy" },
      { label: "Location", value: "Home, new city for the first time", bad: true },
      { label: "Role", value: "Payroll administrator" },
    ],
    answer: 1,
    why: "Role and device are fine, but authentication is stale and weak for a highly sensitive resource, and the location is unusual. A fresh, stronger authentication for this session resolves the doubt without blocking legitimate work.",
  },
  {
    who: "Unknown contractor account",
    resource: "Customer database admin console",
    facts: [
      { label: "Authentication", value: "Password + MFA" },
      { label: "Device", value: "Personal laptop, not in the asset inventory", bad: true },
      { label: "Location", value: "Overseas, via an anonymizing proxy", bad: true },
      { label: "Role", value: "Contract ended last week", bad: true },
    ],
    answer: 2,
    why: "The account should have been disabled when the contract ended, the device is unknown, and the resource is administrative. No amount of MFA fixes an authorization that should not exist. Deny, and investigate the account.",
  },
  {
    who: "Sam, sales",
    resource: "Customer relationship app",
    facts: [
      { label: "Authentication", value: "Password + MFA, 20 minutes ago" },
      { label: "Device", value: "Company phone, enrolled in device management, compliant" },
      { label: "Location", value: "Hotel Wi-Fi", bad: true },
      { label: "Role", value: "Sales representative" },
    ],
    answer: 0,
    why: "In Zero Trust, an untrusted network is the normal assumption, not a reason to deny. Identity, device and role all check out, and the session is encrypted end to end, so access is allowed.",
  },
];

export function ZeroTrustSimulator() {
  const [picks, setPicks] = useState<(number | null)[]>(REQUESTS.map(() => null));
  const right = REQUESTS.filter((r, i) => picks[i] === r.answer).length;
  // In a lab, the first decision on each request is the one that is graded.
  const first = useFirstTries("zt-decisions", REQUESTS.length, () => REQUESTS.map((r) => ({ text: `${r.who} requests ${r.resource}`, answer: DECISIONS[r.answer], why: r.why })));

  return (
    <div className="space-y-8">
      <div className="space-y-2 text-sm">
        <p>
          You are the <b>policy decision point</b>. For each access request, weigh identity, device health and inventory, role and the
          resource&apos;s sensitivity, then decide. The <b>policy enforcement point</b> in front of the app will carry out your decision for
          this session only.
        </p>
      </div>
      {REQUESTS.map((r, ri) => {
        const p = picks[ri];
        return (
          <section key={r.who} className="space-y-3 rounded-lg border border-border p-4">
            <h4 className="font-semibold">
              {r.who} <span className="font-normal text-muted">requests</span> {r.resource}
            </h4>
            <dl className="grid gap-1 text-sm sm:grid-cols-[10rem_1fr]">
              {r.facts.map((f) => (
                <div key={f.label} className="contents">
                  <dt className="text-muted">{f.label}</dt>
                  <dd className={cn(f.bad && "text-danger")}>{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-2">
              {DECISIONS.map((d, di) => (
                <Button
                  key={d}
                  variant="secondary"
                  aria-pressed={p === di}
                  className={cn(p === di && (di === r.answer ? "border-success" : "border-danger"))}
                  onClick={() => {
                    setPicks((prev) => prev.map((x, j) => (j === ri ? di : x)));
                    first(ri, di === r.answer);
                  }}
                >
                  {d}
                </Button>
              ))}
            </div>
            {p !== null && <Feedback ok={p === r.answer} title={p === r.answer ? `${DECISIONS[r.answer]}: correct` : `Better: ${DECISIONS[r.answer]}`} why={r.why} />}
          </section>
        );
      })}
      <p className="text-sm font-medium" aria-live="polite">{right} of {REQUESTS.length} decisions match the policy.</p>
      <Sorter task="secure-access-options"
        prompt="Which secure access option fits the need best?"
        buckets={["Site-to-site VPN / tunnel", "SSE (cloud-delivered security)", "Out-of-band management", "Secure file transfer (SFTP/FTPS)"]}
        items={[
          { text: "Join a branch office network to head office over the internet, permanently", answer: 0, why: "A site-to-site VPN builds an encrypted tunnel between two networks." },
          { text: "Apply web filtering, cloud app controls and per-app access to remote staff without backhauling traffic to head office", answer: 1, why: "SSE delivers secure web gateway, CASB and zero trust network access from the cloud, close to the user." },
          { text: "Reach a core switch's console when the production network is down", answer: 2, why: "Out-of-band management uses a separate path, so admins can still connect when the main network fails, and management traffic stays off production." },
          { text: "Send nightly payroll files to an outside payroll processor", answer: 3, why: "Use an encrypted, authenticated file transfer protocol instead of plain FTP or email attachments." },
          { text: "Connect two data centers so database replication travels encrypted", answer: 0, why: "A tunnel (for example IPsec) between the sites encrypts all replication traffic." },
          { text: "Stop remote users uploading customer data to unapproved cloud storage apps", answer: 1, why: "A cloud access security broker (part of SSE) sees and controls use of cloud apps." },
          { text: "Keep admin access to firewall management interfaces on a separate dedicated network", answer: 2, why: "Separating management onto its own path is out-of-band management." },
          { text: "Exchange large engineering drawings with a supplier on a schedule", answer: 3, why: "A managed, encrypted file transfer gives integrity, confidentiality and an audit trail." },
        ]}
      />
    </div>
  );
}
