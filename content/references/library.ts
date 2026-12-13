import type { ReferenceSectionInput } from "@/lib/reference/library";

/**
 * The Reference Library's themed sections (spec section 26).
 *
 * A section states no fact of its own. It points at lessons, at named terms
 * and comparisons inside them ("A ~ B", as the lesson writes the two sides),
 * and at flashcards to show as a table. Leave `terms` or `comparisons` out to
 * take all of a lesson's; give an empty list to take none.
 *
 * `npm run validate:content` fails when a name here no longer matches its
 * lesson, and when one section would print the same term twice.
 * The acronym dictionary is its own page (/acronyms), built from acronym cards.
 *
 * The first twelve themes are the spec's list. The two on threats and attacks
 * were added so that every lesson belongs to at least one section (a unit
 * test holds that), which is what lets a lesson open "its" part of the library.
 */
export const REFERENCE_SECTIONS: ReferenceSectionInput[] = [
  {
    id: "ports-protocols",
    title: "Ports and protocols",
    summary: "Port numbers to know by heart, and the protocols behind them, gathered from the networking, monitoring, identity and email lessons.",
    facts: {
      title: "Port numbers",
      cardIds: ["fc-0-1-014", "fc-0-1-015", "fc-0-1-016", "fc-0-1-017", "fc-0-1-018", "fc-0-1-019", "fc-4-5-010", "fc-4-4-011", "fc-4-4-013"],
    },
    picks: [
      {
        lessonId: "les-0-1-networking-foundations",
        terms: ["Port", "Well-known port", "TCP", "UDP", "Three-way handshake", "DNS", "DHCP", "ARP", "ICMP", "NAT"],
        comparisons: ["TCP ~ UDP", "Port ~ Protocol", "DNS ~ DHCP"],
      },
      { lessonId: "les-1-3-tls-tools", terms: ["TLS"], comparisons: [] },
      { lessonId: "les-1-1-cia-aaa", terms: ["RADIUS", "TACACS+"], comparisons: [] },
      { lessonId: "les-4-5-federation-sso", terms: ["LDAP"], comparisons: [] },
      { lessonId: "les-4-4-monitoring", terms: ["Syslog", "SNMP", "NetFlow"], comparisons: ["Syslog ~ SNMP"] },
      { lessonId: "les-4-1-app-email-security", terms: ["SPF", "DKIM", "DMARC"], comparisons: ["SPF ~ DKIM", "DKIM ~ DMARC"] },
    ],
  },
  {
    id: "control-classifications",
    title: "Control categories and types",
    summary: "The four categories and six types a security control is classified by, with the pairs that questions most often swap.",
    facts: { title: "Categories, types and two worked examples", cardIds: ["fc-1-1-016", "fc-1-1-017", "fc-1-1-024", "fc-1-1-025"] },
    picks: [
      {
        lessonId: "les-1-1-controls",
        terms: ["Security control", "Technical control", "Managerial control", "Operational control", "Physical control", "Directive control", "Deterring control", "Compensating control", "Defense in depth"],
        comparisons: ["Preventive ~ Deterring", "Detective ~ Corrective", "Managerial ~ Operational", "Compensating ~ Corrective"],
      },
      { lessonId: "les-4-3-vuln-prioritization", terms: [], comparisons: ["Compensating control ~ Exception"] },
    ],
  },
  {
    id: "encryption-hashing",
    title: "Encryption, hashing and certificates",
    summary: "Symmetric and asymmetric encryption, hashing, signatures, certificates and where keys are kept, from the four cryptography lessons.",
    facts: { title: "Steps and rules", cardIds: ["fc-1-3-025", "fc-1-3-037", "fc-1-3-050", "fc-1-3-015"] },
    picks: [
      { lessonId: "les-1-3-encryption" },
      { lessonId: "les-1-3-hashing-signatures" },
      { lessonId: "les-1-3-pki-certificates" },
      { lessonId: "les-1-3-tls-tools" },
    ],
  },
  {
    id: "threat-actors-vectors",
    title: "Threat actors, vectors and intelligence",
    summary: "Who attacks and why, the routes an attack arrives by, and the feeds and scores used to track known vulnerabilities.",
    picks: [
      { lessonId: "les-2-2-threat-actors" },
      { lessonId: "les-2-3-message-vectors" },
      { lessonId: "les-2-3-technical-vectors" },
      { lessonId: "les-2-3-human-physical-vectors" },
      { lessonId: "les-2-1-threat-intel-cvss" },
    ],
  },
  {
    id: "attacks-indicators",
    title: "Attacks, malware and indicators",
    summary: "Attack types by name, the weaknesses they use, the signs they leave behind, and the newer attacks on AI systems.",
    facts: { title: "An attack in order", cardIds: ["fc-5-5-004"] },
    picks: [
      { lessonId: "les-2-5-malware-iocs" },
      { lessonId: "les-2-5-network-social-attacks" },
      { lessonId: "les-2-5-app-credential-attacks" },
      {
        lessonId: "les-2-4-system-code-vulns",
        terms: ["Zero-day", "End of life / end of support", "TOCTOU", "Hardcoded secret", "Malicious update", "VM escape"],
        comparisons: ["Zero-day ~ Unpatched known vulnerability", "Unpatched ~ Unsupported", "Misconfiguration ~ Software vulnerability"],
      },
      {
        lessonId: "les-2-6-ai-threats",
        terms: ["Prompt injection", "Indirect prompt injection", "Jailbreaking (AI)", "Data poisoning", "Evasion attack", "Hallucination"],
        comparisons: ["Prompt injection ~ Jailbreaking", "Poisoning ~ Evasion"],
      },
    ],
  },
  {
    id: "cloud-models",
    title: "Cloud models",
    summary: "Service and deployment models, who is responsible for what, and the tools that watch cloud use and configuration.",
    facts: { title: "Rules that hold in every model", cardIds: ["fc-3-1-001", "fc-3-1-005"] },
    picks: [
      { lessonId: "les-3-1-cloud" },
      { lessonId: "les-3-2-zero-trust-access", terms: ["CASB", "Security Service Edge (SSE)"], comparisons: ["SSE ~ SASE"] },
      { lessonId: "les-4-2-assets-identification", terms: ["CSPM"], comparisons: ["Vulnerability scanner ~ CSPM"] },
      { lessonId: "les-2-4-system-code-vulns", terms: ["VM escape"], comparisons: [] },
    ],
  },
  {
    id: "architecture",
    title: "Architecture concepts",
    summary: "How systems are laid out and kept running: infrastructure models, segmentation, Zero Trust components, sites and redundancy.",
    facts: { title: "Zero Trust in one line", cardIds: ["fc-1-1-028", "fc-1-1-030"] },
    picks: [
      { lessonId: "les-3-1-infrastructure-models" },
      {
        lessonId: "les-3-2-zero-trust-access",
        terms: ["Zero Trust", "Policy engine (PE)", "Policy administrator (PA)", "Policy enforcement point (PEP)", "Implicit trust zone"],
        comparisons: ["Policy decision point ~ Policy enforcement point"],
      },
      { lessonId: "les-1-1-controls", terms: ["Defense in depth"], comparisons: [] },
      { lessonId: "les-3-4-resilience" },
    ],
  },
  {
    id: "network-security",
    title: "Network security technologies",
    summary: "Zones, sensors, proxies, firewalls, remote access and deception: what each device does and where it sits.",
    facts: { title: "Zones in brief", cardIds: ["fc-3-2-004", "fc-3-2-005", "fc-3-2-003"] },
    picks: [
      { lessonId: "les-3-2-zones-placement" },
      {
        lessonId: "les-4-1-endpoint-network-defenses",
        terms: ["WAF", "UTM", "WIPS", "Implicit deny", "802.1X", "Posture check"],
        comparisons: ["Layer 4 firewall ~ Layer 7 firewall", "Captive portal ~ 802.1X"],
      },
      {
        lessonId: "les-3-2-zero-trust-access",
        terms: ["Tunneling", "Split tunnel", "Out-of-band management", "ZTNA", "Security Service Edge (SSE)", "CASB"],
        comparisons: ["Full tunnel ~ Split tunnel", "Remote access VPN ~ ZTNA", "SSE ~ SASE", "In-band management ~ Out-of-band management"],
      },
      {
        lessonId: "les-4-1-hardening-deception",
        terms: ["Lateral movement", "Honeypot", "Honeynet", "Honeyfile", "Honeytoken", "Canary account"],
        comparisons: ["Segmentation ~ Isolation", "Sandboxing ~ Segmentation", "Honeypot ~ Honeytoken", "Honeyfile ~ Honeytoken"],
      },
      { lessonId: "les-0-1-networking-foundations", terms: ["NAT", "Default gateway"], comparisons: ["Switch ~ Router", "Private address ~ Public address"] },
    ],
  },
  {
    id: "authentication-methods",
    title: "Authentication methods",
    summary: "How identity is claimed, proved and carried between systems: factors, tokens, single sign-on, federation and network access.",
    facts: { title: "Rules and steps", cardIds: ["fc-4-5-016", "fc-4-5-030", "fc-4-5-002"] },
    picks: [
      {
        lessonId: "les-1-1-cia-aaa",
        terms: ["AAA", "Authentication", "Authorization", "Accounting", "RADIUS", "TACACS+"],
        comparisons: ["Identification ~ Authentication", "Authentication ~ Authorization"],
      },
      {
        lessonId: "les-4-5-access-control",
        terms: ["Multifactor authentication (MFA)", "Hard token", "Soft token", "One-time password (OTP)", "Backup code", "Passkey", "Compromised credential monitoring"],
        comparisons: ["Hard token ~ Soft token", "HOTP ~ TOTP", "Passwordless ~ Password manager", "Password expiration (maximum age) ~ Minimum password age"],
      },
      {
        lessonId: "les-4-5-federation-sso",
        terms: ["Identity proofing", "Single sign-on (SSO)", "Federation", "Identity provider (IdP)", "SAML", "OAuth 2.0", "LDAP"],
        comparisons: ["Identity proofing ~ Authentication", "SSO ~ Federation", "SAML ~ OAuth", "OAuth ~ OpenID Connect", "Identity provider ~ Service provider"],
      },
      { lessonId: "les-4-1-endpoint-network-defenses", terms: ["802.1X"], comparisons: ["Captive portal ~ 802.1X"] },
    ],
  },
  {
    id: "access-control-models",
    title: "Access control models",
    summary: "The models that decide who may do what, and the account practices that keep access from growing past what a role needs.",
    picks: [
      {
        lessonId: "les-4-5-access-control",
        terms: ["Role-based access control", "Mandatory access control", "Discretionary access control", "Just-in-time access", "Access review"],
        comparisons: [
          "Role-based access control ~ Rule-based access control",
          "Mandatory access control ~ Discretionary access control",
          "Time-based access ~ Just-in-time access",
          "Access review ~ Account auditing",
        ],
      },
      { lessonId: "les-1-1-controls", terms: ["Least privilege", "Zero Trust"], comparisons: ["Least privilege ~ Zero Trust"] },
      { lessonId: "les-4-1-endpoint-network-defenses", terms: ["Implicit deny"], comparisons: [] },
      { lessonId: "les-1-2-change-management", terms: [], comparisons: ["Allow list ~ Deny list"] },
      {
        lessonId: "les-3-3-data-fundamentals",
        terms: ["Privilege creep", "Service account", "Group Managed Service Account (gMSA)"],
        comparisons: ["Least privilege ~ Privilege creep"],
      },
      {
        lessonId: "les-4-5-federation-sso",
        terms: ["Provisioning", "Deprovisioning", "Permission creep", "Emergency access account"],
        comparisons: ["Disable ~ Delete", "Service account ~ Privileged account"],
      },
    ],
  },
  {
    id: "incident-response",
    title: "Incident response procedures",
    summary: "The response life cycle, the order evidence is collected in, and the words for each step from preparation to lessons learned.",
    facts: { title: "Orders and steps", cardIds: ["fc-4-7-001", "fc-4-7-011", "fc-4-7-010", "fc-4-7-023", "fc-4-8-009"] },
    picks: [
      { lessonId: "les-4-7-ir-prep-investigation" },
      { lessonId: "les-4-7-ir-containment-post" },
      {
        lessonId: "les-4-8-investigation-data",
        terms: ["Timeline", "Memory dump", "Bit-level copy", "Write blocker", "Snapshot"],
        comparisons: ["Logical copy ~ Bit-level copy", "Memory dump ~ Snapshot"],
      },
    ],
  },
  {
    id: "risk-formulas",
    title: "Risk formulas and recovery metrics",
    summary: "The loss and availability formulas, the recovery objectives, and the vocabulary of assessing and treating risk.",
    facts: { title: "Formulas", cardIds: ["fc-5-2-001", "fc-5-2-002", "fc-5-2-005", "fc-3-4-018", "fc-3-4-019", "fc-3-4-020"] },
    picks: [
      { lessonId: "les-5-2-risk-management" },
      {
        lessonId: "les-3-4-backups-metrics",
        terms: ["Recovery time objective (RTO)", "Recovery point objective (RPO)", "Mean time to repair (MTTR)", "Mean time between failures (MTBF)"],
        comparisons: ["RTO ~ RPO", "MTTR ~ MTBF"],
      },
    ],
  },
  {
    id: "governance-compliance",
    title: "Governance and compliance",
    summary: "Governance documents, privacy rights and legal duties, vendor agreements, data roles, audits and awareness training.",
    facts: { title: "About the documents", cardIds: ["fc-5-1-004", "fc-5-1-005", "fc-5-1-015"] },
    picks: [
      { lessonId: "les-5-1-governance" },
      { lessonId: "les-5-4-compliance-privacy" },
      {
        lessonId: "les-5-3-third-party",
        terms: [
          "Service-level agreement (SLA)",
          "Service-level objective (SLO)",
          "Memorandum of understanding (MOU)",
          "Memorandum of agreement (MOA)",
          "Non-disclosure agreement (NDA)",
          "Master service agreement (MSA)",
          "Statement of work (SOW)",
          "Right to audit",
        ],
        comparisons: ["SLA ~ SLO", "MOU ~ MOA", "MSA ~ SOW", "Compliance attestation ~ Right to audit"],
      },
      { lessonId: "les-3-3-data-protection", terms: ["Data steward", "Data subprocessor"], comparisons: ["Data owner ~ Data custodian"] },
      {
        lessonId: "les-5-5-audits-pentests",
        terms: ["Audit", "Assessment", "Audit charter", "Audit committee", "Gap analysis"],
        comparisons: ["Gap analysis ~ Benchmarking", "Self-assessment ~ Independent third-party audit"],
      },
      {
        lessonId: "les-5-6-awareness",
        terms: ["Security awareness", "Initial/onboarding training", "Ongoing training", "Targeted training", "Corrective training", "Click rate", "Reporting rate"],
        comparisons: ["Initial training ~ Ongoing training", "Targeted training ~ Corrective training", "Click rate ~ Reporting rate"],
      },
    ],
  },
  {
    id: "tool-comparisons",
    title: "Tool comparisons",
    summary: "Security tools side by side: what each one sees, what it can do about it, and the neighbor it is most often mistaken for.",
    picks: [
      {
        lessonId: "les-4-4-monitoring",
        terms: ["SIEM", "Syslog", "SNMP", "NetFlow", "SCAP"],
        comparisons: ["SIEM ~ Orchestration (SOAR)", "Syslog ~ SNMP", "NetFlow ~ Packet capture"],
      },
      {
        lessonId: "les-4-1-endpoint-network-defenses",
        terms: ["EDR", "XDR", "MDM", "Application control", "WAF", "UTM", "WIPS"],
        comparisons: ["EDR ~ Antivirus", "EDR ~ XDR", "Layer 4 firewall ~ Layer 7 firewall"],
      },
      { lessonId: "les-3-2-zones-placement", terms: [], comparisons: ["IDS ~ IPS", "Forward proxy ~ Reverse proxy"] },
      { lessonId: "les-3-2-zero-trust-access", terms: ["CASB", "ZTNA"], comparisons: ["Remote access VPN ~ ZTNA"] },
      {
        lessonId: "les-4-2-assets-identification",
        terms: ["Vulnerability scanner", "Credentialed scan", "CSPM", "IPAM", "Static analysis (SAST)"],
        comparisons: ["Credentialed scan ~ Non-credentialed scan", "Vulnerability scanner ~ CSPM", "IPAM ~ Asset inventory", "Source code review (static) ~ Dynamic testing"],
      },
      { lessonId: "les-4-3-vuln-prioritization", terms: [], comparisons: ["CVSS ~ EPSS", "Vulnerability scan ~ Penetration test"] },
      { lessonId: "les-4-6-automation", terms: ["Automation", "Orchestration", "CI/CD", "Guardrail"], comparisons: ["Automation ~ Orchestration", "Chatbot ~ Agentic AI"] },
      { lessonId: "les-4-1-app-email-security", terms: ["Data loss prevention (DLP)", "Secrets scanning", "Code signing"], comparisons: [] },
      { lessonId: "les-1-3-tls-tools", terms: ["TPM", "HSM", "Key management system (KMS)", "Secure enclave"], comparisons: ["TPM ~ HSM"] },
      { lessonId: "les-4-8-investigation-data", terms: ["Packet capture", "Write blocker"], comparisons: [] },
    ],
  },
];
