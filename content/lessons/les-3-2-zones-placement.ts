import type { Lesson } from "@/lib/content/schemas";

export const LES_3_2_ZONES_PLACEMENT: Lesson = {
  id: "les-3-2-zones-placement",
  examVersion: "SY0-801",
  objectiveIds: ["3.2"],
  subtopicIds: ["3.2.a"],
  title: "Security zones, device placement and failure modes",
  estimatedMinutes: 35,
  status: "authored",
  overview:
    "Objective 3.2 is a scenario objective: given a network, manage its architecture to best protect the infrastructure. Today covers the infrastructure considerations it lists: security zones, device placement, attack surface, diversity and failure modes. " +
    "Expect performance-based questions here: you may be asked to drag devices into a network diagram or pick firewall rules. The lab builds a segmented network with a DMZ from scratch.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think of a bank branch:\n\n" +
      "- The **lobby** is open to anyone (the DMZ). Customers can walk in, but the lobby holds nothing valuable.\n" +
      "- The **back office** is for staff only (the internal network).\n" +
      "- The **vault** needs extra keys and only a few people go in (the restricted data zone).\n" +
      "- **Guards and cameras** are placed at the doors between rooms, where people actually pass (device placement).\n" +
      "- If the power fails, the **vault door stays locked** (fail closed), but the **fire exits unlock** so people can get out (fail open, for safety).\n\n" +
      "Security zones divide the building by trust, and controls go where traffic crosses between them.",
  },
  technical: [
    {
      heading: "Security zones",
      body:
        "A **security zone** groups systems with similar trust levels and security needs, with controlled boundaries between zones. Common zones:\n\n" +
        "- **Untrusted**: the internet.\n" +
        "- **Screened subnet (DMZ)**: hosts that must be reached from the internet, such as public web servers, email relays and reverse proxies. If one is compromised, the attacker is still outside the internal network.\n" +
        "- **Internal / trusted**: user devices and internal servers.\n" +
        "- **Restricted**: the most sensitive systems (databases with customer or payroll data), reachable only from specific systems.\n" +
        "- **Management**: administrative interfaces, jump servers and monitoring, never reachable from user or guest zones.\n" +
        "- **Guest**: untrusted visitors, internet access only.\n\n" +
        "Rules between zones follow least privilege: NIST's firewall guidance says traffic not expressly permitted by the policy should be blocked. Allow the specific flows each zone needs, such as web servers to the database on one port, and deny the rest. Remember that perimeter firewalls alone miss internal host-to-host attacks, which is why firewalls also go inside the network to protect sensitive zones.",
      deepDive:
        "CompTIA uses 'screened subnet' as the modern name for a DMZ. A jump server (jump box) sits in the management zone: administrators connect to it first, then to servers, giving one hardened, monitored and logged path for privileged access.",
    },
    {
      heading: "Device placement",
      body:
        "Place each control where the traffic it must handle actually flows:\n\n" +
        "- **Firewalls**: at every boundary between zones (internet to DMZ, DMZ to internal, internal to restricted). Host-based firewalls add finer control on individual systems.\n" +
        "- **IPS (intrusion prevention)**: **inline**, so traffic must pass through it, which is what lets it block. NIST SP 800-94 says inline sensors usually sit at divisions between networks, like firewalls, often on the more secure side so they process less traffic.\n" +
        "- **IDS (intrusion detection)**: often **passive**, receiving a copy of traffic from a network tap or a switch mirror (SPAN) port. It can alert but not block, and its failure never interrupts traffic.\n" +
        "- **Reverse proxy / web application firewall**: in the DMZ in front of web servers, inspecting inbound requests.\n" +
        "- **Forward proxy**: on the outbound path from users to the internet, filtering browsing.\n" +
        "- **Jump server**: in the management zone, the only path for admin access to servers.\n" +
        "- **Load balancer**: in front of a pool of servers, often in the DMZ; covered with resilience on Day 29.\n" +
        "- **Sensors and collectors**: at choke points between zones, so they see cross-zone traffic.",
    },
    {
      heading: "Attack surface and diversity",
      body:
        "**Attack surface** is every point where an attacker could try to get in: open ports, exposed services, APIs, user accounts, physical access. Architecture reduces it by:\n\n" +
        "- exposing only what must be public (and only in the DMZ)\n" +
        "- closing unused ports and disabling unused services\n" +
        "- segmenting so each zone exposes only what neighboring zones need\n" +
        "- removing direct internet routes to internal and restricted zones\n\n" +
        "**Diversity** means not relying on one product, vendor or technology for every layer. If both the outer and inner firewalls come from the same vendor, one vulnerability may bypass both. Using different vendors or technologies at different layers (defense in depth with diversity) means a single flaw is less likely to defeat everything. The trade-off: more products to learn, patch and manage.",
    },
    {
      heading: "Failure modes: fail open or fail closed",
      body:
        "Every security device eventually fails: crashes, power loss, overload. Decide in advance what it does:\n\n" +
        "- **Fail closed (fail secure)**: when it fails, it blocks traffic or keeps doors locked. Protects **confidentiality and integrity** at the cost of availability.\n" +
        "- **Fail open**: when it fails, it lets traffic through or unlocks. Protects **availability** (and in physical security, **life safety**) at the cost of protection.\n\n" +
        "The right choice comes from risk:\n\n" +
        "- A firewall protecting a restricted data zone usually fails closed.\n" +
        "- An inline device on a link where an outage endangers people or the business has accepted the risk may fail open, with alerting.\n" +
        "- Passive monitoring (IDS on a tap) is out of the path, so its failure never stops traffic.\n" +
        "- Doors on emergency exit routes must let people out in a power failure (fail safe), while a server room door fails secure.\n\n" +
        "Redundancy (Day 29) reduces how often the failure mode matters: a second firewall can take over before anything has to fail open.",
    },
  ],
  visuals: [
    {
      component: "SegmentationLab",
      caption: "Lab: build a segmented network with a DMZ, place devices, choose failure modes",
      teaches: "Applies 3.2.a by assigning assets to security zones, placing IPS, IDS, proxies and firewall rules, and choosing fail-open or fail-closed behavior from risk.",
    },
  ],
  realWorld: {
    heading: "Example: a flat network becomes a zoned one",
    body:
      "Lakeside Outfitters (fictional) started with one flat network: web server, staff laptops, the order database and the visitor Wi-Fi all on the same subnet. An attacker who exploited a plugin on the web server could reach the order database directly.\n\n" +
      "The redesign:\n\n" +
      "1. A screened subnet (DMZ) for the web servers and a reverse proxy, with an inline IPS between the internet firewall and the DMZ.\n" +
      "2. The order database moved to a restricted zone; the firewall allows only the web servers on the database port.\n" +
      "3. Staff laptops in a user zone with a forward proxy for browsing; visitor Wi-Fi on a guest network with internet access only.\n" +
      "4. Admin access only through a jump server in a management zone, with MFA.\n" +
      "5. The inner firewall from a different vendor than the outer one, and set to fail closed.\n\n" +
      "The same plugin flaw now gives an attacker a DMZ host with one allowed path inward, which the IPS and logs watch.",
  },
  examFocus: [
    "Internet-facing services go in the screened subnet (DMZ); sensitive data goes in a restricted zone, never directly reachable from the internet.",
    "IPS must be inline to block; IDS is usually passive on a tap or SPAN port and can only alert.",
    "Reverse proxy protects inbound web servers; forward proxy filters outbound user traffic.",
    "Deny by default between zones: allow only the specific flows needed.",
    "Fail closed protects confidentiality; fail open protects availability or life safety. Choose from the scenario's priority.",
    "Diversity: different vendors or technologies at different layers so one flaw doesn't defeat every layer.",
  ],
  confusions: [
    {
      a: "IDS",
      b: "IPS",
      distinction: "An IDS detects and alerts, usually from a copy of traffic; an IPS sits inline and can block. Only inline placement lets a device stop traffic.",
    },
    {
      a: "Fail open",
      b: "Fail closed",
      distinction: "Fail open passes traffic (or unlocks) on failure, favoring availability and safety; fail closed blocks (or locks), favoring confidentiality and integrity.",
    },
    {
      a: "Forward proxy",
      b: "Reverse proxy",
      distinction: "A forward proxy acts for internal clients going out; a reverse proxy acts for servers, receiving inbound requests from the internet.",
    },
    {
      a: "DMZ (screened subnet)",
      b: "Internal network",
      distinction: "The DMZ holds hosts the internet must reach and is treated as semi-trusted; the internal network holds users and servers that the internet must not reach directly.",
    },
  ],
  terminology: [
    { term: "Security zone", definition: "A group of systems with similar trust and security needs, separated from other zones by controlled boundaries." },
    { term: "Screened subnet (DMZ)", definition: "A zone between the internet and the internal network for services that must be reachable from outside." },
    { term: "Inline device", definition: "A device that traffic must pass through, which allows it to block traffic." },
    { term: "Passive sensor", definition: "A monitoring device that receives a copy of traffic, from a tap or mirror port, and can alert but not block." },
    { term: "Network tap", definition: "Hardware that copies traffic from a link to a monitoring device." },
    { term: "SPAN (port mirroring)", definition: "A switch feature that copies traffic from ports or VLANs to a monitoring port." },
    { term: "Attack surface", definition: "All the points where an attacker could try to enter or extract data from a system." },
    { term: "Diversity", definition: "Using different vendors or technologies at different layers so one flaw cannot defeat every layer." },
    { term: "Fail closed (fail secure)", definition: "On failure, a device blocks traffic or stays locked." },
    { term: "Fail open", definition: "On failure, a device passes traffic or unlocks." },
  ],
  memoryAids: [
    "Lobby, office, vault: DMZ, internal, restricted.",
    "Prevent = in the Path. Detect = gets a copy.",
    "Vault locks, fire exits open: fail closed for data, fail open for people.",
  ],
  checks: [
    { questionId: "q-3-2-001" },
    { questionId: "q-3-2-002" },
    { questionId: "q-3-2-003" },
    { questionId: "q-3-2-004" },
    { questionId: "q-3-2-005" },
    { questionId: "q-3-2-006" },
  ],
  summary: [
    "Divide the network into zones by trust: untrusted, DMZ, internal, restricted, management and guest.",
    "Block anything not expressly permitted between zones, and add internal firewalls because perimeter firewalls miss internal attacks.",
    "Place controls where traffic flows: IPS inline, IDS on a tap or SPAN, reverse proxy before web servers, forward proxy on outbound user traffic, jump server in management.",
    "Reduce attack surface by exposing only what must be public and closing everything else; use diversity so one flaw doesn't defeat every layer.",
    "Choose fail open or fail closed from risk: confidentiality favors closed, availability and life safety favor open.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-41r1", "nist-sp800-94"],
};
