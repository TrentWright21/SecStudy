"use client";
/**
 * Day 45 visual: governance documents.
 * Part 1 sorts statements into policy, standard, procedure or guideline. Part 2 matches situations to the policy that covers them.
 * Part 3 matches needs to guidance documents, procedures and plans.
 * Part 4 reviews a document register whose problems are found by lib/governance/library.
 * The organization and its documents are invented for the exercise.
 */
import { auditLibrary, type GovDoc, type LibraryIssue } from "@/lib/governance/library";
import { LineFlagger, Sorter, type FlagLine } from "./kit";

// ------------------------------------------------------------------ Part 4: document register

const TODAY = "2026-12";

const REGISTER: GovDoc[] = [
  { id: "POL-01", title: "Information security", type: "policy", owner: "CISO", approvedBy: "executive", lastReviewed: "2026-06", mandatory: true },
  { id: "POL-02", title: "Acceptable use", type: "policy", owner: "CISO", approvedBy: "executive", lastReviewed: "2026-02", mandatory: true },
  { id: "POL-03", title: "Access control", type: "policy", owner: "IT director", approvedBy: "team-lead", lastReviewed: "2026-04", mandatory: true },
  { id: "POL-04", title: "Incident response", type: "policy", owner: "CISO", approvedBy: "executive", lastReviewed: "2026-01", mandatory: true },
  { id: "STD-01", title: "Passwords", type: "standard", owner: "Identity lead", approvedBy: "department-head", lastReviewed: "2023-09", supports: "POL-03", mandatory: true },
  { id: "STD-02", title: "Encryption", type: "standard", owner: "Architect", approvedBy: "department-head", lastReviewed: "2026-05", supports: "POL-01", mandatory: false },
  { id: "STD-03", title: "Server baseline", type: "standard", owner: "Platform lead", approvedBy: "department-head", lastReviewed: "2026-08", mandatory: true },
  { id: "PRO-01", title: "New starter accounts", type: "procedure", owner: "Service desk lead", approvedBy: "team-lead", lastReviewed: "2026-07", supports: "POL-03", mandatory: true },
  { id: "PRO-02", title: "Ransomware runbook", type: "procedure", approvedBy: "department-head", lastReviewed: "2026-03", supports: "POL-04", mandatory: true },
  { id: "GDL-01", title: "Choosing a passphrase", type: "guideline", owner: "Awareness lead", approvedBy: "team-lead", lastReviewed: "2026-03", supports: "STD-01", mandatory: false },
  { id: "GDL-02", title: "Remote working", type: "guideline", owner: "HR manager", approvedBy: "department-head", lastReviewed: "2026-09", mandatory: true },
  { id: "PRO-03", title: "Laptop rebuild", type: "procedure", owner: "Desktop lead", approvedBy: "team-lead", lastReviewed: "2026-10", supports: "GDL-02", mandatory: true },
];

const APPROVER = { executive: "executive", "department-head": "dept head", "team-lead": "team lead" } as const;

const ISSUE: Record<LibraryIssue, { title: string; why: string }> = {
  "no-owner": {
    title: "No owner",
    why: "Nobody is accountable for keeping this document correct, so nobody will notice when it stops matching reality. Name a role, not a person.",
  },
  "not-approved": {
    title: "Never approved",
    why: "An unapproved document has no authority. Staff cannot be held to it and auditors will not accept it.",
  },
  "policy-approved-too-low": {
    title: "Policy approved at too low a level",
    why: "A policy states what senior management requires of the whole organization. It needs approval at executive level, or other departments can ignore it.",
  },
  "review-overdue": {
    title: "Review overdue",
    why: "Last reviewed more than twelve months ago. Requirements, technology and guidance change, and a stale standard can demand things that are now known to be wrong.",
  },
  orphan: {
    title: "Supports no policy",
    why: "A standard or procedure exists to carry out a policy. With no policy behind it, there is no stated reason for it and no authority to enforce it.",
  },
  "wrong-parent": {
    title: "Rests on the wrong level",
    why: "The document above it cannot give it authority. A compulsory procedure needs a policy or a standard behind it; a guideline is advice and requires nothing.",
  },
  "optional-rule": {
    title: "A standard worded as optional",
    why: "A standard is compulsory. If it says 'should', every team will read it differently and nobody can be measured against it. Advice belongs in a guideline.",
  },
  "mandatory-guideline": {
    title: "A guideline worded as mandatory",
    why: "Guidelines are recommendations. If staff must do this, it belongs in a policy or a standard, with the approval those need.",
  },
};

