"use client";
/**
 * Day 42 lab: containment, the ransom demand, eradication, recovery, notification and review.
 * Part 1 asks for six decisions in a ransomware incident and plays out the result with lib/ir/ransomware-response.
 * Part 2 sorts actions into response stages. Part 3 sorts notifications by audience.
 * Part 4 reviews a draft post-incident report.
 * The organization, people, times and counts are invented for the exercise.
 */
import { useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useLabTask } from "@/components/labs/lab-context";
import { Button, cn } from "@/components/ui";
import { assess, ENCRYPTED_AT_START, ENCRYPTED_IF_LEFT_CONNECTED, SOUND, type DecisionKey, type Decisions, type Issue } from "@/lib/ir/ransomware-response";
import { Feedback, LineFlagger, Sorter, type FlagLine } from "./kit";

// ------------------------------------------------------------------ Part 1: decisions

interface Decision<K extends DecisionKey> {
  key: K;
  title: string;
  situation: string;
  options: { id: Decisions[K]; label: string }[];
}

const decision = <K extends DecisionKey>(d: Decision<K>) => d;

const DECISIONS = [
  decision({
    key: "containment",
    title: "1. The first move",
    situation: "06:40. Three dispatch PCs and the dispatch file server show a ransom note, and files on them are still being renamed.",
    options: [
      { id: "watch", label: "Leave everything connected for now and work out exactly what is happening first" },
      { id: "isolate", label: "Disconnect the four machines from the network at the switch, leave them powered on, and coordinate by phone" },
      { id: "power-off", label: "Pull the power on all four machines at once" },
    ],
  }),
  decision({
    key: "evidence",
    title: "2. Before rebuilding",
    situation: "Dispatch wants its PCs back. Nobody yet knows how the attacker got in.",
    options: [
      { id: "none", label: "Wipe and reimage all four machines straight away" },
      { id: "sample", label: "Capture memory and a disk image from a sample of the machines, record the hashes, then rebuild" },
    ],
  }),
  decision({
    key: "demand",
    title: "3. The ransom note",
    situation: "The note demands payment in cryptocurrency within 72 hours, links to a chat page, and claims customer shipping records were copied.",
    options: [
      { id: "pay-quietly", label: "The IT manager pays from the emergency budget tonight, before the price goes up" },
      { id: "escalate", label: "Pass the demand to leadership, who decide with legal counsel, the insurer and law enforcement. Nobody else contacts the attacker" },
      { id: "staff-reply", label: "The on-call engineer opens the chat page to ask for more time and a lower price" },
    ],
  }),
  decision({
    key: "recovery",
    title: "4. Getting back to work",
    situation: "Sunday night's offline backup exists. Every hour without dispatch costs money.",
    options: [
      { id: "eradicate-then-restore", label: "Remove the attacker's access and fix the way in, check the backup is clean, then rebuild and restore the most critical service first" },
      { id: "restore-now", label: "Restore the backup onto the servers immediately" },
    ],
  }),
  decision({
    key: "notification",
    title: "5. Who is told, and when",
    situation: "The copied records include personal data of customers in the European Union.",
    options: [
      { id: "after-investigation", label: "Say nothing outside the response team until the investigation is complete, in about three weeks" },
      { id: "publish-now", label: "Post everything known so far on social media within the hour, to be transparent" },
      {
        id: "per-plan",
        label: "Follow the communication plan: leadership and legal first, the regulator inside its deadline, law enforcement, the insurer, then affected customers with confirmed facts from one spokesperson",
      },
    ],
  }),
  decision({
    key: "review",
    title: "6. Afterwards",
    situation: "Service is back. Everyone is tired.",
    options: [
      { id: "blame", label: "Find out who opened the attachment and start disciplinary action" },
      { id: "skip", label: "Close the ticket and move on" },
      { id: "blameless", label: "Hold a lessons-learned meeting within two weeks, analyse the root cause, write the report and give every action an owner and a date" },
    ],
  }),
];

