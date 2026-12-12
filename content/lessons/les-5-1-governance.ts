import type { Lesson } from "@/lib/content/schemas";

export const LES_5_1_GOVERNANCE: Lesson = {
  id: "les-5-1-governance",
  examVersion: "SY0-801",
  objectiveIds: ["5.1"],
  subtopicIds: ["5.1.a", "5.1.b", "5.1.c"],
  title: "Governance documents: policies, standards, procedures and guidelines",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "Domain 5 is about how security is managed: who decides, what is written down, and how anyone knows it is being done. It starts with the documents. " +
    "Objective 5.1 lists three groups: guidelines and standards (benchmarks, advisories, implementation guides, reference architecture, baselines, password, physical security and encryption standards, and RFCs), procedures and plans (SOPs, runbooks, business continuity and disaster recovery plans), and ten named policies. You have met most of these in passing over the last six weeks. Today puts them in order.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think about food safety in a restaurant chain.\n\n" +
      "- Head office says: *customers must never be served unsafe food.* That is a **policy**: a short statement of what management requires, with no detail about how.\n" +
      "- A document says: *cooked chicken must reach 75 degrees, and fridges must be at 5 degrees or below.* That is a **standard**: specific, measurable and compulsory. An inspector can check it.\n" +
      "- A laminated card by the fridge says: *1. Read the thermometer at opening. 2. Write the reading on the sheet. 3. If above 5, call the manager.* That is a **procedure**: the steps for one task.\n" +
      "- A poster says: *it is a good idea to prepare salads before handling raw meat.* That is a **guideline**: advice that leaves room for judgement.\n\n" +
      "Each level answers a different question. Policy: what do we require, and why? Standard: what exactly counts as meeting it? Procedure: how do I do it? Guideline: what would help? When the levels are mixed up, things go wrong in predictable ways. A policy stuffed with settings has to be re-approved by executives every time a setting changes. A standard written as advice cannot be enforced. A procedure with no policy behind it has no authority.",
  },
  technical: [
    {
      heading: "The hierarchy: policy, standard, procedure, guideline",
      body:
        "NIST's introduction to information security (SP 800-12) describes policy as statements, rules or assertions that specify the correct or expected behaviour, and separates it from the documents beneath it:\n\n" +
        "- **Policy**: management's requirements and direction. Short, stable, written in plain language, and approved by senior management. It says what and why, not how.\n" +
        "- **Standard**: 'Standards are normally compulsory within an organization.' A standard gives the specific, measurable requirement that satisfies a policy: a minimum password length, an approved algorithm, a required lock grade.\n" +
        "- **Procedure**: 'Procedures describe how to implement applicable security policies, standards, and guidelines.' Step by step, for a particular task.\n" +
        "- **Guideline**: 'Guidelines assist users, systems personnel, and others in effectively securing their systems.' Recommended, not required.\n\n" +
        "The wording is the quickest clue. Policies and standards say *must* and *shall*. Guidelines say *should* and *consider*. Procedures are numbered steps.\n\n" +
        "SP 800-12 also sorts policy into three types, which is useful when a question describes a policy without naming it:\n\n" +
        "- **Program policy**: sets up the security programme itself. It gives the purpose, scope, responsibilities and compliance arrangements, and is issued by a senior official. The objective's **information security policy** is this one.\n" +
        "- **Issue-specific policy**: management's position on one topic. NIST's examples are internet access, email privacy, bring your own device and social media. Most of the objective's named policies are of this type.\n" +
        "- **System-specific policy**: the rules for one particular system: who may do what on it, and how it is configured.\n\n" +
        "Documents only work if they are controlled: each has an owner, an approval, a version and a review date. NIST says issue-specific policies must be reviewed regularly. It also makes a point worth remembering: technology helps to enforce policy, but no system can force users to follow every procedure, so management has to do its part.",
      deepDive:
        "The words are used loosely in real organizations, and the exam knows it. A document titled 'Password Policy' usually contains standard-level detail, and 'baseline' can mean a minimum set of controls or a recorded configuration. When a question gives you a sentence and asks what kind of document it belongs in, ignore the title and look at the content: a statement of intent is policy, a measurable requirement is a standard, a sequence of steps is a procedure, and advice is a guideline. NIST adds a caution: an organization's own standards are not the same thing as formal national or international standards, although they often adopt them.",
    },
    {
      heading: "Guidelines and standards from outside",
      body:
        "Most organizations do not write their technical requirements from nothing. They adopt and adapt published material, and the objective lists the kinds.\n\n" +
        "- **Benchmarks**: consensus recommendations for configuring a specific product securely, such as the CIS Benchmarks (Day 37). A scanner can score a system against one.\n" +
        "- **Baselines**: NIST's glossary gives two senses. A control baseline is a predefined set of controls for a group of systems or an impact level, used as a starting point and then tailored. A configuration baseline is the formally approved state of a system at a point in time: the secure baseline from Day 32. Either way, it is the agreed minimum that everything is measured against.\n" +
        "- **Implementation guides**: detailed instructions for deploying a product or meeting a requirement in practice. NIST's checklist programme notes that the same kind of document goes by many names: lockdown guide, hardening guide, security guide, secure configuration, STIG (security technical implementation guide), baseline or benchmark. NIST's advice applies to all of them: test on non-production systems before applying one.\n" +
        "- **Reference architecture**: a template design for a type of solution, showing the components and how they fit together. The zero trust architecture from Day 26 is an example. You adapt a reference architecture to your environment; you do not configure anything directly from it.\n" +
        "- **Advisories**: timely notices about a specific threat or vulnerability with recommended action, from vendors, national agencies or sharing groups. These were the external advisories of Day 41.\n" +
        "- **Request for comments (RFC)**: the document series in which internet protocols are specified. TLS 1.3 is RFC 8446, for example. The name is historical, and not every RFC is a standard: each has a status, such as Internet Standard, Proposed Standard, Informational, Experimental or Historic.\n" +
        "- **Password standards**: the measurable rules for passwords. Current guidance is NIST SP 800-63B from Day 39: length over complexity, a blocklist of known-bad passwords, no routine expiry.\n" +
        "- **Encryption standards**: which algorithms, key sizes and modules are approved. AES is published as FIPS 197 (Day 7). An internal encryption standard typically says where encryption is required and which approved algorithms and key lengths to use.\n" +
        "- **Physical security standards**: the measurable rules for premises: lock and door grades, who may enter which zone, visitor escort, camera coverage and how long footage is kept.",
      deepDive:
        "External documents have no force inside an organization until something internal adopts them. A benchmark becomes mandatory when the organization's server standard says 'all servers must meet the level 1 profile of the relevant benchmark, with these documented exceptions'. That sentence also shows the usual pattern: adopt the published document, then record the deviations your environment needs, with reasons. An auditor will ask to see both.",
    },
    {
      heading: "Procedures and plans",
      body:
        "- **Standard operating procedure (SOP)**: the approved, repeatable way to carry out a routine task: creating an account for a new starter, issuing a badge, handling a visitor. An SOP makes the result independent of who is on shift, and gives an auditor something to compare practice against.\n" +
        "- **Runbook**: a detailed, usually system-specific set of steps for an operational task or a known fault: restoring a particular database, renewing a certificate, failing over a service. Runbooks are written to be followed under pressure, and well-defined ones can be automated (Day 40).\n" +
        "- **Business continuity plan (BCP)**: how the organization keeps its essential business processes going during and after a disruption. NIST SP 800-34 describes it as focused on sustaining mission and business processes. It covers people, premises, suppliers and communications as well as IT.\n" +
        "- **Disaster recovery plan (DRP)**: how information systems are restored after a major disruption, typically by moving operations to an alternate site. SP 800-34 describes it as information-system focused, and says a DRP may support a BCP by recovering the systems the business processes depend on.\n\n" +
        "You met continuity and recovery as activities on Day 30. Here they are documents: written, approved, tested and kept current. SP 800-34's sample policy has the recovery capability tested and the plan reviewed every year.",
      deepDive:
        "Runbook and playbook are often used interchangeably, and the exam objectives list playbooks under incident response (Day 41) and runbooks here. A workable distinction: a runbook is for an operational task with a known sequence, such as a restore; a playbook is for responding to a type of event, with decisions along the way, such as ransomware. A playbook step often says 'run the restore runbook'. SP 800-34 also places the incident response plan, the crisis communications plan and the occupant emergency plan alongside the BCP and DRP: related plans, each with a narrower job.",
    },
    {
      heading: "The policies the objective names",
      body:
        "- **Information security policy**: the top-level policy. It states management's commitment, the scope, the roles and responsibilities and the consequences of non-compliance, and gives every other security document its authority.\n" +
        "- **Acceptable use policy (AUP)**: what people may and may not do with the organization's systems, networks and data: personal use, prohibited activities, monitoring. Staff usually sign it when they join. It is the directive control from Day 5 in its most familiar form.\n" +
        "- **Bring your own device (BYOD)**: the conditions under which personal devices may be used for work: which devices, what must be installed (often a management agent, Day 33), what the organization may see and wipe, and what happens when the person leaves.\n" +
        "- **Clean desk**: papers, removable media and devices are locked away, and screens locked, whenever a desk is unattended. It protects against visitors, cleaners, cameras and shoulder surfing.\n" +
        "- **Incident response**: establishes the response capability: what counts as an incident, who has authority, and the duty to report. The plan and playbooks of Days 41 and 42 sit under it.\n" +
        "- **Data classification and retention**: the labels data can carry and the handling rules for each (Day 27), and how long each kind of record must be kept before it is disposed of (Day 28). Retention has two sides: keeping records as long as law and business require, and not keeping them longer.\n" +
        "- **Access control**: the rules for granting, reviewing and removing access: least privilege, approval, periodic review, removal on leaving (Days 38 and 39).\n" +
        "- **Data disposal**: how data and media are destroyed at the end of their life, with the method matched to the classification and a record kept (sanitization, Day 35).\n" +
        "- **Vulnerability disclosure**: tells outsiders how to report a flaw they find in your systems: what testing is permitted, how to submit a report, and a commitment not to pursue good-faith researchers (Day 36).\n" +
        "- **Privacy**: what personal information the organization collects, for what purposes, who it is shared with, how long it is kept and what rights people have. There is usually an external notice for customers and an internal policy for staff who handle the data.",
      deepDive:
        "Several of these are easy to confuse in a scenario. Classification says how sensitive data is; retention says how long to keep it; disposal says how to destroy it. Acceptable use covers the organization's equipment; BYOD covers the employee's own. An incident response policy is internal; a vulnerability disclosure policy faces outwards. When two answers both seem to fit, ask whose device, which stage of the data's life, or which audience the question describes.",
    },
  ],
  visuals: [
    {
      component: "GovernanceHierarchySorter",
      caption: "Sort statements into policy, standard, procedure or guideline, match situations to policies and guidance documents, and review a document register",
      teaches: "Shows how to tell the four document levels apart from their wording, which named policy covers a situation, how benchmarks, advisories, implementation guides, reference architectures, RFCs, runbooks and continuity plans differ, and what makes a governance document valid: an owner, approval at the right level, a recent review and a place in the hierarchy.",
    },
  ],
  realWorld: {
    heading: "Example: one requirement, four documents",
    body:
      "Lakeside Outfitters (fictional) loses an unencrypted laptop holding customer orders. Nobody had done anything they were told not to do, because nothing had been written down. Management decides that will not happen again.\n\n" +
      "1. **Policy.** The board approves one new sentence in the information security policy: 'Company information held on portable devices must be protected against loss or theft of the device.' It names the IT director as accountable. The sentence will still be true in ten years.\n" +
      "2. **Standard.** The security architect writes the portable device encryption standard: full-disk encryption using an approved algorithm with a 256-bit key, keys held in the device's hardware security chip, recovery keys stored in the management system. It cites the policy sentence it supports. When the approved algorithms change, the standard changes and the policy does not.\n" +
      "3. **Baseline and implementation guide.** The platform team adds the settings to the laptop build baseline, taking the values from the published benchmark for the operating system, and writes a short implementation guide for the two laptop models that need a firmware setting changed first.\n" +
      "4. **Procedure.** The service desk gets an SOP for issuing a laptop: confirm encryption is on, confirm the recovery key has been stored, record both on the ticket. A runbook covers the day a user is locked out and needs the recovery key.\n" +
      "5. **Guideline.** The awareness team publishes advice on travelling with a laptop: keep it with you, do not leave it in a car, report a loss at once.\n\n" +
      "Six months later an auditor picks five laptops at random. She checks them against the standard, checks the service desk tickets against the SOP, and asks who approved the two documented exceptions. Every answer traces back to the one sentence the board approved.",
  },
  examFocus: [
    "Management's statement of what is required: policy. A specific, measurable, compulsory requirement: standard. Step-by-step instructions: procedure. Recommended practice: guideline.",
    "Must and shall signal policy or standard; should and consider signal a guideline.",
    "Rules for using the organization's systems: AUP. Rules for personal devices used for work: BYOD.",
    "Papers and media locked away and screens locked: clean desk policy.",
    "How outsiders report flaws they find: vulnerability disclosure policy.",
    "How long to keep records: retention. How to destroy them: data disposal.",
    "Consensus secure settings for a product: benchmark. A template design: reference architecture. A timely warning about a threat: advisory.",
    "Keeping business processes going: business continuity plan. Restoring IT systems, often at another site: disaster recovery plan.",
    "Not every RFC is a standard; each has a status.",
  ],
  confusions: [
    { a: "Policy", b: "Standard", distinction: "A policy states what management requires and why. A standard states the specific, measurable requirement that satisfies it." },
    { a: "Standard", b: "Guideline", distinction: "A standard is compulsory. A guideline is a recommendation that leaves room for judgement." },
    { a: "Procedure (SOP)", b: "Runbook", distinction: "An SOP is the approved way to do a routine task. A runbook is a detailed, usually system-specific sequence for an operational task or known fault." },
    { a: "Business continuity plan", b: "Disaster recovery plan", distinction: "The BCP keeps essential business processes running. The DRP restores the information systems, often at an alternate site, and supports the BCP." },
    { a: "Benchmark", b: "Baseline", distinction: "A benchmark is a published set of recommended settings. A baseline is the minimum or approved configuration your organization has adopted, often derived from a benchmark." },
    { a: "Acceptable use policy", b: "BYOD policy", distinction: "The AUP covers how people use the organization's systems. The BYOD policy covers personal devices used for work." },
    { a: "Data retention", b: "Data disposal", distinction: "Retention sets how long records are kept. Disposal sets how they are destroyed when that time is up." },
  ],
  terminology: [
    { term: "Policy", definition: "A statement of what management requires, approved at senior level, saying what and why but not how." },
    { term: "Standard", definition: "A compulsory, specific and measurable requirement that supports a policy." },
    { term: "Procedure", definition: "Step-by-step instructions for carrying out a task in line with policy and standards." },
    { term: "Guideline", definition: "Recommended practice that helps people comply but is not compulsory." },
    { term: "Benchmark", definition: "A published, consensus set of secure configuration recommendations for a specific product." },
    { term: "Baseline", definition: "The agreed minimum set of controls, or the formally approved configuration, that systems are measured against." },
    { term: "Reference architecture", definition: "A template design for a type of solution, showing its components and how they fit together." },
    { term: "Request for comments (RFC)", definition: "A document in the series that specifies internet protocols and practices. Each has a status; not all are standards." },
    { term: "Standard operating procedure (SOP)", definition: "The approved, repeatable way to carry out a routine task." },
    { term: "Runbook", definition: "Detailed steps for a specific operational task or known fault on a particular system." },
    { term: "Acceptable use policy (AUP)", definition: "The rules for what people may and may not do with the organization's systems and data." },
    { term: "Clean desk policy", definition: "A requirement to lock away papers and media and lock screens when a desk is unattended." },
    { term: "Vulnerability disclosure policy", definition: "A public statement of how outsiders may test for and report security flaws without legal risk." },
  ],
  memoryAids: [
    "Policy: what and why. Standard: how much. Procedure: how. Guideline: how best.",
    "Must means measure it. Should means consider it.",
    "BCP keeps the business going. DRP brings the systems back.",
    "Classify it, keep it, destroy it: classification, retention, disposal.",
    "AUP: our equipment. BYOD: your equipment.",
  ],
  checks: [
    { questionId: "q-5-1-001" },
    { questionId: "q-5-1-002" },
    { questionId: "q-5-1-003" },
    { questionId: "q-5-1-004" },
    { questionId: "q-5-1-005" },
    { questionId: "q-5-1-006" },
  ],
  summary: [
    "Policy states what management requires; standards make it measurable and compulsory; procedures give the steps; guidelines advise.",
    "External material is adopted, not obeyed directly: benchmarks, baselines, implementation guides, reference architectures, advisories, RFCs and published password, encryption and physical security standards.",
    "SOPs and runbooks describe how tasks are done; the business continuity plan keeps processes running and the disaster recovery plan restores systems.",
    "The named policies each answer one question: acceptable use, BYOD, clean desk, information security, incident response, classification and retention, access control, disposal, vulnerability disclosure and privacy.",
    "A governance document needs an owner, approval at the right level, regular review and a clear link to the policy it supports.",
  ],
  sourceIds: [
    "comptia-secplus-v8-objectives",
    "nist-sp800-12r1",
    "nist-sp800-70r5",
    "nist-glossary-baseline",
    "cis-benchmarks",
    "rfc-1796",
    "rfc-8446",
    "nist-fips-197",
    "nist-sp800-63b-4",
    "nist-sp800-34r1",
    "cisa-bod-20-01",
  ],
};
