import type { Lesson } from "@/lib/content/schemas";

export const LES_3_4_RESILIENCE: Lesson = {
  id: "les-3-4-resilience",
  examVersion: "SY0-801",
  objectiveIds: ["3.4"],
  subtopicIds: ["3.4.a", "3.4.b"],
  title: "Resilience: sites, diversity and redundancy",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "Objective 3.4 asks why resilience and recovery matter in security architecture. Availability is the 'A' in the CIA triad, and attackers (ransomware, denial of service) and accidents (power cuts, floods, failed disks) both threaten it. " +
    "Today covers where you recover to (hot, warm and cold sites), how platform diversity limits shared failures, and the redundancy solutions that keep services running: load balancing, clustering, autoscaling, high availability, multicloud, power and storage. Tomorrow covers backups and recovery metrics.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think of a restaurant that can't afford to close:\n\n" +
      "- **Redundancy** is having two ovens, so dinner service continues when one breaks.\n" +
      "- A **UPS** is a battery that keeps the tills on for a few minutes; a **generator** keeps the whole kitchen going through a long power cut.\n" +
      "- A **hot site** is a second, fully stocked kitchen across town, ready to open within the hour. A **warm site** has the equipment but needs food delivered. A **cold site** is an empty room with gas and water connected.\n" +
      "- **Diversity** is buying from two suppliers, so one recall doesn't empty your fridge.\n\n" +
      "Faster recovery costs more. The skill is spending in proportion to how much downtime hurts.",
  },
  technical: [
    {
      heading: "Recovery sites: hot, warm and cold",
      body:
        "An alternate site is where operations move when the primary site is unusable. NIST SP 800-34 Rev. 1 describes:\n\n" +
        "- **Cold site**: a facility with space and basic infrastructure (power, telecommunications, environmental controls) but no equipment. **Cheapest**, but slowest: hardware must be acquired and installed, then data restored.\n" +
        "- **Warm site**: partially equipped with some or all of the hardware, software, telecommunications and power. Middle cost, middle recovery time.\n" +
        "- **Hot site**: sized and configured with the needed hardware, infrastructure and support staff, ready to take over quickly. **Expensive**, fast.\n" +
        "- **Mirrored site** (beyond the three in the objectives): fully redundant with real-time data mirroring; the most expensive option, with close to continuous availability.\n\n" +
        "NIST maps site choice to impact: low-impact systems can use a cold site, moderate-impact a cold or warm site, and high-impact a hot site.\n\n" +
        "**Environmental** considerations when choosing a site: far enough away that one flood, earthquake or regional power failure doesn't hit both sites, but reachable by staff; plus cooling, fire suppression and physical security at the site itself.",
    },
    {
      heading: "Platform diversity: vendor, hardware and virtualization",
      body:
        "If everything runs on one platform, one flaw or one supplier failure can take everything down. Platform diversity reduces that shared risk:\n\n" +
        "- **Vendor platform**: using more than one vendor or cloud provider for critical layers, so a vendor outage, vulnerability or contract dispute doesn't stop the business.\n" +
        "- **Hardware**: avoiding a single hardware model or batch everywhere; a firmware bug or faulty batch then hits only part of the estate.\n" +
        "- **Virtualization**: virtual machines and containers aren't tied to one physical server, so workloads can be moved or restarted on other hardware, or at another site, quickly. This makes recovery faster and testing easier.\n\n" +
        "The cost of diversity is complexity: more platforms to patch, monitor and train for. Day 25 covered the same trade-off for security device diversity.",
    },
    {
      heading: "Redundancy strategies: keeping services up",
      body:
        "- **High availability (HA)**: designing so no single component failure causes an outage. It combines redundancy with automatic failover and is often expressed as a target percentage of uptime.\n" +
        "- **Load balancing**: distributing requests across several servers. If one fails its health check, traffic goes to the others. Also lets you patch one server at a time.\n" +
        "- **Clustering**: a group of servers (nodes) working as one system. In active/passive clustering a standby takes over when the active node fails; in active/active all nodes share the work.\n" +
        "- **Autoscaling**: automatically adding or removing capacity to match demand. Protects availability during traffic spikes (including some denial-of-service floods) and saves cost in quiet times.\n" +
        "- **Multicloud systems**: running across more than one cloud provider so one provider's outage doesn't stop the service. More resilient, harder to secure consistently (Day 23).\n\n" +
        "Redundancy removes **single points of failure**: any one component whose failure stops the whole service.",
    },
    {
      heading: "Power and storage redundancy",
      body:
        "**Power**:\n\n" +
        "- **Uninterruptible power supply (UPS)**: batteries providing short-term power, enough to ride through brief cuts or shut down cleanly. NIST recommends appropriately sized UPS units for short-term backup power.\n" +
        "- **Generator**: fuel-powered, for long-term outages. The UPS covers the gap while the generator starts.\n" +
        "- **Redundant power supply**: two (or more) power supplies in one device, ideally fed from separate circuits, so one supply or circuit can fail.\n" +
        "- **Surge protector**: protects equipment from voltage spikes. It provides no backup power.\n\n" +
        "**Storage**:\n\n" +
        "- **RAID** (redundant array of independent disks): combines disks so that one (or more, depending on the level) can fail without data loss.\n" +
        "- **Replication**: copying data to another system or site, synchronously (no data loss, needs fast links) or asynchronously (small lag).\n\n" +
        "Redundancy is **not** backup: RAID and replication copy deletions, corruption and ransomware encryption just as faithfully as good data. Tomorrow covers backups.",
      deepDive:
        "Common RAID levels: RAID 1 mirrors two disks; RAID 5 spreads parity across three or more disks and survives one failure; RAID 6 survives two; RAID 10 mirrors and stripes. RAID 0 (striping only) has no redundancy at all.",
    },
  ],
  visuals: [
    {
      component: "DrStrategyLab",
      caption: "Lab: choose a recovery strategy for four systems within a budget, then match redundancy solutions to needs",
      teaches: "Applies 3.4 by matching hot, warm and cold sites to each system's recovery time objective without overspending, and distinguishes UPS, generator, load balancer and cluster.",
    },
  ],
  realWorld: {
    heading: "Example: a power cut finds the single points of failure",
    body:
      "Copperline Freight's (fictional) dispatch system ran on one server in one office. A storm cut power for nine hours. The UPS lasted twelve minutes; there was no generator. Trucks sat idle all day.\n\n" +
      "The redesign, sized to how much an hour of downtime costs:\n\n" +
      "1. Dispatch now runs on two virtualized servers behind a load balancer, each with redundant power supplies on separate circuits.\n" +
      "2. A generator backs the UPS, tested monthly under load.\n" +
      "3. The database is clustered, with asynchronous replication to a warm site in another region.\n" +
      "4. The less critical document archive only gets a cold-site plan and backups.\n\n" +
      "The next outage lasted four hours. Dispatch didn't notice.",
  },
  examFocus: [
    "Cold = space and utilities only (cheapest, slowest). Warm = partly equipped. Hot = fully equipped and ready (expensive, fastest).",
    "Pick the site from the scenario's tolerance for downtime and its budget.",
    "UPS = short-term battery; generator = long-term; surge protector = no backup power at all.",
    "Load balancing spreads traffic; clustering provides failover; autoscaling adds capacity with demand.",
    "Platform diversity (vendor, hardware, virtualization) reduces shared failures but adds complexity.",
    "Redundancy (RAID, replication) is not a backup: it copies corruption and deletion too.",
  ],
  confusions: [
    {
      a: "Hot site",
      b: "Warm site",
      distinction: "A hot site is fully equipped and ready to take over quickly; a warm site has some equipment but needs data restored and setup finished.",
    },
    {
      a: "UPS",
      b: "Generator",
      distinction: "A UPS gives minutes of battery power instantly; a generator gives hours or days of power after it starts.",
    },
    {
      a: "Load balancing",
      b: "Clustering",
      distinction: "Load balancing distributes requests across independent servers; clustering makes several servers act as one system with failover.",
    },
    {
      a: "Redundancy",
      b: "Backup",
      distinction: "Redundancy keeps a service running when a component fails; a backup lets you restore data to an earlier point after loss or corruption.",
    },
  ],
  terminology: [
    { term: "Hot site", definition: "An alternate facility fully equipped and configured to take over operations quickly." },
    { term: "Warm site", definition: "An alternate facility partially equipped, needing data restoration and setup before use." },
    { term: "Cold site", definition: "An alternate facility with space, power and environmental controls but no equipment." },
    { term: "High availability", definition: "Design that keeps a service running through component failures using redundancy and failover." },
    { term: "Single point of failure", definition: "One component whose failure stops the whole service." },
    { term: "Load balancing", definition: "Distributing requests across multiple servers and routing around failed ones." },
    { term: "Clustering", definition: "Grouping servers to act as one system so another node takes over on failure." },
    { term: "Autoscaling", definition: "Automatically adding or removing capacity to match demand." },
    { term: "Uninterruptible power supply (UPS)", definition: "A battery system providing short-term power during an outage." },
    { term: "RAID", definition: "Redundant array of independent disks: combining disks so some can fail without data loss." },
  ],
  memoryAids: [
    "Cold, warm, hot: temperature = readiness (and cost).",
    "UPS for minutes, generator for hours.",
    "RAID is not a backup.",
  ],
  checks: [
    { questionId: "q-3-4-001" },
    { questionId: "q-3-4-002" },
    { questionId: "q-3-4-003" },
    { questionId: "q-3-4-004" },
    { questionId: "q-3-4-005" },
    { questionId: "q-3-4-006" },
  ],
  summary: [
    "Resilience protects availability against attacks, failures and disasters.",
    "Hot, warm and cold sites trade cost for recovery speed; match the site to the system's impact.",
    "Diversity across vendors, hardware and virtualization limits shared failures at the cost of complexity.",
    "Load balancing, clustering, autoscaling and multicloud remove single points of failure.",
    "UPS covers short power gaps, generators long ones; redundant power supplies and RAID survive component failures.",
    "Redundancy doesn't replace backups.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-34r1"],
};
