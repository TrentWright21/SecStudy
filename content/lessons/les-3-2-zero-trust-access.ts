import type { Lesson } from "@/lib/content/schemas";

export const LES_3_2_ZERO_TRUST_ACCESS: Lesson = {
  id: "les-3-2-zero-trust-access",
  examVersion: "SY0-801",
  objectiveIds: ["3.2"],
  subtopicIds: ["3.2.b", "3.2.c"],
  title: "Zero Trust architecture and secure access",
  estimatedMinutes: 35,
  status: "authored",
  overview:
    "Day 25 divided the network into zones. Zero Trust goes further: no user, device or network location is trusted by default, and every access request is checked, session by session. " +
    "Objective 3.2 lists Zero Trust's building blocks (user authentication, device management with health and inventory, application access control) and the ways people and systems connect securely: VPN, remote access, tunneling, user management, end-to-end encrypted messaging, out-of-band management, file transfer and Security Service Edge (SSE). " +
    "The objective 1.1 controls lesson introduced the policy decision and enforcement points; today builds them out into an architecture.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Old networks worked like a castle: get past the gate and you can walk anywhere inside. Zero Trust works like a modern office building with a badge reader on **every** door:\n\n" +
      "- Showing your badge at the front entrance doesn't open the server room.\n" +
      "- Each door checks who you are, whether your badge is still valid, and whether you need that room **right now**.\n" +
      "- If you're carrying something suspicious (an unhealthy device), the door stays shut even though your badge is fine.\n" +
      "- Working from a café isn't a problem in itself, because the building never trusted the lobby either.\n\n" +
      "**Never trust, always verify**, and grant only what's needed for this session.",
  },
  technical: [
    {
      heading: "Zero Trust principles and components",
      body:
        "NIST SP 800-207 describes Zero Trust as moving defenses from network perimeters to users, assets and resources. Key tenets:\n\n" +
        "- All communication is secured **regardless of network location**.\n" +
        "- Access is granted **per session**, to individual resources.\n" +
        "- Access is decided by **dynamic policy** using the client's identity, the asset's state and other attributes.\n" +
        "- The enterprise **monitors the security posture** of all assets; no asset is inherently trusted.\n" +
        "- Authentication and authorization are **dynamic and strictly enforced** before access.\n\n" +
        "Logical components:\n\n" +
        "- **Policy engine (PE)**: makes the decision to grant access to a resource for a subject.\n" +
        "- **Policy administrator (PA)**: carries out the decision, setting up or shutting down the path and session credentials.\n" +
        "- **Policy decision point (PDP)**: the PE and PA together.\n" +
        "- **Policy enforcement point (PEP)**: sits in front of the resource, enabling, monitoring and ending connections.\n\n" +
        "The PE, PA and PEPs talk on the **control plane**; application traffic flows on the **data plane** only once the control plane has set up the path. The area behind the last PEP is an **implicit trust zone**, which should be kept as small as possible.",
    },
    {
      heading: "The three building blocks in objective 3.2",
      body:
        "- **User authentication**: strong, ideally phishing-resistant MFA, re-checked when risk changes (a new location, a more sensitive resource, a long-lived session).\n" +
        "- **Device management: health and inventory**: the decision uses what's known about the device. NIST describes continuous diagnostics and mitigation (CDM) systems feeding patch level and known vulnerabilities to the policy engine, and an asset database the engine compares against the requesting device. Ownership should be proven with enterprise-issued credentials, such as a device certificate, not spoofable data like a MAC address. An unknown or unhealthy device gets less access, or none.\n" +
        "- **Application access control**: users reach specific applications, not whole networks. Being authenticated to one app grants nothing on another. This is the big difference from a traditional VPN, which typically drops the user onto a network segment.",
    },
    {
      heading: "VPN, remote access and tunneling",
      body:
        "- **Tunneling** wraps one network's traffic inside another protocol, usually encrypted, so it can cross untrusted networks.\n" +
        "- **Site-to-site VPN**: a permanent tunnel joining two networks (branch to head office, data center to data center).\n" +
        "- **Remote access VPN**: a user's device connects into the organization's network.\n" +
        "- **Full tunnel vs split tunnel**: full sends all of the user's traffic through the VPN for inspection; split sends only corporate traffic, which saves bandwidth but leaves internet traffic uninspected.\n\n" +
        "VPN gateways sit on the internet edge and are heavily targeted. NSA and CISA guidance (2021): prefer standards-based IKE/IPsec VPNs over non-standard SSL/TLS VPNs, require client certificates or MFA, **patch immediately** (exploitation has followed disclosure within 24 hours), disable features you don't need, restrict exposed ports (for IKE/IPsec, only UDP 500 and 4500), don't let administrators reach the VPN's management interface through the VPN itself, and log user activity.\n\n" +
        "**Remote access** also covers remote desktop and remote support tools, which attackers abuse (Day 15). Put them behind MFA and a gateway, never directly on the internet.",
    },
    {
      heading: "User management, messaging, out-of-band management and file transfer",
      body:
        "- **User management**: give each user access only to what their role needs (**least privilege**), review access regularly, and remove it promptly when people move or leave. Day 27 covers privilege creep.\n" +
        "- **End-to-end encrypted messaging**: messages are encrypted on the sender's device and decrypted only on the recipient's, so the service in between can't read them. Good for confidentiality; it also means the organization's own inspection tools can't see the content, which matters for retention and data loss prevention.\n" +
        "- **Out-of-band (OOB) management**: a separate, dedicated path for administering devices, such as a management network or console servers. Admins can still connect when the production network is down, and management interfaces are kept off production networks.\n" +
        "- **File transfer**: use encrypted, authenticated protocols such as **SFTP** (over SSH) or **FTPS** (FTP over TLS), or a managed file transfer service. Plain FTP sends credentials and data in cleartext.",
    },
    {
      heading: "Security Service Edge (SSE)",
      body:
        "**Security Service Edge** delivers security controls as a cloud service, close to users wherever they work, instead of routing all traffic back to a head office firewall. Components commonly grouped under SSE:\n\n" +
        "- **Secure web gateway (SWG)**: filters web traffic and blocks malicious sites.\n" +
        "- **Cloud access security broker (CASB)**: discovers and controls use of cloud applications and the data in them.\n" +
        "- **Zero Trust network access (ZTNA)**: per-application access based on identity and device, replacing broad VPN access.\n\n" +
        "Add software-defined networking (SD-WAN) and you get **SASE** (secure access service edge). NIST's Zero Trust implementation project (SP 1800-35) includes SASE example builds assembled from secure web gateway, ZTNA and cloud access security broker products.",
      deepDive:
        "SSE is a product category, not a standard, so vendors bundle slightly different features. For the exam, remember the idea: cloud-delivered security that follows the user, enforcing Zero Trust policy per application.",
    },
  ],
  visuals: [
    {
      component: "ZeroTrustSimulator",
      caption: "Act as the policy decision point for five access requests, then match secure-access options to needs",
      teaches: "Applies Zero Trust decisions using identity, device health and inventory, role and resource sensitivity, and distinguishes VPN/tunneling, SSE, out-of-band management and secure file transfer.",
    },
  ],
  realWorld: {
    heading: "Example: replacing a flat VPN with per-application access",
    body:
      "Copperline Freight (fictional) gave all remote staff a VPN that placed them on the internal network. When a dispatcher's password was phished, the attacker connected through the VPN and scanned every internal server.\n\n" +
      "The redesign:\n\n" +
      "1. Phishing-resistant MFA for all users, re-checked for sensitive apps.\n" +
      "2. Only company devices that are in the inventory and pass health checks (patched, endpoint protection running) can reach internal apps.\n" +
      "3. A ZTNA service publishes each internal app individually: dispatchers reach the dispatch app and nothing else.\n" +
      "4. Web traffic from laptops goes through a cloud secure web gateway, wherever staff are.\n" +
      "5. Network devices are managed only over a separate out-of-band management network.\n\n" +
      "A phished password alone now gets an attacker nothing: no trusted device, no MFA, and no network to scan.",
  },
  examFocus: [
    "Zero Trust: never trust by network location; verify identity, device and context per session; least privilege per application.",
    "PDP = policy engine (decides) + policy administrator (executes); PEP enforces in front of the resource.",
    "Device health and inventory feed the access decision; an unknown or unpatched device gets less access or none.",
    "Site-to-site VPN joins networks; remote access VPN joins a user; full tunnel inspects everything, split tunnel doesn't.",
    "Out-of-band management = a separate path for admin access, usable when production is down.",
    "SSE = cloud-delivered SWG, CASB and ZTNA; SASE adds SD-WAN networking.",
  ],
  confusions: [
    {
      a: "Policy decision point",
      b: "Policy enforcement point",
      distinction: "The PDP decides whether access is allowed; the PEP sits in the traffic path and enforces that decision.",
    },
    {
      a: "Remote access VPN",
      b: "ZTNA",
      distinction: "A VPN usually connects the user to a network segment; ZTNA connects the user to one specific application after checking identity and device.",
    },
    {
      a: "SSE",
      b: "SASE",
      distinction: "SSE is the cloud-delivered security services (SWG, CASB, ZTNA); SASE combines SSE with SD-WAN networking.",
    },
    {
      a: "Full tunnel",
      b: "Split tunnel",
      distinction: "Full tunnel sends all traffic through the VPN for inspection; split tunnel sends only corporate traffic, leaving internet traffic uninspected.",
    },
    {
      a: "In-band management",
      b: "Out-of-band management",
      distinction: "In-band uses the production network to manage devices; out-of-band uses a separate dedicated path.",
    },
  ],
  terminology: [
    { term: "Zero Trust", definition: "A security model that grants no implicit trust based on network location or ownership and verifies every access request." },
    { term: "Policy engine (PE)", definition: "The Zero Trust component that decides whether a subject may access a resource." },
    { term: "Policy administrator (PA)", definition: "The component that executes the policy engine's decision by establishing or closing the session path." },
    { term: "Policy enforcement point (PEP)", definition: "The component in front of a resource that enables, monitors and ends connections." },
    { term: "Implicit trust zone", definition: "The area behind the last enforcement point where entities are trusted; kept as small as possible." },
    { term: "Tunneling", definition: "Encapsulating one network's traffic inside another protocol, usually encrypted, to cross untrusted networks." },
    { term: "Split tunnel", definition: "A VPN mode that sends only corporate traffic through the tunnel." },
    { term: "Out-of-band management", definition: "Administering devices over a separate, dedicated path rather than the production network." },
    { term: "Security Service Edge (SSE)", definition: "Cloud-delivered security services such as secure web gateway, CASB and ZTNA." },
    { term: "CASB", definition: "Cloud access security broker: discovers and controls use of cloud applications and their data." },
    { term: "ZTNA", definition: "Zero Trust network access: identity- and device-based access to individual applications." },
  ],
  memoryAids: [
    "Badge on every door: Zero Trust checks each request, not just the front gate.",
    "PDP decides, PEP enforces: Decision vs Enforcement.",
    "SSE = SWG + CASB + ZTNA, delivered from the cloud. Add SD-WAN = SASE.",
  ],
  checks: [
    { questionId: "q-3-2-013" },
    { questionId: "q-3-2-014" },
    { questionId: "q-3-2-015" },
    { questionId: "q-3-2-016" },
    { questionId: "q-3-2-017" },
    { questionId: "q-3-2-018" },
  ],
  summary: [
    "Zero Trust removes implicit trust from network location and decides access per session from identity, device state and policy.",
    "The policy engine decides, the policy administrator executes, and the policy enforcement point sits in front of the resource.",
    "Objective 3.2's building blocks: strong user authentication, device health and inventory, and per-application access control.",
    "Harden VPNs: standards-based, MFA or certificates, rapid patching, minimal features and ports, logging.",
    "Use out-of-band management for admin access, SFTP/FTPS for file transfer, and end-to-end encryption where content must stay private.",
    "SSE delivers secure web gateway, CASB and ZTNA from the cloud, following users wherever they work.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-sp800-207", "nsa-cisa-vpn-hardening", "nist-sp1800-35"],
};
