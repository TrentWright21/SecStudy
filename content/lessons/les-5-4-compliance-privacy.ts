import type { Lesson } from "@/lib/content/schemas";

export const LES_5_4_COMPLIANCE_PRIVACY: Lesson = {
  id: "les-5-4-compliance-privacy",
  examVersion: "SY0-801",
  objectiveIds: ["5.4"],
  subtopicIds: ["5.4.a", "5.4.b", "5.4.c", "5.4.d"],
  title: "Compliance and privacy: obligations, rights and legal holds",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "Security controls protect the organization. Compliance is about being able to show that it meets the rules other people have set: laws, regulations, contracts and its own policies. " +
    "Objective 5.4 has four parts: compliance training and monitoring (data handling, AML/CTF, anti-bribery, attestations, acknowledgements), the consequences of non-compliance, privacy (the right to be forgotten, opt-in and opt-out, correction, restricting and preventing processing, controller and processor, ownership), and legal compliance (legal holds, legal orders and retention requirements). The laws differ by country, and the exam does not ask you to recite any of them. It asks you to recognize the ideas.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think about driving a company van.\n\n" +
      "- There are rules from several places at once: the law (speed limits), your licence (what you may drive), the insurer's contract (who may drive it), and your employer's policy (no personal trips).\n" +
      "- You have to **know** the rules, so you were trained and you signed to say you had read the policy.\n" +
      "- You have to be able to **show** you follow them: the tachograph, the inspection certificate, the mileage log.\n" +
      "- And breaking them has **consequences** of different kinds: a fine, a court case, a voided insurance policy, a lost licence, and a reputation as the firm whose vans are dangerous.\n\n" +
      "Compliance in security works the same way. Training and acknowledgements show that people know the rules. Monitoring and attestations show that the rules are followed. The consequences come in the same handful of types.\n\n" +
      "Privacy adds one idea. Information about a person never becomes entirely yours, even when it is in your database. The person keeps rights over it: to see it corrected, to have it deleted, to stop you using it. You hold it on conditions, and the law says what they are.",
  },
  technical: [
    {
      heading: "Compliance training and monitoring",
      body:
        "The objective names five things an organization trains people on or collects from them.\n\n" +
        "- **Data handling.** Staff are trained on what each classification label means in practice (Day 27): who may see the data, where it may be stored, how it may be sent and how it is disposed of. Most privacy breaches are handling mistakes, such as an email to the wrong person.\n" +
        "- **AML/CTF.** Anti-money laundering and counter-terrorist financing. The international standards are set by the Financial Action Task Force, which writes the second term as CFT, countering the financing of terrorism; it is the same thing. In practice, firms that move money must identify their customers, watch for unusual transactions, report suspicious ones and keep records, and their staff are trained to do so.\n" +
        "- **Anti-bribery.** Laws against offering or giving something of value to gain an improper advantage. The United States' Foreign Corrupt Practices Act is a well-known example: it prohibits payments to foreign government officials to help obtain or retain business, and it also requires listed companies to keep accurate books and maintain internal accounting controls. Training covers gifts and hospitality, agents acting on the company's behalf, and how to report a concern.\n" +
        "- **Attestations.** A formal, signed statement that something is true or that requirements were met. A manager may attest each year that her team's access has been reviewed; an independent auditor attests to a vendor's controls in a SOC 2 report (Day 47). The signer answers for the statement.\n" +
        "- **Acknowledgements.** An individual's record that they have received, read and understood a policy or completed training. It does not prove they follow the policy, but it removes the defence of not knowing, and it is the first thing asked for when a policy is enforced.\n\n" +
        "**Monitoring** is how the organization knows the training worked: completion records, spot checks, automated controls such as data loss prevention (Day 34), reviews by an internal compliance team, and examinations by regulators and outside auditors.",
      deepDive:
        "AML and anti-bribery can look out of place in a security syllabus. They are there because security staff support them: the customer records, transaction monitoring systems and audit logs these laws rely on are systems the security team protects, and a security professional in a bank or a multinational will be expected to complete the same training as everyone else. For the exam, it is enough to recognize both as topics of compliance training.",
    },
    {
      heading: "Consequences of non-compliance",
      body:
        "The objective lists six. A single failure usually brings several at once.\n\n" +
        "- **Financial.** Fines and penalties, plus the cost of putting things right. Under the GDPR the upper tier of fines reaches 20 million euros or 4% of total worldwide annual turnover, whichever is higher, and infringing people's rights falls in that tier. The lower tier is 10 million euros or 2%.\n" +
        "- **Legal.** Lawsuits from the people affected, regulatory action and, for some offences, criminal prosecution. Legal consequences can reach individual directors and officers.\n" +
        "- **Contractual.** Security and privacy terms written into contracts are enforceable by the other party: termination, penalties, damages. A merchant that breaks its card-processing agreement can lose the ability to take card payments.\n" +
        "- **Sanctions.** A penalty or restriction imposed by an authority, such as an order to stop processing data or exclusion from bidding for public contracts. The word is also used for government restrictions on dealing with named countries, organizations and people, which is the sense you met on Day 42, where paying a ransom to a sanctioned group can itself be illegal.\n" +
        "- **Loss of license.** A regulated business or professional operates only with permission. A bank, a payment firm, a clinic or an auditor that loses its licence or authorization cannot trade.\n" +
        "- **Reputational damage.** Lost trust among customers, partners and investors. It is often the largest cost, and it cannot be insured or passed to a supplier (Day 46).",
      deepDive:
        "CompTIA lists 'sanctions' without saying which sense it means. Both are worth knowing: a sanction as a punishment for breaking a rule, and sanctions as a set of rules that are themselves a compliance obligation. In a question, read the scenario. If an authority is punishing the organization, it is the first sense; if the organization is at risk of dealing with a prohibited party, it is the second.",
    },
    {
      heading: "Privacy: the rights people keep over their data",
      body:
        "The terms in the objective come mostly from the European Union's General Data Protection Regulation (GDPR), and the examples here use its rules.\n\n" +
        "- **Controller vs. processor.** As on Day 28: the controller decides the purposes and means of processing; the processor handles the data on the controller's behalf. Requests from individuals are the controller's to answer. A processor that receives one passes it on and helps.\n" +
        "- **Ownership.** Inside an organization, a data owner is the senior person accountable for a set of data (Day 28). In privacy the word points the other way: personal data remains tied to the person it describes, who keeps rights over it. The organization is closer to a custodian with duties than an owner with a free hand.\n" +
        "- **Right to be forgotten.** The GDPR's right to erasure. A person can have their data erased without undue delay when it is no longer needed for its purpose, when they withdraw consent and no other basis remains, when they object, or when it was processed unlawfully. There are exceptions: the right does not apply where the data is needed to comply with a legal obligation or to establish, exercise or defend legal claims.\n" +
        "- **Data correction.** The right to have inaccurate personal data put right without undue delay, and incomplete data completed.\n" +
        "- **Processing restrictions.** The data is kept but not used. A person can ask for this while its accuracy is being checked, or when they need it preserved for a legal claim. Restricted data may only be stored, with narrow exceptions.\n" +
        "- **Processing prevention.** The right to object, so that a particular use stops. The controller must stop unless it shows compelling legitimate grounds, with one case where there is no balancing at all: an objection to direct marketing must always be honoured.\n" +
        "- **Opt-in or opt-out.** Under **opt-in**, nothing happens until the person actively agrees. GDPR consent works this way: the controller must be able to show consent was given, the request must be clear and separate from other matters, and withdrawing must be as easy as giving. Under **opt-out**, processing happens by default until the person says no. California's privacy law takes this approach to the sale or sharing of personal information, and requires businesses to honour a browser's global privacy control signal as a valid opt-out.\n\n" +
        "Three rules apply to every request. Confirm the requester's identity where there is reasonable doubt. Respond in time: within one month under the GDPR, extendable by two more for complex cases. And when data is corrected, erased or restricted, tell the recipients it was shared with.",
      deepDive:
        "'Processing prevention' is CompTIA's phrase, not the GDPR's. This lesson reads it as the right to object, which stops a use of the data, as distinct from restriction, which freezes the data while a question is settled, and erasure, which removes it. A useful way to keep the four apart: forget it (erasure), fix it (correction), freeze it (restriction), stop it (objection). Time limits differ by law: California gives a business 45 days to answer a request to know, delete or correct, and at most 15 business days to act on an opt-out.",
    },
    {
      heading: "Legal compliance: holds, orders and retention",
      body:
        "- **Data retention requirements.** Laws, regulations and contracts set how long certain records must be kept: tax records, payroll, medical notes, transaction logs. The retention policy (Day 45) turns these into a schedule. Retention has an upper limit too: personal data should not be kept longer than the purpose requires. A legal duty to keep a record is one of the exceptions to the right to be forgotten.\n" +
        "- **Legal hold.** 'A litigation hold is the process used to preserve documents and data that may be relevant to litigation.' The duty to preserve begins when litigation is reasonably anticipated, threatened or pending, not when a court demands it. A hold covers email, including archived and deleted items, personal devices, and data held for you by outside providers. Routine deletion of anything within the hold stops until legal counsel releases it. You met the hold during incident response on Day 41.\n" +
        "- **Legal orders.** Instructions with legal force, such as a subpoena, a court order or a search warrant. A subpoena is a written order compelling a person to testify or to produce documents or other objects, and failing to comply can be punished as contempt of court. A legal order goes to legal counsel, who checks that it is genuine and what it actually covers. The organization then provides what was asked for, no more and no less, and keeps a record.\n\n" +
        "When these pull in different directions, there is an order of precedence. A legal hold overrides the retention schedule and any deletion request. A legal requirement to keep a record overrides a request to erase it. Only when neither applies does the schedule, or the request, decide.",
      deepDive:
        "The most damaging mistake in this area is automatic. A mailbox is deleted 90 days after someone leaves because that is what the system does, and nobody told IT that the person was about to sue. Destroying evidence after the duty to preserve has arisen can lead a court to penalize the organization, whatever the merits of the case. The fix is procedural: legal counsel must be able to suspend deletion for named people and systems quickly, and IT must confirm that it has been done.",
    },
  ],
  visuals: [
    {
      component: "PrivacyRequestTriage",
      caption: "Work through a queue of privacy requests, then sort outcomes by consequence and descriptions by compliance term",
      teaches: "Shows how the organization's role, the requester's identity and any duty to keep records decide whether data is erased, corrected, restricted, no longer used, kept with an explanation, or passed to the controller, and how to tell the six consequences of non-compliance and the main compliance terms apart.",
    },
  ],
  realWorld: {
    heading: "Example: a deletion request meets a legal hold",
    body:
      "Willowcreek Analytics (fictional) deletes a leaver's mailbox after 90 days and, because employment law where it operates requires it, keeps payroll records for six years.\n\n" +
      "1. **A request arrives.** A former analyst asks for all his personal data to be erased. The privacy lead confirms his identity with a code sent to the address on file and notes the date: the reply is due within one month.\n" +
      "2. **Triage.** His staff photo on the website serves no purpose now and is removed. His mailbox will be deleted on schedule in three weeks. His payroll records must be kept for six years by law.\n" +
      "3. **Reply.** The privacy lead tells him what has been erased, what is being kept, for how long and why.\n" +
      "4. **The position changes.** Ten days later a letter from his lawyer threatens a claim over his dismissal. Litigation is now reasonably anticipated. Counsel issues a legal hold the same day: his mailbox, his HR file and his manager's messages about him must be preserved. IT suspends the scheduled deletion and confirms in writing. The hold is recorded with its date and who issued it.\n" +
      "5. **A legal order.** Months later a court orders the company to produce emails between two named people over a stated period. Counsel checks the scope, IT exports exactly those messages, and a record is kept of what was handed over.\n" +
      "6. **Release.** When the case ends, counsel releases the hold. The mailbox is deleted, and the payroll records stay until the six years are up, when they are destroyed under the disposal policy (Day 45).\n\n" +
      "At every step somebody could have deleted too much or too little. What prevented it was an order of precedence everyone understood: the hold first, then the legal retention period, then the request and the schedule.",
  },
  examFocus: [
    "Delete my data: right to be forgotten. Fix it: data correction. Keep it but do not use it: processing restriction. Stop using it: processing prevention (the right to object).",
    "Decides why and how personal data is processed: controller. Processes it on the controller's behalf: processor.",
    "Active agreement before processing: opt-in. Processing until the person says no: opt-out.",
    "Preserving information because litigation is expected: legal hold. It overrides retention schedules and deletion requests.",
    "A subpoena, court order or warrant: legal order. Involve legal counsel and provide exactly what is required.",
    "A legal duty to keep records is an exception to erasure.",
    "A signed statement that requirements were met: attestation. A person's confirmation that they read a policy: acknowledgement.",
    "Consequences of non-compliance: reputational damage, financial, legal, contractual, sanctions, loss of license.",
    "AML/CTF and anti-bribery are compliance training topics, alongside data handling.",
  ],
  confusions: [
    { a: "Right to be forgotten", b: "Processing restriction", distinction: "Erasure removes the data. Restriction keeps it in storage but stops it being used, for example while its accuracy is checked." },
    { a: "Processing restriction", b: "Processing prevention", distinction: "Restriction freezes the data as a whole for a time. Prevention, the right to object, stops one use of it, such as marketing." },
    { a: "Opt-in", b: "Opt-out", distinction: "With opt-in, nothing happens until the person agrees. With opt-out, processing happens by default until the person refuses." },
    { a: "Controller", b: "Processor", distinction: "The controller decides the purposes and means of processing and answers requests. The processor acts on the controller's instructions." },
    { a: "Legal hold", b: "Retention requirement", distinction: "A retention requirement applies to a class of records all the time. A legal hold applies to specific information for the length of a dispute and suspends its deletion." },
    { a: "Attestation", b: "Acknowledgement", distinction: "An attestation is a formal statement that requirements were met, signed by someone who answers for it. An acknowledgement confirms that a person has read and understood something." },
    { a: "Legal hold", b: "Legal order", distinction: "A hold is the organization's own instruction to preserve information. An order comes from a court or authority and compels it to act." },
  ],
  terminology: [
    { term: "Compliance", definition: "Meeting, and being able to show that you meet, the requirements of laws, regulations, contracts and policies." },
    { term: "AML/CTF", definition: "Anti-money laundering and counter-terrorist financing: rules requiring customer checks, transaction monitoring and reporting of suspicious activity." },
    { term: "Attestation", definition: "A formal, signed statement that something is true or that requirements were met." },
    { term: "Acknowledgement", definition: "A person's recorded confirmation that they received, read and understood a policy or training." },
    { term: "Data subject", definition: "The person that personal data is about." },
    { term: "Right to be forgotten", definition: "The right to have personal data erased when there is no longer a lawful reason to keep it." },
    { term: "Data correction", definition: "The right to have inaccurate personal data put right and incomplete data completed." },
    { term: "Processing restriction", definition: "Keeping personal data in storage without otherwise using it, usually while a dispute is settled." },
    { term: "Right to object", definition: "The right to have a particular use of personal data stopped; absolute for direct marketing." },
    { term: "Opt-in", definition: "A model in which processing starts only after the person actively agrees." },
    { term: "Opt-out", definition: "A model in which processing happens by default until the person refuses." },
    { term: "Legal hold", definition: "The preservation of information that may be relevant to litigation that is pending or reasonably anticipated." },
    { term: "Subpoena", definition: "A written legal order compelling a person to testify or to produce documents or other objects." },
    { term: "Retention requirement", definition: "A legal, regulatory or contractual rule on how long a kind of record must be kept." },
  ],
  memoryAids: [
    "Forget it, fix it, freeze it, stop it: erasure, correction, restriction, objection.",
    "Controller decides. Processor does.",
    "Opt-in: no until yes. Opt-out: yes until no.",
    "Hold beats law beats request: a legal hold first, then a legal retention period, then the deletion request.",
  ],
  checks: [
    { questionId: "q-5-4-001" },
    { questionId: "q-5-4-002" },
    { questionId: "q-5-4-003" },
    { questionId: "q-5-4-004" },
    { questionId: "q-5-4-005" },
    { questionId: "q-5-4-006" },
  ],
  summary: [
    "Compliance is shown through training, acknowledgements, attestations and monitoring. Data handling, AML/CTF and anti-bribery are standard training topics.",
    "Non-compliance brings financial, legal and contractual consequences, sanctions, loss of license and reputational damage, usually several together.",
    "People keep rights over their personal data: erasure, correction, restriction and objection. The controller answers requests and the processor assists.",
    "Opt-in needs active agreement before processing; opt-out allows processing until the person refuses.",
    "A legal hold overrides retention schedules and deletion requests, a legal duty to keep records overrides erasure, and legal orders go through counsel.",
  ],
  sourceIds: [
    "comptia-secplus-v8-objectives",
    "treasury-fatf",
    "doj-fcpa",
    "gdpr-art-83",
    "gdpr-art-4",
    "gdpr-art-28",
    "gdpr-art-16-19",
    "gdpr-art-21",
    "gdpr-art-7",
    "gdpr-art-12",
    "ca-oag-ccpa",
    "ndsu-litigation-hold",
    "cornell-wex-subpoena",
    "ofac-ransomware-advisory-2021",
  ],
};
