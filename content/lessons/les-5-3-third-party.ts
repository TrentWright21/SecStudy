import type { Lesson } from "@/lib/content/schemas";

export const LES_5_3_THIRD_PARTY: Lesson = {
  id: "les-5-3-third-party",
  examVersion: "SY0-801",
  objectiveIds: ["5.3"],
  subtopicIds: ["5.3.a", "5.3.b", "5.3.c", "5.3.d"],
  title: "Third-party risk: choosing, contracting and monitoring vendors",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "On Day 15 an attacker reached Copperline Freight through the small IT firm that managed its servers. Every organization depends on vendors like that one, and each of them is a way in. " +
    "Objective 5.3 covers how that risk is managed: selecting a vendor (RFI, RFQ, RFP, expression of interest, due diligence, conflict of interest), the agreement types (SLA, SLO, MOU, MOA, NDA, MSA, SOW), monitoring the vendor afterwards (right to audit, service levels, the vendor registry, assessments, attestations, penetration testing), and the limitations and rules of engagement that shape all of it. Much of this lesson is vocabulary, and the exam tests it by describing a situation and asking for the name.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Imagine hiring a builder to extend your house.\n\n" +
      "- First you ask around to find out what is possible and who does this kind of work. Then you ask three builders for a detailed proposal and a price.\n" +
      "- Before choosing, you check the favourite: references, insurance, whether the firm is about to go bust. You also do not give the job to your brother-in-law without telling anyone.\n" +
      "- You sign a contract that says what will be built, by when and for how much, and what happens if it is late.\n" +
      "- While the work goes on, you visit the site. You do not take the builder's word for it that the foundations are deep enough.\n" +
      "- When it is finished, you get your keys back.\n\n" +
      "Managing a vendor has the same five stages: explore the market, select, contract, monitor, and end the relationship cleanly. The risk is also the same. You have handed part of your house to someone else, and if the builder leaves the back door unlocked, it is still your house that gets burgled. **You can outsource the work. You cannot outsource the responsibility.**",
  },
  technical: [
    {
      heading: "Selecting a vendor",
      body:
        "Buyers use a small family of documents, each for a different stage.\n\n" +
        "- **Request for information (RFI)**: used when the buyer is gathering information before any formal solicitation. It is not yet a contract opportunity, and nobody is bidding.\n" +
        "- **Expression of interest (EOI)**: used as the first step of a two-stage purchase. It asks who is interested and checks capability, experience and capacity, so the buyer can draw up a shortlist. An EOI does not award any work; the shortlisted suppliers are invited to the next stage.\n" +
        "- **Request for quotation (RFQ)**: used when the buyer knows exactly what it needs and wants pricing. Requirements are clearly defined, and selection is often on price and basic qualifications.\n" +
        "- **Request for proposal (RFP)**: used when the buyer wants a complete solution. Suppliers submit a detailed proposal, and it is evaluated on several factors, such as technical capability, experience and price, not on price alone. Security requirements belong in the RFP, because what is not asked for at this stage is hard to add later.\n\n" +
        "Two checks surround the choice:\n\n" +
        "- **Due diligence**: investigating the vendor before committing. The NIST Cybersecurity Framework says planning and due diligence are performed before entering a formal supplier relationship, and that critical suppliers are assessed prior to acquisition. Typical checks are the vendor's security practices and certifications, its financial health, its incident history, where it stores data, and which of its own suppliers it relies on.\n" +
        "- **Conflict of interest**: a situation in which someone involved in the decision, or the vendor itself, has a competing interest that could bias the outcome. Examples are a buyer who owns shares in a bidder, a relative working for the vendor, or a firm asked to audit a system it built. Conflicts are declared, and the person steps back from the decision.",
      deepDive:
        "A quick way to separate the four requests: an RFI asks 'what exists?', an EOI asks 'who wants this and could do it?', an RFQ asks 'how much for exactly this?', and an RFP asks 'how would you solve this, and for how much?'. The definitions of RFI, RFQ and RFP used here come from the US General Services Administration and the EOI from an Australian state government's procurement guidance; other organizations use the terms slightly differently, but the exam's distinctions follow this pattern.",
    },
    {
      heading: "The agreements",
      body:
        "- **Non-disclosure agreement (NDA)**: sets out the information the signatories agree not to release or divulge. It is usually the first document signed, before the buyer shows a vendor anything sensitive.\n" +
        "- **Master service agreement (MSA)**: one contract that holds most of the legal and business terms for the whole relationship: liability, confidentiality, payment terms, dispute handling. It is negotiated once.\n" +
        "- **Statement of work (SOW)**: details one piece of work under the master agreement: the work, deliverables, locations, timelines and pricing. Each new job needs only a new SOW.\n" +
        "- **Service-level agreement (SLA)**: NIST describes it as a commitment between a service provider and its customers that addresses specific aspects of the service, such as the expected level of performance and the requirements for reporting, resolution and termination. An SLA has consequences attached, typically service credits or a right to terminate.\n" +
        "- **Service-level objective (SLO)**: a target value for a measured level of service, such as 99.9% availability in a month. An SLA contains one or more objectives and adds what happens when they are missed. Google's site reliability engineers give a simple test: if there is no explicit consequence for missing it, you are almost certainly looking at an SLO.\n" +
        "- **Memorandum of understanding (MOU)**: a statement of intent between organizations to work together. The definition NIST cites says it documents a mutual understanding that does not contain an expectation of payment.\n" +
        "- **Memorandum of agreement (MOA)**: goes further. It documents an agreement under which the parties actually deliver support to each other, and NIST notes it is most often used to set out financial responsibilities and obligations.\n\n" +
        "Whether an MOU or MOA is legally enforceable depends on what it says, not on its title. One university's contract guide puts it this way: an MOU may or may not be a binding contract, and if it contains definite terms such as an exchange of money, it will be treated as one.",
      deepDive:
        "A typical vendor relationship uses several of these in sequence: NDA first, then an MSA, then a SOW for each project, with an SLA attached to any ongoing service. For the exam, match the clue to the document. Confidentiality before talks: NDA. Umbrella legal terms: MSA. One project's scope, deliverables and dates: SOW. Measurable service promise with penalties: SLA. A target with no penalty: SLO. Intent to cooperate, no money: MOU. Specific responsibilities and who pays: MOA.",
    },
    {
      heading: "Monitoring the vendor",
      body:
        "Signing the contract is the start of vendor risk management. The NIST framework says the risks posed by a supplier are monitored over the course of the relationship. The objective lists the means:\n\n" +
        "- **Vendor registry**: the list of every vendor with what it provides, what data and access it has, how critical it is, and who inside the organization owns the relationship. NIST's wording is that suppliers are known and prioritized by criticality. A vendor that is not in the registry is not being managed.\n" +
        "- **Vendor assessment**: a review of the vendor's security, before the contract and at intervals afterwards: questionnaires, evidence requests, interviews or site visits. How deep and how often depends on the vendor's criticality.\n" +
        "- **Compliance attestation**: independent evidence that the vendor meets a standard, such as an audit report or a certificate. The usual example is a SOC 2 report. A Type 1 report covers whether controls were suitably designed at a point in time; a Type 2 report also covers whether they operated effectively over a period, so it gives more assurance. An attestation covers a stated scope and period: check both.\n" +
        "- **Right to audit**: a contract clause that lets the customer, or an auditor it appoints, inspect the vendor's controls and records. Without it the customer sees only what the vendor chooses to share.\n" +
        "- **Service-level monitoring**: measuring what the vendor actually delivers against the SLA, using your own measurements as well as the vendor's reports, and claiming the remedies when it falls short.\n" +
        "- **Penetration testing**: testing the vendor's service for weaknesses, either by reviewing the vendor's own independent test reports or, with permission, by testing it yourself.\n\n" +
        "Monitoring also covers the end. NIST's framework includes the activities that follow the conclusion of an agreement: access is revoked, data is returned or destroyed, and the registry entry is closed.",
      deepDive:
        "Vendors have vendors. A payroll bureau runs on a cloud provider, which relies on a data centre operator. NIST's supply chain guidance says requirements should be placed in agreements and passed up the chain to sub-tier contractors, because a weakness three levels up can still expose your data. This is the same idea as the processor and subprocessor rules you met on Day 28.",
    },
    {
      heading: "Limitations and rules of engagement",
      body:
        "The objective ends with a list of factors that limit what a third-party arrangement, or the oversight of it, can achieve. CompTIA does not define them, so these are their ordinary meanings.\n\n" +
        "- **Staffing limitations**: someone has to manage and assess vendors, and a small team cannot review hundreds of them in depth. The vendor's own staffing matters too: a service that depends on two people is fragile.\n" +
        "- **Resource availability**: time, tools and budget are finite on both sides. NIST says plainly that supply chain risk management needs additional financial and human resources. This is why vendors are tiered and the effort goes to the critical ones.\n" +
        "- **Environment**: where the service runs shapes what you can see and test. In a shared, multi-tenant cloud service you cannot inspect the hardware or scan freely, because other customers share it.\n" +
        "- **Legal and regulatory factors**: your obligations follow your data to the vendor. If the law requires you to protect or report on certain data, the contract must make the vendor do what you need in order to comply.\n" +
        "- **Geography and jurisdiction**: data held in another country is subject to that country's laws, and a dispute may have to be pursued in its courts. Where data may be stored is a contract term.\n" +
        "- **Financial and return on investment**: outsourcing is chosen because it costs less or does more than doing the work in-house. Assurance has a cost too, and the return has to justify it.\n" +
        "- **Vendor lock-in**: dependence on one vendor's proprietary formats, interfaces or skills, which makes leaving slow and expensive. It weakens your negotiating position and turns the vendor's problems into yours. Exit terms and data export in a standard format are agreed at the start.\n" +
        "- **Assurance mechanisms**: the ways you gain confidence in a vendor that you cannot inspect fully: attestations, certifications, audit rights, test reports, contractual warranties.\n" +
        "- **Rules of engagement**: NIST defines them as detailed guidelines and constraints regarding the execution of security testing, established before a test starts, which give the test team authority to carry out the defined activities. Testing a vendor's systems without agreed rules of engagement is unauthorized access, even if you are a paying customer.",
      deepDive:
        "These limits are why third-party risk is managed by tier. A typical arrangement: critical vendors get a full assessment every year, a right-to-audit clause and close service-level monitoring; important vendors get a lighter review every two years and an attestation check; low-risk vendors are simply recorded. The tiering is itself a risk decision (Day 46) and should be approved, not improvised.",
    },
  ],
  visuals: [
    {
      component: "ThirdPartyRiskLab",
      caption: "Pick the right request and the right agreement for a situation, order the vendor life cycle, and review a vendor registry against a third-party policy",
      teaches: "Shows when a buyer sends an RFI, EOI, RFQ or RFP, which agreement type a described situation calls for, the order of selection, contracting, monitoring and offboarding, and how overdue assessments, expired attestations, missing audit rights, repeated service-level misses and data held abroad show up in a vendor registry.",
    },
  ],
  realWorld: {
    heading: "Example: buying a payroll service",
    body:
      "Lakeside Outfitters (fictional) decides to stop running payroll in-house.\n\n" +
      "1. **RFI.** The finance director asks six payroll providers how their services work and where data is held. Two store data only overseas and are dropped.\n" +
      "2. **NDA and RFP.** The remaining four sign a non-disclosure agreement, then receive the RFP. It includes the security requirements: encryption, multifactor authentication for administrators, breach notification within 24 hours and data held in-country.\n" +
      "3. **Conflict of interest.** The HR manager declares that her husband works for one of the bidders. She takes no part in scoring.\n" +
      "4. **Due diligence.** The preferred bidder supplies a current SOC 2 Type 2 report. The security lead reads the scope and the exceptions instead of just filing it, and asks which cloud provider the service runs on. A credit check and two customer references follow.\n" +
      "5. **Agreements.** The parties sign an MSA with a right-to-audit clause and exit terms that include export of all payroll data in a standard format. A SOW covers the migration project. An SLA promises that the service is available 99.5% of each month and that payroll runs complete on time, with service credits when either is missed.\n" +
      "6. **Registry.** The vendor is recorded as critical, holding confidential data, with the finance director as owner and a reassessment due in twelve months.\n" +
      "7. **Monitoring.** Each quarter the owner compares the provider's availability report with the company's own records. When the next year's attestation is three weeks late, the owner chases it.\n" +
      "8. **Rules of engagement.** The security lead wants to test the provider's customer portal. The provider agrees in writing to a scope, a test window and a named contact before anything is run.\n\n" +
      "Two years later the provider is bought by a larger firm that wants to move the data abroad. Because the location is a contract term and the exit terms were agreed at the start, Lakeside has a real choice.",
  },
  examFocus: [
    "Gathering information, no bids: RFI. Shortlisting on interest and capability: EOI. Price for a defined requirement: RFQ. A complete solution judged on several factors: RFP.",
    "Confidentiality before talks: NDA. Umbrella legal terms: MSA. One job's scope, deliverables and dates: SOW.",
    "A measurable service commitment with consequences: SLA. A target with no consequence attached: SLO.",
    "Intent to cooperate with no payment: MOU. Specific responsibilities, often including who pays: MOA.",
    "Checking a vendor before signing: due diligence. A decision-maker with a personal stake in a bidder: conflict of interest.",
    "The contract clause that lets you inspect a vendor's controls: right to audit.",
    "Independent evidence that a vendor meets a standard: compliance attestation. A Type 2 report covers a period; a Type 1 report covers a point in time.",
    "Dependence on one vendor that makes leaving costly: vendor lock-in.",
    "Agreed scope and constraints before testing a vendor: rules of engagement.",
    "Responsibility for the data stays with the organization that outsourced the work.",
  ],
  confusions: [
    { a: "RFP", b: "RFQ", distinction: "An RFP asks how a supplier would solve a problem and is judged on several factors. An RFQ asks only the price of a requirement that is already defined." },
    { a: "RFI", b: "EOI", distinction: "An RFI gathers information about what the market offers. An EOI asks who is interested and capable, to produce a shortlist for the next stage." },
    { a: "SLA", b: "SLO", distinction: "An SLO is a target for a measured level of service. An SLA is an agreement that contains such targets and adds consequences for missing them." },
    { a: "MOU", b: "MOA", distinction: "An MOU records an intention to work together with no expectation of payment. An MOA records specific responsibilities, usually including financial ones." },
    { a: "MSA", b: "SOW", distinction: "The MSA sets the legal and business terms for the whole relationship. A SOW describes one piece of work under it." },
    { a: "Compliance attestation", b: "Right to audit", distinction: "An attestation is an independent auditor's report that the vendor gives you. A right to audit is your contractual power to inspect for yourself." },
    { a: "Due diligence", b: "Vendor monitoring", distinction: "Due diligence happens before the contract is signed. Monitoring continues for as long as the relationship lasts." },
  ],
  terminology: [
    { term: "Request for information (RFI)", definition: "A request used to gather information from the market before any formal solicitation." },
    { term: "Request for quotation (RFQ)", definition: "A request for pricing when the requirement is already clearly defined." },
    { term: "Request for proposal (RFP)", definition: "A request for a complete solution, answered by a detailed proposal judged on several factors." },
    { term: "Expression of interest (EOI)", definition: "The first stage of a two-stage purchase, used to shortlist suppliers on interest, capability and capacity." },
    { term: "Due diligence", definition: "Investigating a vendor's security, finances and history before entering a relationship with it." },
    { term: "Conflict of interest", definition: "A competing personal or commercial interest that could bias a decision about a vendor." },
    { term: "Service-level agreement (SLA)", definition: "A commitment between provider and customer about measurable levels of service, with consequences when they are missed." },
    { term: "Service-level objective (SLO)", definition: "A target value for a measured level of service." },
    { term: "Memorandum of understanding (MOU)", definition: "A statement of intent between parties to work together, with no expectation of payment." },
    { term: "Memorandum of agreement (MOA)", definition: "A document recording specific responsibilities the parties agree to carry out, often including financial ones." },
    { term: "Non-disclosure agreement (NDA)", definition: "An agreement setting out information the signatories will not release or divulge." },
    { term: "Master service agreement (MSA)", definition: "A contract holding the legal and business terms for a whole vendor relationship." },
    { term: "Statement of work (SOW)", definition: "A document detailing the work, deliverables, timelines and pricing for one piece of work." },
    { term: "Right to audit", definition: "A contract clause allowing the customer to inspect the vendor's controls and records." },
    { term: "Vendor lock-in", definition: "Dependence on one vendor's products or formats that makes switching slow and expensive." },
  ],
  memoryAids: [
    "RFI: what exists? EOI: who is interested? RFQ: how much? RFP: how would you do it?",
    "An SLO is a goal. An SLA is a goal with a penalty.",
    "MOU: we intend to. MOA: we agree to, and here is who pays.",
    "The MSA is the rulebook. Each SOW is one job played under it.",
    "You can outsource the work, not the responsibility.",
  ],
  checks: [
    { questionId: "q-5-3-001" },
    { questionId: "q-5-3-002" },
    { questionId: "q-5-3-003" },
    { questionId: "q-5-3-004" },
    { questionId: "q-5-3-005" },
    { questionId: "q-5-3-006" },
  ],
  summary: [
    "Vendor selection uses RFIs and EOIs to explore and shortlist, RFQs and RFPs to solicit offers, due diligence before committing, and declared conflicts of interest.",
    "An NDA protects information, an MSA sets the overall terms, a SOW defines one job, an SLA commits to service levels with consequences, an SLO is the target inside it, and MOUs and MOAs record cooperation.",
    "After signing, the vendor is kept in a registry, reassessed according to its criticality, and monitored through attestations, audit rights, service-level measurement and testing.",
    "Staffing, resources, the environment, law, jurisdiction, cost and lock-in all limit what oversight can achieve, so effort is tiered by criticality.",
    "Testing a vendor needs agreed rules of engagement, and outsourcing never transfers accountability for the data.",
  ],
  sourceIds: [
    "comptia-secplus-v8-objectives",
    "gsa-rfp-rfi-rfq",
    "vic-gov-eoi",
    "nist-csf-2",
    "nist-glossary-sla",
    "nist-glossary-mou-moa",
    "nist-sp800-47r1",
    "google-sre-slo",
    "gwu-contract-documents",
    "stanford-sow",
    "csa-what-is-soc2",
    "nist-sp800-161r1",
    "nist-glossary-rules-of-engagement",
  ],
};