const FOUND = auditLibrary(REGISTER, TODAY);

const cells = (id: string, type: string, title: string, supports: string, owner: string, approved: string, reviewed: string, wording: string) =>
  `${id.padEnd(7)}${type.padEnd(10)}${title.padEnd(22)}${supports.padEnd(9)}${owner.padEnd(18)}${approved.padEnd(10)}${reviewed.padEnd(9)}${wording}`;

const REGISTER_LINES: FlagLine[] = [
  { text: cells("ID", "Type", "Title", "Supports", "Owner", "Approved", "Reviewed", "Wording") },
  ...REGISTER.map((d): FlagLine => {
    const text = cells(d.id, d.type, d.title, d.supports ?? "-", d.owner ?? "-", d.approvedBy ? APPROVER[d.approvedBy] : "-", d.lastReviewed, d.mandatory ? "must" : "should");
    const issues = FOUND.filter((f) => f.id === d.id).map((f) => f.issue);
    if (issues.length === 0) return { text };
    return { text, finding: { title: issues.map((i) => ISSUE[i].title).join("; "), category: "Document control", fix: issues.map((i) => ISSUE[i].why).join(" ") } };
  }),
];

// ------------------------------------------------------------------ component

export function GovernanceHierarchySorter() {
  return (
    <div className="space-y-8">
      <section className="space-y-4" aria-label="Sort statements into the governance hierarchy">
        <h4 className="text-sm font-semibold">Part 1: policy, standard, procedure or guideline?</h4>
        <Sorter task="document-types"
          prompt="Which kind of document does this sentence come from?"
          buckets={["Policy", "Standard", "Procedure", "Guideline"]}
          items={[
            {
              text: "1. Open the identity console. 2. Find the user. 3. Select Disable. 4. Record the ticket number in the notes field.",
              answer: 2,
              why: "Step-by-step instructions for carrying out one task the same way every time.",
            },
            {
              text: "All company information must be protected in line with its classification.",
              answer: 0,
              why: "A statement of what management requires, with no detail about how. That is policy.",
            },
            {
              text: "When working on a train, consider using a privacy screen and sitting with your back to a wall.",
              answer: 3,
              why: "Advice. The words 'consider' and 'should' signal a recommendation that leaves room for judgement.",
            },
            {
              text: "Company systems are provided for business use. Limited personal use is permitted if it does not interfere with work or break the law.",
              answer: 0,
              why: "This is the heart of an acceptable use policy: management's position on an issue, in plain words.",
            },
            {
              text: "Passwords must be at least 15 characters long and must be checked against a list of known compromised passwords.",
              answer: 1,
              why: "A specific, measurable, compulsory requirement that supports a policy. You could audit a system against it.",
            },
            {
              text: "A passphrase made of four or more unrelated words is a good way to meet the length requirement.",
              answer: 3,
              why: "A suggestion for how to comply with the password standard. Nothing is required.",
            },
            {
              text: "Laptops must encrypt their internal storage using AES with a 256-bit key.",
              answer: 1,
              why: "It names a particular technology and setting, and it is compulsory. A policy would say only that laptops must be encrypted.",
            },
            {
              text: "To restore the payroll database: mount the most recent verified backup, run the integrity check, then ask the payroll manager to confirm three sample records.",
              answer: 2,
              why: "A sequence of actions for a defined task. A detailed, system-specific procedure like this is often called a runbook.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Match situations to policies">
        <h4 className="text-sm font-semibold">Part 2: which policy covers it?</h4>
        <Sorter task="policy-match"
          prompt="Which policy answers this question?"
          buckets={["Acceptable use (AUP)", "BYOD", "Clean desk", "Data classification and retention", "Data disposal", "Vulnerability disclosure", "Privacy", "Access control"]}
          items={[
            {
              text: "An outside researcher has found a flaw in our website. How should they report it, and will we take legal action against them?",
              answer: 5,
              why: "A vulnerability disclosure policy says what testing is allowed, how to report a finding and that good-faith research will not be pursued.",
            },
            {
              text: "A visitor walked past a desk with customer printouts and a sticky note of passwords on the monitor.",
              answer: 2,
              why: "A clean desk policy requires papers and media to be locked away and screens locked when a desk is unattended.",
            },
            {
              text: "May I use my work laptop to stream films in the evening?",
              answer: 0,
              why: "The acceptable use policy says what staff may and may not do with the organization's systems.",
            },
            {
              text: "Who decides whether a new contractor gets access to the finance system, and how often is that access reviewed?",
              answer: 7,
              why: "The access control policy sets the rules for granting, reviewing and removing access, such as least privilege and periodic review.",
            },
            {
              text: "How long must we keep customer invoices, and how is a document marked 'confidential' allowed to be shared?",
              answer: 3,
              why: "Classification sets the labels and handling rules; retention sets how long each kind of record is kept.",
            },
            {
              text: "I want to read work email on my own phone. What does the company require of the phone, and can it wipe my photos?",
              answer: 1,
              why: "A bring your own device policy sets the conditions for personal devices: what must be installed, what the company may manage and what happens when you leave.",
            },
            {
              text: "What personal information do we collect from website visitors, why, and whom do we share it with?",
              answer: 6,
              why: "A privacy policy states what personal data is collected, the purposes, who receives it and what rights people have.",
            },
            {
              text: "Forty old laptops are going to a recycler. What must happen to their drives first?",
              answer: 4,
              why: "A data disposal policy requires media to be sanitized or destroyed, with a record, before it leaves the organization's control.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Match needs to guidance documents and plans">
        <h4 className="text-sm font-semibold">Part 3: which document do you reach for?</h4>
        <Sorter task="guidance-documents"
          prompt="Which document fits?"
          buckets={["Benchmark", "Advisory", "Implementation guide", "Reference architecture", "RFC", "Runbook", "Business continuity plan", "Disaster recovery plan"]}
          items={[
            {
              text: "The published specification of how TLS 1.3 works, which lets different vendors' products talk to each other.",
              answer: 4,
              why: "Internet protocols are specified in RFCs. Not every RFC is a standard: each has a status, such as Internet Standard, Informational or Experimental.",
            },
            {
              text: "A list of recommended secure settings for a server operating system, agreed by a community of experts, that a scanner can score a server against.",
              answer: 0,
              why: "A benchmark is a consensus set of secure configuration recommendations for a specific product.",
            },
            {
              text: "A flood closes the head office for a month. Which plan says how orders, payroll and customer service carry on?",
              answer: 6,
              why: "The business continuity plan is about keeping the organization's essential processes running through a disruption.",
            },
            {
              text: "The standard says 'encrypt data in transit'. This document explains, setting by setting, how to meet that on the company's load balancers.",
              answer: 2,
              why: "An implementation guide turns a requirement into concrete instructions for a particular product or environment.",
            },
            {
              text: "The data centre is lost. Which plan says how its systems are brought up at the alternate site?",
              answer: 7,
              why: "The disaster recovery plan covers moving and restoring information systems after a major disruption. It supports the continuity plan.",
            },
            {
              text: "A national agency announces that a flaw in a remote access product is being exploited, and says what to do today.",
              answer: 1,
              why: "An advisory is a timely notice about a specific threat or vulnerability, with recommended action.",
            },
            {
              text: "At 03:00 a certificate expires on the web server. The on-call engineer opens the step-by-step document written for exactly this.",
              answer: 5,
              why: "A runbook holds the detailed steps for one operational task or fault on one system.",
            },
            {
              text: "A diagram and description of a proven design for a zero trust network, showing the components and how they connect, for organizations to adapt.",
              answer: 3,
              why: "A reference architecture is a template design. You adapt it; you do not configure anything directly from it.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Review the document register">
        <h4 className="text-sm font-semibold">Part 4: review the document register</h4>
        <LineFlagger task="register-review"
          lines={REGISTER_LINES}
          fixLabel="Why it matters"
          intro="Harborview Dental (fictional) keeps a register of its security documents. It is December 2026, and documents are due for review every twelve months. Each row shows the document it supports, its owner, who approved it, when it was last reviewed and whether it is worded as 'must' or 'should'. Select every row with a problem."
        />
      </section>
    </div>
  );
}
