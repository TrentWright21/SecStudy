"use client";
/**
 * Day 47 exercise: third-party risk.
 * Part 1 sorts buying situations by the request the buyer sends (RFI, RFQ, RFP, EOI).
 * Part 2 matches vendor situations to agreement types (SLA, SLO, MOU, MOA, NDA, MSA, SOW).
 * Part 3 orders the vendor life cycle. Part 4 reviews a vendor registry against a third-party policy,
 * with the findings computed by lib/vendors/registry.
 * The company, vendors, dates and figures are invented for the exercise.
 */
import { auditRegistry, slaMisses, type VendorIssue } from "@/lib/vendors/registry";
import { TODAY, VENDORS } from "@/lib/vendors/scenario";
import { LineFlagger, Sequencer, Sorter, type FlagLine } from "./kit";

// ------------------------------------------------------------------ Part 4 data

const ISSUE: Record<VendorIssue, { title: string; why: string }> = {
  "never-assessed": {
    title: "Never assessed",
    why: "A critical vendor is being trusted on its reputation alone. Due diligence belongs before the contract is signed, and is repeated on schedule afterwards.",
  },
  "assessment-overdue": {
    title: "Assessment overdue",
    why: "The last assessment is older than the policy allows for this tier. A vendor's staff, systems and ownership change, and an old assessment describes a different company.",
  },
  "no-attestation": {
    title: "No independent attestation",
    why: "It holds confidential data and nothing independent confirms its controls. Ask for a current audit report or certification, or assess it directly.",
  },
  "attestation-expired": {
    title: "Attestation out of date",
    why: "The period covered by its audit report has ended. An attestation is evidence about a stated period, so ask for the current report.",
  },
  "no-right-to-audit": {
    title: "No right-to-audit clause",
    why: "Without the clause the company sees only what the vendor chooses to show. It has to be negotiated before signing; afterwards the vendor has little reason to agree.",
  },
  "sla-repeated-miss": {
    title: "Service level missed repeatedly",
    why: "Availability fell below the agreed level in at least three of the last six months. Claim the service credits, escalate under the contract and review whether to stay.",
  },
  "data-outside-jurisdiction": {
    title: "Confidential data held abroad",
    why: "Data stored in another country is subject to that country's law as well, and may breach the company's own legal duties. Move it, or get legal advice and sign-off.",
  },
};

const FOUND = auditRegistry(VENDORS, TODAY);

const cells = (id: string, vendor: string, tier: string, data: string, assessed: string, attested: string, audit: string, missed: string, held: string) =>
  `${id.padEnd(5)}${vendor.padEnd(19)}${tier.padEnd(10)}${data.padEnd(13)}${assessed.padEnd(9)}${attested.padEnd(12)}${audit.padEnd(6)}${missed.padEnd(8)}${held}`;

const REGISTRY_LINES: FlagLine[] = [
  { text: cells("ID", "Vendor", "Tier", "Data held", "Assessed", "Attested to", "Audit", "Missed", "Held") },
  ...VENDORS.map((v): FlagLine => {
    const text = cells(
      v.id,
      v.name,
      v.tier,
      v.data,
      v.lastAssessed ?? "never",
      v.attestationTo ?? "none",
      v.rightToAudit ? "yes" : "no",
      v.monthlyAvailability ? `${slaMisses(v)} of ${v.monthlyAvailability.length}` : "no SLA",
      v.region,
    );
    const issues = FOUND.filter((f) => f.id === v.id).map((f) => f.issue);
    if (issues.length === 0) return { text };
    return { text, finding: { title: issues.map((i) => ISSUE[i].title).join("; "), category: v.service, fix: issues.map((i) => ISSUE[i].why).join(" ") } };
  }),
];

// ------------------------------------------------------------------ component

