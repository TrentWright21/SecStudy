import type { Lesson } from "@/lib/content/schemas";

export const LES_5_2_RISK_MANAGEMENT: Lesson = {
  id: "les-5-2-risk-management",
  examVersion: "SY0-801",
  objectiveIds: ["5.2"],
  subtopicIds: ["5.2.a", "5.2.b", "5.2.c"],
  title: "Risk management: assessing, recording and treating risk",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "Every control in the last 45 days costs money, time or convenience. Risk management is how an organization decides which ones are worth it. " +
    "Objective 5.2 has three parts: identifying, assessing and analysing risk (assets, owners, likelihood, impact, scoring, qualitative and quantitative methods), the risk register and the four treatments (transfer, accept, avoid, mitigate), and the business-level considerations (business impact analysis, risk appetite, residual risk, oversight, legal and regulatory duties, and the SLE, ARO and ALE calculations). This is the one lesson in the course with arithmetic in it, and the arithmetic is simple.",
  foundation: {
    heading: "The plain-English version",
    body:
      "You already manage risk. Think about owning a car.\n\n" +
      "- You know what could go wrong: theft, a crash, a breakdown, a stone chip. That is **identifying** risks.\n" +
      "- You have a rough sense of how likely each one is and how much it would hurt. That is **assessing** them.\n" +
      "- Then you decide. You buy insurance against a crash, because you could not pay for one yourself: you **transfer** the risk. You lock the car and park it under a light: you **mitigate** the risk of theft. You live with stone chips, because preventing them would cost more than they do: you **accept** that risk. You leave the car at home when the roads are iced over: you **avoid** the risk.\n\n" +
      "Nobody tries to remove every risk. It cannot be done, and long before you got close, the car would be unaffordable and undrivable. What you want is for the risk that remains to be one you have chosen.\n\n" +
      "An organization does the same thing with three differences. It writes the risks down, in a **risk register**. It gives each one a named **owner**. And senior management says in advance how much risk it is willing to carry, which is the **risk appetite**. Everything else in this lesson is detail on those ideas.",
  },
  technical: [
    {
      heading: "Identifying and assessing risk",
      body:
        "NIST's guide to risk assessment (SP 800-30) treats risk as a function of two things: the **impact** if an adverse event happens, and the **likelihood** that it happens. A risk needs both. A devastating event that cannot occur is not a risk, and neither is a certain event that does no harm.\n\n" +
        "The objective lists the pieces of an assessment:\n\n" +
        "- **Asset identification.** You cannot assess risk to something you do not know you have. NIST calls determining the assets that could be affected the first prerequisite for identifying risk. This is the inventory from Day 35, extended to people, premises, data and services.\n" +
        "- **Stakeholder ownership.** The people who own the asset or the business process take part and take responsibility. They know what its loss would mean. The security team advises; it does not own the business's risks.\n" +
        "- **Categorization.** Each risk is given a category, such as technical, operational, compliance, financial, environmental or reputational, so that related entries can be grouped and reported together.\n" +
        "- **Current mitigations.** What is already in place. Likelihood and impact are judged with existing controls taken into account, so they have to be written down.\n" +
        "- **Likelihood (probability).** How probable the event is over a stated period, usually a year.\n" +
        "- **Impact.** The size of the harm: money, downtime, safety, legal exposure, reputation.\n" +
        "- **Scoring.** Likelihood and impact are combined into a score so that risks can be ranked.\n" +
        "- **Owner.** Every risk has one accountable **risk owner**, described by NIST as 'the designated party responsible and accountable for ensuring that the risk is maintained'. The owner decides on the treatment and answers for the result.\n\n" +
        "A well-written risk reads as a scenario: *this threat* exploits *this weakness* in *this asset*, causing *this consequence*. 'Ransomware' is a topic. 'A phishing email leads to ransomware encrypting the patient records server, closing the practice for a week' is a risk someone can score and own.",
      deepDive:
        "Two more terms are useful. **Inherent risk** is the risk before management does anything about it. **Residual risk** is what remains after the treatment has been applied. A register normally records the current assessment, with existing controls, and then the residual assessment expected once the chosen response is in place. An assessment is also bounded in time: SP 800-30 says risk assessments are not one-time activities, because threats, systems and controls all change.",
    },
    {
      heading: "Qualitative and quantitative analysis, and the risk math",
      body:
        "**Qualitative analysis** uses descriptive levels. A common form is a five-by-five matrix: likelihood from 1 (rare) to 5 (almost certain), impact from 1 (negligible) to 5 (severe), multiplied to give a score from 1 to 25, which is read against bands such as low, medium, high and critical. It is quick, needs no financial data, and is easy to explain. Its weaknesses, according to SP 800-30, are that the small range of values makes it hard to rank risks, and that different assessors can reach different results unless each level is clearly defined.\n\n" +
        "**Quantitative analysis** uses numbers that mean something outside the assessment, usually money and frequency. SP 800-30 says it best supports cost-benefit decisions. Its weaknesses are the effort involved and the danger that precise-looking figures hide subjective estimates. Many organizations use a mixture, which NIST calls semi-quantitative: numbered scales or bins whose values only have meaning inside the assessment.\n\n" +
        "The exam's quantitative method has three terms:\n\n" +
        "- **Single loss expectancy (SLE)**: the loss from one occurrence. SLE = asset value × exposure factor, where the **exposure factor** is the fraction of the asset's value lost in one occurrence (0.25 for a quarter, 1 for all of it).\n" +
        "- **Annualized rate of occurrence (ARO)**: how many times a year the event is expected. Once every ten years is 0.1. Four times a year is 4.\n" +
        "- **Annualized loss expectancy (ALE)**: the loss expected per year. ALE = SLE × ARO.\n\n" +
        "Example: a server room is valued at $200,000. A fire would destroy 40% of it, and one is expected every 20 years.\n\n" +
        "1. SLE = $200,000 × 0.4 = $80,000.\n" +
        "2. ARO = 1 ÷ 20 = 0.05.\n" +
        "3. ALE = $80,000 × 0.05 = $4,000 a year.\n\n" +
        "ALE lets you price a control. If a suppression system costing $1,500 a year would cut the damage from 40% to 10%, the new ALE is $200,000 × 0.1 × 0.05 = $1,000. The control removes $3,000 a year of expected loss for $1,500, so it is worth buying. If it cost $5,000 a year, it would not be.",
      deepDive:
        "ALE is an average, and averages hide things. A flood that costs $1,000,000 once in 50 years and a nuisance that costs $2,000 ten times a year both have an ALE of $20,000, but only one of them can close the company. That is why impact is looked at on its own as well as inside the score, and why a qualitative matrix and a quantitative figure are often shown side by side. The inputs are also estimates. An ARO of 0.05 is somebody's judgement, and the result is no more reliable than that judgement.",
    },
    {
      heading: "The risk register and the four treatments",
      body:
        "A **risk register** is, in the words NIST quotes, 'a repository of risk information including the data understood about risks over time'. NIST's example has these columns: an ID, a priority, the risk description, the risk category, the current assessment (likelihood, impact and the resulting exposure rating), the response type, the response cost, the response description, the risk owner and a status.\n\n" +
        "The objective names two things a register is for:\n\n" +
        "- **Communication.** The register is how risk is reported: upwards to management in summary, across to the owners who must act, and to auditors who ask what was decided and by whom.\n" +
        "- **Reviews.** Entries are reviewed on a schedule and whenever something changes: a new system, a new threat, an incident, a control that turns out not to work. A register that is never reviewed describes an organization that no longer exists.\n\n" +
        "For each risk the owner chooses a response. The objective lists four:\n\n" +
        "- **Mitigating**: applying controls that make the event less likely or less damaging. Most of this course has been about mitigation. Some risk always remains.\n" +
        "- **Transferring**: sharing the consequences with another party, usually through insurance or a contract. NIST adds a caution: some financial consequences can be transferred, but others, such as the loss of customer trust, often cannot. Accountability stays with you as well.\n" +
        "- **Avoiding**: making sure the risk does not occur, by not starting or by stopping the activity that creates it. It is often the best answer when nothing else reduces the risk to an acceptable level at a sensible cost, but the opportunity given up is a cost too.\n" +
        "- **Accepting**: deciding to take no further action beyond monitoring, because the risk is within what the organization is willing to carry. Acceptance is a decision made by someone with the authority to make it, recorded in the register, and reviewed. Ignoring a risk is not accepting it.\n\n" +
        "Treatments are often combined: mitigate a risk down, insure against what is left, and accept the remainder.",
      deepDive:
        "The quickest way to tell the treatments apart in a question is to ask what changed. If a control was added, it is mitigation. If someone else now pays when the event happens, it is transfer. If the activity itself has stopped, it is avoidance. If nothing changed except that a decision was written down and signed, it is acceptance. Outsourcing is a common trap: handing a service to a supplier transfers some financial liability if the contract says so, but the organization still answers to its customers and regulators.",
    },
    {
      heading: "Business-level considerations",
      body:
        "- **Business impact analysis (BIA).** You met the BIA on Day 30 as the source of recovery targets. It identifies the critical business processes, what they depend on, and what their loss would cost over time. In risk management it supplies the impact side of the assessment: NIST notes that a BIA records the criticality and sensitivity of assets and can inform how much risk is tolerable for each.\n" +
        "- **Risk appetite.** NIST defines it as 'the amount and type of risk that an organization is willing to take in meeting its objectives', and says it is established by the most senior leadership. Risk tolerance is a related term: NIST describes it as the readiness to bear the risk that remains after responding to it, and in practice it is usually written as specific limits for one area, set within the appetite. Appetite comes first, and every treatment decision is measured against it.\n" +
        "- **Residual risk.** The risk that remains after treatment. It must sit inside the appetite, and the owner formally accepts it. If it does not, more treatment is needed or the activity should be reconsidered.\n" +
        "- **Stakeholder involvement.** Risk is assessed with the people who run the business processes, along with finance, legal, HR and IT. They hold the facts about impact, and they have to live with the treatment.\n" +
        "- **Management oversight.** Senior management sets the appetite, reviews the register, approves acceptances above an agreed level and checks that responses are carried out. Without oversight a register is a list.\n" +
        "- **Regulatory and legal.** Laws, regulations and contracts set a floor. A legal duty generally cannot be accepted away or covered by insurance, and fines, penalties and claims are part of the impact of a risk. Legal counsel is involved when the obligations are unclear.\n" +
        "- **SLE, ARO and ALE.** The three figures from the previous section are listed here in the objective because they are what turns a technical finding into a business case.",
      deepDive:
        "A risk assessment and a business impact analysis are easy to confuse because both talk about impact. The risk assessment starts from what could go wrong and asks how likely and how bad. The BIA starts from the business process and asks what its loss would cost per hour or per day, whatever the cause. The BIA's answers feed the impact ratings in the risk assessment, and the recovery targets (Day 30) in the continuity plan.",
    },
  ],
  visuals: [
    {
      component: "RiskTreatmentLab",
      caption: "Calculate SLE, ARO and ALE, choose a treatment for each risk in a register, and sort scenarios by treatment and by term",
      teaches: "Shows how to turn asset value, exposure factor and frequency into a yearly expected loss, how each treatment changes the cost and the risk that remains, why a rare severe risk is insured and a contract breach is avoided, and how appetite decides which options are allowed.",
    },
  ],
  realWorld: {
    heading: "Example: one risk, from identification to review",
    body:
      "Harborview Dental (fictional) holds a risk workshop with the two partners, the practice manager and its IT provider.\n\n" +
      "1. **Identify.** The asset is the patient records system, owned by the practice manager. The scenario: a phishing email leads to ransomware that encrypts the records server and closes the practice. Category: technical. Current mitigations: antivirus and a nightly backup to a drive that stays connected to the server.\n" +
      "2. **Assess, qualitatively.** Likelihood 3 of 5, impact 5 of 5: a score of 15, rated high.\n" +
      "3. **Assess, quantitatively.** The records system and a week of lost appointments are valued at $150,000. An attack would cost 80% of that, so the SLE is $120,000. The IT provider estimates one such attack every five years, an ARO of 0.2. The ALE is $120,000 × 0.2 = $24,000 a year.\n" +
      "4. **Compare with the appetite.** The partners have said they will not carry any single risk above $10,000 a year. This one is well outside it, so accepting is not an option.\n" +
      "5. **Treat.** For $6,000 a year the provider can add multifactor authentication, email filtering and a tested offline backup. The estimate becomes one attack in twenty years (ARO 0.05) costing 30% of the value (SLE $45,000): an ALE of $2,250. The control removes $21,750 of expected loss for $6,000. The partners also buy cyber insurance for the cost of a recovery they could not fund themselves. They mitigate, transfer part of what is left, and accept the remainder.\n" +
      "6. **Record.** The register entry now shows the response, its cost, the owner, the residual risk of $2,250 a year and a status of 'in progress'. Both partners sign the acceptance of the residual risk.\n" +
      "7. **Review.** Twelve months later the practice opens a second branch. The asset has changed, so the entry is reassessed instead of being waved through.\n\n" +
      "Nothing here needed a specialist. It needed the right people in the room, an agreed appetite, and the discipline to write the decision down.",
  },
  examFocus: [
    "SLE = asset value × exposure factor. ALE = SLE × ARO.",
    "Once every ten years is an ARO of 0.1. Four times a year is an ARO of 4.",
    "A control is worth its cost when it reduces the ALE by more than it costs per year.",
    "Insurance, or a contract that moves liability: transfer. A new control: mitigate. Stopping the activity: avoid. A documented decision to live with it: accept.",
    "Low, medium and high ratings: qualitative. Money and frequency: quantitative.",
    "The risk left after treatment: residual risk. The amount of risk leadership is willing to take: risk appetite.",
    "The record of each risk with its owner, rating, response and status: risk register.",
    "Identifies critical processes and what losing them would cost: business impact analysis.",
    "A legal or regulatory duty limits what can be accepted.",
  ],
  confusions: [
    { a: "Qualitative analysis", b: "Quantitative analysis", distinction: "Qualitative rates risks in descriptive levels such as low, medium and high. Quantitative uses measured numbers such as money and yearly frequency." },
    { a: "SLE", b: "ALE", distinction: "SLE is the loss from one occurrence. ALE is the loss expected per year: SLE multiplied by how many times a year the event happens." },
    { a: "Inherent risk", b: "Residual risk", distinction: "Inherent risk is the risk before anything is done about it. Residual risk is what remains after the treatment." },
    { a: "Risk appetite", b: "Residual risk", distinction: "Appetite is how much risk leadership has decided it is willing to carry. Residual risk is how much is actually left; it has to fit inside the appetite." },
    { a: "Transfer", b: "Avoid", distinction: "With transfer the activity continues and another party bears some of the cost. With avoidance the activity stops, so the risk no longer exists." },
    { a: "Accept", b: "Ignore", distinction: "Acceptance is a recorded decision by someone with authority, for a risk inside the appetite, and it is reviewed. Ignoring a risk is none of those." },
    { a: "Risk assessment", b: "Business impact analysis", distinction: "A risk assessment asks what could go wrong, how likely and how bad. A BIA asks what losing each business process would cost, whatever the cause." },
  ],
  terminology: [
    { term: "Risk", definition: "The combination of the likelihood of an adverse event and the impact if it happens." },
    { term: "Likelihood", definition: "How probable an event is over a stated period, taking existing controls into account." },
    { term: "Impact", definition: "The size of the harm if the event happens: money, downtime, safety, legal exposure or reputation." },
    { term: "Risk register", definition: "The record of each identified risk with its description, category, assessment, response, owner and status." },
    { term: "Risk owner", definition: "The person accountable for a risk: for deciding its treatment and keeping it under review." },
    { term: "Qualitative risk analysis", definition: "Rating risks with descriptive levels, often on a likelihood-by-impact matrix." },
    { term: "Quantitative risk analysis", definition: "Measuring risk in numbers with real-world meaning, usually money and frequency." },
    { term: "Exposure factor (EF)", definition: "The fraction of an asset's value lost in a single occurrence, from 0 to 1." },
    { term: "Single loss expectancy (SLE)", definition: "The loss from one occurrence: asset value × exposure factor." },
    { term: "Annualized rate of occurrence (ARO)", definition: "How many times a year an event is expected to happen." },
    { term: "Annualized loss expectancy (ALE)", definition: "The loss expected per year: SLE × ARO." },
    { term: "Risk appetite", definition: "The amount and type of risk an organization is willing to take in meeting its objectives, set by senior leadership." },
    { term: "Residual risk", definition: "The risk that remains after a treatment has been applied." },
    { term: "Business impact analysis (BIA)", definition: "Analysis that identifies critical processes and what their loss would cost over time." },
  ],
  memoryAids: [
    "SLE is one hit. ALE is a year of hits.",
    "Once in N years means an ARO of 1 ÷ N.",
    "Four ways to treat a risk: stop it (avoid), share it (transfer), shrink it (mitigate), or sign for it (accept).",
    "Appetite is decided before. Residual is what is left after.",
  ],
  checks: [
    { questionId: "q-5-2-001" },
    { questionId: "q-5-2-002" },
    { questionId: "q-5-2-003" },
    { questionId: "q-5-2-004" },
    { questionId: "q-5-2-005" },
    { questionId: "q-5-2-006" },
  ],
  summary: [
    "Risk is likelihood combined with impact. An assessment starts from the assets, involves the people who own them, and records the controls already in place.",
    "Qualitative analysis rates risks in levels; quantitative analysis uses SLE (asset value × exposure factor), ARO and ALE (SLE × ARO).",
    "The risk register records each risk with its owner, assessment, response and status. It is how risk is communicated, and it is reviewed regularly.",
    "The four treatments are mitigate, transfer, avoid and accept. They are often combined, and what remains is the residual risk.",
    "Senior leadership sets the risk appetite and oversees the register. Legal and regulatory duties limit what can be accepted.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-30r1", "nist-ir-8286r1", "nist-ir-8286ar1", "nist-sp800-34r1", "boisestate-crq-terminology", "wikipedia-ale", "wikipedia-sle"],
};
