"use client";
/**
 * Day 35 lab: review a fictional vulnerability scan.
 * Part 1 reconciles the hosts the scan found against the asset inventory.
 * Part 2 triages the findings: remediate, false positive, or rescan with credentials.
 * The organization, hosts, addresses and findings are invented for this exercise.
 */
import { useState } from "react";
import { cn } from "@/components/ui";
import { reconcile, type Asset } from "@/lib/vuln/reconcile";
import { Feedback, Sorter } from "./kit";
import { useFirstTries } from "@/components/labs/lab-context";

const INVENTORY: Asset[] = [
  { ip: "10.40.1.10", name: "web-01", owner: "Web team", status: "in-service" },
  { ip: "10.40.1.11", name: "db-01", owner: "Data team", status: "in-service" },
  { ip: "10.40.1.12", name: "file-01", owner: "IT operations", status: "in-service" },
  { ip: "10.40.1.20", name: "hr-laptop-07", owner: "HR (assigned to J. Okafor)", status: "in-service" },
  { ip: "10.40.1.30", name: "print-02", owner: "Facilities", status: "in-service" },
  { ip: "10.40.1.40", name: "old-app-01", owner: "IT operations", status: "decommissioned" },
];
const RESPONDED = ["10.40.1.10", "10.40.1.11", "10.40.1.12", "10.40.1.30", "10.40.1.40", "10.40.1.77"];

const RESULT = reconcile(INVENTORY, RESPONDED);

interface Check {
  id: string;
  question: string;
  options: string[];
  answer: string;
  title: string;
  why: string;
}

const label = (a: Asset) => `${a.name} (${a.ip})`;

const CHECKS: Check[] = [
  {
    id: "unknown",
    question: "Which responding address has no inventory record?",
    options: RESPONDED,
    answer: RESULT.unknown[0],
    title: "Unknown device",
    why: "Nothing in the inventory or the IP address plan explains this address. It could be a rogue device or a forgotten one. Find it, identify its owner, and either record it or remove it before trusting any scan result.",
  },
  {
    id: "missed",
    question: "Which in-service asset did the scan not reach?",
    options: INVENTORY.filter((a) => a.status === "in-service").map(label),
    answer: label(RESULT.notScanned[0]),
    title: "Coverage gap",
    why: "The laptop was off the network during the scan window, so the report says nothing about it. No findings is not the same as no vulnerabilities. Laptops usually need an installed agent or a scan when they reconnect.",
  },
  {
    id: "zombie",
    question: "Which asset is recorded as decommissioned but still answered?",
    options: INVENTORY.map(label),
    answer: label(RESULT.stillOnline[0]),
    title: "Decommissioning was never finished",
    why: "The record says this server was retired, yet it is still powered on and reachable. Nobody patches or monitors a server that officially doesn't exist. Finish the job: sanitize its storage, remove it from the network, and update the record.",
  },
];

