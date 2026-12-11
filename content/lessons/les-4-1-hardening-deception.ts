import type { Lesson } from "@/lib/content/schemas";

export const LES_4_1_HARDENING_DECEPTION: Lesson = {
  id: "les-4-1-hardening-deception",
  examVersion: "SY0-801",
  objectiveIds: ["4.1"],
  subtopicIds: ["4.1.a", "4.1.b"],
  title: "Hardening, segmentation and deception",
  estimatedMinutes: 35,
  status: "authored",
  overview:
    "Welcome to Domain 4, Security Operations: the largest domain at 27% of the exam. Domain 3 was about designing a secure architecture; Domain 4 is about running it day to day. " +
    "Objective 4.1 is a scenario objective: given a situation, apply the right mitigating control. Today covers the five core techniques (segmentation, access controls, hardening, sandboxing, monitoring and alerting) and the deception tools that catch intruders who get past them: honeypots, honeynets, honeyfiles, honeytokens and canary accounts.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think about securing a shop before opening day:\n\n" +
      "- **Hardening**: lock the back door, remove the spare key from under the mat, and take down the shelves nobody uses.\n" +
      "- **Access controls**: staff get keys only to the rooms they work in.\n" +
      "- **Segmentation**: the stock room, till area and office are separate rooms, so a thief in one isn't in all three.\n" +
      "- **Sandboxing**: open suspicious parcels in a sealed room out the back, not on the shop floor.\n" +
      "- **Monitoring and alerting**: cameras and an alarm that someone actually watches.\n" +
      "- **Deception**: a fake safe with an alarm inside. No honest person has any reason to touch it, so when it rings, you know.",
  },
  technical: [
    {
      heading: "Hardening",
      body:
        "**Hardening** reduces a system's attack surface by removing what it doesn't need and securing what remains. NIST SP 800-123 lays out the basic steps for a server:\n\n" +
        "1. **Patch and upgrade the operating system**: correct known vulnerabilities before the server goes into use, testing patches first.\n" +
        "2. **Remove or disable unnecessary services, applications and network protocols**: every extra service is another way in.\n" +
        "3. **Configure authentication**: remove or disable unneeded default accounts, change default names and passwords, and lock accounts after a limited number of failed attempts.\n" +
        "4. **Configure resource controls**: give users and services only the access they need; denying unnecessary write access protects integrity.\n" +
        "5. **Add security controls**: host-based firewall, anti-malware, host intrusion detection, patch management.\n" +
        "6. **Test**: scan for vulnerabilities periodically and run penetration tests.\n\n" +
        "In practice this is captured in a **secure baseline**: a documented, approved configuration applied to every system of a type, with drift from the baseline detected and corrected. Other common hardening measures: disabling unused ports, encrypting disks, and removing sample files and default content.",
      deepDive:
        "Hardening applies to everything, not only servers: workstations, mobile devices, switches and routers, cloud services, IoT and OT devices each have their own baselines. The exam often gives a device type and asks for the best first hardening step; 'change default credentials' and 'disable unnecessary services' are the usual answers.",
    },
    {
      heading: "Access controls and segmentation",
      body:
        "**Access controls** decide who or what can use a resource:\n\n" +
        "- **Permissions** on files, folders and applications, granted by role and limited to what's needed (least privilege).\n" +
        "- **Access control lists (ACLs)**: ordered allow and deny rules, on file systems and on network devices.\n" +
        "- Removing access quickly when people move or leave.\n\n" +
        "**Segmentation** as a mitigation (Day 24 and Day 25 covered it as architecture): dividing the network so a compromised device can only reach what its segment allows. It limits **lateral movement**, the attacker's spread from the first foothold to more valuable systems. When a vulnerable system can't be patched, such as a legacy medical device, placing it in its own tightly filtered segment is a common **compensating control**. **Isolation** takes this to the limit: an infected machine is cut off from the network entirely while it's investigated.",
    },
    {
      heading: "Sandboxing and monitoring",
      body:
        "**Sandboxing**: the NIST glossary defines a sandbox as a restricted, controlled execution environment that prevents potentially malicious software from accessing resources beyond those it's authorized to use. Uses:\n\n" +
        "- Opening email attachments and downloads in an isolated environment to watch what they do before delivery.\n" +
        "- Browsers and mobile operating systems running each site or app in its own sandbox.\n" +
        "- Testing patches or untrusted code away from production.\n\n" +
        "**Monitoring and alerting**: collecting logs and events, watching for signs of attack or failure, and notifying someone who can act. Monitoring without alerting is just storage; alerting without tuning buries real incidents in noise. It's both a detective control and what makes every other control verifiable: you learn that a firewall rule, a patch or an access restriction is working, or being bypassed, from what you monitor. Day 37 goes deep on this.",
    },
    {
      heading: "Deception and disruption technology",
      body:
        "Deception tools are fake resources placed where attackers will find them. Their value: **no legitimate user has any reason to touch them, so any interaction is a high-confidence alert**.\n\n" +
        "- **Honeypot**: the NIST glossary describes it as a system or resource designed to be attractive to potential intruders, like honey to bears. A decoy server that looks real but holds nothing of value.\n" +
        "- **Honeynet**: a network of honeypots imitating a real environment, used to observe how attackers move and what tools they use.\n" +
        "- **Honeyfile**: a bait file with a tempting name (`passwords.xlsx`, `payroll-2026.csv`) that alerts when opened or copied.\n" +
        "- **Honeytoken**: bait **data**: a fake credential, API key, database record or link that is never used legitimately. If it's ever used, it was stolen.\n" +
        "- **Canary account**: a decoy user or service account that nobody uses. Any sign-in attempt, or any query for it, signals an intruder exploring the directory.\n\n" +
        "Besides detection, deception **disrupts** attackers: it wastes their time, feeds them false information and reveals their methods, which become threat intelligence. Rules for using it safely: isolate honeypots so they can't be used as a stepping stone, monitor them closely, and never put real data in them.",
    },
  ],
  visuals: [
    {
      component: "ServerHardeningLab",
      caption: "Lab: harden a fictional server baseline, then match deception tools to scenarios",
      teaches: "Applies 4.1 hardening, access control and monitoring by finding ten weaknesses in a server's baseline report, and distinguishes honeypot, honeynet, honeyfile, honeytoken and canary account.",
    },
  ],
  realWorld: {
    heading: "Example: the account nobody should use",
    body:
      "Willowcreek Analytics (fictional) hardened its servers to a baseline and segmented its network, then added three cheap deception tools:\n\n" +
      "- a canary account called `svc-backup-admin` with a long random password that nothing uses\n" +
      "- a honeyfile named `client-passwords.xlsx` on the main file share\n" +
      "- a honeytoken cloud key in an internal code repository\n\n" +
      "Eight months later, at 03:12 on a Sunday, the canary account had three failed sign-ins from an accountant's laptop. There were no malware alerts. Because the canary has no legitimate use, the on-call analyst treated it as a real intrusion at once, isolated the laptop, and found an attacker using a stolen session to guess passwords for admin-looking accounts. The intrusion was contained within the user segment, before it reached a server.",
  },
  examFocus: [
    "Hardening first steps: patch, change default credentials, remove unnecessary services and ports, enable the host firewall.",
    "Can't patch a legacy device? Segment or isolate it as a compensating control.",
    "Segmentation limits lateral movement; isolation cuts a compromised host off entirely.",
    "Sandbox = restricted environment to run untrusted code or files safely.",
    "Honeypot = decoy system; honeynet = decoy network; honeyfile = bait file; honeytoken = bait data; canary account = decoy identity.",
    "Any interaction with a deception resource is suspicious because it has no legitimate use.",
  ],
  confusions: [
    {
      a: "Honeypot",
      b: "Honeytoken",
      distinction: "A honeypot is a decoy system attackers interact with; a honeytoken is a piece of bait data, such as a fake key or record, that alerts when used.",
    },
    {
      a: "Honeyfile",
      b: "Honeytoken",
      distinction: "A honeyfile is a bait file that alerts when opened; a honeytoken is any bait data item, which may sit inside a file, database or code.",
    },
    {
      a: "Segmentation",
      b: "Isolation",
      distinction: "Segmentation divides the network into controlled zones that still communicate as allowed; isolation removes a system's connectivity altogether.",
    },
    {
      a: "Sandboxing",
      b: "Segmentation",
      distinction: "Sandboxing confines a program or file while it runs; segmentation confines network traffic between groups of systems.",
    },
  ],
  terminology: [
    { term: "Hardening", definition: "Reducing a system's attack surface by removing what isn't needed and securing what remains." },
    { term: "Secure baseline", definition: "A documented, approved configuration applied to all systems of a type." },
    { term: "Lateral movement", definition: "An attacker's spread from an initial foothold to other systems in the network." },
    { term: "Compensating control", definition: "An alternative control used when the preferred one, such as patching, isn't possible." },
    { term: "Sandbox", definition: "A restricted, controlled execution environment for running untrusted code or files." },
    { term: "Honeypot", definition: "A decoy system designed to attract attackers and reveal their activity." },
    { term: "Honeynet", definition: "A network of honeypots that imitates a real environment." },
    { term: "Honeyfile", definition: "A bait file that triggers an alert when opened or copied." },
    { term: "Honeytoken", definition: "Bait data, such as a fake credential or record, that is never used legitimately." },
    { term: "Canary account", definition: "A decoy account with no legitimate use; any attempt to use it signals an intruder." },
  ],
  memoryAids: [
    "Hardening order: Patch, Prune (services), Passwords (defaults), Permissions, Protect (firewall), Prove (test).",
    "Pot = system, Net = network, File = file, Token = data, Canary = account.",
    "Nobody honest touches the fake safe.",
  ],
  checks: [
    { questionId: "q-4-1-001" },
    { questionId: "q-4-1-002" },
    { questionId: "q-4-1-003" },
    { questionId: "q-4-1-004" },
    { questionId: "q-4-1-005" },
    { questionId: "q-4-1-006" },
  ],
  summary: [
    "Hardening removes unnecessary services, fixes defaults, patches, restricts permissions and adds host controls, captured in a secure baseline.",
    "Access controls and segmentation limit what a compromised account or device can reach; isolation cuts it off.",
    "Sandboxing runs untrusted code or files in a restricted environment.",
    "Monitoring and alerting detect attacks and prove the other controls are working.",
    "Deception tools (honeypot, honeynet, honeyfile, honeytoken, canary account) give high-confidence alerts because they have no legitimate use.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-123", "nist-glossary-honeypot", "nist-glossary-sandbox"],
};
