# Exam objectives: CompTIA Security+ V8 (SY0-801)

> Generated from `content/objectives/sy0-801.ts` by `npm run docs:generate`. Do not edit by hand.

| Fact | Value | Source |
|---|---|---|
| Exam code | SY0-801 (V8) | CompTIA V8 exam page |
| Launch date | 2026-11-17 | CompTIA V8 exam page |
| Questions | Maximum of 90, multiple-choice and performance-based | CompTIA V8 exam page |
| Length | 90 minutes | CompTIA V8 exam page |
| Passing score | 750 on a 100-900 scale | CompTIA V8 exam page |

## Provenance

Objective numbers, titles and domain weights read directly from CompTIA sources on 2026-12-11. Sub-topic terms were extracted from the official objectives PDF via an automated reader (the PDF host could not be downloaded directly from the build environment) and must be spot-checked against the PDF.

Where the official PDF lists flat bullets under an objective (for example 2.4 and 2.6), the sub-topic *group headings* below are ours, added so that coverage can be tracked in study-sized chunks. Every term under them is from the official list. Group IDs such as `2.4.b` are internal to this app; CompTIA does not number sub-topics.

## Domains

| Domain | Name | Weight |
|---|---|---|
| 1.0 | General Security Concepts | 16% |
| 2.0 | Threats, Vulnerabilities, and Attacks | 24% |
| 3.0 | Security Architecture | 19% |
| 4.0 | Security Operations | 27% |
| 5.0 | Security Program Management and Oversight | 14% |

## 1.0 General Security Concepts (16%)

### 1.1 Explain security concepts and controls.

- **Defense in depth** `1.1.a`: Confidentiality, integrity, and availability (CIA); Authentication, authorization, and accounting (AAA); Non-repudiation; Zero Trust principles; Least privilege
- **Control categories** `1.1.b`: Technical/logical; Managerial/administrative; Physical/environmental; Operational
- **Control types** `1.1.c`: Preventive; Deterring; Corrective; Detective; Compensating; Directive

### 1.2 Given a scenario, demonstrate the impact of change management processes on security.

- **Business processes impacting security operations** `1.2.a`: Change advisory board (CAB) / approval process; Ownership; Stakeholders; Impact analysis; Test results; Backout planning; Fail forward; Maintenance window; Standard operating procedures (SOPs)
- **Technical implications** `1.2.b`: Allow lists/deny lists; Restricted activities; Downtime; Service restart; Application restart; Legacy applications; Dependencies
- **Documentation** `1.2.c`: Updating diagrams; Updating policies/procedures
- **Version control** `1.2.d`

### 1.3 Explain the importance of using appropriate cryptographic solutions.

- **Public key infrastructure (PKI)** `1.3.a`: Public key; Private key; Key escrow
- **Certificates** `1.3.b`: Certificate authorities; Certificate revocation lists (CRLs); Online Certificate Status Protocol (OCSP); Self-signed; Third-party; Root of trust; Certificate signing request (CSR) generation; Wildcard
- **Encryption** `1.3.c`: Protocols; Symmetric; Asymmetric; Level: full disk, partition, file, volume, database, record; Transport/communication; Key exchange; Algorithms; Key length
- **Digital signatures** `1.3.d`
- **Hashing algorithms and salting** `1.3.e`: Hashing algorithms; Salting
- **Tools and obfuscation** `1.3.f`: Tools; Obfuscation

## 2.0 Threats, Vulnerabilities, and Attacks (24%)

### 2.1 Explain characteristics of threats and vulnerabilities.

- **Threats** `2.1.a`: Threat feeds; Likelihood; Impact; Intelligence sources; Life cycle
- **Vulnerabilities** `2.1.b`: Scoring: Common Vulnerability Scoring System (CVSS); Prioritization; Vulnerability types; Common Vulnerabilities and Exposures (CVE)

### 2.2 Describe common threat actors and motivations.

- **Threat actors** `2.2.a`: Crime syndicate/organized crime; Terrorist; Unskilled attacker; Hacktivist; Insider; Accidental/unintentional; Competitor; State-sponsored
- **Motivations** `2.2.b`: Financial; Influence; Intellectual property; Notoriety; Espionage; Fear/chaos; Extortion; General curiosity; Revenge; Ideological; Political; Ethical
- **Attributes of actors** `2.2.c`: Internal/external; Resources/funding; Level of sophistication/capability

