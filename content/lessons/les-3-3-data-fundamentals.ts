import type { Lesson } from "@/lib/content/schemas";

export const LES_3_3_DATA_FUNDAMENTALS: Lesson = {
  id: "les-3-3-data-fundamentals",
  examVersion: "SY0-801",
  objectiveIds: ["3.2", "3.3"],
  subtopicIds: ["3.2.d", "3.3.a", "3.3.b"],
  title: "Identity architecture and data fundamentals",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "Two linked ideas today. First, the identity side of objective 3.2: service accounts that manage their own passwords (gMSAs), least privilege accounts, and privilege creep. " +
    "Second, the start of objective 3.3 (protecting data): the types of data, the three states data can be in, and the classification labels organizations put on it. " +
    "You can't protect data well until you know what it is, where it is, and who can reach it.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think of a hotel:\n\n" +
      "- **Least privilege** is giving each guest a key card that opens their room and the gym, not every room.\n" +
      "- **Privilege creep** is a guest who changed rooms three times and still has working cards for all three.\n" +
      "- A **gMSA** is like the hotel's own lock system changing the cleaning robot's access code automatically every month, so no human has to remember or share it.\n\n" +
      "And for data, think of a letter:\n\n" +
      "- Sitting in a drawer, it's **at rest**. In the post, it's **in transit**. Open on someone's desk being read, it's **in use**.\n" +
      "- The stamp on the envelope (PUBLIC, CONFIDENTIAL, TOP SECRET) is its **classification**, telling everyone how carefully to handle it.",
  },
  technical: [
    {
      heading: "Identity management: gMSAs, least privilege and privilege creep",
      body:
        "**Service accounts** run applications and scheduled jobs rather than people. Traditionally they had passwords set by an administrator, rarely changed, shared among admins and copied into config files: a favorite target.\n\n" +
        "**Group Managed Service Accounts (gMSAs)** solve this in Windows domains. Per Microsoft's documentation:\n\n" +
        "- The operating system manages the password, not an administrator. It is 240 bytes, randomly generated, and changed every 30 days automatically.\n" +
        "- One gMSA can be used by the same service on **multiple servers** (a server farm or load-balanced service), so there's no manual password synchronization.\n" +
        "- The servers that run the service (member hosts) get the current password from a domain controller; no person needs to know or type it.\n" +
        "- Still apply least privilege: remove gMSAs from privileged groups, grant only the rights the service needs, and audit their access.\n\n" +
        "**Least privilege access accounts**: every user and service gets only the access needed for its job. Administrators use a separate, privileged account only for admin tasks, and a standard account for email and browsing.\n\n" +
        "**Privilege creep**: access builds up over time as people change roles, join projects, or get temporary exceptions that are never removed. Fix it with access reviews (recertification), removing old-role access when someone moves, expiring temporary grants, and role-based access so permissions follow the role, not the person's history.",
    },
    {
      heading: "Data types",
      body:
        "- **Structured data** fits a defined model: rows and columns in a database, fields in a form. Easy to search, label and protect with database controls.\n" +
        "- **Unstructured data** has no fixed model: documents, emails, chat messages, images, video. It makes up most of an organization's data and is harder to find, classify and control. Sensitive details often hide in it (a customer list pasted into an email).\n\n" +
        "The distinction matters because tools differ: database encryption and masking for structured data; discovery, labeling and data loss prevention for unstructured data.",
    },
    {
      heading: "Data states",
      body:
        "- **At rest**: stored on disk, in a database, on backup media or in cloud storage. Protect with encryption at rest (full-disk, database, file-level), access control and key management.\n" +
        "- **In transit** (in motion): moving across a network. Protect with encrypted channels: TLS, IPsec VPNs, SSH/SFTP.\n" +
        "- **In use**: being processed in memory by an application or viewed by a user. It's usually decrypted at this point, so protect it with access control, least privilege, session controls, endpoint protection, and where available hardware-based secure enclaves.\n\n" +
        "Data moves between states constantly: a record is at rest in the database, in transit to a user's browser, then in use on screen. A complete design protects every state.",
    },
    {
      heading: "Data classifications",
      body:
        "Classification labels tell people and systems how to handle data. Objective 3.3 lists: **public, sensitive, confidential, restricted, critical, secret, top secret**.\n\n" +
        "**Government (US national security)** levels are defined in Executive Order 13526 by the damage unauthorized disclosure could cause:\n\n" +
        "- **Top secret**: exceptionally grave damage to national security.\n" +
        "- **Secret**: serious damage.\n" +
        "- **Confidential**: damage.\n\n" +
        "**Commercial** organizations define their own schemes, often with 3 to 5 levels. Typical meanings:\n\n" +
        "- **Public**: approved for anyone; no harm if disclosed.\n" +
        "- **Sensitive** / **confidential**: internal or business-sensitive data that would harm the organization or individuals if disclosed.\n" +
        "- **Restricted**: the most tightly limited data, often regulated (personal, health or payment data), available only to named roles.\n" +
        "- **Critical**: data the organization can't operate without; the label stresses availability and integrity as much as secrecy.\n\n" +
        "Higher labels bring stronger handling rules: encryption, limited access, marking, logging and secure disposal. The data owner decides the label (Day 28 covers data roles).",
      deepDive:
        "Exam tip: when a question uses a commercial label, look at the scenario's wording, such as 'only HR and payroll may access' or 'the business stops without it', rather than assuming every organization uses the same names in the same order.",
    },
  ],
  visuals: [
    {
      component: "DataLabeler",
      caption: "Name each item's data state and its protection, label data with an example scheme, then fix privilege creep",
      teaches: "Applies 3.3 data states and classifications, and 3.2 least privilege, by choosing state-appropriate protections, sorting data into labels and removing leftover access after a role change.",
    },
  ],
  realWorld: {
    heading: "Example: a shared service account and a forgotten admin right",
    body:
      "Harborview Dental's (fictional) scheduling application ran on three servers under one service account whose password hadn't changed in six years. It was in a script on a file share. A contractor copied the script, and later the password was used to read the patient database.\n\n" +
      "The fix:\n\n" +
      "1. The service now runs under a gMSA: no human knows the password and it changes every 30 days.\n" +
      "2. The gMSA only has the database rights the scheduler needs.\n" +
      "3. A quarterly access review found 14 staff with access left over from previous roles, including a receptionist who could still approve refunds.\n" +
      "4. Patient records were labeled restricted, encrypted at rest and in transit, and viewing is logged.",
  },
  examFocus: [
    "gMSA = automatically managed service account password (rotated by the OS), usable across multiple servers.",
    "Privilege creep = access that builds up as roles change; fix with access reviews and removing old-role access.",
    "Structured data fits a model (databases); unstructured doesn't (documents, email, media).",
    "At rest: encrypt storage. In transit: encrypt the channel. In use: access control, session limits, secure enclaves.",
    "Government: top secret (exceptionally grave damage), secret (serious), confidential (damage).",
    "Commercial labels vary by organization; read the scenario's handling rules.",
  ],
  confusions: [
    {
      a: "Least privilege",
      b: "Privilege creep",
      distinction: "Least privilege is the goal (only what's needed); privilege creep is the drift away from it as access accumulates over time.",
    },
    {
      a: "Data in transit",
      b: "Data in use",
      distinction: "In transit is moving across a network; in use is being processed in memory or viewed, usually decrypted.",
    },
    {
      a: "Secret",
      b: "Top secret",
      distinction: "Secret applies when disclosure could cause serious damage; top secret, exceptionally grave damage.",
    },
    {
      a: "Restricted",
      b: "Critical",
      distinction: "Restricted is about how few people may see data; critical is about how essential data is to keep the organization running.",
    },
  ],
  terminology: [
    { term: "Service account", definition: "A non-human account that runs an application, service or scheduled job." },
    { term: "Group Managed Service Account (gMSA)", definition: "A Windows domain service account whose password is generated and rotated automatically and that can be used across multiple servers." },
    { term: "Privilege creep", definition: "Gradual accumulation of access rights beyond what a person's current role needs." },
    { term: "Access review", definition: "A periodic check that each account's access is still needed, also called recertification." },
    { term: "Structured data", definition: "Data organized in a defined model such as database rows and columns." },
    { term: "Unstructured data", definition: "Data without a predefined model, such as documents, email, images and video." },
    { term: "Data at rest", definition: "Data stored on media, in databases or in cloud storage." },
    { term: "Data in transit", definition: "Data moving across a network." },
    { term: "Data in use", definition: "Data being processed in memory or actively viewed." },
    { term: "Data classification", definition: "Labeling data by sensitivity or criticality to set how it must be handled." },
  ],
  memoryAids: [
    "Drawer, post, desk: at rest, in transit, in use.",
    "Government damage ladder: damage, serious, exceptionally grave (confidential, secret, top secret).",
    "Moved roles? Move the access too.",
  ],
  checks: [
    { questionId: "q-3-2-025" },
    { questionId: "q-3-2-026" },
    { questionId: "q-3-3-001" },
    { questionId: "q-3-3-002" },
    { questionId: "q-3-3-003" },
    { questionId: "q-3-3-004" },
  ],
  summary: [
    "gMSAs remove human-managed service account passwords: the OS generates and rotates them, across multiple servers.",
    "Least privilege accounts give only what each role needs; privilege creep is fixed by access reviews and removing old access.",
    "Structured data fits a model; unstructured data (documents, email, media) is most data and hardest to control.",
    "Protect every state: encrypt at rest and in transit, and control access, sessions and endpoints for data in use.",
    "Classification sets handling rules: government levels by damage, commercial labels defined by each organization.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "ms-gmsa-overview", "ms-gmsa-secure", "eo-13526"],
};
