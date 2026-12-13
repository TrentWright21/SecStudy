import type { Question } from "@/lib/content/schemas";

/** Original questions for objective 1.1 (CIA, AAA, non-repudiation). */
const base = {
  examVersion: "SY0-801" as const,
  domain: "1" as const,
  objectiveId: "1.1",
  subtopicId: "1.1.a",
  lessonId: "les-1-1-cia-aaa",
  status: "authored" as const,
};

export const QUESTIONS_1_1: Question[] = [
  {
    ...base,
    id: "q-1-1-001",
    topic: "CIA triad",
    difficulty: "foundational",
    type: "single",
    pool: "lesson-check",
    stem:
      "An attacker gains write access to a hospital's scheduling database and quietly shifts several appointment times by one hour. No records are deleted or exported. Which security goal was MOST directly violated?",
    choices: [
      { id: "a", text: "Confidentiality", rationale: "Nothing was disclosed or exported, so confidentiality is not the primary goal affected." },
      { id: "b", text: "Integrity", rationale: "Correct. Unauthorized modification of data is the definition of an integrity violation." },
      { id: "c", text: "Availability", rationale: "The system and records remained accessible; they were wrong, not unavailable." },
      { id: "d", text: "Non-repudiation", rationale: "Non-repudiation concerns proving who performed an action, not whether data was altered." },
    ],
    correct: ["b"],
    explanation:
      "Integrity is about preventing improper modification. The data stayed available and was not disclosed, but it can no longer be trusted, which is an integrity failure.",
    sourceIds: ["nist-glossary-integrity"],
  },
  {
    ...base,
    id: "q-1-1-002",
    topic: "AAA",
    difficulty: "foundational",
    type: "single",
    pool: "lesson-check",
    stem:
      "A developer signs in to the company VPN successfully with a password and push notification, but receives 'access denied' when opening the finance file share. Which AAA function produced the denial?",
    choices: [
      { id: "a", text: "Identification", rationale: "Identification (claiming a username) already happened when the developer signed in." },
      { id: "b", text: "Authentication", rationale: "Authentication succeeded: the password and push notification were accepted." },
      { id: "c", text: "Authorization", rationale: "Correct. Deciding which resources an authenticated identity may access is authorization." },
      { id: "d", text: "Accounting", rationale: "Accounting records activity; it does not grant or deny access." },
    ],
    correct: ["c"],
    explanation:
      "The identity was proven (authentication succeeded). The share denial is a policy decision about what that identity may do, which is authorization.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-1-1-003",
    topic: "Non-repudiation",
    difficulty: "intermediate",
    type: "single",
    pool: "lesson-check",
    stem:
      "A procurement manager approves purchase orders through an internal web app. Auditors want assurance that a manager cannot later claim someone else approved an order in their name. Which control BEST meets this requirement?",
    choices: [
      { id: "a", text: "Hash each purchase order with SHA-256 and store the digest", rationale: "A hash shows the order wasn't changed but anyone can compute it, so it does not tie the approval to the manager." },
      { id: "b", text: "Require the manager to digitally sign each approval with a private key", rationale: "Correct. Only the private key holder can create a signature that verifies with their public key, which provides non-repudiation." },
      { id: "c", text: "Encrypt purchase orders with AES-256 at rest", rationale: "Encryption at rest protects confidentiality, not proof of who approved the order." },
      { id: "d", text: "Send approvals over TLS", rationale: "TLS protects data in transit between client and server but does not create durable proof of a specific approver." },
    ],
    correct: ["b"],
    explanation:
      "Non-repudiation requires evidence bound to one party. Digital signatures use a private key held only by the signer, so a valid signature is strong evidence that they approved it.",
    sourceIds: ["nist-glossary-nonrepudiation"],
  },
  {
    ...base,
    id: "q-1-1-004",
    topic: "CIA triad",
    difficulty: "intermediate",
    type: "single",
    pool: "lesson-check",
    stem:
      "A company configures its only firewall to block all traffic if the firewall's inspection engine crashes. Which trade-off has the company made?",
    choices: [
      { id: "a", text: "It favors availability over confidentiality", rationale: "Blocking all traffic on failure reduces availability; it does not favor it." },
      { id: "b", text: "It favors confidentiality and integrity over availability", rationale: "Correct. Failing closed keeps uninspected traffic out (protecting confidentiality and integrity) at the cost of an outage." },
      { id: "c", text: "It favors integrity over confidentiality", rationale: "Failing closed protects both: no uninspected traffic passes, so neither is given up for the other." },
      { id: "d", text: "It favors availability and integrity over confidentiality", rationale: "An outage on failure costs availability; it is the goal given up, not one that is favored." },
    ],
    correct: ["b"],
    explanation:
      "Fail-closed is a security-first failure mode. If the device fails, nothing passes, so nothing uninspected gets in, but legitimate users lose service. Fail-open is the reverse trade.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-1-1-005",
    topic: "AAA",
    difficulty: "foundational",
    type: "single",
    pool: "lesson-check",
    stem:
      "A wireless controller sends a record to a central server showing that user jlee connected at 08:02, transferred 312 MB, and disconnected at 11:47. Which AAA function does this record serve?",
    choices: [
      { id: "a", text: "Authentication", rationale: "Authentication happened when jlee connected; this record documents the session afterward." },
      { id: "b", text: "Authorization", rationale: "Authorization decides what jlee may do; the record does not grant or deny anything." },
      { id: "c", text: "Accounting", rationale: "Correct. Tracking session times and usage is accounting." },
      { id: "d", text: "Identification", rationale: "Identification is the identity claim, not the record of activity." },
    ],
    correct: ["c"],
    explanation: "Accounting captures what an identity did and for how long. Those records support auditing, billing, capacity planning and investigations.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-1-1-006",
    topic: "CIA triad",
    difficulty: "intermediate",
    type: "multiple",
    pool: "lesson-check",
    stem:
      "Ransomware encrypts a file server at a fictional law firm. The attackers also copied client files to an external site before encrypting them and threaten to publish them. Which TWO security goals were compromised?",
    choices: [
      { id: "a", text: "Confidentiality", rationale: "Correct. Client files were exfiltrated and threatened with publication." },
      { id: "b", text: "Availability", rationale: "Correct. The encrypted files cannot be used until they are restored or decrypted." },
      { id: "c", text: "Non-repudiation", rationale: "No one is disputing who performed an action; non-repudiation is not the issue here." },
      { id: "d", text: "Accounting", rationale: "Accounting is an access-control function, not one of the CIA goals the attack compromised." },
    ],
    correct: ["a", "b"],
    explanation:
      "Classic ransomware hits availability. Double-extortion ransomware also steals data first, which adds a confidentiality breach. Integrity is arguably affected too, but the two clearest answers are availability and confidentiality.",
    sourceIds: ["nist-glossary-confidentiality", "nist-glossary-availability"],
  },
  {
    ...base,
    id: "q-1-1-007",
    topic: "AAA",
    difficulty: "intermediate",
    type: "single",
    pool: "practice",
    stem:
      "A network team wants switches, wireless controllers and VPN gateways to all check user credentials against one central service, and wants full encryption of the AAA traffic when administrators log in to network devices. Which protocol BEST fits the device-administration requirement?",
    choices: [
      { id: "a", text: "RADIUS", rationale: "RADIUS centralizes AAA but encrypts only the password field, so it does not meet the full-encryption requirement." },
      { id: "b", text: "TACACS+", rationale: "Correct. TACACS+ encrypts the entire payload and separates authentication, authorization and accounting, which suits device administration." },
      { id: "c", text: "SNMPv2c", rationale: "SNMPv2c is a monitoring protocol with community strings sent in cleartext; it is not an AAA protocol." },
      { id: "d", text: "LDAP over port 389", rationale: "LDAP is a directory protocol; on port 389 without StartTLS it is not encrypted." },
    ],
    correct: ["b"],
    explanation:
      "Both RADIUS and TACACS+ centralize AAA. TACACS+ encrypts the full body and lets you authorize individual commands, so it is commonly preferred for administering network devices.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-1-1-008",
    topic: "CIA triad",
    difficulty: "foundational",
    type: "single",
    pool: "practice",
    stem: "Which control PRIMARILY supports availability?",
    choices: [
      { id: "a", text: "Full-disk encryption on laptops", rationale: "Full-disk encryption protects confidentiality if a device is lost." },
      { id: "b", text: "A load balancer in front of two web servers", rationale: "Correct. Load balancing lets service continue if one server fails or becomes overloaded." },
      { id: "c", text: "File integrity monitoring on servers", rationale: "File integrity monitoring detects unauthorized changes, which is integrity." },
      { id: "d", text: "Role-based access control on a database", rationale: "RBAC limits who can see or change data, mainly confidentiality and integrity." },
    ],
    correct: ["b"],
    explanation: "Redundancy mechanisms such as load balancing, clustering and backups keep services reachable, which is availability.",
    sourceIds: ["nist-glossary-availability"],
  },
  {
    ...base,
    id: "q-1-1-009",
    topic: "Non-repudiation",
    difficulty: "advanced",
    type: "single",
    pool: "practice",
    stem:
      "Two microservices authenticate API calls with an HMAC computed from a shared secret key. After a disputed transaction, service A claims service B forged a request. Why can't the HMAC settle the dispute?",
    choices: [
      { id: "a", text: "HMACs cannot detect modification of the request", rationale: "HMACs do detect modification; that is their purpose." },
      { id: "b", text: "Both services hold the same key", rationale: "Correct. A shared-key MAC proves someone holding the key created it, but both parties hold it, so it cannot prove which one." },
      { id: "c", text: "An HMAC cannot be checked after the call ends", rationale: "Anyone holding the key can check an HMAC at any later time; that is not what stops it settling the dispute." },
      { id: "d", text: "HMACs provide confidentiality but not integrity", rationale: "It is the reverse: HMACs provide integrity and authenticity, not confidentiality." },
    ],
    correct: ["b"],
    explanation:
      "Non-repudiation needs a secret held by only one party. Symmetric MACs provide integrity and authenticity between key holders but not non-repudiation. Asymmetric digital signatures solve this.",
    sourceIds: ["nist-glossary-nonrepudiation"],
  },
  {
    ...base,
    id: "q-1-1-010",
    topic: "CIA triad",
    difficulty: "exam",
    type: "single",
    pool: "practice",
    stem:
      "A DevOps engineer finds that a public code repository contains a YAML file with a production database connection string, including the password. The repository has been public for three days. Which security goal is the MOST immediate concern, and what is the BEST first action?",
    choices: [
      { id: "a", text: "Availability; scale the database cluster", rationale: "Nothing suggests an availability problem yet, and scaling does nothing about the exposed secret." },
      { id: "b", text: "Integrity; restore the database from backup", rationale: "Restoring data without evidence of tampering is premature and leaves the exposed credential valid." },
      { id: "c", text: "Confidentiality; rotate the exposed credential", rationale: "Correct. A secret was disclosed, and rotating it immediately makes the leaked value useless." },
      { id: "d", text: "Non-repudiation; enable commit signing", rationale: "Commit signing is a good practice but does not address a leaked credential." },
    ],
    correct: ["c"],
    explanation:
      "The exposure is a confidentiality failure. Deleting the file is not enough because the secret is in Git history and may already be harvested. Rotate the credential first, then purge history, add secrets scanning and review database logs for misuse.",
    sourceIds: ["nist-glossary-confidentiality"],
  },
  {
    ...base,
    id: "q-1-1-011",
    topic: "AAA",
    difficulty: "intermediate",
    type: "single",
    pool: "practice",
    stem:
      "During a login, a user types an email address, then approves a sign-in on a registered phone. Which statement correctly maps these steps?",
    choices: [
      { id: "a", text: "Email = authentication; phone approval = authorization", rationale: "Typing an email is only a claim, and approving the push proves the claim, so neither is authorization." },
      { id: "b", text: "Email = identification; phone approval = authentication", rationale: "Correct. The email is the identity claim and the phone approval is a possession factor that proves it." },
      { id: "c", text: "Email = identification; phone approval = accounting", rationale: "The phone approval proves identity; it doesn't record activity." },
      { id: "d", text: "Email = authorization; phone approval = authentication", rationale: "An email address grants no permissions; it is just a claim of identity." },
    ],
    correct: ["b"],
    explanation: "Identification is the claim; authentication is the proof. Here the proof is something you have (a registered phone).",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-1-1-012",
    topic: "CIA triad",
    difficulty: "exam",
    type: "multiple",
    pool: "practice",
    stem:
      "A security architect must protect payroll exports sent nightly to a third-party processor. Requirements: the processor must be able to detect any alteration, and only the processor may read the contents. Which TWO controls together meet these requirements?",
    choices: [
      { id: "a", text: "Encrypt the export with the processor's public key", rationale: "Correct. Only the processor's private key can decrypt it, which protects confidentiality." },
      { id: "b", text: "Sign the export with the company's private key", rationale: "Correct. The processor verifies the signature with the company's public key; any alteration breaks verification." },
      { id: "c", text: "Encrypt the export with the company's public key", rationale: "Then only the company could decrypt it, which defeats the purpose of sending it." },
      { id: "d", text: "Send a SHA-256 hash of the export alongside it", rationale: "Someone who alters the export in transit can replace an unkeyed hash too, so the alteration would go unnoticed." },
      { id: "e", text: "Sign the export with the processor's private key", rationale: "The company never holds the processor's private key, and signing must use the sender's key." },
    ],
    correct: ["a", "b"],
    explanation:
      "Encrypt with the recipient's public key for confidentiality; sign with the sender's private key for integrity and non-repudiation. This pairing appears constantly on the exam.",
    sourceIds: ["nist-glossary-integrity", "nist-glossary-confidentiality"],
  },
];