### 2.3 Describe threat vectors and sources.

- **Advanced persistent threat (APT)** `2.3.a`
- **Message-based** `2.3.b`: Email; Short Message Service (SMS); Rich Communication Services (RCS); Instant messaging; Collaboration tools
- **Image-based** `2.3.c`: Quick response (QR) codes; Embedded content; CAPTCHA
- **Attachment-based** `2.3.d`: Embedded macros; Rich Text Format (RTF) documents; Portable Document Format (PDF) files
- **Browser-based** `2.3.e`: Extensions; JavaScript; Password managers; Cookies; Session tokens
- **Network-based** `2.3.f`: Infrastructure devices; Virtualized devices; Session keys
- **Remote access** `2.3.g`: Remote desktop; Virtual Network Computing (VNC); Virtual private network (VPN)
- **Endpoint-based** `2.3.h`: Mobile devices; Workstations; Servers; Tablets; Trusted devices; Built-in tools; Living-off-the-land tools
- **Supply chain-based** `2.3.i`: Third-party providers; Managed service providers; Logistic providers; Software as a service (SaaS) providers
- **External media-based** `2.3.j`: Malicious Universal Serial Bus (USB)
- **Human-based** `2.3.k`: Impersonation; Contractor; Visitor; Biometric; Watering hole
- **Internet of Things (IoT)-based** `2.3.l`: Cameras; Sensors; Printers
- **Operational technology (OT)-based** `2.3.m`
- **Physical-based** `2.3.n`: Lock and key; Access vestibule; Access passes
- **Signal-based** `2.3.o`: Bluetooth; Radio frequency (RF); Near-field communication (NFC)

### 2.4 Explain types of vulnerabilities and attack surfaces.

- **System lifecycle and management** `2.4.a`: Unsupported products; Unpatched systems; Obsolete systems; Unmanaged systems; Ports and services
- **Applications and code** `2.4.b`: Race conditions: time-of-check (TOC), time-of-use (TOU); Malicious update; Hardcoded secrets; Unsafe exception handling
- **Platform** `2.4.c`: Operating system (OS)-based; Virtualization; Zero-day; Cryptographic vulnerabilities
- **Identity and asset sprawl** `2.4.d`: Unmanaged/stale credentials; Rogue devices; Shadow IT; Identity providers
- **Wireless, mobile and AI surfaces** `2.4.e`: Wireless and low-powered communications; Large language models (LLMs); Mobile devices
- **Exposure through configuration** `2.4.f`: Misconfiguration; Public repositories; Public object storage

### 2.5 Given a scenario, analyze indicators of malicious activity.

- **Malware attacks** `2.5.a`: Ransomware; Trojan; Worm; Spyware; Adware; Virus; Rootkit; Keylogger; Logic bomb; Fileless malware
- **Physical attacks** `2.5.b`: Tailgating; Shoulder surfing; Skimming; Forced entry
- **Network attacks** `2.5.c`: Distributed denial of service (DDoS); Protocol downgrade; Rogue; Sniffing; Spoofing; On-path; Domain Name System (DNS) attacks: cache poisoning
- **Social engineering attacks** `2.5.d`: Smishing; Vishing; Phishing; Whaling; Spear phishing; Quishing; Impersonation; Deepfake
- **Indicators of compromise** `2.5.e`: Hash; Internet Protocol (IP) address; Domain; Malicious processes; File system artifacts; Timestamp; Log manipulation; Excessive resource consumption; Plaintext strings; Account lockout; Impossible travel; Concurrent sessions
- **Application attacks** `2.5.f`: Injection; Buffer overflow; Replay; Privilege escalation; Forgery; Directory traversal
- **Credential attacks** `2.5.g`: Password spraying; Brute force; User enumeration; Replay; Multifactor authentication (MFA) bypass

### 2.6 Summarize threats and vulnerabilities associated with artificial intelligence (AI) usage.

