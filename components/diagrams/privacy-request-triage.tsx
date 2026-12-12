"use client";
/**
 * Day 48 exercise: compliance and privacy.
 * Part 1 is a queue of privacy requests; the correct handling of each is computed by lib/privacy/triage.
 * Part 2 sorts outcomes by the kind of consequence of non-compliance. Part 3 sorts descriptions by compliance term.
 * The company, people and requests are invented, and the rules modelled are the GDPR's, as cited in the lesson.
 */
import { responseDue, triage, type Action, type PrivacyRequest, type Reason } from "@/lib/privacy/triage";
import { Sorter, type SorterItem } from "./kit";

const ACTIONS: Action[] = ["confirm-identity", "pass-to-controller", "erase", "correct", "restrict", "stop-processing", "refuse-in-part"];
const ACTION_LABEL: Record<Action, string> = {
  "confirm-identity": "Confirm identity first",
  "pass-to-controller": "Pass to the controller",
  erase: "Erase and tell recipients",
  correct: "Correct and tell recipients",
  restrict: "Restrict: store only",
  "stop-processing": "Stop the processing",
  "refuse-in-part": "Keep what must be kept, and explain",
};

const REASON: Record<Reason, string> = {
  "processor-acts-for-controller": "Here Lakeside is a processor. The partner decides why and how this data is used, so the request is the partner's to answer, and Lakeside passes it on at once and helps carry out the decision.",
  "identity-in-doubt": "Nothing shows that the request comes from the person the data is about. Deleting or disclosing data for an impostor would itself be a breach, so the controller asks for what it needs to confirm identity.",
  "kept-by-law": "The right to erasure has exceptions, and one is processing needed to comply with a legal obligation. The records the law requires are kept and everything else is erased, and the reply says which is which and why.",
  "kept-for-legal-claims": "Data under a legal hold must be preserved, and the right to erasure does not apply where data is needed to establish, exercise or defend legal claims. The hold wins, and the reply explains why.",
  "no-reason-to-keep": "The data is no longer needed for the purpose it was collected for and nothing requires it to be kept, so it is erased without undue delay. Anyone it was shared with is told to erase it too.",
  "consent-withdrawn-nothing-else": "Consent was the only basis for holding this data, and withdrawing it must be as easy as giving it. With no other basis, the data is erased and the recipients are told.",
  "inaccurate-data": "People have the right to have inaccurate personal data corrected without undue delay. Recipients of the old value are told about the correction.",
  "accuracy-contested": "While the accuracy of data is being checked, the person can have its processing restricted: it is stored but not otherwise used until the question is settled.",
  "marketing-objection-absolute": "An objection to direct marketing is absolute. The data must no longer be used for marketing, including profiling for it. The purchase records themselves can stay.",
};

interface Ticket extends PrivacyRequest {
  text: string;
  from: string;
  received: string;
  keep: string;
}

const TICKETS: Ticket[] = [
  {
    text: "\"Please delete everything you hold about Anna Lindqvist.\"",
    from: "An email address that is not on any account",
    received: "2026-12-01",
    type: "erase",
    role: "controller",
    identityConfirmed: false,
    mustKeep: "none",
    keep: "Not yet checked",
  },
  {
    text: "\"Stop sending me offers, and stop using what I have bought to decide which offers I get.\"",
    from: "A customer, signed in to her account",
    received: "2026-12-02",
    type: "object-marketing",
    role: "controller",
    identityConfirmed: true,
    mustKeep: "legal-obligation",
    keep: "Invoices, for seven years under tax law",
  },
  {
    text: "\"I closed my account last year. Delete all my data.\"",
    from: "A former customer, identity confirmed by a code sent to the phone number on file",
    received: "2026-12-03",
    type: "erase",
    role: "controller",
    identityConfirmed: true,
    mustKeep: "legal-obligation",
    keep: "Invoices, for seven years under tax law",
  },
  {
    text: "\"I am a member of the Fernbank Rewards scheme. Delete my points history.\"",
    from: "A member of a partner's loyalty scheme, which Lakeside runs on the partner's behalf",
    received: "2026-12-04",
    type: "erase",
    role: "processor",
    identityConfirmed: true,
    mustKeep: "none",
    keep: "Nothing",
  },
  {
    text: "\"My date of birth is wrong on my account. It should be 1988, not 1998.\"",
    from: "A customer, signed in to his account",
    received: "2026-12-07",
    type: "correct",
    role: "controller",
    identityConfirmed: true,
    mustKeep: "none",
    keep: "Nothing",
  },
  {
    text: "\"I only ever signed up for your newsletter. I withdraw my consent. Remove me completely.\"",
    from: "A subscriber, using the link in the newsletter",
    received: "2026-12-08",
    type: "withdraw-consent",
    role: "controller",
    identityConfirmed: true,
    mustKeep: "none",
    keep: "Nothing",
  },
  {
    text: "\"Your records say I owe €240 for an order I returned. Do not use that record while you look into it.\"",
    from: "A customer, signed in to her account",
    received: "2026-12-09",
    type: "restrict",
    role: "controller",
    identityConfirmed: true,
    mustKeep: "none",
    keep: "Nothing",
  },
  {
    text: "\"I left the company in March. Delete my old mailbox and personnel file.\"",
    from: "A former employee, identity confirmed, who is suing Lakeside over his dismissal",
    received: "2026-12-10",
    type: "erase",
    role: "controller",
    identityConfirmed: true,
    mustKeep: "legal-hold",
    keep: "Everything about him, under a legal hold issued by counsel",
  },
];

