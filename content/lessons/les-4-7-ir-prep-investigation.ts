import type { Lesson } from "@/lib/content/schemas";

export const LES_4_7_IR_PREP_INVESTIGATION: Lesson = {
  id: "les-4-7-ir-prep-investigation",
  examVersion: "SY0-801",
  objectiveIds: ["4.7"],
  subtopicIds: ["4.7.a", "4.7.b"],
  title: "Incident response: preparation, detection and investigation",
  estimatedMinutes: 35,
  status: "authored",
  overview:
    "Sooner or later a control fails. Incident response is what an organization does next, and how well it goes is mostly decided before the incident starts. " +
    "Objective 4.7 is split over two days. Today covers preparation (training, testing, tabletop exercises, playbooks, simulations and roles) and the first half of a live incident: detection, internal and external advisories, threat hunting, digital forensics, chain of custody, e-discovery and preservation. Tomorrow covers containment, eradication, recovery, notification and what happens afterwards.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think about how a building handles fire:\n\n" +
      "- Long before any fire, there is a plan on the wall, named fire wardens, extinguishers in known places and a drill twice a year. That is **preparation**, and it is why people walk out calmly instead of guessing.\n" +
      "- A smoke detector sounds, or someone smells smoke and shouts. That is **detection**, and it can come from a sensor or from a person.\n" +
      "- A warden checks: burnt toast or a real fire? Deciding whether an alarm is a real emergency is **analysis**.\n" +
      "- Afterwards the fire investigator wants the scene untouched, photographs everything, and bags items with a label saying who collected them and when. That is **forensics** and **chain of custody**.\n\n" +
      "Two ideas run through today's lesson. First, a team responds the way it has practised, so practice is part of security. Second, evidence is fragile: the natural urge to fix things immediately can destroy the very information you need to understand what happened.",
  },
  technical: [
    {
      heading: "Events, incidents and the life cycle",
      body:
        "NIST SP 800-61 defines an **event** as any observable occurrence involving computing assets: a sign-in, a software update, a blocked connection. An **adverse event** is one with a negative consequence. A **cybersecurity incident** is an occurrence that actually or imminently jeopardizes the confidentiality, integrity or availability of information or systems, or violates law or security policy. Thousands of events happen every minute; only a few are incidents, and deciding which is a core skill.\n\n" +
        "For years the standard picture of incident response was a cycle of four phases:\n\n" +
        "1. **Preparation**\n" +
        "2. **Detection and analysis**\n" +
        "3. **Containment, eradication and recovery**\n" +
        "4. **Post-incident activity**\n\n" +
        "The exam's objective follows that shape: preparation; identification and investigation; containment, eradication and recovery; notification and post-incident. Learn the order.\n\n" +
        "The current revision of the NIST guide (Rev. 3, April 2025) redraws the picture using the six functions of the NIST Cybersecurity Framework 2.0. **Govern, Identify and Protect** are the preparation: ongoing risk management that makes response possible. **Detect, Respond and Recover** are the response itself. **Improvement** sits in the middle and takes lessons from all of them. NIST's reason for the change: the old cycle suited a time when incidents were rare and over in a day or two, whereas recovery can now take weeks or months, so learning cannot wait for the end.",
      deepDive:
        "You will see slightly different phase lists in different sources: CISA's federal playbooks, for example, separate containment from eradication and recovery and add a coordination track running alongside. The differences are in where the lines are drawn, not in the work. If an exam question asks what comes next, reason from the logic: you cannot contain what you have not detected and scoped; you should not wipe a system before preserving the evidence you need; you do not restore service before the cause is removed; and lessons learned come after the pressure is off.",
    },
    {
      heading: "Preparation: roles, playbooks, training, testing and exercises",
      body:
        "The objective lists six preparation items.\n\n" +
        "- **Roles**: who does what is decided in advance. SP 800-61 lists leadership (authority, funding, and the high-impact decisions such as shutting down a service), incident handlers (verify, analyse, prioritize, restore), technology professionals, legal, public affairs, human resources, physical security, asset owners and third parties such as a managed security provider. An incident is the wrong moment to discover that nobody has the authority to take the website offline.\n" +
        "- **Playbooks**: step-by-step response procedures for a specific type of incident, such as ransomware or a compromised mailbox. A playbook turns a plan's general statements into actions, contacts and decision points, and it is what automation workflows are built from (Day 40).\n" +
        "- **Training**: giving people the knowledge for their part. Everyone needs to know how to recognize and report a possible incident; handlers need technical skills; executives need to know the decisions they will be asked for.\n" +
        "- **Testing**: checking that a specific mechanism works, with a pass or fail result: the backup restores, the failover happens, the out-of-hours contact list reaches people.\n" +
        "- **Tabletop exercises**: NIST defines a tabletop as a discussion-based exercise in which people with roles in a plan meet to validate it by discussing their roles and responses to a scenario that a facilitator presents. Nothing is switched off, so it is inexpensive, safe and quick, and it is very good at exposing gaps in the plan: missing contacts, unclear authority, assumptions that turn out to be wrong.\n" +
        "- **Simulations**: exercises that imitate a real attack in practice, not in discussion. Examples are a phishing simulation sent to staff, a red team attacking while the defenders respond, or a functional exercise, which NIST defines as validating plans and operational readiness in a simulated operational environment. Simulations test people, tools and procedures together, and cost more to run.\n\n" +
        "Preparation also includes the practical groundwork: logging and monitoring already in place (Day 37), an up-to-date contact list kept somewhere that survives the incident, forensic tools ready, and a way to communicate if email is compromised. CISA's playbooks call the last of these out-of-band communication.",
      deepDive:
        "A useful way to keep the terms apart: training teaches, testing checks a thing, an exercise practises a plan with people. Within exercises, a tabletop is talking and a simulation is doing. Exam scenarios usually signal which they mean: 'around a conference table', 'facilitator' and 'discuss' point to a tabletop; 'without notice', 'live environment' and 'red team' point to a simulation.",
    },
    {
      heading: "Identification: detection, advisories and threat hunting",
      body:
        "- **Detection**: noticing that something may be wrong. Sources include SIEM alerts, endpoint and network tools, antivirus, data loss prevention, and people. Most of what arrives is noise, so detection is followed by analysis: validate the alert, correlate it with other sources, and decide whether it meets the organization's criteria for declaring an incident. SP 800-61 recommends defining those criteria in advance.\n" +
        "- **Internal advisory**: a report from inside the organization: a user who received a strange message, a help desk noticing a pattern, an administrator finding an unknown account, the security operations team warning other teams. Make reporting easy and blame-free, because the user who clicked is also your fastest sensor.\n" +
        "- **External advisory**: information from outside: a vendor's security bulletin, a warning from a national agency such as CISA, an industry sharing group, a law enforcement contact, a researcher or a customer telling you they have seen your data. Many breaches are first reported to the victim by an outsider.\n" +
        "- **Threat hunting**: searching proactively for attackers who are already inside and have not triggered an alert. A hunt starts from a hypothesis, often taken from threat intelligence ('this group uses scheduled tasks to persist; do we have unexplained ones?'), and searches logs and endpoints for evidence. Detection waits for an alarm; hunting assumes the alarm may never ring.\n\n" +
        "Once an incident is declared, the first questions are about **scope**: which systems, which accounts, what data, since when, and is it still going on?",
    },
    {
      heading: "Investigation: forensics, chain of custody, e-discovery and preservation",
      body:
        "**Digital forensics** is, in NIST SP 800-86's words, the application of science to the identification, collection, examination and analysis of data while preserving the integrity of the information and maintaining a strict chain of custody. The process has four phases:\n\n" +
        "1. **Collection**: identify, label, record and acquire data from the relevant sources.\n" +
        "2. **Examination**: process the collected data to extract what is of interest.\n" +
        "3. **Analysis**: work out what the extracted data means for the questions being asked.\n" +
        "4. **Reporting**: describe what was done and found, and recommend improvements.\n\n" +
        "Collection follows the **order of volatility**: take the evidence that disappears soonest first. RFC 3227 gives the order: CPU registers and cache; routing table, ARP cache, process table and memory; temporary files; disk; logs held remotely; physical configuration; archival media. The same document says to collect first and analyse later, to avoid shutting the system down before collection is complete, and not to trust the programs on the affected system.\n\n" +
        "**Chain of custody** is the documented history of an item of evidence. RFC 3227 says you should be able to describe clearly how the evidence was found, how it was handled and everything that happened to it: where, when and by whom it was collected; who handled or examined it; who had custody, for how long and how it was stored; and each change of custody. A gap in that record lets someone argue the evidence was altered, which can make it useless in court or in a disciplinary hearing. Integrity is shown by hashing the evidence at collection and comparing the hash again later (Day 8), and analysts work on copies, never the original.\n\n" +
        "**Preservation** means making sure relevant data is not altered or destroyed, including by routine processes such as log rotation, mailbox clean-up and backup expiry. When litigation or an investigation is expected, legal counsel issues an instruction to suspend those routines for the relevant data, known as a legal hold (covered with governance in Domain 5). SP 800-86's rule of thumb: if it is unclear whether evidence needs to be preserved, preserve it.\n\n" +
        "**E-discovery** (electronic discovery) is the legal process of identifying, preserving, collecting, reviewing and producing electronically stored information (ESI) for a legal matter. The widely used EDRM model lays out the stages: information governance, identification, preservation, collection, processing, review, analysis, production and presentation. Forensics asks what happened on a system; e-discovery answers a legal request for relevant records, and it is led by lawyers with IT support.",
      deepDive:
        "Not every incident needs full forensic rigour. SP 800-61 notes that formal chain-of-custody procedures are not used for most routine cases, such as common malware infections, but that the data collected is still evidence and should be kept according to the organization's evidence retention procedures. The decision to treat something as a potential legal matter should be made early and with legal counsel, because evidence handled casually in the first hour cannot be made rigorous afterwards. Day 43 returns to evidence: disk images, memory dumps and snapshots are covered there.",
    },
  ],
  visuals: [
    {
      component: "IncidentLifecycleWalkthrough",
      caption: "Walk one incident through the life cycle, sort preparation activities, order evidence by volatility and check a chain of custody log",
      teaches: "Shows how the classic phases map to the NIST Cybersecurity Framework functions, how training, testing, tabletop exercises, simulations and playbooks differ, which evidence to collect first, and what a broken chain of custody looks like.",
    },
  ],
  realWorld: {
    heading: "Example: the tabletop that found the gap",
    body:
      "Riverbend Water (fictional) runs a two-hour tabletop exercise. The facilitator's scenario: at 02:00 on a Sunday, operators notice that the control room screens show a ransom note.\n\n" +
      "1. **Who decides?** The facilitator asks who can authorize disconnecting the treatment plant's control network from the office network. Three people each assume it is someone else. The plan does not say.\n" +
      "2. **Who do you call?** The contact list is stored on the file server, which in the scenario is encrypted. Nobody has a printed copy.\n" +
      "3. **What do you preserve?** The operations manager says he would reimage the affected workstations at once to get the screens back. The security lead points out that this destroys the evidence of how the attacker got in, so the same hole would still be open.\n" +
      "4. **Who talks to the public?** The communications officer learns in the exercise that she is expected to draft a statement to customers, and that the regulator must be told within a fixed time.\n\n" +
      "Nothing was switched off and nobody was blamed. Within a month the plan names the person with shutdown authority and a deputy, the contact list is printed and kept in the control room and at home with each manager, the ransomware playbook says 'capture memory and image one affected machine before rebuilding', and the communications officer has a drafted template.\n\n" +
      "Eight months later a real intrusion begins with a phishing email. An operator reports it within minutes, the on-call handler follows the playbook, a hunt across the other workstations finds one more affected machine, and the evidence is collected with a custody log from the first hour. The response is calm because the first run had already happened, on paper.",
  },
  examFocus: [
    "Order of the classic life cycle: preparation; detection and analysis; containment, eradication and recovery; post-incident activity.",
    "Discussion of a scenario with a facilitator, no systems touched: tabletop exercise. A hands-on imitation of a real attack: simulation.",
    "A documented, step-by-step response to a specific type of incident: playbook.",
    "Searching proactively for attackers who have not triggered an alert: threat hunting.",
    "Order of volatility: memory and running state first, then temporary files, disk, remote logs, and archived media last.",
    "Documented record of who collected, held and transferred evidence: chain of custody. Prove it is unchanged with hashes, and work on copies.",
    "Suspending normal deletion so relevant data is kept for a legal matter: preservation (legal hold). Finding and producing electronic records for a legal case: e-discovery.",
    "Forensic process: collection, examination, analysis, reporting.",
  ],
  confusions: [
    { a: "Event", b: "Incident", distinction: "An event is any observable occurrence. An incident is an event, or a set of them, that actually or imminently harms security or violates policy." },
    { a: "Tabletop exercise", b: "Simulation", distinction: "A tabletop is a facilitated discussion of a scenario. A simulation imitates the attack in practice, so people and tools actually respond." },
    { a: "Training", b: "Testing", distinction: "Training gives people knowledge and skills. Testing checks whether a system or procedure works, with a pass or fail result." },
    { a: "Detection", b: "Threat hunting", distinction: "Detection reacts to alerts and reports. Threat hunting goes looking for compromise that produced no alert." },
    { a: "Internal advisory", b: "External advisory", distinction: "Internal: a report or warning from inside the organization. External: from a vendor, agency, sharing group, researcher or other outsider." },
    { a: "Digital forensics", b: "E-discovery", distinction: "Forensics investigates what happened on systems. E-discovery finds and produces electronically stored information in answer to a legal request." },
    { a: "Chain of custody", b: "Preservation", distinction: "Chain of custody documents who has handled an item of evidence. Preservation keeps data from being altered or deleted in the first place." },
  ],
  terminology: [
    { term: "Incident", definition: "An occurrence that actually or imminently jeopardizes the confidentiality, integrity or availability of information or systems, or violates security policy." },
    { term: "Playbook", definition: "A documented set of actionable steps for responding to a specific type of incident." },
    { term: "Tabletop exercise", definition: "A discussion-based exercise in which people talk through their roles and responses to a scenario presented by a facilitator." },
    { term: "Simulation", definition: "An exercise that imitates a real attack or emergency in practice to test people, tools and procedures together." },
    { term: "Threat hunting", definition: "Proactively searching systems and logs for signs of compromise that existing detections have missed." },
    { term: "Digital forensics", definition: "Applying science to the identification, collection, examination and analysis of data while preserving its integrity and chain of custody." },
    { term: "Order of volatility", definition: "The sequence for collecting evidence, from the data that disappears soonest to the most durable." },
    { term: "Chain of custody", definition: "The documented history of who collected, held, transferred and examined an item of evidence, and when." },
    { term: "Preservation", definition: "Protecting data that may be evidence from alteration or deletion, including by routine retention processes." },
    { term: "E-discovery", definition: "Identifying, preserving, collecting, reviewing and producing electronically stored information for a legal matter." },
    { term: "Electronically stored information (ESI)", definition: "Any information created or stored in electronic form that may be relevant to a legal matter." },
  ],
  memoryAids: [
    "Prepare, Detect, Contain, Eradicate, Recover, Learn: the order never changes.",
    "Tabletop = talk. Simulation = do.",
    "Volatile first: what dies with the power dies first on your list.",
    "Custody log: who, what, when, where, at every handover.",
    "When in doubt, keep it: preserve by default.",
  ],
  checks: [
    { questionId: "q-4-7-001" },
    { questionId: "q-4-7-002" },
    { questionId: "q-4-7-003" },
    { questionId: "q-4-7-004" },
    { questionId: "q-4-7-005" },
    { questionId: "q-4-7-006" },
  ],
  summary: [
    "An incident is an event that actually or imminently harms security; the classic life cycle runs from preparation through detection and analysis, containment, eradication and recovery, to post-incident activity.",
    "Preparation means named roles, playbooks, training, testing, tabletop exercises and simulations, plus logging and contact lists that survive the incident.",
    "Incidents are identified through detection, internal and external advisories and threat hunting, then validated and scoped.",
    "Forensics collects in order of volatility, works on copies, proves integrity with hashes and documents every handover in a chain of custody.",
    "Preservation stops routine deletion of relevant data; e-discovery finds and produces electronic records for legal matters.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-61r3", "cisa-ir-playbooks", "nist-glossary-tabletop", "nist-glossary-functional-exercise", "nist-sp800-86", "rfc-3227", "edrm-model"],
};