- **Attacks on models** `2.6.a`: Model manipulation; Poisoning; Prompt injection; Jailbreaking; Evasion; Session hijacking; Code execution
- **Risks of AI output and data** `2.6.b`: Data loss; Bias; Explainability; Hallucinations; Privacy; Ethical considerations

## 3.0 Security Architecture (19%)

### 3.1 Compare and contrast security implications of different architecture models.

- **Cloud** `3.1.a`: Serverless; Multicloud; Deployment models: hybrid, private, public, community; Infrastructure as Code (IaC)
- **Other infrastructure concepts** `3.1.b`: OT; On-premises infrastructure; Air-gapped network; Microservices; Logical segmentation; Physical segmentation
- **Technical considerations** `3.1.c`: Availability; Resilience; Proprietary vs. open source; Usability; Responsibility; Compute; Power requirements; Ease of recovery
- **Business considerations** `3.1.d`: Data sovereignty; Data classification; Cost; Ownership; Environmental requirements; Scalability; Risk

### 3.2 Given a scenario, manage the security architecture to best protect the infrastructure.

- **Infrastructure considerations** `3.2.a`: Device placement; Security zones; Attack surface; Diversity; Failure modes
- **Zero Trust architecture** `3.2.b`: User authentication; Device management: health, inventory; Application access control
- **Secure communication/access** `3.2.c`: Virtual private network (VPN); Remote access; Tunneling; User management: user access, least privilege; End-to-end encrypted messaging; Out-of-band management; File transfer; Security Service Edge (SSE)
- **Identity management** `3.2.d`: Group Managed Service Accounts (gMSAs); Least privilege access accounts; Privilege creep

### 3.3 Summarize concepts and strategies used to protect data.

- **Data types and states** `3.3.a`: Structured; Unstructured; Data at rest; Data in use; Data in transit
- **Data classifications** `3.3.b`: Sensitive; Secret; Critical; Confidential; Public; Top secret; Restricted
- **Methods used to secure data** `3.3.c`: Masking; Hashing; Filtering; Tokenization; Encryption; Data transpose; Deidentification; Obfuscation
- **Data protection roles** `3.3.d`: Data owner; Data custodian; Data steward; Data operator; Data controller; Data subprocessor
- **Data handling and life cycle** `3.3.e`: Endpoints; Marking and labeling; Geofencing; Data location; Data placement; Life cycle: creation, management, distribution, retention, disposal
- **Data compliance** `3.3.f`: Standards; Health data; Personal information; Financial; Child/minor data; Intellectual property; Legal data

### 3.4 Explain the importance of resilience and recovery in security architecture.

- **Site considerations and platform diversity** `3.4.a`: Hot; Cold; Warm; Environmental; Vendor platform; Hardware; Virtualization
- **Redundancy strategies and solutions** `3.4.b`: Load balancing; Clustering; Autoscaling; High availability; Multicloud systems; Power: UPS, redundant power supply, generator, surge protector; Storage
- **Backups and testing** `3.4.c`: Retention; Immutability; Scope; Restoration testing; Failover; Simulation; Parallel processing
- **Continuity and recovery metrics** `3.4.d`: Disaster recovery; Business continuity; Capacity planning; Recovery time objective (RTO); Recovery point objective (RPO); Mean time to repair (MTTR); Mean time between failures (MTBF)

## 4.0 Security Operations (27%)

### 4.1 Given a scenario, apply mitigating controls, techniques, and solutions to secure the environment.

- **Core techniques** `4.1.a`: Segmentation; Access controls; Hardening; Sandboxing; Monitoring/alerting
- **Deception and disruption technology** `4.1.b`: Honeypot; Honeynet; Honeyfile; Honeytoken; Canary account
- **Endpoint and mobile** `4.1.c`: Mobile device management (MDM); Application control: allow lists, block lists; EDR; XDR; Antivirus; Group Policy; SELinux
- **Network defenses** `4.1.d`: NIDS/NIPS; HIDS/HIPS; WIPS; Firewalls: rate-limiting, WAF, rule-based, UTM, Layer 4/Layer 7; Network access control: captive portals, 802.1X, endpoint posture/compliance
- **Content filtering** `4.1.e`: Data loss prevention (DLP); Agent-based; Centralized proxy
- **Application, repository and email security** `4.1.f`: Secrets scanning; Input validation; Secure cookies; Static code analysis; Code signing; DMARC; SPF; DKIM; BIMI