export function ThirdPartyRiskLab() {
  return (
    <div className="space-y-8">
      <section className="space-y-4" aria-label="Choose the request to send">
        <h4 className="text-sm font-semibold">Part 1: which request does the buyer send?</h4>
        <Sorter task="request-types"
          prompt="Which request fits this stage of buying?"
          buckets={["RFI", "RFQ", "RFP", "EOI"]}
          items={[
            {
              text: "We need 40 identical laptops to a published specification and want each supplier's price.",
              answer: 1,
              why: "A request for quotation is used when the buyer knows exactly what it needs and is asking for pricing.",
            },
            {
              text: "A large project will be bought in two stages. First we ask who is interested and has the capability and capacity, so that we can draw up a shortlist.",
              answer: 3,
              why: "An expression of interest is the first stage of a two-stage approach. It produces a shortlist; it does not award any work.",
            },
            {
              text: "We think we need help with threat detection but do not know what the market offers. We want vendors to tell us what exists before we write any requirements.",
              answer: 0,
              why: "A request for information gathers input before a formal solicitation. Nobody is bidding yet.",
            },
            {
              text: "We need a complete managed backup service and will judge suppliers on their technical approach, their experience and their price.",
              answer: 2,
              why: "A request for proposal seeks a complete solution and is evaluated on several factors, not only price.",
            },
            {
              text: "The firewall model has already been chosen. Three resellers are asked what they would charge to supply and deliver it.",
              answer: 1,
              why: "The requirement is fixed and only the price is in question: a request for quotation.",
            },
            {
              text: "Before setting a budget, the security team asks five vendors how their products handle log retention, with no commitment to buy.",
              answer: 0,
              why: "Information gathering with no contract opportunity yet is a request for information.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Match situations to agreement types">
        <h4 className="text-sm font-semibold">Part 2: which agreement fits?</h4>
        <Sorter task="agreement-types"
          prompt="Which agreement is this?"
          buckets={["SLA", "SLO", "MOU", "MOA", "NDA", "MSA", "SOW"]}
          items={[
            {
              text: "Before a vendor is shown the network diagrams it needs to prepare a bid, both sides sign an agreement not to reveal what they learn.",
              answer: 4,
              why: "A non-disclosure agreement sets out the information the signatories agree not to release. It is signed before anything sensitive is shared.",
            },
            {
              text: "The hosting contract promises 99.9% availability each month, with 10% off the bill for any month that falls short.",
              answer: 0,
              why: "A service-level agreement is a commitment between provider and customer about the level of service, with consequences when it is missed.",
            },
            {
              text: "Two hospitals record their intention to share threat information. No money changes hands and neither depends on the other to do its work.",
              answer: 2,
              why: "A memorandum of understanding is a statement of intent to work together, with no expectation of payment.",
            },
            {
              text: "Under an existing master agreement, a document describes one penetration test: its scope, deliverables, dates and price.",
              answer: 6,
              why: "A statement of work details the work, deliverables, timelines and pricing for one piece of work. The legal terms sit in the master agreement.",
            },
            {
              text: "The vendor's support team sets itself a target of answering 95% of calls within 60 seconds. Nothing in the contract depends on it.",
              answer: 1,
              why: "A service-level objective is a target for a measured level of service. With no stated consequence for missing it, it is an objective and not an agreement.",
            },
            {
              text: "One contract sets the legal terms for all future work with a consultancy: liability, confidentiality, payment terms and how disputes are settled.",
              answer: 5,
              why: "A master service agreement holds most of the legal and business terms once, so that each new job needs only a statement of work.",
            },
            {
              text: "Two agencies set down who will provide the staff and who will pay for the monitoring platform they are going to run together.",
              answer: 3,
              why: "A memorandum of agreement goes further than an understanding: it records specific responsibilities, most often including the financial ones.",
            },
            {
              text: "A backup provider commits in the contract to restore any file within four hours and pays a penalty when it fails.",
              answer: 0,
              why: "A promised level of service with a penalty attached is a service-level agreement.",
            },
            {
              text: "A cloud provider's engineers aim for 99.95% availability on a new service that no contract guarantees yet.",
              answer: 1,
              why: "An internal target with no contractual consequence is a service-level objective. Objectives are usually set tighter than any agreement built on them.",
            },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Order the vendor life cycle">
        <h4 className="text-sm font-semibold">Part 3: the life of a vendor relationship</h4>
        <Sequencer task="vendor-lifecycle"
          prompt="Put the stages in order, from first to last"
          steps={[
            { text: "Define the need and ask the market what is available (RFI or EOI)", why: "You cannot write requirements, or a shortlist, before you know what you need and who could supply it." },
            { text: "Issue the RFP or RFQ and evaluate the responses", why: "The formal request comes once the requirements are settled." },
            { text: "Carry out due diligence on the preferred vendor and check for conflicts of interest", why: "Assess the vendor before committing to it. Afterwards your leverage is gone." },
            { text: "Sign the agreements: MSA, SOW and SLA, with the right to audit", why: "Security requirements only bind the vendor if they are in the contract." },
            { text: "Add the vendor to the registry with an owner and a criticality tier, and grant only the access it needs", why: "A vendor that is not in the registry will not be monitored or reassessed." },
            { text: "Monitor service levels, attestations, reassessments and incidents", why: "Risk is tracked for the whole relationship, not only at the start." },
            { text: "Offboard: revoke access, recover or destroy data, and close the registry entry", why: "A relationship that ends without offboarding leaves accounts and data behind." },
          ]}
        />
      </section>
      <section className="space-y-4" aria-label="Review the vendor registry">
        <h4 className="text-sm font-semibold">Part 4: review the vendor registry</h4>
        <LineFlagger task="registry-review"
          lines={REGISTRY_LINES}
          fixLabel="Why it matters"
          intro="Copperline Freight (fictional) keeps a registry of its vendors. It is December 2026. Its third-party policy says: critical vendors are assessed every 12 months and important ones every 24; a vendor holding confidential data needs a current independent attestation; that vendor, and any critical vendor, needs a right-to-audit clause; confidential data is held in the home country; and a vendor that misses its service level in three of the last six months is escalated. Select every vendor that breaks the policy."
        />
      </section>
    </div>
  );
}
