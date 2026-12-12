/**
 * The Day 46 lab's data: three arithmetic problems and a four-line risk register for a fictional company.
 * Every figure is invented for the exercise. Kept apart from the component so the unit tests can check
 * that the numbers teach what the lesson says they teach.
 */
import type { Appetite, Level, Risk, Treatment, TreatmentOption } from "./exposure";

export interface MathProblem {
  id: string;
  text: string;
  assetValue: number;
  exposureFactor: number;
  /** The event is expected once every this many years (a fraction means several times a year). */
  everyYears: number;
}

export const MATH_PROBLEMS: MathProblem[] = [
  {
    id: "server",
    text: "A file server and its contents are valued at $40,000. A fire in the server room would destroy a quarter of that value. The insurer's figures suggest such a fire once every 20 years.",
    assetValue: 40_000,
    exposureFactor: 0.25,
    everyYears: 20,
  },
  {
    id: "takeover",
    text: "A staff mailbox takeover puts $8,000 at stake in investigation, clean-up and lost time, and each takeover costs all of it. There have been three a year for the last few years.",
    assetValue: 8_000,
    exposureFactor: 1,
    everyYears: 1 / 3,
  },
  {
    id: "database",
    text: "The customer database is valued at $600,000. A breach is estimated to cost 30% of that. The company expects one breach every 4 years.",
    assetValue: 600_000,
    exposureFactor: 0.3,
    everyYears: 4,
  },
];

export interface RegisterRisk extends Risk {
  id: string;
  title: string;
  description: string;
  category: string;
  owner: string;
  likelihood: Level;
  impact: Level;
  currentMitigations: string;
  options: (TreatmentOption & { label: string; note: string })[];
  /** Shown once a choice is made: why the best option is the best. */
  lesson: string;
}

export const APPETITE: Appetite = { maxAle: 20_000, maxSingleLoss: 250_000 };

