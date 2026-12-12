import type { Pbq } from "@/lib/pbq/schema";

const TREATMENT_OPTIONS = [
  { id: "transfer", label: "Transferring" },
  { id: "accept", label: "Accepting" },
  { id: "mitigate", label: "Mitigating" },
  { id: "avoid", label: "Avoiding" },
];

/** Domain 5 PBQs: risk management (objective 5.2). All organizations and figures are invented. */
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
];