### 4.2 Explain the security implications of proper hardware, software, and data asset management.

- **Asset management life cycle** `4.2.a`: Planning/scoping; Acquisition/procurement process; Assignment/accounting; Monitoring/asset tracking; Disposal/decommissioning

### 4.3 Given a scenario, perform tasks associated with vulnerability management.

- **Identification methods** `4.3.a`: Scanning; IP address management (IPAM); Cloud security posture management (CSPM); Source code review
- **Prioritization, remediation and verification** `4.3.b`: Severity assessment; Penetration test report review; Remediation; Verification
- **Reporting** `4.3.c`: Internal; External: bounty program, responsible disclosure policies

### 4.4 Explain security alerting and monitoring concepts and tools.

- **Monitoring computing resources and activities** `4.4.a`: Systems; Applications; Infrastructure; Log aggregation; Alerting; Scanning; Archiving; Reporting; Alert tuning
- **Tools** `4.4.b`: Benchmarks; Agents/agentless; SIEM; Antivirus; DLP; Vulnerability scanners; Orchestration; Packet analyzer
- **Protocols and techniques** `4.4.c`: NetFlow; SNMP; syslog; SCAP; Automated alerts; Port mirroring; Dashboards; Network management systems

### 4.5 Given a scenario, apply concepts related to identity and access management.

- **Account lifecycle and federation** `4.5.a`: Provisioning/deprovisioning user accounts; Permission assignments and implications; Identity proofing; Federation; Single sign-on (SSO): SAML, LDAP, OAuth
- **Account types** `4.5.b`: User; Privileged: global, local; Service; Third-party; Emergency access
- **Multifactor authentication** `4.5.c`: Hard token; Soft token; Biometrics; One-time password (OTP); Backup code
- **Access control models** `4.5.d`: Rule-based; Role-based; Time-based; Mandatory; Discretionary; Just-in-time
- **Access management** `4.5.e`: Authentication; Policies: logical/technical, administrative/business; Access review
- **Password concepts** `4.5.f`: Passkey; Password managers; Passwordless; Best practices: length, complexity, reuse, expiration, age; Compromised credential monitoring; Account auditing; Policy report

### 4.6 Given a scenario, apply automation and orchestration solutions to secure operations.

- **Use cases of automation and scripting** `4.6.a`: User provisioning; Resource provisioning; Desired state management; Anomaly detection; Ticket management
- **Considerations** `4.6.b`: Guardrails; Automation logic; Process engineering; Complexity; Financial; Process risks; Deployment
- **AI in security operations** `4.6.c`: Capabilities: agentic, chatbot, predictive analysis, AI-augmented baselines; Outcomes: efficiency, enforcing baselines, continuous improvement, productivity, reduced downtime, proactivity
- **SecOps and workflows** `4.6.d`: CI/CD; Automation workflows; Integrations

### 4.7 Summarize concepts associated with incident response activities.

- **Preparation** `4.7.a`: Training; Testing; Tabletop exercises; Playbooks; Simulation; Roles
- **Identification and investigation** `4.7.b`: Detection; Internal advisory; External advisory; Threat hunting; Digital forensics; Chain of custody; E-discovery; Preservation
- **Containment, negotiation, eradication and recovery** `4.7.c`: Quarantine/isolation; Negotiation; Eradication/recovery
- **Notification and post-incident** `4.7.d`: Stakeholders; Customers; Law enforcement; Mandatory reporting; Lessons learned; Root cause analysis; Post-incident reporting

### 4.8 Given a scenario, use data, artifacts and sources to support a security investigation.

- **Log and trace data types** `4.8.a`: Access and accounting: logical, physical; Device; Server; Application; Authentication; Communication; Audit; Endpoint; Network; Metadata
- **Data sources** `4.8.b`: Vulnerability scans; Automated reports; NetFlow/IPFIX; Surveillance footage; Security tools; Dashboards; Packet captures
- **Integrity, images and parsing** `4.8.c`: File/log integrity; Memory dump; Bit-level copy; Snapshot; Log-parsing techniques
- **Stakeholders** `4.8.d`: Human Resources (HR); Accounts; Legal