const ISSUE: Record<Issue, { title: string; why: string }> = {
  spread: {
    title: "The encryption spread",
    why: `While the team investigated, the ransomware reached ${ENCRYPTED_IF_LEFT_CONNECTED} machines instead of ${ENCRYPTED_AT_START}. Contain first. An isolated machine can still be investigated.`,
  },
  "memory-lost": {
    title: "Memory evidence lost",
    why: "Cutting the power stopped the spread, but the contents of memory went with it: running processes, network connections and anything the malware held only in memory. CISA's checklist says to power a machine down only if it cannot be disconnected from the network.",
  },
  "no-evidence": {
    title: "Evidence destroyed",
    why: "Reimaging wiped the only record of how the attacker got in and what they touched. Capture first, then rebuild.",
  },
  "cause-unknown": {
    title: "Nobody knows how they got in",
    why: "With no evidence there is nothing to analyse, so the way in cannot be identified, and what cannot be identified cannot be fixed.",
  },
  "cause-not-removed": {
    title: "Restored before eradication",
    why: "Restoring data is recovery. Removing the attacker's accounts and tools and fixing the weakness they used is eradication, and it comes first. The backup went onto a network the attacker can still reach.",
  },
  "second-attack": {
    title: "Attacked again",
    why: "The way in is still open. Two weeks later the same group comes back by the same route and encrypts the network a second time.",
  },
  "unauthorized-payment": {
    title: "One person paid",
    why: "Whether to pay is a decision for leadership with legal advice. Payment does not guarantee the data comes back, can break the law if the group is under sanctions, does not remove the attacker and does not cancel any duty to report.",
  },
  "unauthorized-contact": {
    title: "Untrained contact with the attacker",
    why: "The engineer has shown the attacker that the company is under pressure and has started a negotiation nobody authorized. If the organization talks to the attacker at all, leadership decides, and a specialist arranged through legal counsel or the insurer does the talking.",
  },
  "deadline-missed": {
    title: "Reporting deadline missed",
    why: "The privacy regulator had to be told within 72 hours of the company becoming aware of the breach. A first report can be incomplete and updated later. Waiting for the full picture is what breaks the rule.",
  },
  "unverified-statements": {
    title: "Guesses made public",
    why: "Some early details turn out to be wrong and have to be corrected in public, and the post tells the attacker what the company knows. A social media post is also not the report a regulator requires.",
  },
  blame: {
    title: "Blame instead of causes",
    why: "People who expect punishment stop reporting, so the next person who clicks will keep quiet. The review also stopped at 'someone clicked' and changed nothing about why one click was enough.",
  },
  "nothing-learned": {
    title: "Nothing learned",
    why: "No review, no report and no changes. The same incident can happen the same way, and the next response will repeat the same mistakes.",
  },
};

