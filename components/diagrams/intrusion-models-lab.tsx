"use client";
/**
 * Day 49 exercise: audits, assessments and penetration tests.
 * Parts 1-3 describe one intrusion with the three reference models named in the objective:
 * the Cyber Kill Chain, MITRE ATT&CK and the Diamond Model. The events, the detection summary and the
 * pivots come from lib/intrusion. Part 4 sorts descriptions of security tests by type.
 * Part 5 tests a control by sampling, with the sample and the rates computed by lib/audit/sampling.
 * The companies, people, domains, addresses and records are invented for the exercise.
 */
import { useState } from "react";
import { allowedDeviations, daysToDisable, deviationRate, isDeviation, percent, supportsReliance } from "@/lib/audit/sampling";
import { MAX_DAYS, POPULATION, SAMPLE, SAMPLE_SIZE, START, TOLERABLE_RATE } from "@/lib/audit/scenario";
import { KILL_CHAIN, firstDetection, pivot, reveals, timeline, type DiamondFeature, type TacticName } from "@/lib/intrusion/models";
import { ALL_RECORDS, C2, EVENTS, MAIL_DOMAIN, RAT, UNDISCOVERED } from "@/lib/intrusion/scenario";
import { cn } from "@/components/ui";
import { LineFlagger, Sorter, type FlagLine, type SorterItem } from "./kit";

const byId = (id: string) => {
  const e = EVENTS.find((x) => x.id === id);
  if (!e) throw new Error(`Unknown event ${id}`);
  return e;
};

// ------------------------------------------------------------------ Part 1: Kill Chain

/** The order the investigators found things in: backwards from the alert. */
const FOUND_ORDER = ["exfiltration", "c2", "install", "delivery", "exploit", "lateral", "recon", "weaponize"];

const CHAIN_WHY: Record<string, string> = {
  exfiltration: "The attacker now has what they came for. Collecting and exfiltrating data are actions on objectives, the last step. Detecting the intrusion here means every earlier step succeeded.",
  c2: "A regular connection out to a server the attacker controls is the command channel. Lockheed Martin calls blocking it the defender's last best chance: without it, the installed tool cannot be given orders.",
  install: "Saving the tool and making it start at every logon gives the attacker lasting access. That is installation, and endpoint monitoring for new scheduled tasks is where a defender can catch it.",
  delivery: "The weapon is conveyed to the target, here by email. Delivery is the first step a defender can block directly, with email filtering, and email logs let the investigators reconstruct it.",
  exploit: "The malicious code is triggered, in this case by the victim enabling the macro. Awareness training and restricting what users can run break the chain here.",
  lateral: "With hands-on access established, moving to other systems is part of acting on objectives. The Kill Chain has no separate step for it. ATT&CK does.",
  recon: "Researching the target's people and systems before the attack is reconnaissance. It happened on other people's websites, so there was little for Northgate to see.",
  weaponize: "The attacker prepares the operation, pairing malware with a file that will carry it. This happens on the attacker's side, so it cannot be detected as it happens, only inferred afterwards from what was sent.",
};

const CHAIN_ITEMS: SorterItem[] = FOUND_ORDER.map((id) => {
  const e = byId(id);
  return { text: e.text, answer: KILL_CHAIN.indexOf(e.phase), why: CHAIN_WHY[id] };
});

// ------------------------------------------------------------------ Part 2: ATT&CK

const TACTIC_BUCKETS: TacticName[] = ["Initial Access", "Execution", "Persistence", "Privilege Escalation", "Credential Access", "Discovery", "Lateral Movement", "Command and Control", "Exfiltration", "Impact"];

const TACTIC_ORDER = ["install", "credentials", "delivery", "discovery", "c2", "exploit", "exfiltration", "lateral"];

const TACTIC_WHY: Record<string, string> = {
  install: "The scheduled task keeps the tool running after a restart or logoff. The Persistence tactic is about maintaining a foothold.",
  credentials: "Stealing account names and passwords is a tactic of its own in ATT&CK. The Kill Chain folds it into actions on objectives.",
  delivery: "A phishing email with an attachment is a technique for getting into the network, which is the Initial Access tactic.",
  discovery: "Listing shares and servers is the attacker working out the environment. Discovery usually comes just before lateral movement.",
  c2: "The same name as the Kill Chain step: communicating with compromised systems to control them.",
  exploit: "The macro running is malicious code executing on the system. The technique here relies on the user to start it.",
  exfiltration: "Uploading the files out of the network is stealing data. Had the attacker encrypted or destroyed the files instead, the tactic would be Impact.",
  lateral: "Signing in to another system with a stolen account is moving through the environment.",
};

