import type { Lesson } from "@/lib/content/schemas";

export const LES_3_1_INFRASTRUCTURE_MODELS: Lesson = {
  id: "les-3-1-infrastructure-models",
  examVersion: "SY0-801",
  objectiveIds: ["3.1"],
  subtopicIds: ["3.1.b", "3.1.c", "3.1.d"],
  title: "On-premises, OT, microservices and segmentation",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "Yesterday was cloud. Today finishes objective 3.1 with the other architectures the exam lists: on-premises, air-gapped networks, operational technology (OT) and microservices, plus logical and physical segmentation. " +
    "Then come the two lists the exam uses to compare them: technical considerations (availability, resilience, proprietary vs. open source, usability, responsibility, compute, power, ease of recovery) and business considerations (data sovereignty, data classification, cost, ownership, environmental requirements, scalability, risk). " +
    "There is rarely one right architecture; the exam asks which one fits a stated requirement.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Choosing an architecture is like choosing where to keep valuables:\n\n" +
      "- **On-premises** is a safe in your own house: full control, but you maintain everything.\n" +
      "- **Air-gapped** is a safe in a room with no doors to the street: very hard to reach remotely, but awkward to use and still at risk from anyone who walks in with a USB stick.\n" +
      "- **OT** is the machinery in the basement, like the boiler. If it stops, people get hurt, so keeping it running safely matters more than anything else.\n" +
      "- **Microservices** are many small lockers instead of one big safe: one broken locker doesn't expose the rest, but there are many more locks to look after.\n\n" +
      "**Segmentation** is putting walls between rooms so a burglar in the hallway can't walk straight into the vault.",
  },
  technical: [
    {
      heading: "On-premises and air-gapped networks",
      body:
        "**On-premises**: the organization owns and runs the hardware in its own facilities.\n\n" +
        "- Security implications: full control and visibility of every layer, and data location is known. But the organization carries **all** responsibility: physical security, power, cooling, patching, hardware refresh and disaster recovery. Scaling means buying hardware ahead of demand.\n\n" +
        "**Air-gapped network**: a network with no connection, wired or wireless, to untrusted networks such as the internet.\n\n" +
        "- Strength: remote attackers cannot reach it directly. Used for classified systems, some safety systems and offline backups.\n" +
        "- Weaknesses: updates and data must cross the gap by removable media or controlled transfer, which is slow and is itself an attack path (malware on a USB drive can cross an air gap). Patching lags. Insiders and physical access still matter.\n" +
        "- An air gap is only real if it is verified: a forgotten wireless card, a maintenance modem or a 'temporary' cable breaks it.",
    },
    {
      heading: "Operational technology (OT)",
      body:
        "NIST SP 800-82 Rev. 3 describes OT as programmable systems and devices that **interact with the physical environment**: industrial control systems, building automation, transportation systems and similar.\n\n" +
        "How OT security differs from IT:\n\n" +
        "- **Priorities**: OT typically prioritizes integrity and availability, then confidentiality, with **safety** as the overarching priority. A wrong valve setting or a stopped pump can hurt people.\n" +
        "- **Long life cycles**: OT runs for many years, often on operating systems and protocols unfamiliar to IT staff.\n" +
        "- **Patching is hard**: NIST recommends applying patches as quickly as possible, but only after testing them under field conditions. Rebooting a controller may mean stopping a process.\n" +
        "- **Less isolation than before**: as OT adopts IT technology and connects to business networks, it is far less isolated than older systems were.\n\n" +
        "Main controls: **segment OT from the corporate network**. NIST recommends a DMZ with firewalls so traffic does not pass directly between corporate and OT networks, separate credentials for corporate and OT users, layered OT networks with the most critical communications in the most protected layer, and unidirectional gateways where data only needs to flow out.",
      deepDive:
        "Industrial control system (ICS) and supervisory control and data acquisition (SCADA) are the OT terms you will see most often. SCADA usually means control spread over a wide area, such as a pipeline or water network; 3.1 just asks you to recognize OT's security implications, not to design control loops.",
    },
    {
      heading: "Microservices",
      body:
        "A **microservices** architecture builds one application from many small, independently deployed services that talk to each other over APIs. NIST SP 800-204 lists the core features a microservices system must get right: authentication and access management, service discovery, secure communication, security monitoring, availability and resiliency (for example **circuit breakers**), load balancing and throttling.\n\n" +
        "- **Security gains**: a compromised or failing service can be isolated; each service can run with least privilege; small services are easier to review and patch; teams deploy independently.\n" +
        "- **Security costs**: many more network paths and APIs (a larger attack surface), service-to-service traffic that must be authenticated and encrypted, harder end-to-end monitoring and tracing, and more components to keep consistent.\n" +
        "- **Common patterns**: an **API gateway** at the edge centralizes authentication, rate limiting and routing; a **service mesh** handles service-to-service encryption and policy.",
    },
    {
      heading: "Logical and physical segmentation",
      body:
        "**Segmentation** divides a network so a compromise in one part cannot easily spread to another.\n\n" +
        "- **Physical segmentation**: separate hardware (switches, cables, sometimes buildings). Strongest separation and simplest to reason about, but costly and inflexible. An air gap is the extreme case.\n" +
        "- **Logical segmentation**: separation enforced in configuration on shared hardware, using VLANs, subnets, firewall rules, access control lists and cloud security groups. Flexible and cheap, but one misconfiguration can open a path.\n\n" +
        "NIST's OT guidance uses both: logical separation (firewalls, unidirectional gateways) by default, and physical separation where the risk requires it. Day 25 builds on this with security zones and device placement.",
    },
    {
      heading: "Technical and business considerations",
      body:
        "Objective 3.1 lists the factors used to compare architectures.\n\n" +
        "**Technical considerations**:\n\n" +
        "- **Availability** (is it up when needed?) and **resilience** (does it keep working or recover when parts fail?).\n" +
        "- **Proprietary vs. open source**: vendor support and accountability vs. transparency, flexibility and no license lock-in; either can have vulnerabilities.\n" +
        "- **Usability**: controls that are hard to use get bypassed.\n" +
        "- **Responsibility**: who must maintain and secure each layer (yesterday's shared responsibility).\n" +
        "- **Compute** and **power requirements**: processing capacity, plus electricity and cooling, which can rule out an on-premises option.\n" +
        "- **Ease of recovery**: how fast and reliably it can be restored.\n\n" +
        "**Business considerations**:\n\n" +
        "- **Data sovereignty**: data is subject to the laws of the country where it is stored or processed, so location can be a legal requirement.\n" +
        "- **Data classification**: more sensitive data demands stronger architecture (classified designs may require an air gap).\n" +
        "- **Cost** (capital vs. operating spend), **ownership** (who owns the infrastructure and data), **environmental requirements** (facilities, climate, physical conditions), **scalability** (can it grow?) and **risk** (what the organization is willing to accept).",
    },
  ],
  visuals: [
    {
      component: "ArchitecturePicker",
      caption: "Pick an architecture for three fictional businesses, then sort technical vs business considerations",
      teaches: "Applies 3.1 by matching on-premises, OT segmentation, microservices and air-gapped designs to requirements, and names the deciding considerations.",
    },
  ],
  realWorld: {
    heading: "Example: a water utility that connected its plant",
    body:
      "Riverbend Water (fictional) linked its treatment plant controllers to the office network so managers could see live dashboards. Months later, ransomware from a phishing email spread across the office network and reached the engineering workstations that program the controllers. Operators had to run the plant by hand for a week.\n\n" +
      "The rebuild:\n\n" +
      "1. A DMZ between the office and the plant, with firewalls on both sides, so no traffic passes directly between them.\n" +
      "2. A unidirectional gateway that pushes dashboard data out of the plant; nothing can be sent in through it.\n" +
      "3. Separate OT accounts that are not used anywhere on the corporate network.\n" +
      "4. Patches tested on a spare controller before being applied, in a planned maintenance window.\n\n" +
      "The deciding considerations were safety and availability (technical) and risk (business), not cost.",
  },
  examFocus: [
    "OT: safety first, then availability and integrity; long life cycles and slow, tested patching. Segment it from IT.",
    "Air gap = no connection to untrusted networks. Strong against remote attack, but removable media and insiders can still cross it.",
    "Microservices: better isolation and independent scaling, but a bigger API attack surface and harder monitoring.",
    "Physical segmentation = separate hardware; logical segmentation = VLANs, subnets, firewall rules and ACLs on shared hardware.",
    "Know which 3.1 considerations are technical and which are business, and pick the architecture the scenario's stated requirement points to.",
    "Data sovereignty: data is subject to the laws where it is stored or processed.",
  ],
  confusions: [
    {
      a: "Logical segmentation",
      b: "Physical segmentation",
      distinction: "Logical separates traffic by configuration on shared equipment (VLANs, ACLs); physical uses separate equipment and cabling. Physical is stronger and costlier.",
    },
    {
      a: "Air-gapped",
      b: "Segmented",
      distinction: "A segmented network still has controlled connections between zones; an air-gapped network has none to untrusted networks.",
    },
    {
      a: "Availability",
      b: "Resilience",
      distinction: "Availability is being up when needed; resilience is the ability to keep working or recover when components fail.",
    },
    {
      a: "Data sovereignty",
      b: "Data classification",
      distinction: "Sovereignty is about which country's laws apply because of where data is stored; classification is about how sensitive the data is.",
    },
  ],
  terminology: [
    { term: "On-premises", definition: "Infrastructure owned and operated by the organization in its own facilities." },
    { term: "Air-gapped network", definition: "A network with no connection to untrusted networks such as the internet." },
    { term: "Operational technology (OT)", definition: "Programmable systems that interact with the physical environment, such as industrial control systems and building automation." },
    { term: "Microservices", definition: "An architecture that builds an application from small, independently deployed services communicating over APIs." },
    { term: "Circuit breaker", definition: "A resiliency pattern that stops calls to a failing service so the failure does not cascade." },
    { term: "Unidirectional gateway", definition: "A device that lets data flow in only one direction, often used to send OT data out without allowing traffic in." },
    { term: "Logical segmentation", definition: "Separating network traffic through configuration such as VLANs, subnets and access control lists." },
    { term: "Physical segmentation", definition: "Separating networks using distinct hardware and cabling." },
    { term: "Data sovereignty", definition: "The principle that data is subject to the laws of the country where it is stored or processed." },
  ],
  memoryAids: [
    "OT order: Safety, then the plant keeps running, then secrets.",
    "Air gap: no wire, no wireless, but watch the USB stick.",
    "Many small lockers: microservices contain damage but multiply the locks.",
    "Logical = settings, physical = separate boxes.",
  ],
  checks: [
    { questionId: "q-3-1-013" },
    { questionId: "q-3-1-014" },
    { questionId: "q-3-1-015" },
    { questionId: "q-3-1-016" },
    { questionId: "q-3-1-017" },
    { questionId: "q-3-1-018" },
  ],
  summary: [
    "On-premises gives full control and full responsibility; scaling means buying hardware ahead of demand.",
    "Air-gapped networks resist remote attack but remain exposed to removable media and insiders, and patch slowly.",
    "OT puts safety first, has long life cycles and needs tested patching; segment it from corporate IT with a DMZ and one-way data flows.",
    "Microservices isolate failures and scale independently, at the cost of more APIs to secure and monitor.",
    "Segmentation can be physical (separate hardware) or logical (VLANs, ACLs, firewall rules).",
    "Compare architectures using technical considerations (availability, resilience, recovery, power, compute) and business ones (sovereignty, classification, cost, ownership, scalability, risk).",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-82r3", "nist-sp800-204"],
};
