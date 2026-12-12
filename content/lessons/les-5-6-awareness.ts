import type { Lesson } from "@/lib/content/schemas";

export const LES_5_6_AWARENESS: Lesson = {
  id: "les-5-6-awareness",
  examVersion: "SY0-801",
  objectiveIds: ["5.6"],
  subtopicIds: ["5.6.a", "5.6.b", "5.6.c"],
  title: "Security awareness: training people and measuring whether it works",
  estimatedMinutes: 20,
  status: "authored",
  overview:
    "Most of the attacks in Domain 2 begin with a person: an email opened, a call believed, a door held. Security awareness is the program that prepares people for that moment. " +
    "Objective 5.6 is a scenario objective with three parts: the types of training and how they are delivered (initial, ongoing, targeted and corrective; an LMS, self-service portals, one-to-one and one-to-many), how effectiveness is measured (metrics, managerial reports, personnel behavior risk scoring), and the common training topics. The exam describes a situation and asks which training, delivery method, measure or topic fits.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think about fire safety at work.\n\n" +
      "- On your first day, someone shows you the exits and the assembly point. That is **initial** training.\n" +
      "- Twice a year there is a drill. That is **ongoing** training, because people forget.\n" +
      "- The kitchen staff get extra training on oil fires, which nobody else needs. That is **targeted** training.\n" +
      "- Someone who props a fire door open is taken aside and shown why it matters. That is **corrective** training.\n\n" +
      "Nobody judges a fire safety program by how many people watched the video. It is judged by the drill: how quickly the building emptied and whether anyone went back for a coat. Security awareness is the same. The purpose is a change in what people do, so the measures that matter are measures of behaviour, and the most valuable behaviour of all is reporting. One person who reports a suspicious email protects everyone who received it.",
  },
  technical: [
    {
      heading: "Training types and delivery",
      body:
        "The four types differ in who gets the training and why.\n\n" +
        "- **Initial/onboarding.** Given to everyone when they join, before or as soon as they receive access. It covers the acceptable use policy (Day 45), how to handle data, and above all how to report something suspicious.\n" +
        "- **Ongoing.** Regular refreshers for everyone, plus reminders in between: short modules, newsletters, simulated phishing. NIST's guidance calls for 'regular refresher training'. A single yearly course on its own is easy to forget.\n" +
        "- **Targeted.** Aimed at a group because of its role or its exposure. Finance staff learn about payment fraud, administrators about attacks on privileged accounts, developers about secure coding. NIST calls this role-based training, which 'addresses management, operational, and technical roles and responsibilities'.\n" +
        "- **Corrective.** Given to an individual after a mistake or a pattern of mistakes, such as repeatedly clicking simulated phishing emails or breaking a policy. It should be private and supportive. NIST says of phishing exercises that they 'should not be punitive, nor should any employee be called out for their response'. People who fear punishment stop reporting their own mistakes.\n\n" +
        "The objective also lists four ways of delivering training.\n\n" +
        "- **LMS.** A learning management system assigns courses, records completions and scores, and sends reminders. Its records are the evidence that training took place.\n" +
        "- **Self-service portals.** A place where people find guidance and tools for themselves when they need them: how to report a message, how to set up MFA, short optional courses.\n" +
        "- **One-to-one.** A trainer with a single person. It is the most expensive per head, so it is kept for executives, people in sensitive roles and corrective coaching.\n" +
        "- **One-to-many.** One presenter and a whole audience: a classroom session, a webinar, a recorded video. It reaches everyone quickly with the same message.",
      deepDive:
        "The types combine. A finance clerk gets onboarding in week one, the ongoing program all year, targeted training on payment fraud because of the role, and corrective coaching only if something goes wrong. In a scenario question, look for the trigger. A new joiner means initial. A calendar or 'everyone' means ongoing. A role, team or new threat to a group means targeted. A mistake that has already happened means corrective.",
    },
    {
      heading: "Measuring effectiveness",
      body:
        "**Metrics.** NIST's guidance separates kinds of measure.\n\n" +
        "- Counts of activity: 'Training attendance, performance assessments, and completion rates'. They are easy to collect and show that training happened, not that it worked.\n" +
        "- Responses to tests: 'Phishing or other simulated attack response tracking'. The **click rate** is the share of recipients who clicked, and the **reporting rate** is the share who reported the message.\n" +
        "- Attitudes: surveys of whether staff support the security culture.\n" +
        "- Behaviour: the 'Percentage of participants who changed a behavior in the workplace', and the number of real incidents caused by staff.\n\n" +
        "Click rates need care. Some phishing emails are much harder to spot than others, so a rate means little without knowing how difficult the email was. NIST's Phish Scale rates an email's detection difficulty, and its guide warns that click and reporting rates alone 'do not provide a complete picture of an organization's phishing risk': a very difficult email 'might understandably result in high click rates'. Compare like with like, and watch the reporting rate, which should rise over time.\n\n" +
        "**Managerial reports.** Managers need the results in a form they can act on. NIST's instruction to program managers is to 'Provide senior leadership with regular status reports' on the program's goals and performance. A useful report shows trends over time, differences between departments, and what will be done next. It does not name individuals.\n\n" +
        "**Personnel behavior risk scoring.** Signals about each person are combined into a score: simulation results, overdue training, policy violations, and how exposed the role is. The score shows where help is needed most, so that targeted and corrective training go to the right people. Because it is data about individuals, it needs the privacy safeguards of Day 48, and it should guide support, not punishment.",
      deepDive:
        "A falling click rate is not always good news, and a rising one is not always bad. If the simulations get easier, the click rate falls while nothing has improved. If the team starts sending harder, more realistic emails, the click rate rises while staff are in fact getting better. This is why the difficulty of each email is recorded next to its results, and why the reporting rate and the number of real incidents are better long-term measures than clicks.",
    },
    {
      heading: "Common training topics",
      body:
        "The objective lists nine.\n\n" +
        "- **Social engineering.** Phishing, phone and text pretexts, and impersonation (Days 14 and 20). The lesson is always the same: slow down, and verify through a channel you already trust.\n" +
        "- **Emerging security topics.** New risks that the yearly course has not caught up with: AI-generated voices and video in scam calls, QR code phishing, and the safe use of AI tools. They are best delivered as short updates.\n" +
        "- **Password and credential management.** Long, unique passwords kept in a password manager, MFA wherever it is offered, and never sharing a password or a one-time code (Day 39).\n" +
        "- **Remote work, teleworking and hybrid.** Follow the organization's telework rules, secure the home Wi-Fi, use the VPN, lock the device, keep it updated, and keep work equipment for work.\n" +
        "- **BYOD.** The conditions for using a personal device for work (Day 45): a screen lock, current updates, the management app, and reporting a lost device at once.\n" +
        "- **Business email compromise (BEC).** The FBI describes it as an email that 'appears to come from a known source making a legitimate request', such as a supplier's changed bank details or an executive's urgent payment. The defence is procedural: verify any payment or account change in person or by phoning a number you already hold.\n" +
        "- **Removable media and cables.** A USB device can carry malware or pose as a keyboard and type commands (Day 15). Do not plug in found or gifted devices, hand them to IT, and be wary of unknown cables and public charging points. A USB data blocker allows charging without data.\n" +
        "- **Situational awareness.** Noticing what is out of place around you: someone tailgating through a door (Day 16), a stranger without a badge, a screen that can be read from across the room, a device left unlocked. Then acting on it or reporting it.\n" +
        "- **Operational security.** NIST defines OPSEC as 'a systematic and proven process intended to deny to potential adversaries information about capabilities and intentions'. For staff it means not giving away useful details: badge photos, travel plans, project names and organization charts posted online are what an attacker's reconnaissance collects (Day 49).",
    },
  ],
  visuals: [
    {
      component: "AwarenessProgramLab",
      caption: "Pick delivery methods, judge what three phishing simulations really show, score behaviour risk to choose each person's training, and match situations to topics",
      teaches:
        "Shows how delivery methods differ, why click rates can only be compared between emails of the same difficulty and why reporting matters more, how a behaviour risk score and a person's role decide between initial, ongoing, targeted and corrective training, and which training topic addresses which everyday situation.",
    },
  ],
  realWorld: {
    heading: "Example: a year of awareness at a freight company",
    body:
      "Copperline Freight (fictional) has 300 staff and one security awareness lead.\n\n" +
      "1. **Onboarding.** Every new starter completes a 30-minute module in the LMS in their first week and reports a practice phishing email to learn how the report button works.\n" +
      "2. **Ongoing.** Everyone gets a short module each quarter and a simulated phishing email each month. Each simulation is rated for difficulty before it is sent.\n" +
      "3. **A new threat.** In May, a supplier's real mailbox is taken over and used to send Copperline false bank details. Accounts payable spots it because the change was verified by phone. The awareness lead runs a one-to-many briefing for all staff that week, and a targeted session for the finance team on verifying payment changes.\n" +
      "4. **Measuring.** Over the year the click rate on easy simulations falls from 18% to 7%, and the reporting rate rises from 12% to 46%. On the hardest email the click rate is 24%, which the report explains instead of hiding.\n" +
      "5. **Risk scoring.** Eleven people have clicked three or more simulations. Each has a private one-to-one session. Nine improve. For the other two, the lead and their managers agree extra technical protection on their accounts.\n" +
      "6. **The managerial report.** One page each quarter: the trend in clicks and reports, the departments that need attention, real incidents caused by staff, and next quarter's plan. No individual is named.\n\n" +
      "The figure the lead is proudest of is the reporting rate. In November, a real phishing email reached 40 people. The first report arrived four minutes later, and the message was removed from every mailbox before most of them had seen it.",
  },
  examFocus: [
    "A new employee: initial/onboarding training. Everyone, on a schedule: ongoing. A role or group at particular risk: targeted. After a mistake or repeated failure: corrective.",
    "Assigns courses and records completions: LMS. People help themselves to guidance: self-service portal. One trainer, one learner: one-to-one. One presenter, an audience: one-to-many.",
    "Completion rates show that training happened. Click and reporting rates, and incidents, show whether behaviour changed.",
    "A rising reporting rate is the best sign that a program is working.",
    "Combining signals about a person into a score to direct training: personnel behavior risk scoring.",
    "A summary of trends and next steps for leadership: managerial report.",
    "A request to change payment details that appears to come from a known sender: business email compromise. Verify by a known phone number.",
    "A found USB stick or an unknown charging cable: removable media and cables.",
    "Noticing tailgating or an unattended device: situational awareness. Not revealing useful details in public: operational security.",
  ],
  confusions: [
    { a: "Targeted training", b: "Corrective training", distinction: "Targeted training goes to a group because of its role or exposure, before anything has gone wrong. Corrective training goes to an individual after a mistake." },
    { a: "Initial training", b: "Ongoing training", distinction: "Initial training happens once, when a person joins. Ongoing training repeats for everyone, to refresh and update." },
    { a: "Click rate", b: "Reporting rate", distinction: "The click rate is the share who fell for a simulated phish. The reporting rate is the share who told the security team about it." },
    { a: "LMS", b: "Self-service portal", distinction: "An LMS assigns training to people and tracks it. A self-service portal is where people go for guidance and tools when they choose to." },
    { a: "Situational awareness", b: "Operational security", distinction: "Situational awareness is noticing threats in your surroundings. Operational security is controlling what information about the organization you give away." },
    { a: "Social engineering", b: "Business email compromise", distinction: "Social engineering is any manipulation of a person. BEC is one form of it: a business email, real or spoofed, used to request a payment or data." },
  ],
  terminology: [
    { term: "Security awareness", definition: "The program that gives people the knowledge and habits to recognize and report security threats." },
    { term: "Initial/onboarding training", definition: "Training given to everyone when they join, before or as soon as they receive access." },
    { term: "Ongoing training", definition: "Regular refreshers and reminders for all staff." },
    { term: "Targeted training", definition: "Training aimed at a group because of its role or exposure. Also called role-based training." },
    { term: "Corrective training", definition: "Training given to an individual after a mistake or a pattern of mistakes." },
    { term: "LMS", definition: "Learning management system: software that assigns courses, tracks completion and scores, and reports on them." },
    { term: "Click rate", definition: "The share of recipients of a simulated phishing email who clicked its link or opened its attachment." },
    { term: "Reporting rate", definition: "The share of recipients of a simulated phishing email who reported it." },
    { term: "Personnel behavior risk scoring", definition: "Combining signals about each person's security behaviour and exposure into a score used to direct training." },
    { term: "Business email compromise (BEC)", definition: "Fraud in which an email that appears to come from a known source makes a legitimate-looking request for payment or data." },
    { term: "Situational awareness", definition: "Noticing what is out of place in your surroundings and acting on it or reporting it." },
    { term: "Operational security (OPSEC)", definition: "A process for denying potential adversaries information about capabilities and intentions." },
  ],
  memoryAids: [
    "Join, repeat, role, mistake: initial, ongoing, targeted, corrective.",
    "Completion says they watched. Reporting says it worked.",
    "A change of bank details gets a phone call, to a number you already had.",
    "Found it, do not plug it: hand it to IT.",
  ],
  checks: [
    { questionId: "q-5-6-001" },
    { questionId: "q-5-6-002" },
    { questionId: "q-5-6-003" },
    { questionId: "q-5-6-004" },
    { questionId: "q-5-6-005" },
    { questionId: "q-5-6-006" },
  ],
  summary: [
    "Training comes in four types: initial for new starters, ongoing for everyone, targeted for exposed roles, and corrective after mistakes.",
    "It is delivered through an LMS, self-service portals, one-to-one sessions and one-to-many sessions, chosen by audience and cost.",
    "Effectiveness is measured by behaviour: click and reporting rates read alongside each email's difficulty, and real incidents. Completion rates show only attendance.",
    "Managerial reports turn the metrics into trends and next steps, and behaviour risk scoring directs help to the people who need it, without punishment.",
    "The common topics are social engineering, emerging threats, passwords and credentials, remote work, BYOD, BEC, removable media and cables, situational awareness and operational security.",
  ],
  sourceIds: [
    "comptia-secplus-v8-objectives",
    "nist-sp800-50r1",
    "nist-tn-2276",
    "fbi-bec",
    "ncsc-using-peripherals-securely",
    "nist-telework-security-basics",
    "nist-glossary-opsec",
  ],
};