const TACTIC_ITEMS: SorterItem[] = TACTIC_ORDER.map((id) => {
  const e = byId(id);
  return { text: e.text, facts: [["Kill Chain step", e.phase]], answer: TACTIC_BUCKETS.indexOf(e.tactic), why: TACTIC_WHY[id] };
});

// ------------------------------------------------------------------ Part 3: Diamond Model

interface Pivot {
  label: string;
  from: DiamondFeature;
  value: string;
  to: DiamondFeature;
  /** Heading for what the pivot reveals. */
  learned: string;
  note: string;
}

const PIVOTS: Pivot[] = [
  {
    label: "Search the proxy logs for the server 203.0.113.45",
    from: "infrastructure",
    value: C2,
    to: "victim",
    learned: "Victims now known",
    note: "From infrastructure to victims. The server was known from the upload alert. Every machine that talks to it is a victim, including one nobody had reported.",
  },
  {
    label: "Search every computer for the tool's file hash",
    from: "capability",
    value: RAT,
    to: "victim",
    learned: "Victims now known",
    note: "From capability to victims. The tool was known from the clerk's laptop. Anywhere else it is installed is another foothold to remove.",
  },
  {
    label: "Look up who registered northgate-invoices.example",
    from: "infrastructure",
    value: MAIL_DOMAIN,
    to: "adversary",
    learned: "Lead on the adversary",
    note: "From infrastructure towards the adversary. Registration details rarely name a person, but they link this attack to the attacker's other domains, which can be blocked before they are used.",
  },
];