function Reconcile() {
  const [picks, setPicks] = useState<Record<string, string>>({});
  const right = CHECKS.filter((c) => picks[c.id] === c.answer).length;
  const done = CHECKS.every((c) => picks[c.id] !== undefined);
  // In a lab, the first answer to each question is the one that is graded.
  const first = useFirstTries("scan-reconcile", CHECKS.length, () => CHECKS.map((c) => ({ text: c.question, answer: c.answer, why: `${c.title}. ${c.why}` })));

  return (
    <section className="space-y-4" aria-label="Reconcile the scan with the inventory">
      <h4 className="text-sm font-semibold">Part 1: does the scan match the inventory?</h4>
      <p className="text-sm text-muted">
        Copperline Freight (fictional) ran an unauthenticated network scan of its warehouse network, 10.40.1.0/24. Before reading any finding, compare the hosts that answered with the asset
        inventory.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-xs">
            <caption className="bg-surface-2 px-3 py-2 text-left text-xs font-semibold">Asset inventory</caption>
            <thead className="text-muted">
              <tr>
                <th scope="col" className="px-3 py-1.5">Address</th>
                <th scope="col" className="px-3 py-1.5">Name</th>
                <th scope="col" className="px-3 py-1.5">Owner</th>
                <th scope="col" className="px-3 py-1.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {INVENTORY.map((a) => (
                <tr key={a.ip} className="border-t border-border">
                  <td className="px-3 py-1.5 font-mono">{a.ip}</td>
                  <td className="px-3 py-1.5">{a.name}</td>
                  <td className="px-3 py-1.5">{a.owner}</td>
                  <td className="px-3 py-1.5">{a.status === "in-service" ? "In service" : "Decommissioned"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="rounded-lg border border-border">
          <p className="bg-surface-2 px-3 py-2 text-xs font-semibold">Hosts that answered the scan</p>
          <ul className="space-y-1 px-3 py-2 font-mono text-xs">
            {RESPONDED.map((ip) => (
              <li key={ip}>{ip}</li>
            ))}
          </ul>
        </div>
      </div>
      {CHECKS.map((c) => {
        const pick = picks[c.id];
        return (
          <div key={c.id} className="space-y-2">
            <p className="text-sm font-medium">{c.question}</p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={c.question}>
              {c.options.map((o) => {
                const state = pick === undefined ? null : o === c.answer ? true : pick === o ? false : null;
                return (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={pick === o}
                    disabled={pick !== undefined}
                    onClick={() => {
                      setPicks((p) => ({ ...p, [c.id]: o }));
                      first(c.id, o === c.answer);
                    }}
                    className={cn(
                      "rounded-md border px-3 py-1.5 font-mono text-xs transition-colors",
                      state === true && "border-success/60 bg-success/15",
                      state === false && "border-danger/60 bg-danger/10",
                      state === null && "border-border hover:bg-surface-2 disabled:opacity-70",
                    )}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
            {pick !== undefined && <Feedback ok={pick === c.answer} title={c.title} why={c.why} />}
          </div>
        );
      })}
      {done && (
        <p className="text-sm font-medium" role="status">
          Reconciliation: {right} of {CHECKS.length} correct.{" "}
          <button type="button" className="underline" onClick={() => setPicks({})}>
            Try again
          </button>
        </p>
      )}
    </section>
  );
}

export function ScanReviewLab() {
  return (
    <div className="space-y-8">
      <Reconcile />
      <section className="space-y-4" aria-label="Triage the findings">
        <h4 className="text-sm font-semibold">Part 2: triage the findings</h4>
        <p className="text-sm text-muted">The scanner listed these findings. Read the evidence for each one and decide what happens next.</p>
        <Sorter task="scan-triage"
          prompt="What should happen to this finding?"
          buckets={["Remediate", "False positive: document and close", "Rescan with credentials"]}
          items={[
            {
              text: "web-01: 'TLS 1.0 enabled' on port 443. Evidence: the scanner completed a TLS 1.0 handshake with the server.",
              answer: 0,
              why: "The scanner demonstrated the weakness directly, so it is confirmed. Disable the old protocol versions, then rescan to verify.",
            },
            {
              text: "db-01: 'Remote code execution in database 12.1'. Evidence: version banner only. The data team shows that the vendor's fixed build is installed; the fix didn't change the banner.",
              answer: 1,
              why: "A banner is a claim, not proof. The installed build already contains the fix, so the scanner was wrong. Record the evidence and close it so the finding doesn't come back every week.",
            },
            {
              text: "file-01: 'Operating system may be missing security updates (low confidence)'. Evidence: guessed from open ports; the scanner couldn't sign in to read the patch list.",
              answer: 2,
              why: "The unauthenticated scan can't see installed patches, so it can neither confirm nor rule this out. A credentialed scan reads the real patch level.",
            },
            {
              text: "print-02: 'Default administrator password accepted'. Evidence: the scanner signed in to the printer's web console with the vendor default.",
              answer: 0,
              why: "Confirmed by a successful sign-in. Change the password now; default credentials are public knowledge.",
            },
            {
              text: "web-01: 'Scripting language vulnerability'. Evidence: matched on a generic response header. The web team confirms that language isn't installed on the server.",
              answer: 1,
              why: "The vulnerable software isn't present, so there is nothing to exploit. Document why and close it as a false positive.",
            },
            {
              text: "old-app-01: 14 critical findings on an operating system the vendor no longer supports. The inventory says this server was decommissioned in March.",
              answer: 0,
              why: "The findings are real, and no patches will ever arrive. Here remediation means finishing the decommissioning: sanitize the storage and take the server off the network.",
            },
            {
              text: "db-01: no operating system findings at all. Scanner note: 'host firewall filtered most probes; local checks were not run'.",
              answer: 2,
              why: "An empty result from a scan that couldn't look is not a clean bill of health; it may hide false negatives. Scan again with credentials or a local agent.",
            },
          ]}
        />
      </section>
    </div>
  );
}
