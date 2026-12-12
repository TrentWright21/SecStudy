"use client";
/**
 * Day 41 visual: incident response from preparation to investigation.
 * Part 1 walks one incident through the life cycle, showing the classic phase and the CSF 2.0 function for each step.
 * Part 2 sorts preparation activities. Part 3 orders evidence by volatility (RFC 3227).
 * Part 4 reviews a chain of custody log whose problems are found by lib/ir/custody.
 * The organization, people, times and hashes are invented for the exercise.
 */
import { custodyIssues, type CustodyEntry, type CustodyIssue } from "@/lib/ir/custody";
import { LineFlagger, Sequencer, Sorter, Stepper, type FlagLine, type Step } from "./kit";

const LIFECYCLE: Step[] = [
  {
    title: "Before anything happens",
    lane: "Preparation · Govern, Identify, Protect",
    body: "Harborview Dental has an approved incident response policy and plan. Roles are named: an incident lead, two handlers, and contacts in legal, HR and communications. There are playbooks for phishing and ransomware, the clinics' logs reach the SIEM, and the team ran a tabletop exercise three months ago.",
  },
  {
    title: "A sign appears",
    lane: "Detection and analysis · Detect",
    body: "Tuesday 10:14. The endpoint tool raises an alert on a reception PC. Minutes later the receptionist phones the help desk about an odd sign-in prompt: an internal advisory. The analyst remembers a vendor bulletin from last week describing the same behaviour: an external advisory.",
  },
  {
    title: "Is it an incident?",
    lane: "Detection and analysis · Detect",
    body: "Most alerts are not incidents. The analyst correlates the endpoint alert with the proxy log and the sign-in records: the PC contacted an unknown server, and the receptionist's account then signed in from another country. That meets the plan's criteria, so an incident is declared, a severity set, a ticket opened and the incident lead told.",
  },
  {
    title: "How far does it go?",
    lane: "Detection and analysis · Respond (analysis)",
    body: "The handlers work out the scope: which accounts and which machines. They also go threat hunting, searching every clinic for the same server address and file name in case other machines are affected without having raised an alert. They find a second PC.",
  },
  {
    title: "Preserve the evidence",
    lane: "Detection and analysis · Respond (analysis)",
    body: "Before anything is cleaned up, the handlers capture each PC's memory, then image its disk, and record a hash of every copy. A chain of custody form is started for each item. Logs that would soon be overwritten are copied and kept. Legal is told, in case the records are needed later.",
  },
  {
    title: "Contain",
    lane: "Containment · Respond (mitigation)",
    body: "Both PCs are isolated from the network and the receptionist's account is disabled and its sessions ended. The aim is to stop the damage spreading while the investigation continues. Tomorrow's lesson covers this step and the two after it.",
  },
  {
    title: "Eradicate and recover",
    lane: "Eradication and recovery · Respond, Recover",
    body: "The cause is removed: both PCs are rebuilt from a known-good image and the stolen password is reset. Then service is restored and watched closely for any sign the attacker is still present.",
  },
  {
    title: "Learn",
    lane: "Post-incident activity · Identify (Improvement)",
    body: "What worked, what didn't, and what changes? The phishing playbook gains a step, and a new detection rule is written for the second PC's missed alert. Current NIST guidance treats improvement as continuous: a lesson is shared when it is found, not saved for a meeting at the end.",
  },
];

// ------------------------------------------------------------------ chain of custody

const HASH = "9f2c41e7";
const LOG: (CustodyEntry & { note: string })[] = [
  { at: 552, holder: "R. Banerjee", receivedFrom: null, action: "collected", hash: HASH, note: "disk image of reception PC" },
  { at: 580, holder: "T. Alvarez", receivedFrom: "R. Banerjee", action: "transferred", note: "sealed in bag 0417" },
  { at: 605, holder: "M. Ito", receivedFrom: "T. Alvarez", action: "examined", hash: HASH, note: "working copy made" },
  { at: 690, holder: "T. Alvarez", receivedFrom: "M. Ito", action: "stored", note: "locked cabinet 2" },
  { at: 795, holder: "M. Ito", receivedFrom: "D. Okoye", action: "examined", note: "second examination" },
  { at: 770, holder: "T. Alvarez", receivedFrom: "M. Ito", action: "stored", note: "locked cabinet 2" },
  { at: 980, holder: "", receivedFrom: "T. Alvarez", action: "transferred", note: "sent to outside laboratory" },
  { at: 1065, holder: "L. Fontaine", receivedFrom: "", action: "examined", hash: "a7710c2e", note: "outside laboratory" },
];

const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