function DecisionRunner() {
  const [picks, setPicks] = useState<Partial<Decisions>>({});
  const chosen = DECISIONS.filter((d) => picks[d.key] !== undefined).length;
  const complete = chosen === DECISIONS.length;
  const outcome = complete ? assess(picks as Decisions) : null;
  // In a lab the first complete set of six decisions is the one that is graded.
  const report = useLabTask("ransomware-decisions", () =>
    DECISIONS.map((d) => ({ text: `${d.title}: ${d.situation}`, answer: (d.options as { id: string; label: string }[]).find((o) => o.id === SOUND[d.key])?.label ?? "" })),
  );
  const graded = useRef(false);
  const choose = (key: DecisionKey, id: string) => {
    const next = { ...picks, [key]: id } as Partial<Decisions>;
    setPicks(next);
    if (!graded.current && DECISIONS.every((d) => next[d.key] !== undefined)) {
      graded.current = true;
      report({ right: DECISIONS.filter((d) => next[d.key] === SOUND[d.key]).length, total: DECISIONS.length });
    }
  };

  return (
    <section className="space-y-4" aria-label="Make incident response decisions in a ransomware scenario">
      <h4 className="text-sm font-semibold">Part 1: six decisions in a ransomware incident</h4>
      <p className="text-sm text-muted">
        Copperline Freight (fictional) has a response plan, a ransomware playbook and an offline backup taken on Sunday night. It is Monday morning. Make each decision, then read how the incident
        plays out. Change any answer to see what it alters.
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        {DECISIONS.map((d) => (
          <fieldset key={d.key} className="space-y-2 rounded-lg border border-border p-3">
            <legend className="px-1 text-sm font-semibold">{d.title}</legend>
            <p className="text-xs text-muted">{d.situation}</p>
            {d.options.map((o) => (
              <label key={o.id} className={cn("flex items-start gap-2 rounded-md border px-2 py-1.5 text-sm", picks[d.key] === o.id ? "border-accent bg-accent/10" : "border-transparent hover:bg-surface-2")}>
                <input type="radio" name={`ir-${d.key}`} checked={picks[d.key] === o.id} onChange={() => choose(d.key, o.id)} className="mt-1" />
                <span>{o.label}</span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <div className={cn("space-y-3 rounded-lg border p-4", outcome && outcome.issues.length === 0 ? "border-success/50" : "border-border")} aria-live="polite">
        {!outcome ? (
          <p className="text-sm text-muted" data-testid="ir-outcome">
            {chosen} of {DECISIONS.length} decisions made. The outcome appears when all six are chosen.
          </p>
        ) : (
          <>
            <p className="text-sm font-medium" data-testid="ir-outcome">
              Machines encrypted: {outcome.machinesEncrypted}. Evidence kept: {outcome.evidence}. Way in:{" "}
              {outcome.entryPointClosed ? "found and closed" : outcome.entryPointFound ? "found, still open" : "never found"}. Second attack: {outcome.secondAttack ? "yes" : "no"}. Ransom paid:{" "}
              {outcome.ransomPaid ? "yes" : "no"}. Reporting deadline: {outcome.deadlineMet ? "met" : "missed"}. Improvements tracked: {outcome.improvements}.
            </p>
            {outcome.issues.length === 0 ? (
              <Feedback
                ok
                title="Sound response"
                why="The spread stopped at four machines, evidence was kept, the way in was found and closed before service came back, the right people decided about the demand, everyone who had to be told was told in time, and the review produced three tracked improvements."
              />
            ) : (
              <ul className="space-y-2">
                {outcome.issues.map((i) => (
                  <li key={i}>
                    <Feedback ok={false} title={ISSUE[i].title} why={ISSUE[i].why} />
                  </li>
                ))}
              </ul>
            )}
            <Button variant="ghost" size="sm" onClick={() => setPicks({})}>
              <RotateCcw className="h-4 w-4" /> Start again
            </Button>
          </>
        )}
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ Part 4: post-incident report

const action = (n: number, what: string, owner: string, due: string) => `${`Action ${n}`.padEnd(14)}${what.padEnd(48)}owner: ${owner.padEnd(13)}due: ${due}`;

const REPORT: FlagLine[] = [
  { text: "POST-INCIDENT REPORT (draft)   Copperline Freight   ransomware, dispatch systems" },
  { text: "Summary       4 machines encrypted Monday 06:40; dispatch offline 31 hours; no ransom paid" },
  {
    text: "Timeline      to be reconstructed later from what people remember",
    finding: {
      title: "No timeline",
      category: "Post-incident reporting",
      fix: "The sequence of events is the backbone of the report and of the root cause analysis. Build it from tickets, logs and the notes handlers kept during the incident, not from memory weeks later.",
    },
  },
  { text: "Detection     staff saw the ransom note; no alert fired in the 9 days the attacker was inside" },
  {
    text: "Root cause    a dispatcher opened a malicious attachment",
    finding: {
      title: "Stops at the first cause",
      category: "Root cause analysis",
      fix: "That is how it started, not why it succeeded. Keep asking why: why did one attachment lead to four encrypted machines? The answers (no MFA on remote support, an alert that did not exist) are causes the organization can fix.",
    },
  },
  { text: "What worked   offline backup restored cleanly; phone tree reached everyone in 20 minutes" },
  { text: "What failed   the contact list was stored on the encrypted file server" },
  {
    text: "Responsible   J. Mercer (dispatch) to receive a formal warning",
    finding: {
      title: "Blames a person",
      category: "Lessons learned",
      fix: "A lessons-learned review looks for weaknesses in controls and processes. Naming and punishing the person who clicked teaches everyone else not to report.",
    },
  },
  { text: action(1, "require MFA on the remote support gateway", "IT manager", "15 Jan") },
  {
    text: action(2, "improve security awareness", "everyone", "ongoing"),
    finding: {
      title: "Action nobody can complete",
      category: "Lessons learned",
      fix: "An action needs one named owner, a date and a result that can be checked. 'Everyone' and 'ongoing' mean it will never be done or measured.",
    },
  },
  { text: action(3, "add a detection rule for mass file renames", "SOC lead", "22 Dec") },
  { text: action(4, "print the contact list; keep a copy off site", "ops manager", "19 Dec") },
  {
    text: "Evidence      disk images and memory captures deleted to free disk space",
    finding: {
      title: "Evidence deleted",
      category: "Post-incident reporting",
      fix: "Keep incident evidence for as long as the retention policy and any legal hold require. A regulator, an insurer or a court may ask for it long after service is restored.",
    },
  },
  {
    text: "Distribution  all staff, all customers and the public website",
    finding: {
      title: "Full report sent to everyone",
      category: "Post-incident reporting",
      fix: "The full report describes weaknesses and is for those who need it. Customers, regulators and the public get their own notices with the facts that concern them.",
    },
  },
  {
    text: "Follow-up     none planned",
    finding: {
      title: "No follow-up",
      category: "Lessons learned",
      fix: "Lessons count only when the changes are made. Track each action to completion, update the playbook, and test the changes in the next exercise.",
    },
  },
];

// ------------------------------------------------------------------ component

export function RansomwareDecisionLab() {
  return (
    <div className="space-y-8">
      <DecisionRunner />
      <section className="space-y-4" aria-label="Sort actions into response stages">
        <h4 className="text-sm font-semibold">Part 2: which stage is this?</h4>
        <Sorter task="response-stages"
          prompt="Which stage of the response is this?"
          buckets={["Containment", "Eradication", "Recovery", "Post-incident activity"]}
          items={[
            {
              text: "The endpoint tool cuts an infected laptop off from everything except the security team's console.",
              answer: 0,
              why: "Isolation limits the damage while the laptop stays available for investigation. Nothing has been removed or repaired yet.",
            },
            {
              text: "The attacker's scheduled task and the administrator account they created are deleted from every server.",
              answer: 1,
              why: "Eradication removes the attacker's footholds: malware, persistence mechanisms and accounts.",
            },
            {
              text: "The order database is restored from a backup that has been checked for signs of compromise, and its owner confirms it works.",
              answer: 2,
              why: "Recovery returns systems to normal operation and verifies them before they go back into use.",
            },
            {
              text: "The mail filter moves a suspicious attachment to a holding area where nobody can open it, pending analysis.",
              answer: 0,
              why: "Quarantine is containment: the item is kept, but where it can do no harm.",
            },
            {
              text: "The team works backwards through the timeline to find why one stolen password was enough to reach the file server.",
              answer: 3,
              why: "Root cause analysis looks for the underlying weakness so that it can be fixed. It feeds the lessons-learned review.",
            },
            {
              text: "The vulnerability the attacker used on the remote access gateway is patched.",
              answer: 1,
              why: "Fixing the exploited weakness is part of eradication. Without it, the attacker walks back in.",
            },
            {
              text: "Rebuilt servers are watched closely for a week for any sign that the attacker still has access.",
              answer: 2,
              why: "Monitoring restored systems is part of recovery, which ends only when the agreed criteria are met.",
            },
            {
              text: "The compromised account is disabled, its sessions are ended and the attacker's server address is blocked at the firewall.",
              answer: 0,
              why: "These stop the attacker's current activity quickly. The account still has to be cleaned up and the cause removed.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Sort notifications by audience">
        <h4 className="text-sm font-semibold">Part 3: who is being told?</h4>
        <Sorter task="notification-audiences"
          prompt="Which kind of notification is this?"
          buckets={["Stakeholders", "Customers", "Law enforcement", "Mandatory reporting"]}
          items={[
            {
              text: "The incident lead gives the chief executive and the heads of operations and legal an update every four hours.",
              answer: 0,
              why: "Internal stakeholders need regular, accurate updates to make the decisions only they can make.",
            },
            {
              text: "A law says the privacy regulator must be told within 72 hours of the organization becoming aware of a personal data breach.",
              answer: 3,
              why: "Reporting that a law, regulation or contract requires, usually to a deadline. The clock starts when the organization becomes aware, not when the investigation ends.",
            },
            {
              text: "Each person whose records were copied receives a letter: what happened, what data was involved, what the company is doing and what they can do.",
              answer: 1,
              why: "Customer notification is addressed to the people affected, with confirmed facts and practical advice.",
            },
            {
              text: "The company reports the extortion to the national cybercrime unit, shares the attacker's addresses and file hashes, and asks whether a decryption tool exists.",
              answer: 2,
              why: "Law enforcement can investigate, may hold decryption tools or intelligence on the group, and uses reports to protect other victims.",
            },
            {
              text: "A company listed on a stock exchange files a public disclosure within four business days of deciding the incident is material.",
              answer: 3,
              why: "A disclosure required by a securities regulator. The organization has no choice about whether or when.",
            },
            {
              text: "The supplier whose remote support connection was misused is told so that it can check its own systems, and the cyber insurer is told as the policy requires.",
              answer: 0,
              why: "External stakeholders: organizations with an interest in the incident, such as suppliers, partners and insurers.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Review the post-incident report">
        <h4 className="text-sm font-semibold">Part 4: review the post-incident report</h4>
        <LineFlagger task="report-review"
          lines={REPORT}
          fixLabel="Better"
          intro="This is the first draft of the report on the Copperline incident. A good report records what happened, finds causes the organization can fix and turns them into actions that will be completed. Select every line that falls short."
        />
      </section>
    </div>
  );
}
