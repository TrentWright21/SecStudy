import type { Question } from "@/lib/content/schemas";

/**
 * Mock exam 3, domain 3 (Security Architecture): 17 reserved questions.
 * Original questions written for this form only. They are used in no lesson,
 * quiz, practice set or other mock exam. Organizations, people, addresses and
 * figures are fictional.
 */
const base = {
  examVersion: "SY0-801" as const,
  domain: "3" as const,
  pool: "mock" as const,
  status: "authored" as const,
};

export const MOCK_3_D3: Question[] = [
  // ------------------------------------------------------------------ 3.1
  {
    ...base,
    id: "q-3-1-301",
    objectiveId: "3.1",
    subtopicId: "3.1.a",
    lessonId: "les-3-1-cloud",
    topic: "Monitoring serverless functions",
    difficulty: "intermediate",
    type: "single",
    stem: "Lakeside Outfitters moves its image resizing job to serverless functions. Each function runs for a few seconds on servers that the provider manages. The security team can no longer install the host monitoring agent it uses on its virtual machines. What should the team rely on to see what the functions are doing?",
    choices: [
      { id: "a", text: "An agent installed on the provider's servers on request", rationale: "The provider manages those servers. Customers are not given access to install software on them." },
      { id: "b", text: "A weekly vulnerability scan of the provider's host systems", rationale: "The host systems are the provider's to secure, and a scan of them would not show what the team's functions do." },
      { id: "c", text: "The logs that the functions and the platform itself produce", rationale: "Correct. Short-lived functions make traditional host monitoring harder, so visibility has to come from logging." },
      { id: "d", text: "A packet capture taken on the office network each night", rationale: "The functions run in the provider's environment, so traffic on the office network shows little of what they do." },
    ],
    correct: ["c"],
    explanation: "In serverless computing the provider manages the servers, the scaling and the operating system. The customer's attention moves to function permissions, secure code, dependencies, secrets and event inputs. Because functions are short-lived, traditional host monitoring is harder, so teams rely on logging.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-3-1-302",
    objectiveId: "3.1",
    subtopicId: "3.1.a",
    lessonId: "les-3-1-cloud",
    topic: "Reviewing a template",
    difficulty: "exam",
    type: "multiple",
    stem: "Copperline Freight builds every new environment from the template shown, which is kept in a repository that 60 engineers can read. Which TWO problems should a reviewer raise before the template is used again? (Choose TWO.)",
    exhibit:
      "# orders-db template (shared repository, used for every environment)\n" +
      "database \"orders\" {\n" +
      "  engine          = \"postgres\"\n" +
      "  admin_user      = \"dbadmin\"\n" +
      "  admin_password  = \"Autumn!Harvest42\"\n" +
      "  public_access   = true\n" +
      "  backup_days     = 14\n" +
      "  encrypt_at_rest = true\n" +
      "}",
    choices: [
      { id: "a", text: "The administrator password is written into the template", rationale: "Correct. Secrets can leak into templates. Everyone who can read the repository, or its history, can read this password." },
      { id: "b", text: "The definition is kept in a version-controlled repository", rationale: "That is how infrastructure as code is meant to work. Version control makes builds repeatable and reviewable." },
      { id: "c", text: "The database is reachable from the public internet", rationale: "Correct. A misconfiguration in one template is copied into every environment built from it, so each copy of the orders database is exposed." },
      { id: "d", text: "Backups of the database are kept for fourteen days", rationale: "Nothing in the scenario makes a fourteen-day retention period a fault. It is a setting, not a weakness." },
      { id: "e", text: "Data in the database is encrypted while at rest", rationale: "Encryption at rest is a protection. It is not a problem to raise." },
    ],
    correct: ["a", "c"],
    explanation: "Infrastructure as code defines networks, servers and policies in version-controlled files. That makes builds repeatable and reviewable, but it has two typical risks: a misconfiguration in one template is copied to everything built from it, and secrets can leak into templates. Templates should be scanned before deployment and changes reviewed like code.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-3-1-303",
    objectiveId: "3.1",
    subtopicId: "3.1.b",
    lessonId: "les-3-1-infrastructure-models",
    topic: "Verifying an air gap",
    difficulty: "intermediate",
    type: "multiple",
    stem: "Riverbend Water describes the control network at its treatment plant as air-gapped. A survey of the plant records five findings. Which TWO findings mean that the network is NOT air-gapped at present? (Choose TWO.)",
    choices: [
      { id: "a", text: "A pump vendor fitted a cellular modem for remote maintenance", rationale: "Correct. A maintenance modem is a wireless connection to an outside network, which breaks the gap." },
      { id: "b", text: "Updates arrive on removable media that is scanned first", rationale: "This is how data crosses a real air gap. Removable media is an attack path to control, but it is not a network connection." },
      { id: "c", text: "A 'temporary' cable joins a control workstation to the office switch", rationale: "Correct. The office network reaches the internet, so a cable to it connects the control network to untrusted networks." },
      { id: "d", text: "Operators need a badge to enter the control room", rationale: "A badge reader controls physical access, which still matters on an air-gapped network. It connects nothing." },
      { id: "e", text: "Patches are applied several months after release", rationale: "Slow patching is a known weakness of air-gapped networks. It does not connect the network to anything." },
    ],
    correct: ["a", "c"],
    explanation: "An air-gapped network has no connection, wired or wireless, to untrusted networks. The gap is only real if it is verified: a forgotten wireless card, a maintenance modem or a 'temporary' cable breaks it. Removable media, patch lag, insiders and physical access are weaknesses of an air gap, not breaks in it.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-3-1-304",
    objectiveId: "3.1",
    subtopicId: "3.1.c",
    lessonId: "les-3-1-infrastructure-models",
    topic: "Power requirements",
    difficulty: "foundational",
    type: "single",
    stem: "Willowcreek Analytics wants to run a new analytics cluster in its own office server room. The cluster needs 60 kW of electricity and cooling to match. The room is rated for 25 kW, and the landlord will not upgrade the supply. Which technical consideration rules out the on-premises option?",
    choices: [
      { id: "a", text: "Power requirements", rationale: "Correct. Electricity and cooling are a technical consideration, and a site that cannot supply them cannot host the system." },
      { id: "b", text: "Ease of recovery", rationale: "Ease of recovery is about how fast and how reliably the system can be restored. The obstacle here is supplying it with electricity." },
      { id: "c", text: "Compute", rationale: "Compute is the processing capacity the workload needs. The cluster provides that. The room cannot supply the electricity to run it." },
      { id: "d", text: "Proprietary vs. open source", rationale: "This compares vendor support with transparency and freedom from license lock-in. It has nothing to do with the room's electrical rating." },
    ],
    correct: ["a"],
    explanation: "The technical considerations in objective 3.1 include availability, resilience, proprietary versus open source, usability, responsibility, compute, power requirements and ease of recovery. Power requirements cover electricity and cooling, and they can rule out an on-premises option.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-3-1-305",
    objectiveId: "3.1",
    subtopicId: "3.1.d",
    lessonId: "les-3-1-infrastructure-models",
    topic: "Ownership",
    difficulty: "intermediate",
    type: "single",
    stem: "Harborview Dental is about to sign a five-year contract for hosted servers. The draft does not say who the configured servers and the stored patient records belong to, or what is handed back when the contract ends. Which business consideration has been left unresolved?",
    choices: [
      { id: "a", text: "Cost", rationale: "Cost compares capital spending with operating spending. The gap in the draft is about who the assets belong to, not what they cost." },
      { id: "b", text: "Data sovereignty", rationale: "Data sovereignty is about which country's laws apply to data because of where it is stored. The gap in the draft is about who the data belongs to." },
      { id: "c", text: "Environmental requirements", rationale: "Environmental requirements cover the facilities, climate and physical conditions the equipment needs." },
      { id: "d", text: "Ownership", rationale: "Correct. Ownership is the question of who owns the infrastructure and the data, and the draft does not answer it." },
    ],
    correct: ["d"],
    explanation: "The business considerations in objective 3.1 are data sovereignty, data classification, cost, ownership, environmental requirements, scalability and risk. Ownership asks who owns the infrastructure and the data. It should be settled before a contract is signed, not when it ends.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },

  // ------------------------------------------------------------------ 3.2
  {
    ...base,
    id: "q-3-2-301",
    objectiveId: "3.2",
    subtopicId: "3.2.a",
    lessonId: "les-3-2-zones-placement",
    topic: "Failure modes for doors",
    difficulty: "intermediate",
    type: "single",
    stem: "A power cut at Pinecrest Timber takes the door control system offline. The system controls the door on the main emergency exit route and the door of the server room. How should the two doors be designed to behave when power is lost?",
    choices: [
      { id: "a", text: "Both doors unlock", rationale: "Unlocking the exit route is right. An unlocked server room gives up the protection of the systems inside." },
      { id: "b", text: "The exit door unlocks and the server room door stays locked", rationale: "Correct. Doors on exit routes must let people out, which protects life safety. The server room door fails secure to protect what is inside." },
      { id: "c", text: "The exit door stays locked and the server room door unlocks", rationale: "This gets both doors wrong. People could be trapped on the exit route, and the server room is left open." },
      { id: "d", text: "Both doors stay locked", rationale: "A locked door on an emergency exit route could trap people. Life safety comes first on exit routes." },
    ],
    correct: ["b"],
    explanation: "A device that fails closed (fails secure) blocks traffic or keeps a door locked, which protects confidentiality and integrity at the cost of availability. A device that fails open protects availability and, in physical security, life safety. Doors on emergency exit routes must let people out in a power failure, while a server room door fails secure.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-3-2-302",
    objectiveId: "3.2",
    subtopicId: "3.2.b",
    lessonId: "les-3-2-zero-trust-access",
    topic: "Policy administrator",
    difficulty: "exam",
    type: "single",
    stem: "The exhibit shows how a request for the payroll application is handled in the Zero Trust design at Northgate Robotics. Which logical component is Component B?",
    exhibit:
      "1  Laptop asks the gateway for the payroll application\n" +
      "2  Component A checks identity, device state and policy, and decides: grant\n" +
      "3  Component B issues a session credential and tells the gateway to open the path\n" +
      "4  Gateway forwards the laptop's traffic to payroll and monitors the session\n" +
      "5  Session ends; Component B tells the gateway to close the path",
    choices: [
      { id: "a", text: "Policy administrator", rationale: "Correct. The policy administrator carries out the decision. It sets up or shuts down the path and the session credentials." },
      { id: "b", text: "Policy engine", rationale: "The policy engine makes the decision to grant or deny access. In the exhibit that is Component A." },
      { id: "c", text: "Policy enforcement point", rationale: "The enforcement point sits in front of the resource and enables, monitors and ends connections. In the exhibit that is the gateway." },
      { id: "d", text: "Implicit trust zone", rationale: "The implicit trust zone is the area behind the last enforcement point. It is not a component and it issues nothing." },
    ],
    correct: ["a"],
    explanation: "In NIST SP 800-207 the policy engine decides whether to grant access, and the policy administrator carries out that decision by setting up or shutting down the path and the session credentials. Together they form the policy decision point. The policy enforcement point sits in front of the resource. These components talk on the control plane, and application traffic flows on the data plane once the path exists.",
    sourceIds: ["nist-sp800-207"],
  },
  {
    ...base,
    id: "q-3-2-303",
    objectiveId: "3.2",
    subtopicId: "3.2.c",
    lessonId: "les-3-2-zero-trust-access",
    topic: "Cloud access security broker",
    difficulty: "intermediate",
    type: "single",
    stem: "Lakeside Outfitters learns that staff have been uploading customer lists to file-sharing services that IT never approved. The company wants to find out which cloud applications are in use and to control the data that goes into them. Which service is built for this?",
    choices: [
      { id: "a", text: "Zero Trust network access", rationale: "ZTNA gives per-application access to the company's own applications, based on identity and device. It does not discover outside cloud services." },
      { id: "b", text: "Secure web gateway", rationale: "A secure web gateway filters web traffic and blocks malicious sites. Discovering cloud application use and controlling the data in it is the broker's job." },
      { id: "c", text: "Managed file transfer", rationale: "Managed file transfer gives an approved, encrypted way to send files. It does not find or control the cloud applications staff choose for themselves." },
      { id: "d", text: "Cloud access security broker", rationale: "Correct. A cloud access security broker discovers and controls the use of cloud applications and the data in them." },
    ],
    correct: ["d"],
    explanation: "Security Service Edge delivers security controls as a cloud service close to users. Its usual components are a secure web gateway, which filters web traffic, a cloud access security broker, which discovers and controls the use of cloud applications and the data in them, and Zero Trust network access, which gives per-application access.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-3-2-304",
    objectiveId: "3.2",
    subtopicId: "3.2.d",
    lessonId: "les-3-3-data-fundamentals",
    topic: "Reviewing accounts for least privilege",
    difficulty: "exam",
    type: "single",
    stem: "An auditor at Willowcreek Analytics reviews the four accounts shown. Which account breaks the principle of least privilege?",
    exhibit:
      "Account       Type     Used for                       Member of\n" +
      "j.ortiz       Person   Email, browsing, documents     Staff\n" +
      "j.ortiz-adm   Person   Server administration only     Server Admins\n" +
      "m.castillo    Person   Email, browsing, server work   Staff, Domain Admins\n" +
      "svc-report$   gMSA     Reporting service              Report Readers",
    choices: [
      { id: "a", text: "j.ortiz", rationale: "This is a standard account for everyday work with no administrative rights, which is how it should be." },
      { id: "b", text: "j.ortiz-adm", rationale: "A separate privileged account used only for administration is the recommended pattern." },
      { id: "c", text: "m.castillo", rationale: "Correct. One account holds domain administrator rights and is also used for email and browsing. Administrators should keep a separate privileged account for admin tasks only." },
      { id: "d", text: "svc-report$", rationale: "The service runs under a gMSA that belongs only to the group it needs and to no privileged group." },
    ],
    correct: ["c"],
    explanation: "Least privilege means every user and service gets only the access its job needs. Administrators use a separate privileged account only for administrative tasks, and a standard account for email and browsing. Service accounts follow the same rule: a gMSA should be kept out of privileged groups and given only the rights the service needs.",
    sourceIds: ["comptia-secplus-v8-objectives", "ms-gmsa-secure"],
  },

  // ------------------------------------------------------------------ 3.3
  {
    ...base,
    id: "q-3-3-301",
    objectiveId: "3.3",
    subtopicId: "3.3.a",
    lessonId: "les-3-3-data-fundamentals",
    topic: "Tools for unstructured data",
    difficulty: "intermediate",
    type: "single",
    stem: "Copperline Freight already encrypts its customer database and masks its sensitive columns. A review now finds customer bank details in emails, chat messages and scanned delivery notes on file shares. Which set of tools is suited to the data that the review found?",
    choices: [
      { id: "a", text: "Column masking and stricter field validation", rationale: "Masking columns and validating fields work on structured data with a defined model. Emails, chats and scans have no columns or fields." },
      { id: "b", text: "Discovery, labeling and data loss prevention", rationale: "Correct. The findings are unstructured data, which is harder to find, classify and control. Discovery, labeling and data loss prevention are the tools for it." },
      { id: "c", text: "A second database server with replication", rationale: "Replication copies a database for resilience. It does nothing about sensitive details scattered through messages and files." },
      { id: "d", text: "Database activity monitoring and row-level access", rationale: "These are database controls for structured data. The bank details that the review found sit outside any database." },
    ],
    correct: ["b"],
    explanation: "Structured data fits a defined model, such as rows and columns, and is protected with database controls like encryption and masking. Unstructured data, such as documents, emails, chat messages and images, has no fixed model and makes up most of an organization's data. It needs discovery, labeling and data loss prevention.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-3-3-302",
    objectiveId: "3.3",
    subtopicId: "3.3.c",
    lessonId: "les-3-3-data-protection",
    topic: "Data transpose",
    difficulty: "intermediate",
    type: "single",
    stem: "Before sending a file of customer account numbers to a partner, a developer at Harborview Dental 'protects' each number by swapping the positions of its digits in a fixed pattern. No key is involved. Which description of this method is accurate?",
    choices: [
      { id: "a", text: "Transposition: anyone who finds the pattern can reverse it", rationale: "Correct. Data transposition rearranges data so that it is not readable in its original form. It is a weak, reversible obscuring technique and no substitute for encryption." },
      { id: "b", text: "Tokenization: only a secured vault can map the values back", rationale: "Tokenization replaces a value with a random token that has no mathematical relationship to it. Here every digit is still present and has only been moved." },
      { id: "c", text: "Hashing: the original numbers cannot be recovered by anyone", rationale: "A hash is one-way. Swapping the digits back in the same pattern recovers every number." },
      { id: "d", text: "Masking: part of each number is hidden from the partner", rationale: "Masking hides part of a value from the viewer. Here the partner receives every digit of every number." },
    ],
    correct: ["a"],
    explanation: "Data transposition rearranges data, for example by swapping the positions of characters or the order of fields. It is a form of obfuscation, and a weak one: it is reversible by anyone who works out the arrangement. Encryption, which depends on a protected key, is the method for keeping data confidential in transit.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-3-3-303",
    objectiveId: "3.3",
    subtopicId: "3.3.d",
    lessonId: "les-3-3-data-protection",
    topic: "Data operator",
    difficulty: "exam",
    type: "single",
    stem: "Pinecrest Timber documents the data roles for its customer records as shown. Which row of the exhibit describes its role incorrectly?",
    exhibit:
      "Role        Held by               Described as\n" +
      "Owner       Head of sales         Sets the classification and who may have access\n" +
      "Custodian   Infrastructure team   Runs the backups, encryption and access settings\n" +
      "Steward     Customer data lead    Looks after data quality, meaning and correct use\n" +
      "Operator    Order entry clerks    Decide the classification of each new record",
    choices: [
      { id: "a", text: "Owner", rationale: "The owner is a senior business person accountable for the data, who sets its classification and who may access it. The row is right." },
      { id: "b", text: "Custodian", rationale: "The custodian implements and operates the controls day to day, such as backups, encryption and access settings. The row is right." },
      { id: "c", text: "Steward", rationale: "The steward looks after data quality, meaning and correct use, often for one business domain. The row is right." },
      { id: "d", text: "Operator", rationale: "Correct. An operator works with the data in a system as part of the job, following the rules set for it. Deciding the classification belongs to the owner." },
    ],
    correct: ["d"],
    explanation: "The data owner is accountable for the data and sets its classification and access. The custodian operates the controls. The steward looks after quality, meaning and correct use. A data operator works with the data in a system as part of the job and follows the rules that the others set.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-3-3-304",
    objectiveId: "3.3",
    subtopicId: "3.3.e",
    lessonId: "les-3-3-data-protection",
    topic: "Purging magnetic tape",
    difficulty: "exam",
    type: "single",
    stem: "Riverbend Water is retiring 200 old magnetic backup tapes. The data on them was never encrypted. Policy says that the tapes must be purged, not merely cleared, before they leave the building. Which method meets the policy?",
    choices: [
      { id: "a", text: "Overwrite each tape once with zeros", rationale: "Overwriting is the clear method. One pass is enough to clear media, but the policy asks for purge." },
      { id: "b", text: "Cryptographic erase", rationale: "Cryptographic erase destroys the key that protects encrypted data. These tapes were never encrypted, so there is no key to destroy." },
      { id: "c", text: "Degauss each tape on site", rationale: "Correct. Degaussing is a purge method for legacy magnetic media such as these tapes." },
      { id: "d", text: "Delete the backup catalog entries", rationale: "Deleting catalog entries removes the index, not the data on the tapes. It is not a sanitization method." },
    ],
    correct: ["c"],
    explanation: "NIST SP 800-88 Rev. 2 describes three sanitization methods. Clear overwrites the media, and one pass is enough. Purge includes degaussing legacy magnetic media and, under strict conditions, cryptographic erase. Destroy includes incineration. Cryptographic erase depends on the data having been encrypted with a key that can be destroyed.",
    sourceIds: ["nist-sp800-88r2-faq"],
  },

  // ------------------------------------------------------------------ 3.4
  {
    ...base,
    id: "q-3-4-301",
    objectiveId: "3.4",
    subtopicId: "3.4.a",
    lessonId: "les-3-4-resilience",
    topic: "Choosing among candidate sites",
    difficulty: "exam",
    type: "single",
    stem: "Copperline Freight's primary data center stands on a river flood plain. Its dispatch system is rated high-impact and must be running again within two hours of a disaster. Which candidate site in the exhibit fits BEST?",
    exhibit:
      "Site  Distance             On site today                              Data\n" +
      "A     2 km (same valley)   All servers and network, staffed           Replicated hourly\n" +
      "B     90 km                All servers and network, staffed           Replicated hourly\n" +
      "C     95 km                Some servers; the rest must be delivered   Restored from backup\n" +
      "D     110 km               Space, power and cooling only              Restored from backup",
    choices: [
      { id: "a", text: "Site A", rationale: "Site A is a hot site, but it lies in the same valley. One flood could take out the primary site and the alternate together." },
      { id: "b", text: "Site B", rationale: "Correct. Site B is a hot site, ready to take over quickly, and far enough away that one flood should not hit both. NIST maps high-impact systems to a hot site." },
      { id: "c", text: "Site C", rationale: "Site C is a warm site. Waiting for hardware to be delivered and for data to be restored will not meet a two-hour target." },
      { id: "d", text: "Site D", rationale: "Site D is a cold site, the cheapest and the slowest. Hardware must be acquired and installed before any data is restored." },
    ],
    correct: ["b"],
    explanation: "A cold site has space and basic infrastructure only, a warm site is partly equipped, and a hot site is configured with the hardware and staff to take over quickly. NIST SP 800-34 maps high-impact systems to a hot site. The site must also be far enough away that one flood, earthquake or regional power failure does not hit both sites.",
    sourceIds: ["nist-sp800-34r1"],
  },
  {
    ...base,
    id: "q-3-4-302",
    objectiveId: "3.4",
    subtopicId: "3.4.b",
    lessonId: "les-3-4-resilience",
    topic: "UPS and generator",
    difficulty: "intermediate",
    type: "single",
    stem: "The server room at Northgate Robotics lost power as shown in the exhibit. Which statement about its power design is accurate?",
    exhibit:
      "14:02:10  Utility power lost\n" +
      "14:02:10  UPS on battery, estimated runtime 12 minutes\n" +
      "14:02:40  Generator start failed: fuel valve closed\n" +
      "14:14:05  UPS battery exhausted\n" +
      "14:14:05  Servers lost power",
    choices: [
      { id: "a", text: "The UPS failed, because it should carry the load for hours", rationale: "A UPS provides short-term battery power, enough to ride through a brief cut or to shut down cleanly. Twelve minutes on battery is the UPS doing its job." },
      { id: "b", text: "A surge protector would have kept the servers running", rationale: "A surge protector guards equipment against voltage spikes. It provides no backup power at all." },
      { id: "c", text: "The UPS worked, but the generator failed to take over from it", rationale: "Correct. The UPS covers the gap while the generator starts. The generator is what carries a long outage, and here it never started." },
      { id: "d", text: "Dual power supplies in each server would have prevented it", rationale: "Redundant power supplies cover the failure of one supply or one circuit. With utility power gone and no generator, every supply loses its feed." },
    ],
    correct: ["c"],
    explanation: "A UPS gives short-term battery power to ride through brief cuts or shut down cleanly. A generator is fuel-powered and carries long outages, and the UPS covers the gap while it starts. A redundant power supply protects against the loss of one supply or circuit, and a surge protector provides no backup power.",
    sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-34r1"],
  },
  {
    ...base,
    id: "q-3-4-303",
    objectiveId: "3.4",
    subtopicId: "3.4.c",
    lessonId: "les-3-4-backups-metrics",
    topic: "Retention",
    difficulty: "exam",
    type: "single",
    stem: "Ransomware encrypts the file servers at Willowcreek Analytics on 20 March. The investigation shows that the attackers got in and planted their tools on 1 March. The company keeps seven days of nightly backups, and every one of them contains the attackers' tools. Which property of the backup design was inadequate?",
    choices: [
      { id: "a", text: "Scope", rationale: "Scope is what gets backed up. The servers were in scope. The copies simply do not go back far enough." },
      { id: "b", text: "Immutability", rationale: "Immutability stops backups from being altered or deleted. These backups were not tampered with. They were all taken after the intrusion." },
      { id: "c", text: "Frequency", rationale: "Nightly backups limit how much recent work is lost. Taking them more often would not produce a copy from before 1 March." },
      { id: "d", text: "Retention", rationale: "Correct. Retention is how long backups are kept. It must be long enough to recover from problems discovered late, because attackers may be inside for weeks before ransomware runs." },
    ],
    correct: ["d"],
    explanation: "Retention is how long backups are kept. It has to be long enough to recover from problems that are discovered late and to meet legal requirements, without keeping old data so long that it becomes a liability. Seven days of backups cannot reach back past an intrusion that began nineteen days earlier.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-3-4-304",
    objectiveId: "3.4",
    subtopicId: "3.4.d",
    lessonId: "les-3-4-backups-metrics",
    topic: "Reading recovery figures together",
    difficulty: "advanced",
    type: "multiple",
    stem: "The order system at Lakeside Outfitters has a maximum tolerable downtime of 12 hours, an RTO of 8 hours and an RPO of 1 hour. Last year its measured MTTR was 10 hours. Which TWO conclusions are sound? (Choose TWO.)",
    choices: [
      { id: "a", text: "The RTO is set wrongly, because it must be longer than the MTD", rationale: "It is the other way round. The RTO must normally be shorter than the maximum tolerable downtime, and 8 hours is shorter than 12." },
      { id: "b", text: "Backups or replication must run at least once an hour", rationale: "Correct. The RPO drives backup frequency. An RPO of one hour means backups or replication at least hourly." },
      { id: "c", text: "The RPO shows that the system may be down for up to one hour", rationale: "The RPO is the maximum data loss measured in time, looking backward from the failure. Downtime is the subject of the RTO." },
      { id: "d", text: "Repairs take longer than the RTO, so the plan fails as it stands", rationale: "Correct. The RTO is a target and the MTTR is a measurement. When the measured MTTR is longer than the RTO, the plan does not work." },
      { id: "e", text: "The MTTR is a target that the business chose in advance", rationale: "MTTR is a measurement of what actually happens: total repair time divided by the number of failures. RTO and RPO are the targets." },
    ],
    correct: ["b", "d"],
    explanation: "RTO and RPO are targets set by the business. The RTO is the maximum time a system can be down and must normally be shorter than the maximum tolerable downtime. The RPO is the maximum data loss measured in time and drives backup frequency. MTTR and MTBF are measurements. If the measured MTTR is longer than the RTO, the plan does not work.",
    sourceIds: ["nist-sp800-34r1"],
  },
];
