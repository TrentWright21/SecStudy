import type { Lesson } from "@/lib/content/schemas";

export const LES_2_3_TECHNICAL_VECTORS: Lesson = {
  id: "les-2-3-technical-vectors",
  examVersion: "SY0-801",
  objectiveIds: ["2.3"],
  subtopicIds: ["2.3.e", "2.3.f", "2.3.g", "2.3.h", "2.3.i", "2.3.j"],
  title: "Threat vectors: browsers, networks, remote access and supply chain",
  estimatedMinutes: 30,
  status: "authored",
  overview:
    "Yesterday's vectors needed a person to click. Today's are the technical doors into an organization: the browser, network infrastructure, remote access services, endpoints and their built-in tools, " +
    "the suppliers you trust, and removable media. Together they make up much of the **attack surface**, the sum of every point where an attacker could try to get in. " +
    "The exam expects you to name the vector from a scenario and pick a fitting control.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think of a building again, but this time the doors don't need anyone to open them:\n\n" +
      "- The **browser** is the shop window where you do business; anything it remembers (cookies, saved passwords) can be lifted.\n" +
      "- The **network** is the corridors, lifts and switchboard; break the switchboard and you hear every call.\n" +
      "- **Remote access** is the staff entrance round the back; if it only has a cheap lock, it is the easiest way in.\n" +
      "- **Endpoints** are the offices; an intruder who uses the building's own tools (the cleaner's master key, the internal phone) looks like staff.\n" +
      "- The **supply chain** is the contractors with keys: the cleaning firm, the IT company, the courier.\n" +
      "- **External media** is the parcel left in reception that someone carries inside.",
  },
  technical: [
    {
      heading: "Browser-based vectors",
      body:
        "- **Extensions**: run with broad permissions inside every page. A malicious or later-compromised extension can read data, inject scripts or steal sessions. Control: allow lists through browser management.\n" +
        "- **JavaScript**: the language of the web runs in every page. Malicious or injected scripts (for example via cross-site scripting) run with the page's privileges. Controls: patching browsers, content security policy, script blocking for high-risk users.\n" +
        "- **Password managers**: concentrate credentials. Browser-stored passwords are a favorite target of infostealer malware. Use a managed password manager with strong primary authentication and MFA.\n" +
        "- **Cookies** and **session tokens**: after sign-in, the session token *is* your identity. Stealing it (session hijacking) bypasses the password and the MFA prompt. Controls: Secure and HttpOnly cookie flags, short session lifetimes, re-authentication for sensitive actions.",
    },
    {
      heading: "Network-based vectors",
      body:
        "- **Infrastructure devices**: routers, switches, firewalls, VPN concentrators. They sit in privileged positions, rarely run endpoint protection, and are often patched slowly, so attackers target their management interfaces and known vulnerabilities.\n" +
        "- **Virtualized devices**: hypervisors, virtual switches and virtual appliances. One compromised hypervisor or management console exposes every guest; VM escape breaks isolation.\n" +
        "- **Session keys**: the symmetric keys protecting a session. Weak generation, reuse or exposure lets attackers decrypt captured traffic or take over sessions. Ephemeral key exchange (TLS 1.3, Day 10) limits the damage.",
    },
    {
      heading: "Remote access vectors",
      body:
        "- **Remote desktop (RDP)**: exposing it directly to the internet invites password spraying and exploitation, and it is a common ransomware entry point. Put it behind a VPN or gateway with MFA.\n" +
        "- **VNC (Virtual Network Computing)**: screen-sharing remote control; often deployed with weak or no authentication and without encryption. Tunnel it and require strong authentication.\n" +
        "- **VPN**: a VPN extends the trusted network to the user, so a stolen VPN credential is a trusted foothold. VPN appliances are also infrastructure devices that need urgent patching.\n\n" +
        "CISA and partners also warn that legitimate remote access software lets attackers evade detection because it is trusted, a form of living off the land.",
    },
    {
      heading: "Endpoint-based vectors",
      body:
        "SY0-801 lists **mobile devices, workstations, servers, tablets** and **trusted devices**, plus **built-in tools** and **living-off-the-land tools**.\n\n" +
        "- Every endpoint is a potential foothold; unmanaged mobile devices and tablets are often unpatched or jailbroken.\n" +
        "- **Trusted devices** are systems others automatically trust (management servers, devices in SSO, domain-joined machines). Compromising one opens lateral movement.\n" +
        "- **Living off the land (LOTL)**: joint CISA/NSA/FBI guidance defines it as \"the abuse of native tools and processes on systems, especially living off the land binaries\" such as PowerShell, cmd, WMIC, netsh, ntdsutil and PsExec on Windows, or curl, systemctl and Python on Linux. " +
        "Because the tools are legitimate, the activity blends in. The guidance recommends centralized out-of-band logging, behavioral baselines, application allowlisting with monitoring of common LOLBins, segmentation, and phishing-resistant MFA.",
    },
    {
      heading: "Supply chain and external media",
      body:
        "**Supply chain**: you inherit the security of everyone you trust.\n\n" +
        "- **Third-party providers** in general: software and hardware vendors, consultants.\n" +
        "- **Managed service providers (MSPs)**: hold administrative access to many customers. Joint advisory AA22-131A warns a compromised MSP can be \"an initial access vector to multiple victim networks\"; it recommends MFA on MSP accounts, least privilege, logging, contracts that define responsibilities, and disabling MSP accounts when no longer needed.\n" +
        "- **Logistics providers**: hardware can be intercepted, tampered with or swapped for counterfeits in transit.\n" +
        "- **SaaS providers**: hold your data and integrate with your systems; their breach is your breach.\n\n" +
        "NIST SP 800-161 Rev. 1 covers cybersecurity supply chain risk management (C-SCRM): products or services that may contain malicious functionality, be counterfeit, or be vulnerable through poor development practices.\n\n" +
        "**External media**: a **malicious USB** device may carry malware, or may pretend to be a keyboard and type commands as soon as it is plugged in. Controls: removable media restrictions, disabled autorun, and training users to hand found devices to IT.",
    },
  ],
  visuals: [
    {
      component: "AttackSurfaceMap",
      caption: "Explore the attack surface of a fictional company, then classify scenarios by vector",
      teaches: "Maps each technical vector to a concrete weakness, its risk and a control, then practises naming the vector from a scenario.",
    },
  ],
  realWorld: {
    heading: "Example: how one weekend ransomware attack chained four vectors",
    body:
      "At Copperline Freight (fictional):\n\n" +
      "1. **Supply chain**: attackers compromise the small MSP that manages Copperline's servers and reuse its remote management account, which had no MFA.\n" +
      "2. **Remote access**: they sign in to an RDP server the MSP had exposed \"temporarily\" two years ago.\n" +
      "3. **Endpoint / LOTL**: they use PowerShell, PsExec and built-in backup tools to spread and delete shadow copies, triggering no antivirus alerts.\n" +
      "4. **Network**: they disable logging on the core firewall through its exposed management interface before deploying ransomware.\n\n" +
      "Afterwards Copperline requires MFA and least privilege in the MSP contract, closes direct RDP, baselines PowerShell use with central logging, and moves device management to an isolated admin network.",
  },
  examFocus: [
    "Stealing a session token or cookie bypasses passwords and MFA: that's session hijacking, a browser-based vector.",
    "Exposed RDP is the classic remote access vector; put it behind a VPN or gateway with MFA.",
    "Living off the land = abusing built-in tools (PowerShell, WMIC, PsExec). Detection relies on logging and baselines, not signatures.",
    "MSPs are high-value supply chain targets because one compromise reaches many customers.",
    "Infrastructure devices (firewalls, VPN appliances, routers) often lack endpoint protection; patch and isolate their management.",
    "Malicious USB devices can act as keyboards; restrict removable media and disable autorun.",
  ],
  confusions: [
    {
      a: "Remote desktop (RDP)",
      b: "VPN",
      distinction: "RDP gives control of one specific computer's desktop. A VPN connects the user's device to the network, extending trust to it.",
    },
    {
      a: "Living off the land",
      b: "Malware",
      distinction: "LOTL abuses tools already present and trusted on the system; traditional malware is new code the attacker brings in.",
    },
    {
      a: "Third-party provider",
      b: "Managed service provider",
      distinction: "Any external supplier is a third party. An MSP is a specific kind that operates your IT, usually with privileged access.",
    },
    {
      a: "Session token",
      b: "Password",
      distinction: "The password proves identity at sign-in; the session token proves an already-authenticated session. Stealing the token skips sign-in entirely.",
    },
  ],
  terminology: [
    { term: "Attack surface", definition: "All the points where an unauthorized user could try to enter or extract data from a system or organization." },
    { term: "Session hijacking", definition: "Taking over a user's authenticated session, usually by stealing its session token or cookie." },
    { term: "Living off the land (LOTL)", definition: "Abusing native, legitimate tools and processes already on a system to avoid detection." },
    { term: "LOLBin", definition: "Living-off-the-land binary: a legitimate built-in program that attackers misuse." },
    { term: "Managed service provider (MSP)", definition: "A company that remotely manages a customer's IT, often with privileged access." },
    { term: "C-SCRM", definition: "Cybersecurity supply chain risk management: identifying and reducing risks from suppliers, products and services." },
    { term: "VNC", definition: "Virtual Network Computing: a remote screen-sharing and control system." },
    { term: "Infostealer", definition: "Malware that harvests stored credentials, cookies and other secrets from an endpoint." },
  ],
  memoryAids: [
    "Steal the token, skip the login.",
    "LOTL: the attacker brings nothing and borrows everything.",
    "One MSP, many victims.",
  ],
  checks: [
    { questionId: "q-2-3-013" },
    { questionId: "q-2-3-014" },
    { questionId: "q-2-3-015" },
    { questionId: "q-2-3-016" },
    { questionId: "q-2-3-017" },
    { questionId: "q-2-3-018" },
  ],
  summary: [
    "Browser vectors: extensions, JavaScript, password managers, cookies and session tokens; stolen tokens bypass passwords and MFA.",
    "Network vectors: infrastructure devices, virtualized devices and session keys.",
    "Remote access vectors: RDP, VNC and VPN; never expose RDP directly, require MFA.",
    "Endpoint vectors include trusted devices and living-off-the-land tools; detect LOTL with logging, baselines and allowlisting.",
    "Supply chain vectors: third parties, MSPs, logistics and SaaS providers; external media: malicious USB.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "cisa-lotl-guidance", "aa22-131a-msp", "nist-sp800-161r1", "cisa-remote-access-guide"],
};
