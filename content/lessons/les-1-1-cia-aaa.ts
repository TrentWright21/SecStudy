import type { Lesson } from "@/lib/content/schemas";

export const LES_1_1_CIA_AAA: Lesson = {
  id: "les-1-1-cia-aaa",
  examVersion: "SY0-801",
  objectiveIds: ["1.1"],
  subtopicIds: ["1.1.a"],
  title: "Security goals: CIA, AAA and non-repudiation",
  estimatedMinutes: 25,
  status: "authored",
  overview:
    "Almost every Security+ question is, underneath, a question about which security goal is at risk and which mechanism protects it. " +
    "This lesson gives you the vocabulary for that: the CIA triad (what we protect), AAA (how we control who does what), and non-repudiation " +
    "(how we prove who did it). Get these crisp and dozens of later topics, from hashing to backups to SIEM, slot into place.",
  foundation: {
    heading: "The plain-English version",
    body:
      "Think about a bank account.\n\n" +
      "- **Confidentiality**: only you and the bank can see your balance.\n" +
      "- **Integrity**: nobody can quietly change your balance or a transfer amount.\n" +
      "- **Availability**: you can actually reach your money when you need it.\n\n" +
      "Then think about walking into the bank:\n\n" +
      "- **Authentication**: the teller checks your ID. *Are you who you say you are?*\n" +
      "- **Authorization**: the teller checks what that ID is allowed to do. *Can this person withdraw from this account?*\n" +
      "- **Accounting**: the bank writes down what happened. *Who withdrew what, and when?*\n\n" +
      "Finally, **non-repudiation**: you signed the withdrawal slip, so you can't later claim you never made it.",
  },
  technical: [
    {
      heading: "Confidentiality, integrity, availability",
      body:
        "NIST defines the three (citing 44 U.S.C. § 3552):\n\n" +
        "- **Confidentiality**: \"preserving authorized restrictions on information access and disclosure.\" Mechanisms: encryption (at rest and in transit), access controls, data classification, masking, steganography.\n" +
        "- **Integrity**: \"guarding against improper information modification or destruction,\" which NIST notes includes non-repudiation and authenticity. Mechanisms: hashing, digital signatures, certificates, file integrity monitoring, version control.\n" +
        "- **Availability**: \"ensuring timely and reliable access to and use of information.\" Mechanisms: redundancy, load balancing, backups, patching, DDoS protection, UPS and generators.\n\n" +
        "The goals trade off against each other. Encrypting everything with keys only one admin holds helps confidentiality but hurts availability if that admin leaves. Fail-closed firewalls favor confidentiality; fail-open favors availability.",
      deepDive:
        "Some frameworks add authenticity, accountability and safety to the triad. For OT and industrial systems, availability and safety usually outrank confidentiality, " +
        "which is why patching a running PLC is treated so differently from patching a laptop. Keep that in mind for domain 3 questions about OT.",
    },
    {
      heading: "AAA: authentication, authorization, accounting",
      body:
        "AAA is the access-control pipeline. The order matters, and exam scenarios often describe one step and ask you to name it.\n\n" +
        "1. **Identification** (implicit first step): the subject claims an identity, such as a username, email address or certificate subject.\n" +
        "2. **Authentication**: the claim is proven with one or more factors: something you know (password), have (token, phone, smart card), are (biometric), plus contextual signals such as location.\n" +
        "3. **Authorization**: the system checks policy (ACLs, roles, attributes) to decide what the authenticated subject may do. Least privilege lives here.\n" +
        "4. **Accounting**: actions are recorded (logs, session records, audit trails) so they can be reviewed, billed, investigated or correlated in a SIEM.\n\n" +
        "In enterprise networks, AAA is often centralized with RADIUS or TACACS+ so that VPN concentrators, switches and wireless controllers all ask one server. " +
        "AAA applies to systems too: a service account, an API client or a device in a Zero Trust network is authenticated and authorized just like a person.",
      deepDive:
        "RADIUS combines authentication and authorization in one exchange and encrypts only the password field; TACACS+ separates the A's and encrypts the entire payload, " +
        "which is why it is favoured for administering network devices. You will meet both again with 802.1X in domain 4.",
    },
    {
      heading: "Non-repudiation",
      body:
        "Non-repudiation is \"protection against an individual who falsely denies having performed a certain action\" (NIST SP 800-53 Rev. 5 glossary wording). " +
        "Technically it comes from **digital signatures**: only the holder of a private key could have produced a signature that verifies with the matching public key, " +
        "and any change to the signed data breaks verification.\n\n" +
        "Key exam distinction: a **hash** alone proves integrity but not who made the change (anyone can recompute a hash). A **shared-key MAC** proves integrity and that someone with the key made it, " +
        "but both parties hold the key, so either could have produced it. Only an asymmetric **signature** ties the action to one party. Logs support accountability, but a log an admin can edit is weak non-repudiation evidence.",
    },
  ],
  visuals: [
    {
      component: "CiaTriadClassifier",
      caption: "Classify each scenario by the security goal it threatens",
      teaches: "Builds the habit of asking which of confidentiality, integrity or availability is at risk before choosing a control.",
    },
    {
      component: "AaaFlow",
      caption: "Step a VPN login through identification, authentication, authorization and accounting",
      teaches: "Shows what each AAA step checks and what fails when that step is skipped.",
    },
  ],
  realWorld: {
    heading: "Example: a CI/CD pipeline at a fictional company",
    body:
      "Northwind Logistics (fictional) deploys from a pipeline that pulls code, builds a container image, and pushes to production.\n\n" +
      "- **Confidentiality**: the pipeline's cloud credentials are stored in a secrets manager, never in the YAML, so a leaked repo doesn't leak keys.\n" +
      "- **Integrity**: the image is signed at build time and the cluster refuses unsigned images, so a tampered image can't be deployed.\n" +
      "- **Availability**: two build agents and a cached base image mean one failed agent doesn't stop a hotfix.\n" +
      "- **Authentication**: the pipeline authenticates to the cloud with a short-lived workload identity token instead of a long-lived key.\n" +
      "- **Authorization**: that identity can push to one registry and deploy to one namespace, nothing else (least privilege).\n" +
      "- **Accounting**: every run logs who triggered it, which commit, and which image digest went out.\n" +
      "- **Non-repudiation**: commits are signed, so the engineer who approved a risky change can't plausibly deny it.",
  },
  examFocus: [
    "Expect scenarios that describe an attack or control and ask which CIA goal is affected. Defacement or altered records = integrity; leaked data = confidentiality; outage or ransomware lockout = availability (ransomware with exfiltration hits confidentiality too).",
    "Know the AAA order and match descriptions to steps: 'verifies the user's password' = authentication; 'determines which share the user can open' = authorization; 'records session duration' = accounting.",
    "Non-repudiation answers almost always involve digital signatures. If the options are hashing, encryption and digital signature, and the question asks about proving the sender, choose the signature.",
    "Watch for 'MOST' and 'BEST': several options may help, but pick the one aimed at the goal named in the question.",
  ],
  confusions: [
    {
      a: "Authentication",
      b: "Authorization",
      distinction: "Authentication proves identity (who you are). Authorization grants permissions after identity is known (what you can do). A valid login with access denied to a folder is an authorization decision.",
    },
    {
      a: "Integrity",
      b: "Non-repudiation",
      distinction: "Integrity means the data wasn't changed. Non-repudiation means a specific party can't deny creating or sending it. A hash gives integrity; a digital signature gives both.",
    },
    {
      a: "Identification",
      b: "Authentication",
      distinction: "Identification is the claim (typing a username). Authentication is the proof (the password, token or biometric that backs the claim).",
    },
    {
      a: "Accounting",
      b: "Auditing",
      distinction: "Accounting is collecting the records of activity. Auditing is reviewing those records against policy, often by a separate party.",
    },
  ],
  terminology: [
    { term: "CIA triad", definition: "Confidentiality, integrity and availability: the three core security goals that controls protect." },
    { term: "Confidentiality", definition: "Preserving authorized restrictions on information access and disclosure (NIST)." },
    { term: "Integrity", definition: "Guarding against improper information modification or destruction, including authenticity and non-repudiation (NIST)." },
    { term: "Availability", definition: "Ensuring timely and reliable access to and use of information (NIST)." },
    { term: "AAA", definition: "Authentication, authorization and accounting: the framework for controlling and recording access." },
    { term: "Authentication", definition: "Verifying a claimed identity using one or more factors." },
    { term: "Authorization", definition: "Deciding which resources and actions an authenticated subject is permitted." },
    { term: "Accounting", definition: "Recording what an identity did, when and from where, for audit, billing or investigation." },
    { term: "Non-repudiation", definition: "Assurance that a party cannot credibly deny having performed an action, usually provided by digital signatures." },
    { term: "RADIUS", definition: "Remote Authentication Dial-In User Service: a centralized AAA protocol, common for VPN and Wi-Fi authentication." },
    { term: "TACACS+", definition: "Terminal Access Controller Access-Control System Plus: a Cisco-originated AAA protocol that separates the three A's and encrypts the full payload." },
  ],
  memoryAids: [
    "CIA = Can I see it? Is it unchanged? Is it there when I need it?",
    "AAA as three questions in order: Who are you? What may you do? What did you do?",
    "Non-repudiation = 'You signed it, you own it.' Signature, not hash.",
  ],
  checks: [
    { questionId: "q-1-1-001" },
    { questionId: "q-1-1-002" },
    { questionId: "q-1-1-003" },
    { questionId: "q-1-1-004" },
    { questionId: "q-1-1-005" },
    { questionId: "q-1-1-006" },
  ],
  summary: [
    "Confidentiality, integrity and availability are the goals; every control protects at least one of them.",
    "Encryption mostly protects confidentiality, hashing and signatures protect integrity, redundancy and backups protect availability.",
    "AAA: authenticate the identity, authorize the action, account for what happened.",
    "Non-repudiation comes from digital signatures because only one party holds the private key.",
    "The goals trade off: stronger confidentiality can reduce availability, and vice versa.",
  ],
  sourceIds: [
    "comptia-secplus-v8-objectives",
    "nist-glossary-confidentiality",
    "nist-glossary-integrity",
    "nist-glossary-availability",
    "nist-glossary-nonrepudiation",
  ],
};
