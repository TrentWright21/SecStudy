import type { Pbq } from "@/lib/pbq/schema";

const TREATMENT_OPTIONS = [
  { id: "transfer", label: "Transferring" },
  { id: "accept", label: "Accepting" },
  { id: "mitigate", label: "Mitigating" },
  { id: "avoid", label: "Avoiding" },
];

const DISPOSITION_OPTIONS = [
  { id: "delete", label: "Delete it in tonight's run, as the schedule says" },
  { id: "hold", label: "Keep it: the legal hold applies" },
  { id: "law", label: "Keep it: the law requires it to be retained" },
  { id: "erase", label: "Erase it at the person's request" },
];

/**
 * Domain 5 PBQs: governance documents (5.1), risk management (5.2), third-party agreements (5.3),
 * compliance and privacy (5.4), audits and assessments (5.5) and security awareness (5.6).
 * All organizations, people and figures are invented.
 */
export const PBQS_D5: Pbq[] = [
  {
    id: "pbq-5-001",
    examVersion: "SY0-801",
    title: "Pricing a flood control at Pinecrest Timber",
    format: "risk",
    objectiveIds: ["5.2"],
    difficulty: "intermediate",
    estimatedMinutes: 8,
    scenario:
      "Pinecrest Timber's risk register has an entry for flooding at its riverside warehouse. The stock and equipment in the warehouse are valued at **$120,000**. The operations manager, who owns the risk, estimates that a flood would destroy **30%** of that value and expects **one flood every four years**.\n\n" +
      "A supplier offers flood barriers and raised racking for **$4,000 a year**. With them, a flood would destroy **10%** of the value. Floods would be just as frequent.",
    parts: [
      {
        id: "math",
        kind: "form",
        prompt: "Work out the five figures. Type numbers only; a dollar sign and commas are accepted.",
        points: 5,
        hint: "SLE is the asset value times the exposure factor. ARO is how many times a year the event is expected. ALE is SLE times ARO. Repeat the sum with the new exposure factor for the control.",
        explanation:
          "SLE = $120,000 x 0.30 = $36,000. One flood in four years is an ARO of 0.25, so ALE = $36,000 x 0.25 = $9,000 a year. With the control the exposure factor is 0.10, so the new ALE is $120,000 x 0.10 x 0.25 = $3,000, and the control removes $6,000 a year of expected loss.",
        fields: [
          { id: "sle", label: "Single loss expectancy (SLE) today", type: "number", answer: 36000, tolerance: 0, prefix: "$", why: "SLE is the asset value times the exposure factor: $120,000 x 0.30 = $36,000." },
          { id: "aro", label: "Annualized rate of occurrence (ARO)", detail: "As a decimal", type: "number", answer: 0.25, tolerance: 0, unit: "per year", why: "One flood every four years is 1 divided by 4, which is 0.25 a year." },
          { id: "ale", label: "Annualized loss expectancy (ALE) today", type: "number", answer: 9000, tolerance: 0, prefix: "$", unit: "per year", why: "ALE is SLE times ARO: $36,000 x 0.25 = $9,000 a year." },
          { id: "ale2", label: "ALE with the barriers and racking in place", type: "number", answer: 3000, tolerance: 0, prefix: "$", unit: "per year", why: "The exposure factor falls to 0.10, so the ALE is $120,000 x 0.10 x 0.25 = $3,000 a year." },
          { id: "saved", label: "Expected loss the control removes", type: "number", answer: 6000, tolerance: 0, prefix: "$", unit: "per year", why: "The ALE falls from $9,000 to $3,000, so the control removes $6,000 a year of expected loss." },
        ],
      },
      {
        id: "decide",
        kind: "form",
        prompt: "Use the figures to answer five questions about the decision.",
        points: 5,
        hint: "A control is worth buying when it removes more expected loss each year than it costs. Then ask what changed to name the treatment, and who answers for the result.",
        explanation:
          "The control removes $6,000 a year of expected loss for $4,000, so it is worth buying, and it would stop being worth it at any price above $6,000. Adding a control is mitigation, the $3,000 that remains is residual risk, and the decision belongs to the risk owner.",
        fields: [
          {
            id: "buy",
            label: "Should Pinecrest buy the control at $4,000 a year?",
            type: "choice",
            options: [
              { id: "no-cost", label: "No, because the control costs more than the ALE that remains" },
              { id: "yes", label: "Yes, because it removes more expected loss each year than it costs" },
              { id: "no-zero", label: "No, because the ALE does not fall to zero with the control" },
              { id: "always", label: "Yes, because any control that lowers the ALE is worth buying" },
            ],
            accept: ["yes"],
            why: "Compare the cost of the control with the expected loss it removes. $6,000 removed for $4,000 spent is a saving of $2,000 a year.",
          },
          {
            id: "price",
            label: "The supplier may raise the price. Up to what yearly price is the control still worth buying?",
            type: "choice",
            options: [
              { id: "sle", label: "Up to the single loss expectancy today" },
              { id: "left", label: "Up to the ALE that remains with the control" },
              { id: "ale", label: "Up to the full ALE today" },
              { id: "removed", label: "Up to the expected loss it removes each year" },
            ],
            accept: ["removed"],
            why: "The control removes $6,000 a year of expected loss, so that is the most it is worth. At $7,000 it would cost more than the loss it prevents.",
          },
          {
            id: "treatment",
            label: "Buying the barriers and racking is which risk treatment?",
            type: "choice",
            options: TREATMENT_OPTIONS,
            accept: ["mitigate"],
            why: "A control was added that makes the event less damaging. That is mitigating, and some risk always remains.",
          },
          {
            id: "residual",
            label: "What is the expected loss that still remains with the control in place called?",
            type: "choice",
            options: [
              { id: "inherent", label: "Inherent risk" },
              { id: "appetite", label: "Risk appetite" },
              { id: "residual", label: "Residual risk" },
              { id: "ef", label: "Exposure factor" },
            ],
            accept: ["residual"],
            why: "Residual risk is the risk that remains after the treatment has been applied. It must sit inside the risk appetite.",
          },
          {
            id: "owner",
            label: "Who decides on the treatment and answers for the result?",
            type: "choice",
            options: [
              { id: "supplier", label: "The supplier of the barriers" },
              { id: "security", label: "The security team" },
              { id: "owner", label: "The operations manager, as risk owner" },
              { id: "auditor", label: "The external auditor" },
            ],
            accept: ["owner"],
            why: "Every risk has one accountable risk owner, who decides on the treatment. The security team advises and does not own the business's risks.",
          },
        ],
      },
    ],
    solution: [
      "SLE is the asset value times the exposure factor: $120,000 x 0.30 = $36,000 for one flood.",
      "One flood every four years is an ARO of 1 / 4 = 0.25. ALE is SLE times ARO: $36,000 x 0.25 = $9,000 a year.",
      "With the control the exposure factor is 0.10 and the ARO is unchanged: $120,000 x 0.10 x 0.25 = $3,000 a year. The control removes $9,000 - $3,000 = $6,000 a year.",
      "It costs $4,000 a year and removes $6,000, so it is worth buying. Above $6,000 a year it would not be.",
      "Adding the control is mitigation, the $3,000 left is residual risk, and the operations manager, as risk owner, makes the decision and answers for it.",
    ],
    lessonIds: ["les-5-2-risk-management"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-30r1", "wikipedia-sle", "wikipedia-ale"],
    status: "authored",
  },
  {
    id: "pbq-5-002",
    examVersion: "SY0-801",
    title: "Scoring the risk register at Riverbend Water",
    format: "risk",
    objectiveIds: ["5.2"],
    difficulty: "intermediate",
    estimatedMinutes: 8,
    scenario:
      "Riverbend Water scores its risks on a five-by-five matrix. The board has stated its risk appetite: low and medium risks may be accepted by their owners, and high and critical risks must be treated.\n\n" +
      "Four entries in the register have a likelihood and an impact but no score yet. Score them, rank them, and decide what the appetite requires.",
    exhibits: [
      {
        title: "Scoring scheme and register extract",
        text:
          "Score = likelihood x impact      (each from 1 to 5)\n" +
          "Bands:  1-4 low    5-9 medium    10-16 high    17-25 critical\n" +
          "\n" +
          "ID   Risk                                                         Likelihood  Impact\n" +
          "R1   Phishing leads to takeover of a billing clerk's mailbox           4          3\n" +
          "R2   Fire destroys the records archive at head office                  1          5\n" +
          "R3   The customer newsletter website is defaced                        3          2\n" +
          "R4   Ransomware encrypts the customer billing server                   4          5",
      },
    ],
    parts: [
      {
        id: "score",
        kind: "form",
        prompt: "Work out the score for each risk.",
        points: 4,
        hint: "Multiply likelihood by impact for each row.",
        explanation: "Each score is likelihood times impact: R1 is 4 x 3 = 12, R2 is 1 x 5 = 5, R3 is 3 x 2 = 6 and R4 is 4 x 5 = 20.",
        fields: [
          { id: "r1", label: "R1: mailbox takeover", type: "number", answer: 12, tolerance: 0, why: "Likelihood 4 times impact 3 is 12, which is in the high band." },
          { id: "r2", label: "R2: archive fire", type: "number", answer: 5, tolerance: 0, why: "Likelihood 1 times impact 5 is 5, which is in the medium band." },
          { id: "r3", label: "R3: newsletter site defaced", type: "number", answer: 6, tolerance: 0, why: "Likelihood 3 times impact 2 is 6, which is in the medium band." },
          { id: "r4", label: "R4: ransomware on the billing server", type: "number", answer: 20, tolerance: 0, why: "Likelihood 4 times impact 5 is 20, which is in the critical band." },
        ],
      },
      {
        id: "rank",
        kind: "order",
        prompt: "Rank the four risks, the highest score first.",
        points: 4,
        hint: "Use the scores from the first part. The highest score goes at the top.",
        explanation: "The scores are 20, 12, 6 and 5, so the ranking is R4, R1, R3, R2. Scoring exists so that risks can be ranked and the worst dealt with first.",
        items: [
          { id: "r4", text: "R4: ransomware encrypts the customer billing server", rank: 1, why: "A score of 20 is the highest and the only one in the critical band." },
          { id: "r1", text: "R1: phishing leads to takeover of a billing clerk's mailbox", rank: 2, why: "A score of 12 is second and falls in the high band." },
          { id: "r3", text: "R3: the customer newsletter website is defaced", rank: 3, why: "A score of 6 is third. It is one point above R2." },
          { id: "r2", text: "R2: fire destroys the records archive at head office", rank: 4, why: "A score of 5 is the lowest of the four, although its impact is the most severe." },
        ],
      },
      {
        id: "appetite",
        kind: "form",
        prompt: "Apply the board's appetite and answer three more questions about the register.",
        points: 4,
        hint: "Put each score in its band, then read the board's statement again. For the treatment question, ask what changed.",
        explanation:
          "R1 is high and R4 is critical, so the appetite requires both to be treated. R2 and R3 are medium and may be accepted by their owners. Taking no action beyond monitoring, as a recorded decision, is accepting. Appetite is set by the most senior leadership, and qualitative scores are only consistent when every level is clearly defined.",
        fields: [
          {
            id: "treat",
            label: "Which risks does the board's appetite require to be treated?",
            type: "choice",
            options: [
              { id: "r4", label: "R4 only" },
              { id: "r1r4", label: "R1 and R4" },
              { id: "r1r3r4", label: "R1, R3 and R4" },
              { id: "all", label: "All four" },
            ],
            accept: ["r1r4"],
            why: "R1 (12) is high and R4 (20) is critical. R2 (5) and R3 (6) are medium, which the board allows owners to accept.",
          },
          {
            id: "accepting",
            label: "A risk owner records a decision to take no action beyond monitoring. Which treatment is that?",
            type: "choice",
            options: TREATMENT_OPTIONS,
            accept: ["accept"],
            why: "Accepting is a recorded decision to take no further action beyond monitoring, made by someone with the authority to make it.",
          },
          {
            id: "who",
            label: "Who sets the risk appetite that the register is measured against?",
            type: "choice",
            options: [
              { id: "security", label: "The security team" },
              { id: "owners", label: "Each risk owner, for their own risks" },
              { id: "auditor", label: "The external auditor" },
              { id: "board", label: "The most senior leadership" },
            ],
            accept: ["board"],
            why: "Risk appetite is established by the most senior leadership, and every treatment decision is measured against it.",
          },
          {
            id: "weakness",
            label: "Two assessors give the same risk different likelihood levels, so their scores differ. What does qualitative scoring need to prevent that?",
            type: "choice",
            options: [
              { id: "decimals", label: "Scores worked out to more decimal places" },
              { id: "defined", label: "A clear definition of each likelihood and impact level" },
              { id: "bigger", label: "A single scale that combines likelihood and impact" },
              { id: "money", label: "Nothing: differences between assessors are expected and harmless" },
            ],
            accept: ["defined"],
            why: "A known weakness of qualitative analysis is that different assessors reach different results unless each level is clearly defined.",
          },
        ],
      },
    ],
    solution: [
      "Multiply likelihood by impact for each row: R1 = 4 x 3 = 12, R2 = 1 x 5 = 5, R3 = 3 x 2 = 6, R4 = 4 x 5 = 20.",
      "Rank by score, highest first: R4 (20), R1 (12), R3 (6), R2 (5).",
      "Read each score against the bands. R4 is critical and R1 is high, so the board's appetite requires both to be treated. R3 and R2 are medium and may be accepted by their owners.",
      "A recorded decision to take no action beyond monitoring is accepting. The appetite itself comes from the most senior leadership, and consistent scores depend on clearly defined levels.",
    ],
    lessonIds: ["les-5-2-risk-management"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-30r1", "nist-ir-8286r1"],
    status: "authored",
  },
  {
    id: "pbq-5-003",
    examVersion: "SY0-801",
    title: "Holding a payroll vendor to its contract at Copperline Freight",
    format: "risk",
    objectiveIds: ["5.3"],
    difficulty: "intermediate",
    estimatedMinutes: 10,
    scenario:
      "Copperline Freight pays an outside company to run its payroll. The security team has started measuring the service itself and is reviewing the paperwork before the yearly vendor assessment.\n\n" +
      "Work out what the vendor owes for the last quarter, judge the assurance it has supplied, and plan for the end of the agreement.",
    exhibits: [
      {
        title: "Payroll service agreement (extract)",
        text:
          "Monthly fee                $8,000\n" +
          "Availability each month    at least 99.5%\n" +
          "  below 99.5%              credit of 10% of that month's fee\n" +
          "  below 99.0%              credit of 25% of that month's fee\n" +
          "Measurement                either party's monitoring may support a claim\n" +
          "Portal response            should answer within 2 seconds",
      },
      {
        title: "Availability last quarter",
        text:
          "Month    Vendor's report    Copperline's own monitoring\n" +
          "April    99.7%              99.6%\n" +
          "May      99.6%              99.2%\n" +
          "June     99.5%              98.7%",
      },
      {
        title: "Attestation supplied by the vendor",
        text:
          "SOC 2 Type 1 report, as of 31 January\n" +
          "Scope: the vendor's HR portal product",
      },
    ],
    parts: [
      {
        id: "credits",
        kind: "form",
        prompt: "Work out what the quarter's figures mean under the agreement. Use Copperline's own monitoring for the credits. Type numbers only.",
        points: 4,
        hint: "Compare each month's figure with the two thresholds. A figure equal to the target meets it. A credit is a percentage of one month's fee.",
        explanation:
          "The vendor's own reports never fall below 99.5%, so they show no miss. Copperline's monitoring shows 99.6% in April (met), 99.2% in May (below 99.5%, so 10% of $8,000 = $800) and 98.7% in June (below 99.0%, so 25% of $8,000 = $2,000). Measuring the service yourself, as well as reading the vendor's reports, is what makes the claim possible.",
        fields: [
          { id: "vendor", label: "By the vendor's own reports, in how many of the three months was the availability target missed?", type: "number", answer: 0, tolerance: 0, unit: "months", why: "The vendor reports 99.7%, 99.6% and 99.5%. The target is at least 99.5%, so none of them is a miss." },
          { id: "april", label: "Credit Copperline can claim for April", type: "number", answer: 0, tolerance: 0, prefix: "$", why: "Copperline measured 99.6%, which meets the target, so no credit is due." },
          { id: "may", label: "Credit Copperline can claim for May", type: "number", answer: 800, tolerance: 0, prefix: "$", why: "99.2% is below 99.5% but not below 99.0%, so the credit is 10% of $8,000 = $800." },
          { id: "june", label: "Credit Copperline can claim for June", type: "number", answer: 2000, tolerance: 0, prefix: "$", why: "98.7% is below 99.0%, so the credit is 25% of $8,000 = $2,000." },
        ],
      },
      {
        id: "assurance",
        kind: "form",
        prompt: "Answer four questions about the agreement and the assurance behind it.",
        points: 4,
        hint: "Look for what is missing: a consequence, a scope that covers the payroll service, a period of time, a right to look for yourself, and permission to test.",
        explanation:
          "A target with no stated consequence is a service-level objective. A SOC 2 Type 1 report describes whether controls were suitably designed at a point in time, and this one covers a different product, so it says nothing about payroll over the year. A right-to-audit clause lets the customer inspect the vendor's controls and records. Testing a vendor's systems needs agreed rules of engagement first; without them it is unauthorized access, even for a paying customer.",
        fields: [
          {
            id: "slo",
            label: "The agreement says the portal 'should answer within 2 seconds' and states no consequence for missing it. What is this term?",
            type: "choice",
            options: [
              { id: "sla", label: "A service-level agreement (SLA)" },
              { id: "slo", label: "A service-level objective (SLO)" },
              { id: "mou", label: "A memorandum of understanding (MOU)" },
              { id: "sow", label: "A statement of work (SOW)" },
            ],
            accept: ["slo"],
            why: "A service-level objective is a target value for a measured level of service. If there is no explicit consequence for missing it, it is an objective, not an agreement.",
          },
          {
            id: "soc",
            label: "What does the vendor's SOC 2 report tell Copperline about how the payroll service's controls worked over the last year?",
            type: "choice",
            options: [
              { id: "year", label: "That they operated effectively all year, as every SOC 2 report covers a period" },
              { id: "design", label: "That they were well designed on 31 January, which is enough for payroll" },
              { id: "nothing", label: "Nothing: it covers another product, and a Type 1 report describes one date" },
              { id: "certified", label: "That an auditor has certified the vendor as secure in every respect" },
            ],
            accept: ["nothing"],
            why: "An attestation covers a stated scope and period. This one's scope is the HR portal, and a Type 1 report covers design at a point in time, not operation over a period.",
          },
          {
            id: "audit",
            label: "Copperline wants to send its own auditor to inspect the vendor's controls and records. Which contract clause allows that?",
            type: "choice",
            options: [
              { id: "right", label: "A right-to-audit clause" },
              { id: "nda", label: "A non-disclosure clause" },
              { id: "credit", label: "A service credit clause" },
              { id: "conflict", label: "A conflict of interest clause" },
            ],
            accept: ["right"],
            why: "A right-to-audit clause lets the customer, or an auditor it appoints, inspect the vendor's controls and records. Without it the customer sees only what the vendor chooses to share.",
          },
          {
            id: "roe",
            label: "Copperline's security team wants to run its own penetration test against the payroll service. What has to be in place first?",
            type: "choice",
            options: [
              { id: "none", label: "Nothing more, because Copperline is a paying customer" },
              { id: "sow", label: "A new statement of work for payroll" },
              { id: "target", label: "A higher availability target" },
              { id: "roe", label: "Rules of engagement agreed with the vendor" },
            ],
            accept: ["roe"],
            why: "Rules of engagement are established before a test starts and give the test team authority. Testing a vendor's systems without them is unauthorized access.",
          },
        ],
      },
      {
        id: "end",
        kind: "select",
        display: "list",
        pick: 3,
        prompt: "The agreement ends in September and payroll moves to another supplier. Choose the three things that must happen at the end.",
        points: 3,
        hint: "Think about what the vendor can still reach, what it still holds, and where Copperline records its vendors.",
        explanation:
          "The activities that follow the end of an agreement are: access is revoked, data is returned or destroyed, and the vendor registry entry is closed. Access or data left with a former vendor is exposure with nobody watching it.",
        items: [
          { id: "revoke", text: "Revoke the vendor's access to Copperline's systems", correct: true, why: "Access is revoked when the agreement ends." },
          { id: "keepaccess", text: "Leave the vendor's accounts active until the next yearly review", correct: false, why: "Accounts for a vendor that no longer provides the service still work, and nobody is behind them." },
          { id: "data", text: "Have the payroll data returned or destroyed", correct: true, why: "Data held by the vendor is returned or destroyed at the end of the agreement." },
          { id: "copy", text: "Let the vendor keep a copy of the data in case it is needed later", correct: false, why: "A copy left with a former vendor is personal data outside Copperline's control." },
          { id: "registry", text: "Close the vendor's entry in the vendor registry", correct: true, why: "The registry entry is closed, so that the registry shows who is and is not a current vendor." },
          { id: "stopmon", text: "Stop measuring the service three months before the end", correct: false, why: "The vendor's risks are monitored over the whole course of the relationship." },
        ],
      },
      {
        id: "limits",
        kind: "match",
        prompt: "The assessment notes four things that limit what Copperline can do about this vendor. Match each note to the limitation it describes.",
        points: 4,
        hint: "One note is about leaving, one about where the data sits, one about what Copperline is allowed to inspect, and one about how many people Copperline has.",
        explanation:
          "Dependence on a vendor's own formats is vendor lock-in. Data in another country falls under that country's laws and courts, which is geography and jurisdiction. A shared, multi-tenant service limits what a customer may inspect or scan, which is the environment. A small team that cannot review every vendor in depth is a staffing limitation.",
        reuse: false,
        options: [
          { id: "assurance", label: "Assurance mechanisms" },
          { id: "lockin", label: "Vendor lock-in" },
          { id: "staff", label: "Staffing limitations" },
          { id: "roi", label: "Financial and return on investment" },
          { id: "geo", label: "Geography and jurisdiction" },
          { id: "env", label: "Environment" },
        ],
        slots: [
          { id: "format", label: "Payroll history can only be exported in the vendor's own file format, so moving to another supplier would take a year", accept: ["lockin"], why: "Vendor lock-in is dependence on one vendor's proprietary formats, interfaces or skills, which makes leaving slow and expensive." },
          { id: "country", label: "The vendor stores the data in another country, whose laws and courts would apply in a dispute", accept: ["geo"], why: "Data held in another country is subject to that country's laws, and a dispute may have to be pursued in its courts." },
          { id: "shared", label: "The service runs on hardware shared with the vendor's other customers, so Copperline may not scan it freely", accept: ["env"], why: "Where the service runs shapes what you can see and test. In a shared, multi-tenant service you cannot scan freely." },
          { id: "team", label: "Copperline's two security staff cannot assess all 140 of its vendors in depth every year", accept: ["staff"], why: "Someone has to manage and assess vendors, and a small team cannot review hundreds of them in depth." },
        ],
      },
    ],
    solution: [
      "Read each month against the thresholds. The vendor's reports of 99.7%, 99.6% and 99.5% all meet the target, so they show 0 misses.",
      "Copperline's monitoring shows 99.6% (no credit), 99.2% (10% of $8,000 = $800) and 98.7% (25% of $8,000 = $2,000).",
      "The 2-second response term has no consequence, so it is a service-level objective. The SOC 2 Type 1 report covers another product at a single date, so it gives no assurance about payroll over the year.",
      "A right-to-audit clause lets Copperline inspect for itself, and rules of engagement must be agreed before any penetration test.",
      "At the end: revoke access, have the data returned or destroyed, and close the registry entry. The four limits are vendor lock-in, geography and jurisdiction, environment and staffing.",
    ],
    lessonIds: ["les-5-3-third-party"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-csf-2", "nist-glossary-sla", "google-sre-slo", "csa-what-is-soc2", "nist-glossary-rules-of-engagement"],
    status: "authored",
  },
  {
    id: "pbq-5-004",
    examVersion: "SY0-801",
    title: "A deletion run, a lawsuit and an erasure request at Harborview Dental",
    format: "remediation",
    objectiveIds: ["5.4"],
    difficulty: "advanced",
    estimatedMinutes: 9,
    scenario:
      "Harborview Dental's clinics are in the European Union, so the GDPR applies to the personal data it holds. The health records law that applies to Harborview requires treatment records to be kept for 10 years after a patient's last visit.\n\n" +
      "Harborview's retention schedule follows that law. Treatment records are deleted once the 10 years have passed, job applications after 1 year, and marketing contacts after 2 years without contact. The mail system deletes archived mail after 3 years.\n\n" +
      "The yearly deletion run is due tonight. Two things have happened this month:\n\n" +
      "- A former patient, Ms Adeyemi, has written to say she intends to sue over treatment she received. Legal counsel has issued a legal hold covering everything about her.\n" +
      "- A patient, Mr Brandt, has asked Harborview to erase all the data it holds about him. He opened a marketing email from Harborview in January.",
    exhibits: [
      {
        title: "Six sets of records in tonight's run",
        text:
          "A  Ms Adeyemi's treatment record. Last visit 11 years ago.\n" +
          "B  Ms Adeyemi's emails with the practice manager, 4 years old,\n" +
          "   in the manager's archived mailbox.\n" +
          "C  Mr Brandt's treatment record. Last visit 3 years ago.\n" +
          "D  Mr Brandt's entry on the marketing mailing list.\n" +
          "E  Another patient's treatment record. Last visit 12 years ago.\n" +
          "   No hold and no request.\n" +
          "F  An unsuccessful job application received 14 months ago.\n" +
          "   No hold and no request.",
      },
    ],
    parts: [
      {
        id: "dispose",
        kind: "form",
        prompt: "Decide what happens to each set of records.",
        points: 6,
        hint: "Three things can decide a record's fate: a legal hold, a legal duty to keep it, and the schedule or the person's request. Check them in that order.",
        explanation:
          "There is an order of precedence. A legal hold overrides the retention schedule and any deletion request, and it covers email, including archived items. A legal requirement to keep a record overrides a request to erase it. Only when neither applies does the schedule, or the request, decide. So both of Ms Adeyemi's sets are kept under the hold, Mr Brandt's treatment record is kept because the law requires it, his marketing entry is erased at his request, and the two sets past their retention period are deleted.",
        fields: [
          { id: "a", label: "A: Ms Adeyemi's treatment record", type: "choice", options: DISPOSITION_OPTIONS, accept: ["hold"], why: "The 10 years have passed, so the schedule would delete it, but a legal hold overrides the retention schedule." },
          { id: "b", label: "B: Ms Adeyemi's emails in the archived mailbox", type: "choice", options: DISPOSITION_OPTIONS, accept: ["hold"], why: "A hold covers email, including archived and deleted items. Routine deletion of anything within the hold stops until legal counsel releases it." },
          { id: "c", label: "C: Mr Brandt's treatment record", type: "choice", options: DISPOSITION_OPTIONS, accept: ["law"], why: "The law requires the record to be kept for 10 years after his last visit, and a legal duty to keep a record overrides a request to erase it." },
          { id: "d", label: "D: Mr Brandt's marketing list entry", type: "choice", options: DISPOSITION_OPTIONS, accept: ["erase"], why: "No hold and no legal duty applies to it, and the schedule would keep it, so his request decides: it is erased without undue delay." },
          { id: "e", label: "E: the other patient's treatment record", type: "choice", options: DISPOSITION_OPTIONS, accept: ["delete"], why: "The 10 years have passed and nothing else applies. Retention has an upper limit too: personal data is not kept longer than the purpose requires." },
          { id: "f", label: "F: the job application", type: "choice", options: DISPOSITION_OPTIONS, accept: ["delete"], why: "It is past the 1 year in the schedule, with no hold and no legal duty to keep it." },
        ],
      },
      {
        id: "rules",
        kind: "form",
        prompt: "Answer four questions about the rules behind those decisions.",
        points: 4,
        hint: "The duty to preserve does not wait for a court. The GDPR counts its deadline in months. The top fine is whichever of two figures is higher. A legal order has one first reader.",
        explanation:
          "The duty to preserve begins when litigation is reasonably anticipated, threatened or pending. Under the GDPR a request is answered within one month, extendable by two more for complex cases. 4% of 650 million euros is 26 million euros, which is higher than 20 million. A legal order goes to legal counsel, who checks that it is genuine and what it covers; the organization then provides what was asked for, no more and no less.",
        fields: [
          {
            id: "duty",
            label: "From what moment did Harborview have a duty to preserve records about Ms Adeyemi?",
            type: "choice",
            options: [
              { id: "order", label: "When a court orders the records to be produced" },
              { id: "filed", label: "When her claim is filed at court" },
              { id: "anticipated", label: "When her letter made litigation reasonably anticipated" },
              { id: "period", label: "When the 10-year retention period ends" },
            ],
            accept: ["anticipated"],
            why: "The duty to preserve begins when litigation is reasonably anticipated, threatened or pending, not when a court demands the records.",
          },
          {
            id: "deadline",
            label: "How long does Harborview have to respond to Mr Brandt's request under the GDPR?",
            type: "choice",
            options: [
              { id: "month", label: "One month, extendable by two more for a complex case" },
              { id: "d45", label: "45 days, with no extension" },
              { id: "d15", label: "15 business days" },
              { id: "run", label: "Until the next yearly deletion run" },
            ],
            accept: ["month"],
            why: "Under the GDPR a request is answered within one month, extendable by two more for complex cases.",
          },
          { id: "fine", label: "The upper tier of GDPR fines reaches 20 million euros or 4% of total worldwide annual turnover, whichever is higher. Harborview's group turns over 650 million euros a year. What is the most it could be fined in that tier?", type: "number", answer: 26, tolerance: 0, prefix: "€", unit: "million", why: "4% of 650 million euros is 26 million euros, which is higher than 20 million euros." },
          {
            id: "subpoena",
            label: "A subpoena arrives demanding Ms Adeyemi's appointment history. What happens first?",
            type: "choice",
            options: [
              { id: "all", label: "The practice manager sends her whole patient file at once, to be safe" },
              { id: "export", label: "IT exports everything about her and posts it to the court" },
              { id: "refuse", label: "The demand is refused, because her records are under a legal hold" },
              { id: "counsel", label: "Legal counsel checks that it is genuine and exactly what it covers" },
            ],
            accept: ["counsel"],
            why: "A legal order goes to legal counsel, who checks that it is genuine and what it actually covers. The organization then provides what was asked for, no more and no less.",
          },
        ],
      },
      {
        id: "request",
        kind: "select",
        display: "list",
        pick: 2,
        prompt: "Choose the two further things Harborview must do in handling Mr Brandt's request.",
        points: 2,
        hint: "Three rules apply to every request: who is asking, how quickly it is answered, and who else holds the data.",
        explanation:
          "Confirm the requester's identity where there is reasonable doubt, and tell the recipients the data was shared with when it is corrected, erased or restricted. Requests from individuals are the controller's to answer, so Harborview cannot leave the decision to a company that processes data for it.",
        items: [
          { id: "identity", text: "Confirm his identity if there is reasonable doubt that the request comes from him", correct: true, why: "The requester's identity is confirmed where there is reasonable doubt." },
          { id: "everything", text: "Erase every record that mentions him, whatever the retention rules say", correct: false, why: "A legal requirement to keep a record overrides a request to erase it." },
          { id: "recipients", text: "Tell any company his details were shared with what has been done about them", correct: true, why: "When data is corrected, erased or restricted, the recipients it was shared with are told." },
          { id: "processor", text: "Leave the decision to the mailing company, since it sends the emails", correct: false, why: "Requests from individuals are the controller's to answer. A processor passes them on and helps." },
          { id: "wait", text: "Wait for next year's deletion run before doing anything", correct: false, why: "The request is answered within one month, and erasure is carried out without undue delay." },
        ],
      },
    ],
    solution: [
      "Check each set of records against three things in order: a legal hold, a legal duty to keep it, then the schedule or the person's request.",
      "Both of Ms Adeyemi's sets fall under the legal hold, which overrides the schedule and covers archived email. Mr Brandt's treatment record is inside the 10 years the law requires, so it is kept in spite of his request.",
      "Nothing protects Mr Brandt's marketing entry, so it is erased at his request. Sets E and F are past their retention periods with no hold, so tonight's run deletes them.",
      "The duty to preserve began when litigation was reasonably anticipated. The GDPR deadline is one month, extendable by two. The top fine is the higher of 20 million euros and 4% of 650 million, which is 26 million euros. A subpoena goes to legal counsel first.",
      "For the request itself, confirm identity where there is reasonable doubt and tell the recipients of the data what was done.",
    ],
    lessonIds: ["les-5-4-compliance-privacy"],
    sourceIds: ["comptia-secplus-v8-objectives", "gdpr-art-83", "gdpr-art-16-19", "gdpr-art-12", "ndsu-litigation-hold", "cornell-wex-subpoena"],
    status: "authored",
  },
  {
    id: "pbq-5-005",
    examVersion: "SY0-801",
    title: "Choosing a year of assurance work at Northgate Robotics",
    format: "tool-selection",
    objectiveIds: ["5.5"],
    difficulty: "intermediate",
    estimatedMinutes: 11,
    scenario:
      "Northgate Robotics is planning its audits and assessments for the coming year. Six people have asked for six different things. The internal auditors have also just finished testing one claim made by the purchasing department.\n\n" +
      "Choose the engagement that meets each request, judge the auditors' sample, and settle three questions about authority and scope and three about what to measure.",
    parts: [
      {
        id: "engagements",
        kind: "match",
        prompt: "Choose the engagement that meets each request. Every engagement is used at most once, and two are not used.",
        points: 6,
        hint: "Sort the requests by who does the work and who they answer to: the team itself, Northgate's own auditors, or outsiders. Then ask whether the comparison is with Northgate's own target or with other organizations.",
        explanation:
          "A gap analysis compares where you are with your own target and ends in a prioritized plan. Benchmarking compares you with others. A self-assessment is a team checking its own controls: cheap, frequent and the least independent. Internal audit stays independent of the managers it audits by reporting to the audit committee. An independent third-party audit is done by an outsider with no stake in the result, who issues an opinion or certificate. An external assessment, such as a penetration test, gives advice, not a pass or fail.",
        reuse: false,
        options: [
          { id: "third", label: "Independent third-party audit" },
          { id: "self", label: "Self-assessment" },
          { id: "regulatory", label: "Regulatory audit" },
          { id: "gap", label: "Gap analysis" },
          { id: "internal", label: "Internal audit reporting to the audit committee" },
          { id: "exam", label: "Examination by a regulator" },
          { id: "bench", label: "Benchmarking" },
          { id: "assess", label: "External assessment" },
        ],
        slots: [
          { id: "framework", label: "Northgate will adopt a security framework next year. Management wants the differences between where it is and its target, with a prioritized plan.", accept: ["gap"], why: "A gap analysis identifies the differences between the current and target state, followed by a prioritized action plan." },
          { id: "peers", label: "The operations director asks how Northgate's patching times compare with other manufacturers of its size.", accept: ["bench"], why: "Benchmarking measures you against an outside reference point, such as similar organizations." },
          { id: "monthly", label: "Each plant's IT team is to check its own controls every month against a checklist, at little cost.", accept: ["self"], why: "In a self-assessment a team evaluates its own controls. It is cheap and frequent, and the least independent form of assurance." },
          { id: "customer", label: "A large customer will sign only if an outside auditor with no stake in the result certifies Northgate against an international standard.", accept: ["third"], why: "An independent third-party audit checks the organization against a standard and issues an opinion or certificate." },
          { id: "board", label: "The board wants access controls checked by Northgate's own auditors, who must not answer to the IT managers being checked.", accept: ["internal"], why: "Internal audit reports to the audit committee, not to the managers being audited, which is what keeps it independent." },
          { id: "breakin", label: "Management wants an outside firm to attempt a break-in and give recommendations, with no pass or fail.", accept: ["assess"], why: "In an external assessment an outside firm evaluates the security posture and gives recommendations. The result is advice, not a pass or fail." },
        ],
      },
      {
        id: "sample",
        kind: "form",
        prompt:
          "The purchasing department states: 'Every new supplier is security-assessed before its first payment.' The auditors took every 15th record from the year's 600 new suppliers, which gave 40 records. In 3 of them the supplier had been paid before it was assessed. Before testing, the auditors had set a tolerable rate of 5%. Answer five questions.",
        points: 5,
        hint: "The rate found is the deviations divided by the records sampled. Compare it with the rate set before testing. Then think about who should choose a sample and whose records are worth most.",
        explanation:
          "A claim that management makes about its controls is an assertion, and the auditor tests it. 3 deviations in 40 records is 7.5%, which is above the tolerable rate of 5%, so the control cannot be relied on. A sample must be representative: chosen at random or systematically, never hand-picked by the people being audited. Evidence from a source independent of the organization is more reliable than evidence it produced itself, and an original record is more reliable than a copy.",
        fields: [
          {
            id: "assertion",
            label: "In audit terms, what is the purchasing department's statement?",
            type: "choice",
            options: [
              { id: "scope", label: "A scope" },
              { id: "assertion", label: "An assertion" },
              { id: "charter", label: "A charter" },
              { id: "sample", label: "A sample" },
            ],
            accept: ["assertion"],
            why: "An assertion is a claim that management makes about its controls, which the auditor then tests.",
          },
          { id: "rate", label: "What rate of deviations did the sample show?", type: "number", answer: 7.5, tolerance: 0, unit: "%", why: "3 deviations in 40 records is 3 / 40 = 7.5%." },
          {
            id: "conclude",
            label: "What do the auditors conclude about the control?",
            type: "choice",
            options: [
              { id: "fine", label: "It can be relied on, because most of the records passed" },
              { id: "three", label: "It failed for three suppliers only, and is proven sound for the rest" },
              { id: "unknown", label: "Nothing, because fewer than all 600 records were checked" },
              { id: "not", label: "It cannot be relied on, because the rate found is above the tolerable rate" },
            ],
            accept: ["not"],
            why: "If the rate found in the sample is higher than the tolerable rate set before testing, the control cannot be relied on.",
          },
          {
            id: "pick",
            label: "For next year, the purchasing manager offers to choose the 40 records herself to save the auditors time. What should they do?",
            type: "choice",
            options: [
              { id: "decline", label: "Decline, and choose the records at random or systematically themselves" },
              { id: "accept", label: "Accept, because she knows the records best" },
              { id: "half", label: "Let her choose 20 and choose the other 20 themselves" },
              { id: "all", label: "Accept, but check 80 of her records in place of 40" },
            ],
            accept: ["decline"],
            why: "A sample must be representative. Items are chosen at random or systematically, and never hand-picked by the people being audited.",
          },
          {
            id: "evidence",
            label: "Which evidence that a supplier was paid on a given date is the most reliable?",
            type: "choice",
            options: [
              { id: "interview", label: "What the purchasing manager says in an interview" },
              { id: "summary", label: "A summary spreadsheet the purchasing team prepared for the audit" },
              { id: "bank", label: "The bank's own original record of the payment" },
              { id: "copy", label: "A photocopy of an internal payment request" },
            ],
            accept: ["bank"],
            why: "Evidence from a source independent of the organization is more reliable than evidence the organization produced itself, and an original record is more reliable than a copy.",
          },
        ],
      },
      {
        id: "authority",
        kind: "form",
        prompt: "Settle three questions about the auditors' authority and the reach of their reports.",
        points: 3,
        hint: "One document gives auditors their access. One word says what a report did and did not check. The calendar is not the only thing that triggers an assessment.",
        explanation:
          "The audit charter gives internal auditors access to the records, people and premises relevant to their work. The scope states which systems, sites and period were covered; anything outside it has not been checked. Frequency depends on risk, and a major change triggers a new assessment whatever the calendar says.",
        fields: [
          {
            id: "charter",
            label: "An IT manager refuses the internal auditors access to the firewall configuration. Which document gives them the right to see it?",
            type: "choice",
            options: [
              { id: "roe", label: "The rules of engagement" },
              { id: "aup", label: "The acceptable use policy" },
              { id: "charter", label: "The audit charter" },
              { id: "sow", label: "The statement of work" },
            ],
            accept: ["charter"],
            why: "The audit charter, approved by the governing body, gives auditors access to records, personnel and physical properties relevant to their work.",
          },
          {
            id: "scope",
            label: "A report covers the two European plants from January to June. A director reads it as showing that the Asian plant is sound too. What has the director overlooked?",
            type: "choice",
            options: [
              { id: "frequency", label: "The report's frequency" },
              { id: "scope", label: "The report's scope" },
              { id: "sampling", label: "The sampling method" },
              { id: "charter", label: "The audit charter" },
            ],
            accept: ["scope"],
            why: "The scope states which systems, sites, processes and period are covered. Anything outside the scope has not been checked.",
          },
          {
            id: "change",
            label: "The payments system was audited in April and is replaced with a new one in August. When should it next be assessed?",
            type: "choice",
            options: [
              { id: "now", label: "After the change, without waiting for the calendar" },
              { id: "april", label: "Next April, a year after the last audit" },
              { id: "two", label: "In two years, because it has just been audited" },
              { id: "never", label: "Only if an incident happens" },
            ],
            accept: ["now"],
            why: "A major change triggers a new assessment whatever the calendar says.",
          },
        ],
      },
      {
        id: "measure",
        kind: "form",
        prompt: "Answer three questions about what Northgate measures against and how it tests.",
        points: 3,
        hint: "Frameworks are sorted by where they apply: one sector, anywhere, or one region. Tests are sorted by whether they check the design or what really happens.",
        explanation:
          "PCI DSS applies to organizations that handle payment card data, whatever country they are in, so it is industry-based. Entering six wrong passwords to see whether the account locks after five checks that the control does what its specification says, which is functional testing. Sending a simulated phishing email and counting the reports shows how people actually behave, which is behavioral testing.",
        fields: [
          {
            id: "pci",
            label: "Northgate's web shop takes card payments, so PCI DSS applies to it in every country. Which kind of framework is that?",
            type: "choice",
            options: [
              { id: "region", label: "Region-specific" },
              { id: "international", label: "International" },
              { id: "industry", label: "Industry-based" },
            ],
            accept: ["industry"],
            why: "PCI DSS is written for one sector: organizations that store, process or transmit payment card data, whatever country they are in.",
          },
          {
            id: "functional",
            label: "The policy says an account locks after five failed attempts. A tester enters six wrong passwords and checks the result. What kind of testing is this?",
            type: "choice",
            options: [
              { id: "functional", label: "Functional testing" },
              { id: "behavioral", label: "Behavioral testing" },
              { id: "passive", label: "Passive reconnaissance" },
              { id: "bench", label: "Benchmarking" },
            ],
            accept: ["functional"],
            why: "Functional testing asks whether the control does what its specification says.",
          },
          {
            id: "behavioral",
            label: "The team sends staff a simulated phishing email and counts how many report it. What kind of testing is this?",
            type: "choice",
            options: [
              { id: "functional", label: "Functional testing" },
              { id: "gap", label: "Gap analysis" },
              { id: "selfassess", label: "Self-assessment" },
              { id: "behavioral", label: "Behavioral testing" },
            ],
            accept: ["behavioral"],
            why: "Behavioral testing asks how systems and people actually behave under realistic conditions.",
          },
        ],
      },
    ],
    solution: [
      "Sort the six requests by who does the work and what it is compared with: gap analysis (own target), benchmarking (other manufacturers), self-assessment (the team itself), internal audit reporting to the audit committee, independent third-party audit (outside certificate) and external assessment (a break-in attempt with advice).",
      "The purchasing statement is an assertion. The sample shows 3 / 40 = 7.5% deviations, above the tolerable 5%, so the control cannot be relied on.",
      "Auditors choose their own sample, at random or systematically, and give most weight to original records from an independent source, such as the bank.",
      "The audit charter gives the auditors access. A report says nothing about what is outside its scope. A major change triggers a new assessment.",
      "PCI DSS is industry-based. Checking that a lockout works as specified is functional testing, and counting who reports a simulated phish is behavioral testing.",
    ],
    lessonIds: ["les-5-5-audits-pentests"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-115", "pcaob-as1105", "pcaob-as2315", "iia-internal-audit-charter", "nist-csf-2", "pci-ssc-pci-dss"],
    status: "authored",
  },
  {
    id: "pbq-5-006",
    examVersion: "SY0-801",
    title: "Filing new rules in the right documents at Pinecrest Timber",
    format: "matching",
    objectiveIds: ["5.1"],
    difficulty: "intermediate",
    estimatedMinutes: 9,
    scenario:
      "Pinecrest Timber is tidying up its security documents after an audit found rules scattered across emails and meeting notes. The governance lead has collected eight pieces of text that are in force but written down nowhere official.\n\n" +
      "File each piece of text in the document it belongs to, answer four questions about the document set, and choose what every controlled document must carry.",
    parts: [
      {
        id: "file",
        kind: "match",
        prompt: "File each piece of text in the document it belongs to. Every document is used at most once, and two are not used.",
        points: 8,
        hint: "Ignore the titles and read the content. A statement of intent is policy, a measurable requirement is a standard, numbered steps are a procedure, and a plan says how the business or its systems carry on after a disruption.",
        explanation:
          "Management's commitment, scope and consequences belong in the information security policy. Conditions for personal devices belong in the bring your own device policy. Measurable rules for algorithms and keys, for passwords and for premises belong in the encryption, password and physical security standards. Keeping the business running during a disruption is the business continuity plan; restoring the systems at an alternate site is the disaster recovery plan. Numbered steps for one operational task on one system are a runbook.",
        reuse: false,
        options: [
          { id: "pwd", label: "Password standard" },
          { id: "bcp", label: "Business continuity plan" },
          { id: "aup", label: "Acceptable use policy" },
          { id: "isp", label: "Information security policy" },
          { id: "runbook", label: "Order database failover runbook" },
          { id: "phys", label: "Physical security standard" },
          { id: "byod", label: "Bring your own device policy" },
          { id: "guide", label: "Remote working guideline" },
          { id: "drp", label: "Disaster recovery plan" },
          { id: "enc", label: "Encryption standard" },
        ],
        slots: [
          { id: "commit", label: "\"Senior management is committed to protecting Pinecrest's information. These rules apply to all staff and contractors, and breaking them can lead to disciplinary action.\"", accept: ["isp"], why: "The top-level policy states management's commitment, the scope and the consequences of non-compliance." },
          { id: "phone", label: "\"A personal phone used for work email must run the management app, and Pinecrest may wipe its work data when the owner leaves.\"", accept: ["byod"], why: "The bring your own device policy sets the conditions for personal devices: what must be installed, what the organization may wipe, and what happens when the person leaves." },
          { id: "keys", label: "\"Data sent between sites must be encrypted with an approved algorithm and a key of at least 256 bits.\"", accept: ["enc"], why: "An encryption standard says where encryption is required and which approved algorithms and key lengths to use." },
          { id: "blocklist", label: "\"A new password is rejected if it is on the blocklist of known-bad passwords, and no password expires on a schedule.\"", accept: ["pwd"], why: "Password standards are the measurable rules for passwords, such as a blocklist and no routine expiry." },
          { id: "locks", label: "\"Server room doors carry grade 1 locks, visitors are escorted, and camera footage is kept for 90 days.\"", accept: ["phys"], why: "Physical security standards are the measurable rules for premises: lock grades, visitor escort and how long footage is kept." },
          { id: "flood", label: "\"If the mill floods, orders are taken by phone at the Eastgate office and shipped from the partner yard, and staff are told where to report.\"", accept: ["bcp"], why: "A business continuity plan covers how essential business processes keep going during a disruption: people, premises and suppliers as well as IT." },
          { id: "site", label: "\"If the server room is lost, the order system is brought up at the alternate site, in the sequence listed here.\"", accept: ["drp"], why: "A disaster recovery plan covers how information systems are restored after a major disruption, typically at an alternate site." },
          { id: "steps", label: "\"1. Stop the order service. 2. Point it at the standby database. 3. Start it and place a test order.\"", accept: ["runbook"], why: "A runbook is a detailed, system-specific set of steps for an operational task, written to be followed under pressure." },
        ],
      },
      {
        id: "set",
        kind: "form",
        prompt: "Answer four questions about the document set.",
        points: 4,
        hint: "NIST sorts policy into three types by how wide it reaches. A document from outside has no force until something inside adopts it, and settings from a guide are tried somewhere safe first.",
        explanation:
          "A policy that gives management's position on one topic, such as personal devices, is an issue-specific policy. An external document such as a benchmark becomes mandatory only when an internal standard adopts it, with the exceptions recorded. NIST's advice on hardening guides is to test on non-production systems before applying them. A document for responding to a type of event, with decisions along the way, is usually called a playbook; a runbook is for an operational task with a known sequence.",
        fields: [
          {
            id: "type",
            label: "In NIST's three types of policy, which type is the bring your own device policy?",
            type: "choice",
            options: [
              { id: "system", label: "System-specific policy" },
              { id: "program", label: "Program policy" },
              { id: "issue", label: "Issue-specific policy" },
            ],
            accept: ["issue"],
            why: "An issue-specific policy gives management's position on one topic. Bring your own device is one of NIST's examples.",
          },
          {
            id: "adopt",
            label: "Pinecrest downloads a published benchmark for its server operating system. What makes it mandatory inside Pinecrest?",
            type: "choice",
            options: [
              { id: "standard", label: "An internal standard that adopts it and records any exceptions" },
              { id: "publish", label: "Its publication by a community of experts" },
              { id: "scanner", label: "A scanner that can score servers against it" },
              { id: "download", label: "The IT team's decision to download it" },
            ],
            accept: ["standard"],
            why: "External documents have no force inside an organization until something internal adopts them, with the deviations recorded.",
          },
          {
            id: "test",
            label: "Before the benchmark's settings are applied to the production servers, what does NIST advise?",
            type: "choice",
            options: [
              { id: "all", label: "Apply every setting at once, so that no server lags behind" },
              { id: "nonprod", label: "Test them on non-production systems first" },
              { id: "vendor", label: "Wait for the vendor to apply them" },
              { id: "half", label: "Apply only the settings that the scanner flags as failed" },
            ],
            accept: ["nonprod"],
            why: "NIST's advice for hardening guides, benchmarks and similar documents is to test on non-production systems before applying one.",
          },
          {
            id: "playbook",
            label: "The team also needs a document for responding to ransomware, with decisions to make along the way. What is that usually called?",
            type: "choice",
            options: [
              { id: "baseline", label: "A baseline" },
              { id: "sop", label: "A standard operating procedure" },
              { id: "advisory", label: "An advisory" },
              { id: "playbook", label: "A playbook" },
            ],
            accept: ["playbook"],
            why: "A playbook is for responding to a type of event, with decisions along the way. A runbook is for an operational task with a known sequence.",
          },
        ],
      },
      {
        id: "control",
        kind: "select",
        display: "list",
        pick: 3,
        prompt: "Choose the three things every one of these documents must carry to count as controlled.",
        points: 3,
        hint: "Someone answers for the document, someone with authority agreed to it, and readers can tell which edition they hold and when it is next looked at.",
        explanation:
          "Documents only work if they are controlled: each has an owner, an approval, a version and a review date. Policies are approved by senior management and are reviewed regularly, so their wording is expected to change.",
        items: [
          { id: "diagram", text: "A technical diagram of every system it covers", correct: false, why: "A policy says what and why, not how. Diagrams belong in system documentation." },
          { id: "owner", text: "A named owner", correct: true, why: "Each controlled document has an owner who answers for it." },
          { id: "frozen", text: "Wording that never changes once it is published", correct: false, why: "Documents are reviewed regularly and revised. A version and a review date exist for that reason." },
          { id: "approval", text: "Approval by the right level of management", correct: true, why: "Each document has an approval. A policy is approved by senior management." },
          { id: "suppliers", text: "A signature from every supplier", correct: false, why: "Internal documents are approved inside the organization. Suppliers are bound through contracts." },
          { id: "version", text: "A version and a review date", correct: true, why: "A version shows which edition is in force, and a review date makes sure it is looked at again." },
        ],
      },
    ],
    solution: [
      "Read each piece of text for what it is, not what it is about. Commitment, scope and consequences: information security policy. Conditions for personal phones: bring your own device policy.",
      "Measurable requirements go in standards: algorithms and key lengths (encryption), blocklist and expiry (password), locks, escorts and footage (physical security).",
      "Keeping orders flowing during a flood is the business continuity plan. Bringing systems up at the alternate site is the disaster recovery plan. Numbered steps for one system are the runbook.",
      "A bring your own device policy is issue-specific. A benchmark becomes mandatory when an internal standard adopts it, and its settings are tested on non-production systems first. A ransomware response document is a playbook.",
      "Every controlled document carries a named owner, an approval at the right level, and a version with a review date.",
    ],
    lessonIds: ["les-5-1-governance"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-12r1", "nist-sp800-70r5", "nist-sp800-34r1"],
    status: "authored",
  },
  {
    id: "pbq-5-007",
    examVersion: "SY0-801",
    title: "Two phishing simulations at Riverbend Water",
    format: "risk",
    objectiveIds: ["5.6"],
    difficulty: "intermediate",
    estimatedMinutes: 9,
    scenario:
      "Riverbend Water ran two phishing simulations this year, each sent to all 500 staff. The security awareness lead must report the results to senior managers and decide what training comes next.\n\n" +
      "Work out the rates, judge what they show, and choose what goes in the report.",
    exhibits: [
      {
        title: "Results of the two simulations",
        text:
          "Simulation                 Difficulty   Sent   Clicked   Reported\n" +
          "February: parcel delivery  easy         500    60        75\n" +
          "October: supplier invoice  hard         500    90        200\n" +
          "\n" +
          "October, by department     Sent   Clicked   Reported\n" +
          "Finance                    50     20        10\n" +
          "Operations                 250    30        110\n" +
          "Office                     200    40        80",
      },
    ],
    parts: [
      {
        id: "rates",
        kind: "form",
        prompt: "Work out five rates as percentages. Type numbers only.",
        points: 5,
        hint: "The click rate is the share of recipients who clicked. The reporting rate is the share who reported the message. Divide by the number sent.",
        explanation:
          "February: 60 / 500 = 12% clicked and 75 / 500 = 15% reported. October: 90 / 500 = 18% clicked and 200 / 500 = 40% reported. In Finance, 20 of 50 clicked the October email, which is 40%.",
        fields: [
          { id: "feb-click", label: "February click rate", type: "number", answer: 12, tolerance: 0, unit: "%", why: "60 of 500 recipients clicked: 60 / 500 = 12%." },
          { id: "feb-report", label: "February reporting rate", type: "number", answer: 15, tolerance: 0, unit: "%", why: "75 of 500 recipients reported the message: 75 / 500 = 15%." },
          { id: "oct-click", label: "October click rate", type: "number", answer: 18, tolerance: 0, unit: "%", why: "90 of 500 recipients clicked: 90 / 500 = 18%." },
          { id: "oct-report", label: "October reporting rate", type: "number", answer: 40, tolerance: 0, unit: "%", why: "200 of 500 recipients reported the message: 200 / 500 = 40%." },
          { id: "fin-click", label: "Finance's click rate in October", type: "number", answer: 40, tolerance: 0, unit: "%", why: "20 of the 50 people in Finance clicked: 20 / 50 = 40%." },
        ],
      },
      {
        id: "judge",
        kind: "form",
        prompt: "Answer four questions about what the results show and what to do next.",
        points: 4,
        hint: "A rate means little without the difficulty of the email beside it. Match the training to its trigger: a role, or one person's repeated mistakes. Ask what a completion record can prove.",
        explanation:
          "The two emails were not equally hard, so their click rates cannot be compared directly; a difficult email understandably gets more clicks. The reporting rate is the better long-term sign. Training aimed at a group because of its role or exposure is targeted training. Training for one person after a pattern of mistakes is corrective, and it should be private and supportive. Completion rates show that training happened, not that it worked.",
        fields: [
          {
            id: "compare",
            label: "More people clicked in October than in February. What is the soundest reading of the two simulations?",
            type: "choice",
            options: [
              { id: "failed", label: "The training has stopped working, because the click rate went up" },
              { id: "harder", label: "The click rates can't be compared directly, because the October email was harder" },
              { id: "solved", label: "Phishing is no longer a risk, because reporting went up" },
              { id: "easy", label: "Future simulations should all be easy, so that the click rate falls" },
            ],
            accept: ["harder"],
            why: "A click rate means little without knowing how difficult the email was. Compare like with like, and watch the reporting rate.",
          },
          {
            id: "finance",
            label: "The October email imitated a supplier's invoice, and Finance did far worse than the other departments. Which type of training fits Finance?",
            type: "choice",
            options: [
              { id: "initial", label: "Initial training" },
              { id: "ongoing", label: "Ongoing training" },
              { id: "targeted", label: "Targeted training" },
              { id: "corrective", label: "Corrective training" },
            ],
            accept: ["targeted"],
            why: "Targeted training is aimed at a group because of its role or its exposure. Finance staff learn about payment fraud.",
          },
          {
            id: "repeat",
            label: "One operator has clicked every simulation for two years. What should happen?",
            type: "choice",
            options: [
              { id: "name", label: "Name the operator in the managers' report as a warning to others" },
              { id: "repeat", label: "Send the operator the yearly module again and nothing more" },
              { id: "punish", label: "Dock the operator's pay until the clicking stops" },
              { id: "coach", label: "Give the operator private, supportive one-to-one coaching" },
            ],
            accept: ["coach"],
            why: "Corrective training goes to an individual after a pattern of mistakes. It should be private and supportive, because people who fear punishment stop reporting their own mistakes.",
          },
          {
            id: "complete",
            label: "The learning management system shows that all 500 staff completed the yearly module. What does that show?",
            type: "choice",
            options: [
              { id: "happened", label: "That the training took place, not that it worked" },
              { id: "worked", label: "That staff behaviour has changed" },
              { id: "risk", label: "That the next simulation's click rate will fall" },
              { id: "nothing", label: "Nothing that an auditor could use as evidence" },
            ],
            accept: ["happened"],
            why: "Completion rates are easy to collect and show that training happened, not that it worked. The system's records are the evidence that it took place.",
          },
        ],
      },
      {
        id: "report",
        kind: "select",
        display: "list",
        pick: 3,
        prompt: "Choose the three things that belong in the report to senior managers.",
        points: 3,
        hint: "Managers need something they can act on. A report about a program is not a report about named people.",
        explanation:
          "A useful report shows trends over time, differences between departments, and what will be done next. It does not name individuals. Click figures are given with the difficulty of each email beside them, never on their own.",
        items: [
          { id: "names", text: "The names of the people who clicked", correct: false, why: "A managers' report does not name individuals. Phishing exercises should not be punitive." },
          { id: "trend", text: "How the reporting rate has moved over time", correct: true, why: "A useful report shows trends over time, and the reporting rate is one that should rise." },
          { id: "league", text: "A ranking of the ten members of staff with the worst results", correct: false, why: "Ranking named people calls them out for their response, which stops people reporting their own mistakes." },
          { id: "dept", text: "The differences between departments", correct: true, why: "Differences between departments show where targeted training is needed." },
          { id: "clickonly", text: "The October click rate alone, as the measure of risk", correct: false, why: "Click and reporting rates alone do not give a complete picture, and a click rate means little without the email's difficulty." },
          { id: "next", text: "What will be done next", correct: true, why: "Managers need the results in a form they can act on, including the next steps." },
        ],
      },
    ],
    solution: [
      "Divide by the number sent. February: 60 / 500 = 12% clicked and 75 / 500 = 15% reported. October: 90 / 500 = 18% clicked and 200 / 500 = 40% reported. Finance in October: 20 / 50 = 40% clicked.",
      "The October email was harder, so the higher click rate does not show that training failed. The reporting rate rose from 15% to 40%, which is the better sign.",
      "Finance needs targeted training on payment fraud. The operator who always clicks needs private, supportive corrective coaching. Full completion of the yearly module shows only that the training took place.",
      "The report to senior managers shows the trend over time, the differences between departments and what happens next. It names nobody.",
    ],
    lessonIds: ["les-5-6-awareness"],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-50r1", "nist-tn-2276"],
    status: "authored",
  },
];
