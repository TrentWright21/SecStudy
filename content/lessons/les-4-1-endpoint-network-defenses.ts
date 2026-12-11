import type { Lesson } from "@/lib/content/schemas";

export const LES_4_1_ENDPOINT_NETWORK_DEFENSES: Lesson = {
  id: "les-4-1-endpoint-network-defenses",
  examVersion: "SY0-801",
  objectiveIds: ["4.1"],
  subtopicIds: ["4.1.c", "4.1.d"],
  title: "Endpoint and network defenses",
  estimatedMinutes: 40,
  status: "authored",
  overview:
    "Yesterday's techniques were general. Today names the specific tools the exam expects you to choose between. On endpoints and mobile devices: MDM, application control with allow and block lists, antivirus, EDR, XDR, Group Policy and SELinux. " +
    "On the network: intrusion detection and prevention (network, host and wireless), the firewall family (rule-based, Layer 4 and Layer 7, WAF, UTM, rate limiting) and network access control with captive portals, 802.1X and posture checks. " +
    "This is an acronym-heavy day; the lab makes the firewall part concrete by letting you build a rule set and watch traffic run through it.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Picture an office building again:\n\n" +
      "- A **firewall** is the door staff with a list: who may go where. They read the list top to bottom and act on the first line that fits.\n" +
      "- An **IDS** is a camera that raises the alarm; an **IPS** is a guard who also steps in and stops the person.\n" +
      "- **NAC** is the reception desk: show your badge (802.1X), and if your laptop looks unhealthy you're sent to the nurse first (posture check).\n" +
      "- **Antivirus** recognizes known troublemakers from photos. **EDR** watches behavior, records what happened and can lock a room. **XDR** joins up the cameras in every building.\n" +
      "- **Application control** is a guest list for software: only what's on the list runs.\n" +
      "- **MDM** is the company's remote control for its phones.",
  },
  technical: [
    {
      heading: "Endpoint protection: antivirus, EDR and XDR",
      body:
        "- **Antivirus (AV)**: detects and removes known malware, mainly by matching signatures, with some heuristics. Good against common, known threats; weak against new or fileless attacks.\n" +
        "- **Endpoint detection and response (EDR)**: an agent that continuously records endpoint activity (processes, file and registry changes, network connections), detects suspicious **behavior**, and lets analysts investigate and respond, for example by killing a process or **isolating the host** from the network.\n" +
        "- **Extended detection and response (XDR)**: extends the same idea beyond endpoints, correlating signals from endpoints, network, email, identity and cloud into one view, so an attack that touches several of them is seen as one incident.\n\n" +
        "Typical exam contrast: AV answers 'is this file known-bad?'; EDR answers 'what is this machine doing, and how do I contain it?'; XDR answers 'what is happening across all my systems?'",
    },
    {
      heading: "Application control, Group Policy, SELinux and MDM",
      body:
        "**Application control** decides which software may run:\n\n" +
        "- **Allow list**: only listed applications run; everything else is blocked. NIST SP 800-167 calls this a deny-all, permit-by-exception policy, designed to permit known good activity and block all other. Stronger, but needs upkeep.\n" +
        "- **Block list** (deny list): listed applications are blocked; everything else runs. Easier, but only stops what's already known to be bad.\n" +
        "- How applications are identified matters: NIST notes that file path and filename are weak on their own, a publisher's digital signature is convenient but also allows old vulnerable versions, and a cryptographic hash is exact but changes with every patch. Start in audit mode (log only), then enforce.\n\n" +
        "**Group Policy**: the Windows domain feature for pushing settings centrally to many computers and users: password and lockout rules, firewall settings, software restrictions, disabling USB storage. It's how a secure baseline is enforced at scale.\n\n" +
        "**SELinux** (Security-Enhanced Linux): a Linux kernel feature that enforces **mandatory access control**. Every process and file has a label, and a central policy decides what each process may touch, even if it runs as root. A compromised web server process confined by SELinux can't read files outside its policy.\n\n" +
        "**Mobile device management (MDM)**: central management of phones and tablets. NIST SP 800-124 Rev. 2 describes enterprise mobility management enforcing security policy on devices and reporting violations: requiring a passcode and auto-lock, requiring encryption of stored data, restricting app stores and sideloading, isolating work apps and data in a secure container, and remotely locking or wiping a lost device.",
    },
    {
      heading: "Intrusion detection and prevention: NIDS/NIPS, HIDS/HIPS, WIPS",
      body:
        "Detection systems alert; prevention systems can also block (Day 25: only inline devices can block). NIST SP 800-94 describes the types:\n\n" +
        "- **Network-based (NIDS/NIPS)**: monitors traffic for network segments, analyzing network and application protocols.\n" +
        "- **Host-based (HIDS/HIPS)**: monitors a single host: logs, running processes, file access and changes.\n" +
        "- **Wireless (WIPS)**: monitors wireless traffic and its protocols, to find rogue access points, evil twins and wireless attacks. It doesn't inspect higher-layer traffic.\n\n" +
        "Detection methods:\n\n" +
        "- **Signature-based**: compares activity with patterns of known threats. Very effective for known threats, largely ineffective for unknown ones.\n" +
        "- **Anomaly-based** (behavioral): compares activity with a learned profile of normal. Can catch previously unknown threats, but tends to produce many false positives.\n\n" +
        "Two error types to know: a **false positive** is benign activity flagged as malicious; a **false negative** is malicious activity missed. Tuning reduces false positives, but pushing too far increases false negatives.",
    },
    {
      heading: "Firewalls",
      body:
        "- **Rule-based** filtering: an ordered list of allow and deny rules matched on source, destination, port and protocol. **First match wins**, and a final **implicit deny** drops anything not expressly permitted (NIST's firewall guidance). Order matters: a specific deny placed below a broad allow never takes effect.\n" +
        "- **Layer 4 firewall**: decides using transport-layer information: IP addresses, ports and connection state (stateful inspection tracks whether a packet belongs to an established connection). Fast, but blind to what's inside the traffic.\n" +
        "- **Layer 7 firewall** (application-aware, next-generation): understands the application protocol, so it can allow web browsing but block file uploads to a specific site, or spot an attack inside HTTP.\n" +
        "- **Web application firewall (WAF)**: a Layer 7 firewall specifically for web applications. Sits in front of web servers and blocks attacks such as SQL injection and cross-site scripting.\n" +
        "- **Unified threat management (UTM)**: one appliance combining firewall, intrusion prevention, anti-malware, web filtering and VPN. Simple and affordable for small sites; a single point of failure and a performance bottleneck for large ones.\n" +
        "- **Rate limiting**: capping how many requests or connections a source may make in a period. Slows brute-force logins, scraping and some denial-of-service floods.",
      deepDive:
        "Rule hygiene: put the most specific rules first, keep a documented reason for each rule, review rules regularly, and remove 'temporary' allow rules. An 'allow any any' rule anywhere above the implicit deny defeats the firewall.",
    },
    {
      heading: "Network access control (NAC)",
      body:
        "**NAC** decides whether a device may join the network, and which part of it:\n\n" +
        "- **802.1X**: port-based network access control. A device (supplicant) must authenticate through the switch or access point (authenticator) to an authentication server, typically RADIUS, before the port carries any traffic. Used for wired ports and enterprise Wi-Fi.\n" +
        "- **Endpoint posture / compliance**: before or after authentication, the device is checked: is it patched, is endpoint protection running, is the disk encrypted? Non-compliant devices are put in a quarantine network to remediate.\n" +
        "- **Captive portal**: a web page a user must pass (accept terms, enter a code or sign in) before getting access. Common on guest Wi-Fi. Convenient, but weaker than 802.1X.\n\n" +
        "NAC is how Zero Trust's device health checks (Day 26) show up at the network edge.",
    },
  ],
  visuals: [
    {
      component: "FirewallRulesLab",
      caption: "Lab: build and order firewall rules, watch seven traffic tests, then match defenses to needs",
      teaches: "Shows first-match rule evaluation, implicit deny and why rule order matters, and distinguishes EDR, MDM, WAF, NAC and WIPS by the problem each solves.",
    },
  ],
  realWorld: {
    heading: "Example: one fake invoice, five controls",
    body:
      "At Copperline Freight (fictional), a dispatcher ran a fake invoice attachment. Here is what each control did:\n\n" +
      "1. **Antivirus** saw nothing: the file was new and had no signature.\n" +
      "2. **Application control** in audit mode logged an unapproved program running from the downloads folder. (In enforcement mode it would have been blocked.)\n" +
      "3. **EDR** flagged the behavior: an office program started a script that began reading saved browser passwords. The analyst isolated the laptop with one click.\n" +
      "4. The attacker tried the stolen password from their own machine on the office Wi-Fi: **802.1X** refused the unknown device.\n" +
      "5. They tried the customer portal instead: the **WAF** rate-limited the login attempts and blocked the source.\n\n" +
      "Afterward, Copperline moved application control to enforcement mode for the downloads folder.",
  },
  examFocus: [
    "AV = known malware by signature; EDR = behavior, investigation and response on endpoints; XDR = correlation across endpoints, network, email, identity, cloud.",
    "Allow list = default deny (stronger); block list = default allow.",
    "NIDS/NIPS watch network traffic; HIDS/HIPS watch one host; WIPS watches the airwaves.",
    "Signature-based misses unknown threats; anomaly-based finds them but produces more false positives.",
    "Firewall rules: top-down, first match wins, implicit deny last. WAF protects web apps at Layer 7.",
    "802.1X = authenticate before the port opens (supplicant, authenticator, authentication server). Posture check = is the device compliant?",
  ],
  confusions: [
    {
      a: "EDR",
      b: "Antivirus",
      distinction: "Antivirus matches files against known malware; EDR records and analyzes behavior and gives responders tools to investigate and contain.",
    },
    {
      a: "EDR",
      b: "XDR",
      distinction: "EDR covers endpoints; XDR correlates endpoints with network, email, identity and cloud signals.",
    },
    {
      a: "Layer 4 firewall",
      b: "Layer 7 firewall",
      distinction: "Layer 4 decides on addresses, ports and connection state; Layer 7 understands application content such as HTTP requests.",
    },
    {
      a: "False positive",
      b: "False negative",
      distinction: "A false positive is a harmless event flagged as an attack; a false negative is a real attack that isn't flagged.",
    },
    {
      a: "Captive portal",
      b: "802.1X",
      distinction: "A captive portal gates access with a web page, typical for guests; 802.1X authenticates the device or user before the port or Wi-Fi connection carries any traffic.",
    },
  ],
  terminology: [
    { term: "EDR", definition: "Endpoint detection and response: records endpoint activity, detects malicious behavior and supports investigation and containment." },
    { term: "XDR", definition: "Extended detection and response: correlates detection across endpoints, network, email, identity and cloud." },
    { term: "Application control", definition: "Restricting which software can run, using allow lists or block lists." },
    { term: "Group Policy", definition: "Centralized configuration of Windows domain computers and users." },
    { term: "SELinux", definition: "Security-Enhanced Linux: kernel-enforced mandatory access control using labels and policy." },
    { term: "MDM", definition: "Mobile device management: central policy enforcement, lock and wipe for phones and tablets." },
    { term: "WIPS", definition: "Wireless intrusion prevention system: monitors wireless traffic for rogue access points and attacks." },
    { term: "WAF", definition: "Web application firewall: Layer 7 filtering of HTTP traffic to block web attacks." },
    { term: "UTM", definition: "Unified threat management: one appliance combining firewall, IPS, anti-malware, filtering and VPN." },
    { term: "Implicit deny", definition: "The final default rule that drops any traffic not expressly permitted." },
    { term: "802.1X", definition: "Port-based network access control requiring authentication before network access is granted." },
    { term: "Posture check", definition: "Assessing a device's compliance (patches, protection, encryption) before granting access." },
  ],
  memoryAids: [
    "AV knows faces, EDR watches behavior, XDR watches every building.",
    "Firewall: first match wins, last rule denies.",
    "N = network, H = host, W = wireless; D = detect, P = prevent.",
    "802.1X: Supplicant asks, Authenticator gates, Server decides.",
  ],
  checks: [
    { questionId: "q-4-1-013" },
    { questionId: "q-4-1-014" },
    { questionId: "q-4-1-015" },
    { questionId: "q-4-1-016" },
    { questionId: "q-4-1-017" },
    { questionId: "q-4-1-018" },
  ],
  summary: [
    "Antivirus catches known malware; EDR detects and contains by behavior; XDR correlates across the whole environment.",
    "Allow lists (default deny) are stronger than block lists; Group Policy and MDM push settings at scale; SELinux confines processes with mandatory access control.",
    "IDS detects and IPS blocks, on the network, the host or the wireless spectrum; signature and anomaly methods trade off unknown-threat coverage against false positives.",
    "Firewall rules are ordered, first match wins, implicit deny last; WAFs, Layer 7 inspection, UTM and rate limiting add application awareness.",
    "NAC admits only authenticated, compliant devices using 802.1X, posture checks and captive portals.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-167", "nist-sp800-124r2", "nist-sp800-94", "nist-sp800-41r1"],
};