const ISSUE: Record<CustodyIssue, { title: string; fix: (e: CustodyEntry, prev?: CustodyEntry) => string }> = {
  "no-hash-at-collection": {
    title: "No hash recorded at collection",
    fix: () => "Without a hash taken when the item was collected, nobody can later show that it is unchanged.",
  },
  unsigned: {
    title: "Nobody signed for it",
    fix: () => "Every change of custody needs a named person, a date and a time. An unsigned entry is a period when anyone could have had the item.",
  },
  "broken-handover": {
    title: "Handed over by someone who never held it",
    fix: (e, prev) =>
      `The log says ${prev?.holder || "nobody recorded"} had the item, yet it arrives from ${e.receivedFrom || "an unrecorded person"}. Someone handled it without being recorded, so you can no longer say who had access.`,
  },
  "out-of-order": {
    title: "Entry out of sequence",
    fix: () => "This entry is timed before the one above it. Entries are written when custody changes, in order. A log tidied up afterwards raises the question of what else was reconstructed from memory.",
  },
  "hash-mismatch": {
    title: "Hash differs from the one taken at collection",
    fix: () => "The data can no longer be shown to be what was collected. Examine only copies, verify the hash before and after each examination, and find out where the change happened.",
  },
};

const FOUND = custodyIssues(LOG);

const CUSTODY_LINES: FlagLine[] = LOG.map((e, index) => {
  const from = e.receivedFrom === null ? "scene" : e.receivedFrom || "(not recorded)";
  const text = `${clock(e.at)}  ${e.action.padEnd(11)} by ${(e.holder || "(no signature)").padEnd(15)} from ${from.padEnd(15)} ${e.hash ? `hash ${e.hash}  ` : ""}${e.note}`;
  const issues = FOUND.filter((x) => x.index === index).map((x) => x.issue);
  if (issues.length === 0) return { text };
  return {
    text,
    finding: {
      title: issues.map((i) => ISSUE[i].title).join("; "),
      category: "Chain of custody",
      fix: issues.map((i) => ISSUE[i].fix(e, LOG[index - 1])).join(" "),
    },
  };
});

// ------------------------------------------------------------------ component

export function IncidentLifecycleWalkthrough() {
  return (
    <div className="space-y-8">
      <section className="space-y-4" aria-label="Walk through the incident response life cycle">
        <h4 className="text-sm font-semibold">Part 1: one incident, step by step</h4>
        <p className="text-sm text-muted">
          Follow a phishing incident at Harborview Dental (fictional). The coloured line above each step names the classic life cycle phase, then the NIST Cybersecurity Framework 2.0 function
          that SP 800-61 Rev. 3 maps it to.
        </p>
        <Stepper steps={LIFECYCLE} />
      </section>
      <section className="space-y-4" aria-label="Sort preparation activities">
        <h4 className="text-sm font-semibold">Part 2: which preparation activity?</h4>
        <Sorter task="preparation-activities"
          prompt="Which preparation activity is this?"
          buckets={["Training", "Testing", "Tabletop exercise", "Simulation", "Playbook"]}
          items={[
            {
              text: "The response team, legal, HR and communications meet in a room. A facilitator describes a ransomware scenario and asks each person what they would do next.",
              answer: 2,
              why: "A discussion-based exercise: people talk through their roles and the plan against a scenario. Nothing is touched, so it is cheap and safe to run often.",
            },
            {
              text: "A step-by-step document: what to check, who to call and what to isolate when a mailbox compromise is confirmed.",
              answer: 4,
              why: "A playbook gives the actionable steps for one type of incident, so nobody has to invent them under pressure.",
            },
            {
              text: "A red team attacks the live environment without warning the analysts, to see whether the attack is detected and how the team responds.",
              answer: 3,
              why: "A simulation imitates a real attack in practice, not in discussion. It tests people, tools and procedures together.",
            },
            {
              text: "New help desk staff learn how to recognize a possible incident and exactly how to report it.",
              answer: 0,
              why: "Training gives people the knowledge for their role. Role-based training should include each role's incident responsibilities.",
            },
            {
              text: "The team restores last night's backup to a spare server, and checks that the out-of-hours call list reaches everyone on it.",
              answer: 1,
              why: "Testing checks that a system or procedure actually works, with a pass or fail result.",
            },
            {
              text: "Staff receive a harmless imitation phishing email. The security team measures who clicks and who reports it.",
              answer: 3,
              why: "A phishing simulation imitates the real attack to measure real behaviour. The results show where training is needed.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Order evidence by volatility">
        <h4 className="text-sm font-semibold">Part 3: what do you collect first?</h4>
        <Sequencer task="volatility-order"
          prompt="Order of volatility: put the evidence that disappears soonest at the top"
          steps={[
            { text: "Memory contents, running processes and open network connections", why: "Gone the moment the machine is powered off, and changing every second while it runs." },
            { text: "Temporary files", why: "Cleared on restart or by the system when space is needed." },
            { text: "The hard disk", why: "Survives a shutdown, but is altered by every minute of normal use. Image it before analysing it." },
            { text: "Logs already sent to the central log server", why: "Held on another system and kept until the retention period ends." },
            { text: "Last month's backup tapes in the archive", why: "The most stable evidence. It will still be there next week." },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Review the chain of custody log">
        <h4 className="text-sm font-semibold">Part 4: is the chain of custody intact?</h4>
        <LineFlagger task="custody-review"
          lines={CUSTODY_LINES}
          fixLabel="Why it matters"
          intro="This is the custody log for one evidence item. A sound log shows who held the item at every moment, each handover from one named person to the next, and a hash that never changes. Select every entry that breaks the chain."
        />
      </section>
    </div>
  );
}