export const REGISTER: RegisterRisk[] = [
  {
    id: "R-01",
    title: "Flood at the riverside warehouse",
    description: "The main warehouse stands beside a river. A serious flood would ruin half of the stock and equipment inside.",
    category: "Environmental",
    owner: "Operations director",
    likelihood: 1,
    impact: 5,
    currentMitigations: "Stock stored on pallets; flood alerts from the river authority",
    assetValue: 2_000_000,
    exposureFactor: 0.5,
    aro: 0.02,
    options: [
      { treatment: "accept", annualCost: 0, label: "Accept", note: "Do nothing more. Record the decision and review it yearly." },
      { treatment: "mitigate", annualCost: 30_000, exposureFactor: 0.3, label: "Mitigate", note: "Flood barriers and raised racking for $30,000 a year. A flood would then ruin 30% of the contents instead of 50%." },
      { treatment: "transfer", annualCost: 24_000, retainedPerIncident: 50_000, label: "Transfer", note: "Flood insurance for $24,000 a year. The company pays the first $50,000 of any claim." },
      { treatment: "avoid", annualCost: 140_000, label: "Avoid", note: "Close the riverside warehouse and rent one inland, at $140,000 a year more." },
    ],
    lesson:
      "The expected loss is only $20,000 a year, but a flood would cost $1,000,000 in one go, four times what the company can absorb. Insurance costs more than the average loss it replaces, and it is still the right choice: it turns a rare loss the company could not survive into a known yearly cost. Rare, severe risks are the classic case for transfer.",
  },
  {
    id: "R-02",
    title: "Trade show microsite defaced or offline",
    description: "A small marketing site advertises the company's trade show stands. If it is defaced or goes down, restoring it and the missed enquiries cost about $3,000.",
    category: "Technical",
    owner: "Marketing manager",
    likelihood: 3,
    impact: 1,
    currentMitigations: "Hosting provider's standard patching; weekly backup",
    assetValue: 3_000,
    exposureFactor: 1,
    aro: 0.5,
    options: [
      { treatment: "accept", annualCost: 0, label: "Accept", note: "Do nothing more. Record the decision and review it yearly." },
      { treatment: "mitigate", annualCost: 6_000, aro: 0.1, label: "Mitigate", note: "A managed web application firewall for $6,000 a year, cutting incidents from one every two years to one every ten." },
      { treatment: "transfer", annualCost: 2_000, retainedPerIncident: 500, label: "Transfer", note: "Add the site to the cyber insurance policy for $2,000 a year. The company pays the first $500 of any claim." },
      { treatment: "avoid", annualCost: 10_000, label: "Avoid", note: "Take the microsite down for good and lose about $10,000 a year of enquiries." },
    ],
    lesson:
      "The risk is already inside the appetite at $1,500 a year, and every treatment costs more than the loss it would prevent. Accepting is a real decision, not neglect: the owner signs it off, it stays in the register, and it is reviewed in case the site becomes more important.",
  },
  {
    id: "R-03",
    title: "Laptops lost or stolen",
    description: "Field staff lose about six laptops a year. Each loss costs $1,000 for the hardware and $1,500 to deal with the customer data that was on it.",
    category: "Technical",
    owner: "IT manager",
    likelihood: 5,
    impact: 2,
    currentMitigations: "Sign-in password; asset tags",
    assetValue: 2_500,
    exposureFactor: 1,
    aro: 6,
    options: [
      { treatment: "accept", annualCost: 0, label: "Accept", note: "Do nothing more. Record the decision and review it yearly." },
      { treatment: "mitigate", annualCost: 3_000, exposureFactor: 0.4, label: "Mitigate", note: "Full-disk encryption and remote wipe for $3,000 a year. A lost laptop then costs only its hardware: $1,000, or 40% of the value." },
      { treatment: "transfer", annualCost: 7_000, retainedPerIncident: 500, label: "Transfer", note: "Insure the laptops and the data handling costs for $7,000 a year. The company pays the first $500 of each claim." },
      { treatment: "avoid", annualCost: 60_000, label: "Avoid", note: "Stop issuing laptops. Field staff return to the office to enter data, costing about $60,000 a year in lost time." },
    ],
    lesson:
      "Accepting is allowed here, because $15,000 a year is inside the appetite, but it is not the cheapest choice. The control costs $3,000 and removes $9,000 of expected loss. Frequent, modest losses with a cheap control available are the classic case for mitigation. The $6,000 that remains is the residual risk.",
  },
  {
    id: "R-04",
    title: "Card numbers kept in a spreadsheet",
    description:
      "The sales team types customers' card numbers into a shared spreadsheet when taking phone orders. A breach would cost about $400,000. The company's contract with its payment provider forbids storing card numbers outside the provider's systems.",
    category: "Compliance",
    owner: "Finance director",
    likelihood: 2,
    impact: 5,
    currentMitigations: "Spreadsheet on a restricted file share",
    assetValue: 400_000,
    exposureFactor: 1,
    aro: 0.1,
    nonCompliant: true,
    options: [
      { treatment: "accept", annualCost: 0, label: "Accept", note: "Do nothing more. Record the decision and review it yearly." },
      { treatment: "mitigate", annualCost: 18_000, aro: 0.04, label: "Mitigate", note: "Encrypt the spreadsheet, restrict it further and monitor access for $18,000 a year, cutting the chance of a breach from one in 10 years to one in 25." },
      { treatment: "transfer", annualCost: 12_000, retainedPerIncident: 25_000, label: "Transfer", note: "Cyber insurance for $12,000 a year. The company pays the first $25,000 of any claim." },
      { treatment: "avoid", annualCost: 5_000, label: "Avoid", note: "Stop storing card numbers. Phone orders are paid through the provider's own payment page, which costs $5,000 a year." },
    ],
    lesson:
      "Controls and insurance both leave the company in breach of its contract, and no figure in a spreadsheet fixes that. The activity that creates the risk is not needed: the provider's payment page does the same job. When the risky activity can simply stop, at low cost, avoiding beats every other treatment. Legal and regulatory duties usually cannot be accepted or insured away.",
  },
];

export const TREATMENT_LABEL: Record<Treatment, string> = { accept: "Accept", mitigate: "Mitigate", transfer: "Transfer", avoid: "Avoid" };