const TRIAGE_ITEMS: SorterItem[] = TICKETS.map((t) => {
  const decision = triage(t);
  return {
    text: t.text,
    facts: [
      ["From", t.from],
      ["Lakeside's role", t.role === "controller" ? "Controller" : "Processor"],
      ["Must be kept", t.keep],
      ["Received", `${t.received}. Reply due by ${responseDue(t.received)}.`],
    ],
    answer: ACTIONS.indexOf(decision.action),
    why: REASON[decision.reason],
  };
});

export function PrivacyRequestTriage() {
  return (
    <div className="space-y-8">
      <section className="space-y-4" aria-label="Triage the privacy requests">
        <h4 className="text-sm font-semibold">Part 1: privacy request triage</h4>
        <p className="text-sm text-muted">
          Lakeside Outfitters (fictional) sells outdoor clothing online to customers in Europe, so the GDPR applies. Eight requests are waiting. For each one, choose what the privacy team should do first. Every request must be
          answered within one month of the day it arrived.
        </p>
        <Sorter task="privacy-triage" prompt="What should the privacy team do?" buckets={ACTIONS.map((a) => ACTION_LABEL[a])} items={TRIAGE_ITEMS} />
      </section>
      <section className="space-y-4" aria-label="Name the consequence">
        <h4 className="text-sm font-semibold">Part 2: what kind of consequence is this?</h4>
        <Sorter task="compliance-consequences"
          prompt="Which consequence of non-compliance is this?"
          buckets={["Reputational damage", "Financial", "Legal", "Contractual", "Sanctions", "Loss of license"]}
          items={[
            {
              text: "A regulator fines a company 2% of its worldwide annual turnover for failing to protect customer data.",
              answer: 1,
              why: "A fine is the direct financial consequence. Under the GDPR the upper tier reaches 20 million euros or 4% of worldwide annual turnover, whichever is higher.",
            },
            {
              text: "After a breach is reported in the news, a third of a retailer's customers say they will shop elsewhere.",
              answer: 0,
              why: "Lost trust is reputational damage. It often costs more than the fine and cannot be insured or transferred.",
            },
            {
              text: "A regulator withdraws a payment firm's authorization to operate after repeated failures of its money-laundering controls.",
              answer: 5,
              why: "A regulated business exists only while it holds its license. Losing it ends the business.",
            },
            {
              text: "A large customer ends its agreement early and claims damages, because the supplier broke the security terms it had signed.",
              answer: 3,
              why: "Security requirements written into a contract are enforceable by the other party: termination, penalties and damages.",
            },
            {
              text: "A company is barred from bidding for government work for three years after a bribery conviction.",
              answer: 4,
              why: "A sanction is a penalty or restriction imposed by an authority, here exclusion from a market. The word is also used for government restrictions on dealing with named countries and people.",
            },
            {
              text: "Customers whose records were exposed bring a group court action, and a director is prosecuted.",
              answer: 2,
              why: "Lawsuits and prosecutions are legal consequences, and they can reach individuals as well as the organization.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Name the compliance term">
        <h4 className="text-sm font-semibold">Part 3: which term is being described?</h4>
        <Sorter task="compliance-terms"
          prompt="Which compliance term is this?"
          buckets={["Opt-in", "Opt-out", "Legal hold", "Legal order", "Retention requirement", "Attestation", "Acknowledgement", "AML/CTF"]}
          items={[
            {
              text: "Every employee signs to confirm they have read and understood the acceptable use policy.",
              answer: 6,
              why: "An acknowledgement is an individual's record that they received and understood a policy. It is evidence when the policy is later enforced.",
            },
            {
              text: "A website shares visitors' data with advertisers unless the visitor clicks 'Do not sell or share my personal information'.",
              answer: 1,
              why: "Processing happens by default until the person says no: opt-out. California's privacy law works this way for the sale of personal information.",
            },
            {
              text: "Counsel tells IT to suspend the automatic deletion of a former manager's mailbox because a lawsuit is expected.",
              answer: 2,
              why: "A legal hold preserves information that may be relevant to litigation that is pending or reasonably anticipated. It overrides the normal retention schedule.",
            },
            {
              text: "A bank checks who its customers really are, watches for unusual transactions and reports suspicious ones to the authorities.",
              answer: 7,
              why: "Anti-money laundering and counter-terrorist financing rules require these checks, and staff are trained to carry them out.",
            },
            {
              text: "A newsletter form has an empty tick box. Nothing is sent unless the visitor ticks it.",
              answer: 0,
              why: "Nothing happens until the person actively agrees: opt-in. Consent under the GDPR works this way, and the controller must be able to show it was given.",
            },
            {
              text: "The finance director signs a yearly statement that the company's controls over financial reporting were operating.",
              answer: 5,
              why: "An attestation is a formal signed statement that something is true or that requirements were met, by a named person or an independent auditor who answers for it.",
            },
            {
              text: "A court requires a company to hand over specified documents by a given date.",
              answer: 3,
              why: "A legal order, such as a subpoena, court order or warrant, compels action. Legal counsel handles it; ignoring it can be punished as contempt.",
            },
            {
              text: "Tax law says invoices must be kept for seven years, even if the customer asks for them to be deleted.",
              answer: 4,
              why: "A retention requirement sets the minimum time certain records must be kept. It is one of the exceptions to the right to erasure.",
            },
          ]}
        />
      </section>
    </div>
  );
}
