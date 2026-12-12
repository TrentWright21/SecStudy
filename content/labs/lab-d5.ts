/**
 * Domain 5 labs (Governance, Risk and Compliance), objectives 5.1 to 5.6.
 *
 * Each lab runs the simulation from its lesson. The task ids here are the ids
 * the simulation reports under (see lib/labs/schema.ts).
 */
import type { Lab } from "@/lib/labs/schema";

export const LABS_D5: Lab[] = [
  {
    id: "lab-5-001",
    examVersion: "SY0-801",
    title: "Audit a library of security documents",
    summary: "Sort statements into policy, standard, procedure or guideline, match questions to policies and needs to guidance documents, then review a document register for control problems.",
    scenario:
      "Harborview Dental (fictional) is preparing for an audit, and the auditor has asked to see how the practice governs security. That means its documents. You start by showing you can tell the four levels apart from a single sentence of each, then which policy answers eight everyday questions, and which outside document or plan fits eight needs. The last part is the practice's own register of twelve security documents. It is December 2026 and every document is due for review every twelve months. Each row shows what the document supports, who owns it, who approved it, when it was last reviewed and whether it is worded as 'must' or 'should'.",
    objective: "Tell policies, standards, procedures and guidelines apart, match common security policies and external guidance to a need, and check that governance documents are owned, approved, reviewed and placed correctly in the hierarchy.",
    objectiveIds: ["5.1"],
    lessonId: "les-5-1-governance",
    component: "GovernanceHierarchySorter",
    difficulty: "intermediate",
    estimatedMinutes: 14,
    tasks: [
      {
        id: "document-types",
        title: "Policy, standard, procedure or guideline?",
        criterion: "Sort each of the eight sentences under the kind of document it comes from.",
        hint: "Listen to the wording. Does it state what management requires without saying how, set a specific and measurable requirement, give numbered steps for one task, or offer advice with words such as 'consider' and 'should'?",
        solution:
          "Read the verb and the level of detail. A policy states management's intent for the whole organization and says nothing about how: information must be protected, systems are for business use. A standard is compulsory and specific enough to audit against: a minimum length, a named algorithm and key size. A procedure is a sequence of steps for one task, and a detailed, system-specific one is often called a runbook. A guideline is advice that leaves room for judgement, and its words give it away: consider, should, a good way to.",
      },
      {
        id: "policy-match",
        title: "Match the question to the policy",
        criterion: "Sort each of the eight questions under the policy that answers it.",
        hint: "Ask what the question is really about: what staff may do with company systems, their own devices, what is left on a desk, how information is labelled and how long it is kept, how media is destroyed, how outsiders report flaws, personal data, or who is given access.",
        solution:
          "Name the subject of each question. What staff may do with the organization's systems is acceptable use. The conditions for a personal phone are bring your own device. Papers and passwords left in view are clean desk. Labels, handling rules and how long records are kept are data classification and retention. What happens to drives before they leave is data disposal. How an outside researcher reports a flaw, and whether they are safe doing so, is vulnerability disclosure. What personal information is collected and shared is privacy. Who grants access and how often it is reviewed is access control.",
      },
      {
        id: "guidance-documents",
        title: "Choose the guidance document or plan",
        criterion: "Sort each of the eight needs under benchmark, advisory, implementation guide, reference architecture, RFC, runbook, business continuity plan or disaster recovery plan.",
        hint: "Ask who wrote it and what it is for: recommended settings for one product, a timely warning, how to meet a requirement on particular equipment, a template design, a protocol specification, steps for one fault, keeping the business running, or restoring the systems.",
        solution:
          "Match the need to the document's purpose. A benchmark is a consensus list of secure settings for a specific product that a scanner can score against. An advisory is a timely notice about a threat or vulnerability with action to take. An implementation guide turns a requirement into settings for a particular product. A reference architecture is a proven template design to adapt. An RFC specifies how an internet protocol works. A runbook holds the steps for one operational task or fault. The business continuity plan keeps essential processes running through a disruption, and the disaster recovery plan, which supports it, restores the information systems.",
      },
      {
        id: "register-review",
        title: "Review the document register",
        criterion: "Select every row of the register with a document control problem, without selecting rows that are in order, then check your review.",
        hint: "Check five things on every row: is there an owner, was it approved at the right level for its type, was it reviewed in the last twelve months, does it support a document of a higher level, and does its wording match its type? Policies and standards say 'must'; guidelines say 'should'.",
        solution:
          "Seven documents have a problem. The access control policy was approved by a team lead, and a policy needs executive approval. The password standard was last reviewed in September 2023, far more than twelve months ago. The encryption standard is worded 'should', which makes a compulsory document optional. The server baseline standard supports no policy, so nothing gives it authority. The ransomware runbook has no owner. The remote working guideline is worded 'must', which is a rule dressed as advice. The laptop rebuild procedure rests on that guideline, and a guideline cannot give a compulsory procedure its authority. The other five are in order, including the two policies last reviewed early in 2026, which are still inside twelve months.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-12r1", "cis-benchmarks", "nist-sp800-34r1"],
    status: "authored",
  },
  {
    id: "lab-5-002",
    examVersion: "SY0-801",
    title: "Calculate risk exposure and choose a treatment",
    summary: "Work out SLE, ARO and ALE for three problems, choose a treatment for each of four risks against the board's appetite, then name eight treatments and eight risk terms.",
    scenario:
      "The board of Pinecrest Timber (fictional) has set a risk appetite: no single risk may carry an expected loss above $20,000 a year, the company will not absorb a single loss above $250,000 itself, and it will not knowingly stay in breach of a law, regulation or contract. You begin with the arithmetic on three problems: a server room fire, mailbox takeovers and a database breach. Then the risk register, with four risks: a flood at the riverside warehouse, a small marketing site, lost laptops and card numbers kept in a spreadsheet. Each has a description, an owner, current mitigations, a qualitative score and the quantitative figures, and four priced options. The simulation compares every option with the appetite.",
    objective: "Calculate single loss expectancy, annualized rate of occurrence and annualized loss expectancy, and choose between accepting, mitigating, transferring and avoiding a risk in the light of the organization's risk appetite.",
    objectiveIds: ["5.2"],
    lessonId: "les-5-2-risk-management",
    component: "RiskTreatmentLab",
    difficulty: "advanced",
    estimatedMinutes: 15,
    tasks: [
      {
        id: "risk-arithmetic",
        title: "Work out SLE, ARO and ALE",
        criterion: "Enter SLE, ARO and ALE for each of the three problems and check each one. A problem is graded the first time you check it, one point for each figure.",
        hint: "Write the three formulas down first: SLE is the asset value times the exposure factor, ARO is how many times a year the event is expected, and ALE is SLE times ARO. An event expected once every so many years has an ARO below one. Convert a percentage to a decimal before multiplying.",
        solution:
          "Apply the same three steps each time. The server: $40,000 times 0.25 gives an SLE of $10,000; once every 20 years is an ARO of 1 divided by 20, or 0.05; the ALE is $10,000 times 0.05, or $500 a year. The mailbox takeovers: each one costs all $8,000, so the exposure factor is 1 and the SLE is $8,000; three a year is an ARO of 3; the ALE is $24,000 a year. The database: $600,000 times 0.3 gives $180,000; one breach every 4 years is 0.25; the ALE is $45,000 a year. The two usual slips are giving the number of years as the ARO, and forgetting that an event that happens several times a year has an ARO above one.",
      },
      {
        id: "risk-treatments",
        title: "Choose a treatment for each risk",
        criterion: "Choose the best treatment for each of the four risks: the cheapest option that stays inside the appetite. Your first choice for a risk is the one that counts.",
        hint: "Test each option against all three limits in the appetite, not only the yearly figure: the expected loss, the largest single loss, and whether the company would still be in breach of a duty. Among the options that pass, compare what each costs in all, treatment plus the loss that remains.",
        solution:
          "Each risk is the classic case for one treatment. The flood: the expected loss is only $20,000 a year, but one flood would cost $1,000,000, four times what the company can absorb, so it is transferred with insurance. Rare and severe is what insurance is for. The marketing site: $1,500 a year is already inside the appetite and every treatment costs more than it saves, so it is accepted, signed off by its owner and reviewed. The laptops: accepting $15,000 a year is allowed, but a $3,000 control removes $9,000 of expected loss, so it is mitigated; the $6,000 left is the residual risk. The card numbers: controls and insurance both leave the company in breach of its contract, and the provider's payment page does the same job for $5,000 a year, so the activity is stopped and the risk avoided.",
        passPct: 75,
      },
      {
        id: "treatment-names",
        title: "Name the treatment",
        criterion: "Sort each of the eight scenarios under accept, mitigate, transfer or avoid.",
        hint: "Ask what happens to the risk. Is it left as it is with a recorded decision, made less likely or less damaging, shared with another party who bears the cost, or removed by not doing the risky thing at all?",
        solution:
          "Sort by what happens to the risk. Accepting is a documented decision to live with a risk that is inside the appetite, including when the fix would cost more than the loss. Mitigating applies a control that reduces likelihood or impact, such as multifactor authentication or segmentation, and leaves some risk behind. Transferring shares the financial consequences through insurance or a contract, though accountability and reputation stay where they were. Avoiding removes the source: not launching the feature, or retiring the server that cannot be patched.",
      },
      {
        id: "risk-terms",
        title: "Name the risk term",
        criterion: "Sort each of the eight descriptions under the risk term it describes.",
        hint: "Several terms come in pairs that are easy to swap. Ask whether the description uses words or numbers, whether it is about before or after treatment, and whether it names a document, a person, a study or a fraction.",
        solution:
          "Pair each description with its definition. Low, medium and high ratings are qualitative analysis; money and frequency are quantitative analysis. What is left after treatment is residual risk. The fraction of an asset's value lost in one occurrence is the exposure factor. The amount of risk the organization is willing to take, set by senior management, is the risk appetite. The table recording every risk with its response, owner and status is the risk register. The study of which processes are critical and what their loss costs over time is the business impact analysis. The person accountable for deciding what is done about a risk is the risk owner.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-30r1", "nist-ir-8286r1", "nist-ir-8286ar1"],
    status: "authored",
  },
  {
    id: "lab-5-003",
    examVersion: "SY0-801",
    title: "Review a vendor registry against the third-party policy",
    summary: "Choose the request a buyer sends, match situations to agreement types, order the life of a vendor relationship and find the vendors that break the third-party policy.",
    scenario:
      "Copperline Freight (fictional) depends on eleven vendors, from its cloud host and payroll bureau to the firm that supplies its stationery. It is December 2026, and you have been asked to bring the third-party program into shape. The first three parts cover the paperwork of buying: which request to send at which stage, which agreement fits which situation, and the order in which a vendor relationship should run. The last part is the vendor registry. The policy says critical vendors are assessed every 12 months and important ones every 24, a vendor holding confidential data needs a current independent attestation, that vendor and any critical vendor needs a right-to-audit clause, confidential data stays in the home country, and repeated service level misses are escalated.",
    objective: "Explain vendor selection and assessment, tell agreement types apart (SLA, SLO, MOU, MOA, NDA, MSA, SOW), and monitor third parties against policy through the life of the relationship.",
    objectiveIds: ["5.3"],
    lessonId: "les-5-3-third-party",
    component: "ThirdPartyRiskLab",
    difficulty: "intermediate",
    estimatedMinutes: 14,
    tasks: [
      {
        id: "request-types",
        title: "Choose the request to send",
        criterion: "Sort each of the six buying situations under RFI, RFQ, RFP or EOI.",
        hint: "Ask how much the buyer already knows. Is it still finding out what exists, drawing up a shortlist of who is interested and able, asking for a price on a fixed requirement, or asking for a complete solution to be judged on more than price?",
        solution:
          "Sort by how settled the requirement is. A request for information gathers input before any requirements are written, with no commitment to buy. An expression of interest is the first stage of a two-stage purchase and produces a shortlist. A request for quotation is used when the buyer knows exactly what it wants and only the price is in question. A request for proposal asks for a complete solution and is evaluated on approach, experience and price together.",
      },
      {
        id: "agreement-types",
        title: "Match the situation to the agreement",
        criterion: "Sort each of the nine situations under SLA, SLO, MOU, MOA, NDA, MSA or SOW.",
        hint: "Three pairs cause most mistakes. A target with a consequence written into a contract, or only a target? An intention to work together, or specific responsibilities including who pays? The standing legal terms for all work, or the details of one job?",
        solution:
          "Work through the pairs. A service-level agreement is a commitment about the level of service with a consequence when it is missed, such as a credit or a penalty; a service-level objective is a measured target with no contractual consequence. A memorandum of understanding records an intention to cooperate with no money involved; a memorandum of agreement records specific responsibilities, usually including the financial ones. A master service agreement holds the legal and business terms once for all future work; a statement of work describes one job under it: scope, deliverables, dates and price. A non-disclosure agreement is signed before anything sensitive is shared.",
      },
      {
        id: "vendor-lifecycle",
        title: "Order the vendor life cycle",
        criterion: "Put all seven stages of a vendor relationship in order from first to last, then check the order.",
        hint: "Two rules fix most of the order. You cannot ask for bids before you know what you need, and anything you want from the vendor has to be assessed and written into the contract before signing, because your leverage ends there.",
        solution:
          "The order follows the buyer's leverage. First define the need and ask the market what exists, then issue the formal request and evaluate the responses. Carry out due diligence on the preferred vendor, and check for conflicts of interest, before committing. Then sign the agreements with the security requirements and the right to audit in them, because a requirement that is not in the contract does not bind the vendor. Add the vendor to the registry with an owner and a tier and grant only the access it needs. Monitor service levels, attestations and incidents for the whole relationship. Finally offboard: revoke access, recover or destroy data and close the entry.",
        passPct: 70,
      },
      {
        id: "registry-review",
        title: "Review the vendor registry",
        criterion: "Select every vendor in the registry that breaks the third-party policy, without selecting vendors that comply, then check your review.",
        hint: "Take the policy one rule at a time and run it down the whole registry, instead of reading each row against every rule. Note the vendor's tier and the data it holds first, because most rules apply only to some vendors.",
        solution:
          "Seven vendors break the policy. The payroll bureau is critical and was last assessed in February 2025, more than 12 months ago. The email marketing service holds confidential data and its attestation ran out in June 2026. The managed IT provider is critical and has no right-to-audit clause. The internet provider missed its service level in four of the last six months. The backup provider holds confidential data abroad. The card payment provider is critical and has never been assessed. The HR records service holds confidential data with no attestation and no right to audit. The four that comply include a low-tier stationery supplier with nothing to assess, an important vendor assessed 21 months ago, which is inside its 24, and a web designer that holds no confidential data.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-161r1", "nist-glossary-sla", "nist-glossary-mou-moa", "gsa-rfp-rfi-rfq"],
    status: "authored",
  },
  {
    id: "lab-5-004",
    examVersion: "SY0-801",
    title: "Triage a queue of privacy requests",
    summary: "Decide what the privacy team does first with each of eight data subject requests, then name six consequences of non-compliance and eight compliance terms.",
    scenario:
      "Lakeside Outfitters (fictional) sells outdoor clothing online to customers in Europe, so the GDPR applies. Eight requests are waiting in the privacy team's queue, and each must be answered within one month of the day it arrived. Some ask for deletion, one for a correction, one objects to marketing, one withdraws consent and one asks for a record not to be used while it is checked. For each request the simulation shows who sent it, whether Lakeside is the controller or a processor for that data, and what, if anything, has to be kept. One comes from an address that is not on any account, one concerns a loyalty scheme Lakeside runs for a partner, and one comes from a former employee who is suing the company.",
    objective: "Handle data subject requests correctly as a controller or a processor, including the limits on the right to erasure, and recognize the consequences of non-compliance and common compliance terms.",
    objectiveIds: ["5.4"],
    lessonId: "les-5-4-compliance-privacy",
    component: "PrivacyRequestTriage",
    difficulty: "advanced",
    estimatedMinutes: 12,
    tasks: [
      {
        id: "privacy-triage",
        title: "Decide the first step for each request",
        criterion: "Choose what the privacy team should do first for each of the eight requests.",
        hint: "Ask three questions in order before granting anything. Is Lakeside the one who decides about this data? Is the request really from the person the data is about? Does a law or a legal dispute require any of it to be kept? Only then look at what was asked for.",
        solution:
          "Take the checks in order. Role first: for the partner's loyalty scheme Lakeside is a processor, so the request goes to the controller at once. Identity next: a deletion request from an address on no account is not acted on until identity is confirmed. Then what must be kept: where tax law requires invoices to be kept, or counsel has issued a legal hold, the team keeps what must be kept, erases the rest where it can and explains why. With those settled, grant the right asked for. Wrong data is corrected and the recipients told. An objection to direct marketing is absolute, so that processing stops while the purchase records stay. A subscriber who withdraws the only consent is erased. A record whose accuracy is disputed is restricted: stored but not used until the question is settled.",
      },
      {
        id: "compliance-consequences",
        title: "Name the consequence of non-compliance",
        criterion: "Sort each of the six outcomes under reputational damage, financial, legal, contractual, sanctions or loss of license.",
        hint: "Ask who imposes the consequence and in what form: customers walking away, a sum of money, a court, the other party to a contract, an authority that bars or restricts, or a regulator that withdraws permission to operate.",
        solution:
          "Sort by who acts and how. A fine is the financial consequence. Customers losing trust is reputational damage, which often costs more than the fine and cannot be insured. Lawsuits and prosecutions are legal consequences and can reach individuals. A customer ending an agreement and claiming damages over broken security terms is contractual. Being barred from a market by an authority is a sanction. A regulator withdrawing a firm's authorization is loss of license, which ends a regulated business.",
      },
      {
        id: "compliance-terms",
        title: "Name the compliance term",
        criterion: "Sort each of the eight descriptions under opt-in, opt-out, legal hold, legal order, retention requirement, attestation, acknowledgement or AML/CTF.",
        hint: "Watch the pairs. Does processing start only when the person agrees, or continue until they object? Is information being preserved for a dispute, or demanded by a court? Is someone formally stating that requirements were met, or confirming they have read a policy?",
        solution:
          "Separate the pairs. Opt-in means nothing happens until the person actively agrees; opt-out means processing happens until the person says no. A legal hold preserves information that may be relevant to litigation and overrides normal deletion; a legal order, such as a subpoena, compels the organization to act. An attestation is a formal signed statement that requirements were met; an acknowledgement records that a person received and understood a policy. A retention requirement sets the minimum time records are kept. Anti-money laundering and counter-terrorist financing rules require identity checks, monitoring and reporting of suspicious transactions.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "gdpr-art-12", "gdpr-art-16-19", "gdpr-art-21", "gdpr-art-28", "gdpr-art-83"],
    status: "authored",
  },
  {
    id: "lab-5-005",
    examVersion: "SY0-801",
    title: "Describe one intrusion with three attack models",
    summary: "Map an intrusion to the Cyber Kill Chain, MITRE ATT&CK tactics and the Diamond Model, classify nine kinds of security test, then test a control by sampling and judge the result.",
    scenario:
      "Northgate Robotics (fictional). On 30 October an alert fires: 4 GB has been uploaded from the finance file server to an address on the internet. The investigators work backwards from the alert and find, one piece at a time, the command channel, a remote access tool, a phishing email with a spreadsheet, a stolen support account and the research that came before it all. You describe the same intrusion three ways, with the Kill Chain, with ATT&CK tactics and on the corners of the Diamond Model; a pivoting panel, which is not graded, shows how one known element leads to others. The last two parts turn to assurance: the kinds of security test, and an audit at Riverbend Water (fictional) that tests by sampling whether leavers' accounts are disabled within one day.",
    objective: "Use the Cyber Kill Chain, MITRE ATT&CK and the Diamond Model to describe an attack, tell types of penetration test and reconnaissance apart, and judge a control from an audit sample.",
    objectiveIds: ["5.5"],
    lessonId: "les-5-5-audits-pentests",
    component: "IntrusionModelsLab",
    difficulty: "advanced",
    estimatedMinutes: 18,
    tasks: [
      {
        id: "kill-chain",
        title: "Map the findings to the Kill Chain",
        criterion: "Choose the Kill Chain step for each of the eight findings, which appear in the order the investigators found them.",
        hint: "The findings arrive backwards, so place each one by what the attacker was doing, not by when it was found. Everything the attacker does after gaining hands-on control, however varied, falls in the final step.",
        solution:
          "Put the events back in the attacker's order. Researching the finance staff is reconnaissance. Registering the domain and building the spreadsheet with its macro is weaponization, which happens out of the defender's sight. The email arriving is delivery. The clerk enabling the macro is exploitation. Saving the tool and creating the scheduled task is installation. The laptop's regular connection out is command and control. Signing in to the file server with the stolen account and uploading the 4 GB are both actions on objectives, the last step, which has no separate place for moving between systems. Being detected only at the upload means every earlier step had already succeeded.",
      },
      {
        id: "attack-tactics",
        title: "Name the ATT&CK tactic",
        criterion: "Choose the ATT&CK tactic for each of the eight events.",
        hint: "A tactic is what the adversary is trying to achieve at that moment. For each event finish the sentence 'the attacker is trying to...': get in, run code, stay in, steal passwords, look around, move to another system, control the foothold, or take data out.",
        solution:
          "Name the goal behind each event. The phishing email is Initial Access. The macro running is Execution. The scheduled task that restarts the tool is Persistence. Reading passwords from memory is Credential Access. Listing shares and servers is Discovery. Signing in to the file server with the stolen account is Lateral Movement. The regular connection to the attacker's server is Command and Control. The upload is Exfiltration; had the files been encrypted or destroyed instead, it would be Impact. Four of these tactics sit inside the single Kill Chain step of actions on objectives, which is why ATT&CK is the more detailed language.",
      },
      {
        id: "diamond-corners",
        title: "Sort the facts onto the Diamond Model",
        criterion: "Sort each of the eight facts under adversary, capability, infrastructure or victim.",
        hint: "Ask whether the fact is about who is behind it, a tool or technique they used, a communication structure such as a domain, address or server, or the person, organization or machine it was used against.",
        solution:
          "Place each fact on its corner. The adversary is whoever is responsible: the group that profits from stolen bank details, and whoever registered the look-alike domains. Capabilities are tools and techniques: the spreadsheet with the macro, the remote access tool and its scheduled task. Infrastructure is the communication structure used to deliver a capability: the email domain and the server the laptop reports to. Victims are the targets: the clerk and her laptop, and the finance file server. The corners are connected, which is what makes pivoting from a known server or tool to unknown victims possible.",
      },
      {
        id: "test-types",
        title: "Classify the security test",
        criterion: "Sort each of the nine descriptions under the term that describes it.",
        hint: "Three questions cover all nine. How much were the testers told beforehand? Which side is being exercised: attackers, defenders, or both together? And does the research touch the target's systems or not?",
        solution:
          "Sort on three axes. Knowledge given to the testers: everything in a known environment test, nothing but the name in an unknown environment test, and something in between, such as one ordinary account, in a partially known one. Side: offensive testing emulates an adversary, defensive testing exercises the people who detect and contain, and integrated testing has both sides working together so that each attack improves the defence. Reconnaissance: passive gathers information without touching the target, and active sends traffic to it, such as a port scan. Following staff through a controlled door is physical testing.",
      },
      {
        id: "control-sample",
        title: "Find the deviations in the audit sample",
        criterion: "Select every sampled leaver record that deviates from the control, without selecting records that meet it, then check your review.",
        hint: "The control says one day. Read the days column against that limit and nothing else: the size of the delay does not change whether it counts, and an account with no disabled date has not met the control at all.",
        solution:
          "Three of the twenty sampled records deviate. One account was disabled nine days after the leaving date, one was disabled after two days, and one is still active. Records disabled on the day or one day later meet the control. A deviation is counted whatever its size, so two days counts exactly as nine does, and the auditor records the cause separately. The account that was never disabled is the most serious, and the auditor will ask whether it has been used since the person left.",
      },
      {
        id: "sample-verdicts",
        title: "Judge what each sample shows",
        criterion: "Decide for each of the three sample results whether it supports relying on the control.",
        hint: "Turn each result into a rate by dividing the deviations by the sample size, then compare it with the rate the auditor said she could tolerate before testing began.",
        solution:
          "Compare each deviation rate with the tolerable rate of 5%. Three deviations in 20 is 15%, so the sample does not support relying on the control: the auditor reports that it is not operating effectively and looks for the cause. One in 60 is 1.7%, below the tolerable rate, so the sample supports reliance, although the cause of the one deviation is still followed up. Two in 25 is 8%, above the tolerable rate. The tolerable rate is set before testing so that the result cannot shape the standard it is judged by.",
        passPct: 66,
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "lockheed-cyber-kill-chain", "mitre-attack-enterprise-tactics", "diamond-model-2013", "nist-sp800-115", "pcaob-as2315"],
    status: "authored",
  },
  {
    id: "lab-5-006",
    examVersion: "SY0-801",
    title: "Read phishing simulation results for a managers' report",
    summary: "Name training delivery methods, decide which statements three phishing simulations support, choose the next training for six people from their risk scores, then match situations to training topics.",
    scenario:
      "Pinecrest Timber (fictional) sent three simulated phishing emails this year to all 135 staff, in March, June and September, and every employee completed the yearly awareness module. Each email was rated for how hard it is to detect: the first two least difficult, the third very difficult. You are drafting the report for the managers and have five statements someone has proposed for it. The results by department are in front of you. Then six people: the company gives each a simple risk score from their last four simulations, their refresher status and whether their role is high-exposure, and uses it to decide who needs help, not to punish. Two shorter parts cover how training is delivered and which topic covers a situation.",
    objective: "Interpret phishing simulation results fairly, use behaviour risk scoring to choose between onboarding, ongoing, targeted and corrective training, and recognize delivery methods and common awareness topics.",
    objectiveIds: ["5.6"],
    lessonId: "les-5-6-awareness",
    component: "AwarenessProgramLab",
    difficulty: "intermediate",
    estimatedMinutes: 14,
    tasks: [
      {
        id: "delivery-methods",
        title: "Name the delivery method",
        criterion: "Sort each of the six situations under LMS, self-service portal, one-to-one or one-to-many.",
        hint: "Ask who is in the room and who keeps the record: a system that assigns and tracks, a person finding guidance for themselves, one trainer with one learner, or one presenter with many.",
        solution:
          "Sort by how the training reaches people. A learning management system assigns modules, records completion and scores, sends reminders and produces the lists of who is overdue. A self-service portal lets someone find the guidance and the form for themselves when they need it. One-to-one is a trainer with a single learner, the costliest method, kept for roles or situations that justify it, including private corrective coaching. One-to-many is one presenter and many learners, such as a live briefing for all staff.",
      },
      {
        id: "report-claims",
        title: "Decide which statements the results support",
        criterion: "Decide for each of the five statements whether the simulation results support it.",
        hint: "Before comparing two campaigns, check that the emails were rated equally hard to detect. Then ask what each number measures: clicking, reporting and completing a module are three different things.",
        solution:
          "Three statements hold and two do not. Between March and June, two emails of the same difficulty, clicks fell from 19% to 13% and reports rose from 14% to 30%: supported. Sales had the highest click rate on both of those emails, which is a pattern on comparable emails and a good reason for targeted training: supported. Reporting rose in every department in every campaign: supported. The claim that training has stopped working is not supported: clicks did rise to 20% in September, but that email was rated very difficult, so it cannot be compared with June, and reporting rose again to 40%. The claim that full completion has dealt with the risk is not supported: completion measures attendance, not behaviour, and 27 people still clicked in September.",
      },
      {
        id: "training-needs",
        title: "Choose the next training for each person",
        criterion: "Choose initial, ongoing, targeted or corrective training for each of the six people.",
        hint: "Read the role as well as the score. Ask whether the person has had any training yet, whether their record shows a repeated mistake or a single one, and whether attackers have a particular reason to aim at their job.",
        solution:
          "Match the training to the reason for it. A new starter has no record to score and gets initial training before or as soon as she has access. Three clicks in four simulations is a repeated mistake and calls for corrective training: private, specific and supportive. An IT administrator and the assistant who arranges payments have ordinary or clean records, but their roles are what attackers aim at, so they get targeted training on the attacks their jobs attract. A clean record with four reports, and a single click with an overdue refresher, both stay on the ongoing program; one click is not a pattern, and the overdue refresher is simply completed.",
      },
      {
        id: "training-topics",
        title: "Match the situation to the training topic",
        criterion: "Sort each of the nine situations under the most specific training topic that covers it.",
        hint: "Several topics overlap, so pick the narrowest one that fits. A payment request that seems to come from a known source has its own topic, as do personal devices, working away from the office, and what people reveal in public.",
        solution:
          "Choose the most specific topic. A request to change a supplier's bank details is business email compromise. A caller posing as the help desk is social engineering. Reused passwords kept in a note are password and credential management. Free cables and a found USB stick are removable media and cables. A badge photo and a server move posted online are operational security. A stranger tailgating unchallenged is situational awareness. Public Wi-Fi, a visible screen and family use of the work laptop are remote work. A personal phone with no lock and no updates is BYOD. Pasting customer records into a public AI chatbot is an emerging security topic.",
      },
    ],
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-50r1", "nist-tn-2276", "fbi-bec"],
    status: "authored",
  },
];