function PivotPanel() {
  const [open, setOpen] = useState<number | null>(null);
  const p = open === null ? null : PIVOTS[open];
  const found = p ? pivot(ALL_RECORDS, p.from, p.value) : [];
  const learned = p ? reveals(ALL_RECORDS, p.from, p.value, p.to) : [];
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-3">
        {PIVOTS.map((x, i) => (
          <button
            key={x.label}
            type="button"
            aria-pressed={open === i}
            onClick={() => setOpen(i)}
            className={cn("rounded-md border px-3 py-2 text-left text-sm transition-colors", open === i ? "border-accent/50 bg-accent/10" : "border-border hover:bg-surface-2")}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div role="status" className="text-sm">
        {p && (
          <div className="space-y-2 rounded-lg bg-surface-2 p-4">
            <p className="font-medium">
              {found.length} records share this {p.from}.
            </p>
            <ul className="space-y-1 text-xs">
              {found.map((e) => (
                <li key={e.id}>
                  {UNDISCOVERED.includes(e) && <b className="text-warning">New: </b>}
                  {e.text}
                </li>
              ))}
            </ul>
            <p className="text-xs">
              <b>{p.learned}:</b> {learned.join("; ")}.
            </p>
            <p className="text-xs text-muted">{p.note}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Part 5: sampling

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-03-21" as "21 Mar": short enough for the table to fit on a phone. */
const short = (iso: string) => `${iso.slice(8)} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
const cells = (item: string, left: string, disabled: string, days: string) => `${item.padEnd(7)}${left.padEnd(8)}${disabled.padEnd(14)}${days}`;

const SAMPLE_LINES: FlagLine[] = [
  { text: cells("Leaver", "Left", "Disabled", "Days") },
  ...SAMPLE.map((r): FlagLine => {
    const days = daysToDisable(r);
    const text = cells(`L-${String(r.item).padStart(3, "0")}`, short(r.left), r.disabled ? short(r.disabled) : "still active", days === null ? "-" : String(days));
    if (!isDeviation(r, MAX_DAYS)) return { text };
    return {
      text,
      finding:
        days === null
          ? {
              title: "Never disabled",
              category: "Deviation",
              fix: "The account is still active. This is the most serious kind of deviation, and the auditor will ask whether it has been used since the leaving date.",
            }
          : {
              title: `Disabled after ${days} days`,
              category: "Deviation",
              fix:
                days > 5
                  ? "Well outside the one-day limit. For all that time a person who had left could still sign in."
                  : "Close, but the control says one day. A deviation is counted whatever its size, and the auditor records the cause separately.",
            },
    };
  }),
];

const DEVIATIONS = SAMPLE.filter((r) => isDeviation(r, MAX_DAYS)).length;

const verdictItem = (deviations: number, size: number): SorterItem => {
  const rate = deviationRate(deviations, size);
  const ok = supportsReliance(deviations, size, TOLERABLE_RATE);
  const allowed = allowedDeviations(size, TOLERABLE_RATE);
  return {
    text: `${deviations} ${deviations === 1 ? "deviation" : "deviations"} in a sample of ${size}. The tolerable rate is ${percent(TOLERABLE_RATE)}.`,
    answer: ok ? 0 : 1,
    why: ok
      ? `${deviations} of ${size} is ${percent(rate)}, below the tolerable ${percent(TOLERABLE_RATE)}. The sample supports relying on the control, although the auditor still asks why the deviation happened.`
      : `${deviations} of ${size} is ${percent(rate)}, above the tolerable ${percent(TOLERABLE_RATE)}. A sample of ${size} could contain at most ${allowed}. The auditor reports that the control is not operating effectively and looks for the cause.`,
  };
};

// ------------------------------------------------------------------ component

export function IntrusionModelsLab() {
  const detection = firstDetection(EVENTS);
  const tactics = new Set(EVENTS.map((e) => e.tactic)).size;
  return (
    <div className="space-y-8">
      <section className="space-y-4" aria-label="Map the intrusion to the Kill Chain">
        <h4 className="text-sm font-semibold">Part 1: the Cyber Kill Chain</h4>
        <p className="text-sm text-muted">
          Northgate Robotics (fictional). On 30 October an alert fires: 4 GB has been uploaded from the finance file server to an address on the internet. The investigators work backwards from the alert. Here is what they find, in the
          order they find it. For each finding, choose the Kill Chain step it belongs to.
        </p>
        <Sorter task="kill-chain" prompt="Which Kill Chain step is this?" buckets={[...KILL_CHAIN]} items={CHAIN_ITEMS} />
      </section>

      <section className="space-y-4" aria-label="Name the ATT&CK tactic">
        <h4 className="text-sm font-semibold">Part 2: MITRE ATT&amp;CK</h4>
        <p className="text-sm text-muted">
          The same intrusion, described with ATT&amp;CK tactics. A tactic is what the adversary is trying to achieve at that moment. Ten of the fifteen enterprise tactics are offered here. Notice how several different tactics sit
          inside the single Kill Chain step &lsquo;Actions on Objectives&rsquo;.
        </p>
        <Sorter task="attack-tactics" prompt="Which ATT&CK tactic is this?" buckets={TACTIC_BUCKETS} items={TACTIC_ITEMS} />
        <details className="rounded-lg border border-border p-4 text-sm">
          <summary className="cursor-pointer font-medium">Show the reconstructed timeline (open after Parts 1 and 2)</summary>
          <ol className="mt-3 space-y-2 text-xs">
            {timeline(EVENTS).map((e) => (
              <li key={e.id}>
                <span className="font-mono text-muted">{e.when.replace("T", " ")}</span> {e.text}{" "}
                <span className="text-muted">
                  Kill Chain: {e.phase}. ATT&amp;CK: {e.tactic}.
                </span>
              </li>
            ))}
          </ol>
          {detection && (
            <p className="mt-3 text-xs" data-testid="detection-summary">
              First noticed at step {detection.step} of {KILL_CHAIN.length} ({detection.event.phase}). {detection.stepsUnseen} earlier steps and {detection.eventsUnseen} events went unseen. The same events use {KILL_CHAIN.length} Kill
              Chain steps and {tactics} ATT&amp;CK tactics.
            </p>
          )}
        </details>
      </section>

      <section className="space-y-4" aria-label="Sort the facts onto the Diamond Model">
        <h4 className="text-sm font-semibold">Part 3: the Diamond Model</h4>
        <p className="text-sm text-muted">The Diamond Model describes every event by four connected features. Sort each fact from the investigation onto the corner of the diamond it belongs to.</p>
        <Sorter task="diamond-corners"
          prompt="Which corner of the diamond is this?"
          buckets={["Adversary", "Capability", "Infrastructure", "Victim"]}
          items={[
            { text: "The spreadsheet with the malicious macro", answer: 1, why: "A capability: one of 'the tools and/or techniques of the adversary used in the event'." },
            { text: "The finance clerk and her laptop, FIN-LT-07", answer: 3, why: "A victim: 'the target of the adversary and against whom vulnerabilities and exposures are exploited'. A victim can be a person, an organization or a machine." },
            {
              text: "updates.parcel-track.example at 203.0.113.45, the server the laptop reports to",
              answer: 2,
              why: "Infrastructure: 'the physical and/or logical communication structures the adversary uses to deliver a capability', such as domains, addresses and email accounts.",
            },
            { text: "A group that makes money by stealing and selling suppliers' bank details", answer: 0, why: "The adversary: 'the actor/organization responsible for utilizing a capability against the victim to achieve their intent'." },
            { text: "The remote access tool and the scheduled task that restarts it", answer: 1, why: "Tools and techniques are capabilities. The tool is the capability; the server it reports to is infrastructure." },
            { text: "The email domain northgate-invoices.example", answer: 2, why: "The domain is a communication structure used to deliver the capability, so it is infrastructure. The spreadsheet it carried is the capability." },
            { text: "Northgate's finance file server, FIN-FS-01", answer: 3, why: "The system whose data was taken is a victim. One intrusion usually has several." },
            { text: "Whoever registered the look-alike domains", answer: 0, why: "The people behind the activity are the adversary. This corner is usually the last to be filled in, and often stays unknown." },
          ]}
        />
      </section>

      <section className="space-y-4" aria-label="Pivot from a known element">
        <h4 className="text-sm font-semibold">Pivoting: from what you know to what you do not</h4>
        <p className="text-sm text-muted">The corners of the diamond are connected, so a known element leads to unknown ones. Choose a search and see what it reveals.</p>
        <PivotPanel />
      </section>

      <section className="space-y-4" aria-label="Classify the test">
        <h4 className="text-sm font-semibold">Part 4: what kind of test is this?</h4>
        <Sorter task="test-types"
          prompt="Which term describes this?"
          buckets={["Known environment", "Unknown environment", "Partially known environment", "Physical", "Offensive", "Defensive", "Integrated", "Passive reconnaissance", "Active reconnaissance"]}
          items={[
            {
              text: "Before they start, the testers are given network diagrams, source code and administrator accounts.",
              answer: 0,
              why: "A known environment test gives the testers full information. It finds the most per day of testing, but does not show what an outsider could discover unaided.",
            },
            {
              text: "A tester collects staff names from social media and reads the target's job adverts, without touching any of its systems.",
              answer: 7,
              why: "Passive reconnaissance gathers information without interacting with the target, so the target has nothing to detect.",
            },
            {
              text: "The testers are told only the company's name, as an outside attacker would be.",
              answer: 1,
              why: "An unknown environment test starts with no inside knowledge. It is the most realistic view of an outsider, and the slowest and most expensive way to find weaknesses.",
            },
            {
              text: "A team is engaged to emulate a real adversary and break in, to show what a successful attack would achieve.",
              answer: 4,
              why: "Offensive testing is the attacker's side, often called the red team: a group authorized to emulate a potential adversary's attack.",
            },
            {
              text: "A tester follows an employee through a badge-controlled door and looks for unlocked server rooms.",
              answer: 3,
              why: "Physical penetration testing targets doors, locks, badges, reception staff and anything else that keeps people away from equipment.",
            },
            {
              text: "The testers receive one ordinary user account and a list of the addresses in scope, and nothing else.",
              answer: 2,
              why: "A partially known environment test gives some inside knowledge. It is a common compromise, and it models an attacker who already has a foothold or an ordinary insider.",
            },
            {
              text: "The tester runs a port scan against the target's public address range.",
              answer: 8,
              why: "Active reconnaissance sends traffic to the target. It learns more than passive research, but it can be logged and detected, and it needs authorization.",
            },
            {
              text: "Attackers and defenders sit together. After each technique is tried, they check whether it was detected and tune the alerts before moving on.",
              answer: 6,
              why: "Integrated testing combines the two sides so that each attack immediately improves the defence. It is often called purple teaming.",
            },
            {
              text: "The security operations team practises detecting and containing a simulated attack, then reports what it missed.",
              answer: 5,
              why: "Defensive testing exercises the defenders, often called the blue team: the group that maintains the security posture against the mock attackers.",
            },
          ]}
        />
      </section>

      <section className="space-y-4" aria-label="Test a control by sampling">
        <h4 className="text-sm font-semibold">Part 5: test a control by sampling</h4>
        <LineFlagger task="control-sample"
          lines={SAMPLE_LINES}
          fixLabel="Why it counts"
          intro={`Riverbend Water (fictional) has a control: a leaver's account is disabled within one day of the leaving date. ${POPULATION} people left this year. The auditor cannot check every one, so she tests a sample of ${SAMPLE_SIZE}: every ${POPULATION / SAMPLE_SIZE}th leaver, starting from the ${START}th. All dates are in 2026. Select every sampled record that deviates from the control.`}
        />
        <p className="text-sm text-muted">Now the conclusion. The auditor decided before testing that she could tolerate deviations in up to {percent(TOLERABLE_RATE)} of cases. The first result below is the one you have just reviewed.</p>
        <Sorter task="sample-verdicts" prompt="What does the sample show?" buckets={["Supports relying on the control", "Does not support relying on it"]} items={[verdictItem(DEVIATIONS, SAMPLE.length), verdictItem(1, 60), verdictItem(2, 25)]} />
      </section>
    </div>
  );
}
