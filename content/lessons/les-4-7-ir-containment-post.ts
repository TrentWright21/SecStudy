import type { Lesson } from "@/lib/content/schemas";

export const LES_4_7_IR_CONTAINMENT_POST: Lesson = {
  id: "les-4-7-ir-containment-post",
  examVersion: "SY0-801",
  objectiveIds: ["4.7"],
  subtopicIds: ["4.7.c", "4.7.d"],
  title: "Incident response: containment, recovery, notification and lessons learned",
  estimatedMinutes: 35,
  status: "authored",
  overview:
    "Yesterday's incident was detected, scoped and its evidence preserved. Today finishes objective 4.7: stopping the damage (quarantine and isolation), deciding what to do about an extortion demand (negotiation), removing the cause (eradication), getting back to normal (recovery), telling the people who need to know (stakeholders, customers, law enforcement and mandatory reporting), and learning from it (lessons learned, root cause analysis and post-incident reporting). " +
    "The lab puts you in charge of six decisions during a ransomware incident.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Go back to yesterday's building fire. The alarm has sounded and the wardens have confirmed it is real. What happens next, in order?\n\n" +
      "- Someone closes the fire doors so the fire cannot spread to the next floor. Nothing is fixed yet, but the damage has a limit. That is **containment**.\n" +
      "- The fire is put out, and the firefighters check the walls for anything still smouldering and find the faulty wiring that started it. That is **eradication**. A fire that is out but whose cause remains will start again.\n" +
      "- Rooms are repaired, inspected and reopened one at a time, the most important first. That is **recovery**.\n" +
      "- The tenants are told, the insurer is told, and the fire service files the report the law requires. That is **notification**, and some of it is not optional.\n" +
      "- Weeks later, the investigator's report explains the cause, and the building gets new wiring and a better drill. Those are the **root cause analysis**, the **post-incident report** and the **lessons learned**.\n\n" +
      "Two mistakes are tempting in the moment. One is to skip ahead: repainting the room while the wiring is still live. The other is to treat the people involved as the cause. Today's lesson is about doing the steps in order and fixing causes instead of blaming people. And if an arsonist phones to demand money, the decision does not belong to whoever happens to pick up.",
  },
  technical: [
    {
      heading: "Containment: quarantine and isolation",
      body:
        "**Containment** limits the damage of an incident that is still in progress. It does not repair anything. It stops the incident spreading, in NIST SP 800-61's words, and buys time to investigate and repair safely.\n\n" +
        "The objective names two techniques:\n\n" +
        "- **Isolation**: cutting a system off from the network so that it cannot reach, or be reached by, anything else. Methods include disabling its switch port, moving it to a network segment with no route out, or using the endpoint tool's isolation feature (Day 33), which blocks everything except the security team's console. The machine stays powered on, so its memory and running processes can still be collected.\n" +
        "- **Quarantine**: moving something suspicious to a restricted place where it is kept but can do no harm. Antivirus quarantines a file instead of deleting it, a mail gateway holds a message for review, and network access control (Day 33) puts a device that fails its health check on a remediation network. The item stays available for analysis, or for release if it turns out to be harmless.\n\n" +
        "Other containment actions work on accounts and traffic instead of machines: disabling a compromised account and ending its sessions, blocking the attacker's addresses and domains, and tightening firewall rules between segments.\n\n" +
        "For ransomware, CISA's response checklist is specific. Work out which systems are affected and isolate them immediately. If several are affected, take the network offline at the switch. Power a device down only if it cannot be disconnected, because powering off destroys volatile evidence (Day 41). CISA also says to coordinate by out-of-band communication such as phone calls. The reason is practical: an attacker who controls your network may be reading your email and chat.",
      deepDive:
        "Containment involves trade-offs, and the plan should settle them before the incident. Isolating a production server stops the attacker and also stops the business, so someone must have the authority to order it (yesterday's roles). Acting fast protects systems but can destroy evidence; waiting gathers information while the damage grows. NIST notes that deliberately delaying containment to watch an attacker, for instance by redirecting them to a sandbox, should be discussed with legal counsel first, because the attacker could use the time to escalate their access or compromise other systems. NIST also recommends giving every containment measure a set duration: an emergency workaround removed within hours, a temporary measure removed within two weeks, or a permanent change. A firewall rule added at 3 a.m. and never reviewed is tomorrow's unexplained outage.",
    },
    {
      heading: "Negotiation and the ransom decision",
      body:
        "Many incidents now include **extortion**: pay, or the files stay encrypted, or the stolen data is published. **Negotiation** is communication with the attacker about that demand. The exam objective lists it with containment and recovery because the decision falls in the middle of the response, under time pressure that the attacker creates on purpose.\n\n" +
        "The points to know:\n\n" +
        "- **It is a leadership decision, not a technical one.** Whether to respond to the attacker at all, and whether to pay, is decided by senior leadership with legal counsel, and usually with the cyber insurer, law enforcement and an incident response firm. Individual staff never contact the attacker or pay on their own initiative.\n" +
        "- **Slow down and look at the alternatives.** The UK National Cyber Security Centre's guidance on ransom payments opens with 'don't panic' and 'review alternatives, including not paying'. Are there usable backups? Is a decryption key available from law enforcement? CISA likewise advises consulting federal law enforcement about possible decryptors.\n" +
        "- **Payment guarantees nothing.** The FBI does not support paying a ransom: paying does not guarantee that you get any data back, and it encourages attackers to target more victims. The NCSC adds that even with a working key, a return to normal is unlikely to be immediate, and restoring from backups may be quicker.\n" +
        "- **Payment can be illegal.** The US Treasury's sanctions office (OFAC) states that the US government strongly discourages paying, and warns that paying a group that is under sanctions can bring civil penalties even if the payer did not know who they were paying. Firms that help make the payment are exposed too. OFAC treats reporting to, and cooperating with, law enforcement as a significant mitigating factor.\n" +
        "- **Payment does not end the incident.** The attacker's access still has to be removed, the root cause still has to be found, and reporting duties still apply. The NCSC states that paying a ransom does not fulfil regulatory obligations.\n" +
        "- **Record the reasoning.** Keep a careful record of who decided what and why, on a system the attacker cannot read.\n\n" +
        "Where an organization does talk to the attacker, the usual aims are to gain time, to test the attacker's claims and to reduce the demand: the NCSC notes that the sum is typically negotiable. That conversation is normally handled by specialists engaged through legal counsel or the insurer, not by the IT team.",
      deepDive:
        "Expect exam questions on negotiation to test judgement, not bargaining technique: who should be involved (leadership, legal counsel, the insurer, law enforcement), what paying does not achieve (no guarantee of recovery, no removal of the attacker, no release from reporting duties), and what must still happen whatever is decided (eradication, recovery, notification). A scenario in which a technician quietly pays or replies to the attacker is describing a mistake. Remember the pattern from Day 19: many groups copy data before encrypting it and threaten to leak it, so good backups answer only half of the demand.",
    },
    {
      heading: "Eradication and recovery",
      body:
        "**Eradication** removes the cause of the incident and every foothold the attacker has. NIST's guide lists deleting malware, disabling breached accounts and fixing the vulnerabilities that were exploited, and it stresses identifying all affected hosts first: clean four machines out of five and the attacker still has a way back. CISA's playbook adds reimaging affected systems, resetting compromised passwords and watching for signs that the attacker is trying to return.\n\n" +
        "**Recovery** returns systems and data to normal operation and confirms that they are working and clean. NIST's recovery recommendations give an order:\n\n" +
        "1. Check backups and other restoration assets for signs of compromise or corruption before using them.\n" +
        "2. Restore the essential services first, in the order the plan sets. Day 30's recovery objectives decide what is essential.\n" +
        "3. Verify restored systems with their owners, and confirm the root cause is fixed, before they go back into production.\n" +
        "4. Monitor the restored systems closely.\n" +
        "5. Declare the end of recovery against criteria agreed in advance, and complete the documentation.\n\n" +
        "For ransomware, CISA advises rebuilding systems from standard images in order of critical services, restoring data from offline, encrypted backups, taking care not to re-infect clean systems, and issuing password resets once the environment has been fully cleaned and rebuilt. A password changed while the attacker is still inside can simply be stolen again.\n\n" +
        "The order is a favourite exam point: **contain, then eradicate, then recover**. Restoring a backup onto a network the attacker can still reach gives them a second attempt. Wiping machines before evidence is preserved means you never learn how they got in.",
      deepDive:
        "Containment, eradication and recovery overlap in practice. NIST says recovery can begin while the response is still under way, and a large incident may be contained, cleaned and restored one part of the network at a time. That is why the classic model groups the three into a single phase. What does not change is the dependency inside each system: it is not restored until it is clean, and it is not trusted until it has been verified. Quick recovery and thorough investigation also pull in opposite directions. NIST names the conflict directly, and the incident lead has to balance the two with the business.",
    },
    {
      heading: "Notification: stakeholders, customers, law enforcement and mandatory reporting",
      body:
        "An incident response plan says who is told what, by whom and when. Decide it in advance, because the middle of an incident is a bad time to work out who is allowed to speak to a regulator or a journalist. The objective lists four audiences.\n\n" +
        "- **Stakeholders**: everyone with a legitimate interest in the incident. Inside the organization that means senior leadership (regular updates during a major incident), legal, communications, the owners of affected systems, and HR when an insider is involved. Outside it includes suppliers and partners whose systems or contracts are affected, and the cyber insurer, whose policy normally requires prompt notice.\n" +
        "- **Customers**: the people and organizations whose data or service was affected. Tell them what happened, what data was involved, what you are doing and what they can do, using confirmed facts and a single spokesperson. NIST adds that public updates after a breach should explain the recovery steps and how a recurrence will be prevented.\n" +
        "- **Law enforcement**: reporting a crime helps the investigation and other victims, and can help you, since police may know of a decryption tool or hold intelligence on the group. The plan should name who is authorized to make contact. For US organizations, CISA's checklist lists CISA, an FBI field office, the FBI's Internet Crime Complaint Center or a Secret Service field office.\n" +
        "- **Mandatory reporting**: notification required by a law, a regulation or a contract, usually to a deadline. It is not optional, and it is not a public relations decision.\n\n" +
        "Three examples show the pattern:\n\n" +
        "- The EU's GDPR (Article 33) requires a controller to notify the supervisory authority without undue delay and, where feasible, within 72 hours of becoming aware of a personal data breach, unless the breach is unlikely to put people at risk. The information may be supplied in phases, and a processor must tell the controller without undue delay. Controller and processor are the roles from Day 28.\n" +
        "- US securities rules require a public company to disclose a cybersecurity incident that it judges to be material, generally within four business days of making that judgement.\n" +
        "- US federal agencies must report incidents to CISA. A US law known as CIRCIA will require critical infrastructure organizations to report significant incidents to CISA within 72 hours, and ransom payments within 24 hours, once its final rule takes effect.\n\n" +
        "You do not need to memorize deadlines for the exam. Know that they exist, that the clock usually starts when the organization becomes aware of the incident or judges it significant, not when the investigation ends, and that legal counsel determines which rules apply.",
      deepDive:
        "Deadlines are the reason a first notification is often incomplete. GDPR expects a report within 72 hours although a full investigation takes weeks, and it allows the rest to follow. When this lesson was written (December 2026), a law firm's summary reported that the final CIRCIA rule had been sent for government review and had not yet been published, so check its current status before relying on it. Rules differ by country, by sector and by contract. Domain 5 returns to compliance and what happens when it fails.",
    },
    {
      heading: "Post-incident: root cause analysis, lessons learned and reporting",
      body:
        "The incident is not finished when service is back. Three post-incident activities turn it into improvement.\n\n" +
        "- **Root cause analysis**: finding the underlying reason the incident could happen, as opposed to the first thing that went wrong. NIST's guide describes the work: determine the sequence of events and the assets involved, identify the vulnerabilities, threats and threat actors, and find the root causes. A useful habit is to keep asking why. A dispatcher opened an attachment. Why did that lead to an encrypted file server? Because the attacker reached the remote support gateway with one stolen password. Why was a password enough? Because the gateway had no MFA. The last answer is something the organization can fix. 'A user made a mistake' never is.\n" +
        "- **Lessons learned**: a structured review of the response itself, held soon after the incident with everyone who took part: what happened, what worked, what did not, and what will change. It should be blameless, because people who fear punishment stop reporting. CISA's playbook calls the meeting a hotwash. NIST adds that lessons should be shared as soon as they are identified, with a formal review at the end of a major incident. Each lesson becomes an action with an owner and a date.\n" +
        "- **Post-incident reporting**: the written record, often called an after-action report. NIST recommends that it cover the incident, the response and recovery actions taken, and the lessons learned. In practice that means a summary, a timeline, the impact, the root cause and the agreed actions. Different audiences get different versions: executives need the summary and the decisions, regulators and customers need what concerns them, and the full technical detail stays with those who need it.\n\n" +
        "Evidence and records are kept for as long as the retention policy and any legal hold require (Day 41). The improvements flow back into preparation: playbooks are updated, detections added, training adjusted, and the next tabletop exercise tests the changes. That closes the loop that yesterday's lesson opened.",
    },
  ],
  visuals: [
    {
      component: "RansomwareDecisionLab",
      caption: "Make six decisions in a ransomware incident, sort actions into response stages, sort notifications by audience and review a post-incident report",
      teaches: "Shows how each response decision changes the outcome, why evidence and eradication come before recovery, who decides about a ransom demand, which notifications are mandatory, and what a useful post-incident report contains.",
    },
  ],
  realWorld: {
    heading: "Example: the first seventy-two hours at Pinecrest Timber",
    body:
      "Pinecrest Timber (fictional) sells building materials online to customers in several countries, including EU member states.\n\n" +
      "1. **Friday 16:10, containment.** The SIEM flags a web server sending a large archive to an unknown address. The on-call handler isolates the server with the endpoint tool and disables the service account that made the transfer. The shop stays up on the second server. The incident lead phones the operations director, who has the authority to take the shop offline if that becomes necessary.\n" +
      "2. **Friday 18:00, evidence and scope.** Memory and disk are captured from the isolated server. The archive held order records for about 8,000 customers: names, addresses and email addresses. The company is now aware of a personal data breach, and the lead writes down the time. The 72-hour clock has started.\n" +
      "3. **Saturday, the demand.** An email demands payment to stop the records being published. The handler does not reply. Leadership meets with outside legal counsel and the insurer, reports the extortion to the police cybercrime unit, and decides not to pay: payment would not undo the copying, and a criminal's promise to delete data cannot be checked.\n" +
      "4. **Saturday to Sunday, eradication.** The way in was an unpatched plugin on the web server. The plugin is patched on both servers, the script the attacker left behind to keep control of the server is removed, the affected server is rebuilt from a known-good image, and the service account's credentials are replaced.\n" +
      "5. **Sunday 15:00, mandatory reporting.** Legal counsel files the notification to the data protection authority, 45 hours after the company became aware. It states what is known, what is not yet known, and that an update will follow.\n" +
      "6. **Monday, recovery and customers.** The rebuilt server passes its checks and returns to service under close monitoring. Affected customers receive an email from the company's named spokesperson explaining what was taken, what was not (no passwords or card numbers), and that they should watch for phishing that mentions their orders.\n" +
      "7. **Two weeks later, lessons learned.** The review finds that the root cause was not 'a missed patch'. The plugin was missing from the asset inventory, so the vulnerability scanner never checked it (Days 35 and 36). Three actions get owners and dates: add web components to the inventory, alert on large outbound transfers from web servers, and add the regulator's notification form to the playbook.\n\n" +
      "No step was heroic. Each had been decided in advance and was carried out in order.",
  },
  examFocus: [
    "Order: contain, eradicate, recover, then review. Preserve evidence before systems are wiped.",
    "Cutting a compromised machine off from the network while leaving it running: isolation. Holding a suspicious file or device in a restricted area: quarantine.",
    "Removing malware, attacker accounts and the exploited weakness: eradication. Restoring and verifying systems and data: recovery.",
    "A ransom demand goes to leadership and legal counsel, with the insurer and law enforcement. Paying does not guarantee recovery, may breach sanctions law and does not remove reporting duties.",
    "Check backups before restoring them; reset passwords after the environment is clean.",
    "Notification required by law, regulation or contract, usually to a deadline: mandatory reporting.",
    "Finding the underlying reason an incident was possible: root cause analysis. Reviewing what worked and what will change: lessons learned.",
    "The written record with timeline, impact, cause and actions: post-incident (after-action) report.",
  ],
  confusions: [
    { a: "Isolation", b: "Quarantine", distinction: "Isolation cuts a system off from the network where it stands. Quarantine moves a file, message or device into a restricted holding area." },
    { a: "Containment", b: "Eradication", distinction: "Containment stops the incident spreading. Eradication removes the attacker's footholds and the weakness that let them in." },
    { a: "Eradication", b: "Recovery", distinction: "Eradication removes the cause. Recovery restores systems and data to normal operation and verifies them." },
    { a: "Negotiation", b: "Payment", distinction: "Negotiation is communication with the attacker about a demand. Payment is one possible outcome. Both are leadership decisions taken with legal advice." },
    { a: "Stakeholder notification", b: "Mandatory reporting", distinction: "Stakeholders are told because they need to know. Mandatory reporting is required by law, regulation or contract, usually to a deadline." },
    { a: "Root cause analysis", b: "Lessons learned", distinction: "Root cause analysis asks why the incident was possible. Lessons learned reviews how the response went and what to change." },
  ],
  terminology: [
    { term: "Containment", definition: "Actions that limit the spread and damage of an incident in progress." },
    { term: "Isolation", definition: "Cutting a system off from the network so that it cannot reach or be reached by other systems." },
    { term: "Quarantine", definition: "Holding a suspicious file, message or device in a restricted area where it can do no harm." },
    { term: "Negotiation", definition: "Communication with an attacker about an extortion demand, decided by leadership and normally carried out by specialists." },
    { term: "Eradication", definition: "Removing malware, attacker access and the exploited weakness from the environment." },
    { term: "Recovery", definition: "Restoring systems and data to normal operation and verifying that they are working and clean." },
    { term: "Stakeholder", definition: "A person or organization with a legitimate interest in the incident, inside or outside the organization." },
    { term: "Mandatory reporting", definition: "Notification of an incident that a law, regulation or contract requires, usually within a set time." },
    { term: "Root cause analysis", definition: "Working out the underlying reason an incident was able to happen, so that it can be fixed." },
    { term: "Lessons learned", definition: "A blameless review after an incident of what happened, what worked, what did not and what will change." },
    { term: "After-action report", definition: "The written post-incident record: summary, timeline, impact, root cause, actions taken and improvements agreed." },
  ],
  memoryAids: [
    "Contain, Eradicate, Recover: stop it, remove it, restore it.",
    "Isolated: still running, but alone. Quarantined: stored, but harmless.",
    "Never restore onto a network the attacker can still reach.",
    "The reporting clock starts when you know, not when you finish.",
    "Ask why until the answer is something you can fix.",
  ],
  checks: [
    { questionId: "q-4-7-013" },
    { questionId: "q-4-7-014" },
    { questionId: "q-4-7-015" },
    { questionId: "q-4-7-016" },
    { questionId: "q-4-7-017" },
    { questionId: "q-4-7-018" },
  ],
  summary: [
    "Containment limits the damage: isolate affected systems, quarantine suspicious items, disable accounts and block attacker traffic, while keeping evidence intact.",
    "A ransom demand is escalated to leadership and legal counsel; paying guarantees nothing, can be illegal and does not replace eradication or reporting.",
    "Eradication removes the attacker and the weakness; recovery restores from checked backups in priority order, verifies, monitors and ends against agreed criteria.",
    "Notification follows the plan: stakeholders, customers and law enforcement, plus any mandatory reporting, whose deadlines start when the organization becomes aware.",
    "Root cause analysis, a blameless lessons-learned review and a post-incident report turn the incident into tracked improvements.",
  ],
  sourceIds: [
    "comptia-secplus-v8-objectives",
    "nist-sp800-61r3",
    "cisa-ir-playbooks",
    "cisa-ransomware-response-checklist",
    "cisa-stopransomware-guide",
    "fbi-ic3-ransomware",
    "ncsc-ransom-payment-guidance",
    "ofac-ransomware-advisory-2021",
    "gdpr-art-33",
    "sec-cyber-disclosure-fact-sheet",
    "natlawreview-circia-2026",
  ],
};