## 5.0 Security Program Management and Oversight (14%)

### 5.1 Explain the importance of governance, risk, and compliance artifacts.

- **Guidelines and standards** `5.1.a`: Benchmarks; Advisories; Implementation guides; Reference architecture; Baselines; Password standards; Physical security standards; Request for comments (RFC); Encryption standards
- **Procedures and plans** `5.1.b`: Standard operating procedures (SOPs); Runbooks; Business continuity plan; Disaster recovery plan
- **Policies** `5.1.c`: Bring your own device (BYOD); Acceptable use policy (AUP); Clean desk; Information security; Incident response; Data classification and retention; Access control; Data disposal; Vulnerability disclosure; Privacy

### 5.2 Explain the impact of risk management processes on the security of the organization.

- **Identification, assessment and analysis** `5.2.a`: Asset identification; Stakeholder ownership; Scoring; Categorization; Impact; Likelihood/probability; Owner; Current mitigations; Qualitative vs. quantitative
- **Risk register and treatment** `5.2.b`: Communication; Reviews; Transferring; Accepting; Avoiding; Mitigating
- **Business-level considerations** `5.2.c`: Business impact analysis; Risk appetite; Residual risk; Stakeholder involvement; Management oversight; Regulatory; Legal; Single loss expectancy (SLE); Annualized loss expectancy (ALE); Annualized rate of occurrence (ARO)

### 5.3 Explain the assessment and management processes associated with third-party risk.

- **Vendor selection** `5.3.a`: RFP; RFI; RFQ; Expression of interest (EOI); Due diligence; Conflict of interest
- **Agreement types** `5.3.b`: SLA; SLO; MOU; MOA; NDA; MSA; SOW
- **Vendor monitoring** `5.3.c`: Right to audit; Service-level monitoring; Vendor registry; Vendor assessment; Compliance attestation; Penetration testing
- **Limitations and rules of engagement** `5.3.d`: Staffing limitations; Resource availability; Environment; Legal and regulatory factors; Geography/jurisdiction; Financial/ROI; Vendor lock-in; Assurance mechanisms; Rules of engagement

### 5.4 Summarize elements of effective security compliance.

- **Compliance training and monitoring** `5.4.a`: Data handling; AML/CTF; Anti-bribery; Attestations; Acknowledgements
- **Consequences of non-compliance** `5.4.b`: Reputational damage; Financial; Legal; Contractual; Sanctions; Loss of license
- **Privacy** `5.4.c`: Right to be forgotten; Opt-in or opt-out; Data correction; Processing restrictions; Processing prevention; Controller vs. processor; Ownership
- **Legal compliance** `5.4.d`: Legal hold; Legal orders; Data retention requirements

### 5.5 Explain concepts associated with audit and assessment activities.

- **Data gathering and scoping** `5.5.a`: Sampling; Questionnaires/surveys; Interviews; Assertion; Reference sources: MITRE ATT&CK, Cyber Kill Chain, Diamond Model of Intrusion Analysis; Audit charter; Frequency
- **Engagement types** `5.5.b`: Gap analysis; Internal: compliance, audit committee, self-assessments; External: examinations, assessments, regulatory, independent third-party audits; Benchmarking
- **Penetration testing** `5.5.c`: Known environment; Unknown environment; Partially known environment; Physical; Offensive; Defensive; Integrated; Reconnaissance: passive, active
- **Frameworks and testing** `5.5.d`: Industry-based; International; Region-specific; Functional testing; Behavioral testing

### 5.6 Given a scenario, apply security awareness concepts to improve organizational security.

- **Training types and delivery** `5.6.a`: Initial/onboarding; Ongoing; Targeted; Corrective; LMS; Self-service portals; One-to-one; One-to-many
- **Measuring effectiveness** `5.6.b`: Metrics; Managerial reports; Personnel behavior risk scoring
- **Common training topics** `5.6.c`: Social engineering; Emerging security topics; Password and credential management; Remote work/teleworking/hybrid; BYOD; Business email compromise (BEC); Removable media and cables; Situational awareness; Operational security
