import type { Question } from "@/lib/content/schemas";

/**
 * Mock exam 4, domain 1 (General Security Concepts): 14 reserved questions.
 * Original questions written for this form only. They are used in no lesson,
 * quiz, practice set or other mock exam. Organizations, people, addresses and
 * figures are fictional.
 */
const base = {
  examVersion: "SY0-801" as const,
  domain: "1" as const,
  pool: "mock" as const,
  status: "authored" as const,
};

export const MOCK_4_D1: Question[] = [
  // ------------------------------------------------------------------ 1.1
  {
    ...base,
    id: "q-1-1-401",
    objectiveId: "1.1",
    subtopicId: "1.1.a",
    lessonId: "les-1-1-cia-aaa",
    topic: "A trade-off between two security goals",
    difficulty: "intermediate",
    type: "single",
    stem: "Pinecrest Timber encrypts its design archive with a key that only one administrator knows, so that nobody else can read the designs. The administrator leaves the company without handing over the key, and the archive can no longer be opened. Which security goal did this arrangement put at risk in order to strengthen another?",
    choices: [
      { id: "a", text: "Integrity was put at risk in order to strengthen availability", rationale: "Nothing altered the designs, and the archive became harder to reach, not easier." },
      { id: "b", text: "Availability was put at risk in order to strengthen confidentiality", rationale: "Correct. A single key holder keeps the designs secret, but authorized people lose timely access as soon as that person and the key are gone." },
      { id: "c", text: "Confidentiality was put at risk in order to strengthen integrity", rationale: "The designs stayed secret throughout. Limiting the key to one person is what protected confidentiality." },
      { id: "d", text: "Non-repudiation was put at risk in order to strengthen availability", rationale: "Nobody is denying an action here, and availability is the goal that suffered." },
    ],
    correct: ["b"],
    explanation: "The three goals trade off against each other. Restricting a key to one person serves confidentiality, because fewer people can read the data. It works against availability, which is timely and reliable access for those who are authorized: when the only key holder leaves, the data is as good as lost. Key escrow or a second key holder is the usual answer.",
    sourceIds: ["nist-glossary-availability", "nist-glossary-confidentiality"],
  },
  {
    ...base,
    id: "q-1-1-402",
    objectiveId: "1.1",
    subtopicId: "1.1.a",
    lessonId: "les-1-1-cia-aaa",
    topic: "Accounting and auditing",
    difficulty: "exam",
    type: "single",
    stem: "The AAA server at Copperline Freight stores a record of every administrator session on the network switches. Each quarter, a reviewer from another department compares those records with the access policy and reports any session that broke it. Which statement describes the two activities correctly?",
    choices: [
      { id: "a", text: "The server performs authorization, and the reviewer performs accounting", rationale: "Authorization is the decision about what a subject may do. Storing session records is accounting, and it is the server that does it." },
      { id: "b", text: "The server performs auditing, and the reviewer performs authentication", rationale: "Authentication proves an identity at sign-in. The reviewer proves nobody's identity, and the server only collects records." },
      { id: "c", text: "The server performs accounting, and the reviewer performs auditing", rationale: "Correct. Accounting is collecting the records of activity. Auditing is reviewing those records against policy, often by a separate party." },
      { id: "d", text: "The server performs authentication, and the reviewer performs authorization", rationale: "The scenario describes records being kept and then reviewed. Neither proving identity nor granting permissions is described." },
    ],
    correct: ["c"],
    explanation: "Accounting is the third step of AAA: recording what authenticated subjects did, so that it can be reviewed, billed or investigated. Auditing is a different activity that uses those records: someone, often independent of the administrators, checks them against policy. Without accounting there is nothing to audit.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-1-1-403",
    objectiveId: "1.1",
    subtopicId: "1.1.b",
    lessonId: "les-1-1-controls",
    topic: "Operational controls",
    difficulty: "exam",
    type: "multiple",
    stem: "Harborview Dental is sorting the controls that protect its backups by category. Which TWO are operational controls? (Choose TWO.)",
    choices: [
      { id: "a", text: "The backup policy that the practice owners approved last year", rationale: "A policy is a decision recorded in a document, which makes it managerial." },
      { id: "b", text: "A technician who swaps the backup drives each evening from a checklist", rationale: "Correct. A person carries out a day-to-day procedure, which is what an operational control is." },
      { id: "c", text: "Encryption that the backup software applies to every backup set", rationale: "Software enforces it without anyone acting, so it is technical." },
      { id: "d", text: "A locked, fire-resistant cabinet in which the backup drives are kept", rationale: "A cabinet is a tangible protection, so it is physical." },
      { id: "e", text: "A restore test that the office manager runs and records every month", rationale: "Correct. It is a repeated procedure that depends on a person doing it, so it is operational." },
    ],
    correct: ["b", "e"],
    explanation: "The category says who or what implements a control. Managerial controls are decisions and documents, technical controls are enforced by hardware or software, physical controls are tangible, and operational controls are procedures that people carry out day to day. A useful test: if a person has to do something repeatedly for the control to exist, it is operational.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-1-1-404",
    objectiveId: "1.1",
    subtopicId: "1.1.a",
    lessonId: "les-1-1-controls",
    topic: "Zero Trust and internal traffic",
    difficulty: "exam",
    type: "single",
    stem: "Willowcreek Analytics is adopting Zero Trust. Its application servers send customer records to its database servers in clear text, and the network team argues that this is acceptable because both groups of servers sit on the same internal data center network. Which Zero Trust principle does that argument contradict?",
    choices: [
      { id: "a", text: "Access to a resource is granted for one session at a time", rationale: "This is a Zero Trust principle, but the argument is about leaving traffic unprotected, not about how long access lasts." },
      { id: "b", text: "Access decisions use dynamic policy, such as device health", rationale: "This is a Zero Trust principle, but the team is not describing how access decisions are made." },
      { id: "c", text: "The security posture of every asset is monitored over time", rationale: "This is a Zero Trust principle, but monitoring assets is not what the team is arguing against." },
      { id: "d", text: "All communication is secured, whatever its network location", rationale: "Correct. Zero Trust gives no implicit trust to a network location, so traffic inside the data center is protected like any other." },
    ],
    correct: ["d"],
    explanation: "NIST SP 800-207 lists securing all communication, regardless of network location, among the principles of Zero Trust. The team's argument is the perimeter idea that Zero Trust replaces: that being on the internal network makes traffic safe. An attacker who reaches that network could read the customer records as they pass.",
    sourceIds: ["nist-sp800-207"],
  },
  // ------------------------------------------------------------------ 1.2
  {
    ...base,
    id: "q-1-2-401",
    objectiveId: "1.2",
    subtopicId: "1.2.a",
    lessonId: "les-1-2-change-management",
    topic: "Working outside the maintenance window",
    difficulty: "intermediate",
    type: "single",
    stem: "The change record in the exhibit is reviewed at Lakeside Outfitters after customers complain that they could not pay. Which part of the change process was not followed?",
    exhibit:
      "Change 4471   Replace the certificate on the checkout servers\n" +
      "Approval      Approved by the change advisory board on 3 May\n" +
      "Window        Sunday 9 May, 02:00 to 04:00\n" +
      "Tested        Yes, on the staging servers on 4 May\n" +
      "Backout       Reinstall the previous certificate (not needed)\n" +
      "Started       Friday 7 May, 15:10\n" +
      "Finished      Friday 7 May, 15:22\n" +
      "Outcome       Successful. Checkout was unavailable for 12 minutes.",
    choices: [
      { id: "a", text: "The maintenance window, because the work was done at a time nobody had agreed", rationale: "Correct. The change was approved for early Sunday and carried out on Friday afternoon, when an interruption to checkout was not acceptable." },
      { id: "b", text: "The approval process, because the advisory board had not reviewed the change", rationale: "The record shows that the board approved the change on 3 May." },
      { id: "c", text: "Backout planning, because there was no way to return to the old certificate", rationale: "The record names a backout step. It was not needed, because the change worked." },
      { id: "d", text: "Testing, because the change had not been tried anywhere outside production", rationale: "The record shows a test on the staging servers on 4 May." },
    ],
    correct: ["a"],
    explanation: "A maintenance window is an agreed time when disruption is acceptable. The change itself was approved, tested and reversible, and it succeeded, but doing it on a Friday afternoon instead of in the agreed early-morning window put twelve minutes of downtime where customers would feel it. A change that works can still break the process.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-1-2-402",
    objectiveId: "1.2",
    subtopicId: "1.2.a",
    lessonId: "les-1-2-change-management",
    topic: "Pre-approved standard changes",
    difficulty: "exam",
    type: "single",
    stem: "Every month the service desk at Riverbend Water adds new starters to the same three email distribution lists, following a documented procedure that has never caused a problem. Each request currently waits up to a week for the change advisory board to meet. Which adjustment BEST fits good change management?",
    choices: [
      { id: "a", text: "Raise each request as an emergency change so that it can skip the board", rationale: "Emergency changes are for urgent risks such as a flaw under active attack. Using the label for routine work is how undocumented changes creep in." },
      { id: "b", text: "Stop recording these requests, because the task is too minor to track", rationale: "Even a small change needs a record, or nobody can later tell who changed what." },
      { id: "c", text: "Let each technician decide whether a given request needs any approval", rationale: "That makes the outcome depend on who is on shift and removes the consistent review the process exists to give." },
      { id: "d", text: "Pre-approve the task as a standard change that follows its procedure", rationale: "Correct. A low-risk, repeatable change can be approved once in advance and then carried out by its procedure each time." },
    ],
    correct: ["d"],
    explanation: "A change advisory board reviews risk, timing and readiness, which is wasted effort on a task that is low in risk and done the same way every time. Such tasks can be pre-approved as standard changes: the board approves the procedure once, and each run still has an owner and a record. That keeps the board's attention for changes that need it.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-1-2-403",
    objectiveId: "1.2",
    subtopicId: "1.2.b",
    lessonId: "les-1-2-change-management",
    topic: "An allow-list entry that is too broad",
    difficulty: "exam",
    type: "single",
    stem: "Northgate Robotics will install a new inventory agent, a single signed program named invagent.exe, on laptops that enforce an application allow list. A security reviewer reads the implementation plan in the exhibit. Which step should the reviewer challenge because it weakens an existing control more than the change requires?",
    exhibit:
      "Step  Action\n" +
      "1     Install the agent on five test laptops and confirm that it reports in\n" +
      "2     Allow list: permit every program stored in C:\\Tools and its subfolders\n" +
      "3     Install the agent on all laptops during the Saturday window\n" +
      "4     Backout: uninstall the agent and remove the entry added in step 2",
    choices: [
      { id: "a", text: "Step 1", rationale: "Testing on a few machines first is evidence that the change works. It weakens nothing." },
      { id: "b", text: "Step 2", rationale: "Correct. The change needs one program to be allowed. Permitting a whole folder lets anything placed there run, which undoes much of what the allow list is for." },
      { id: "c", text: "Step 3", rationale: "Doing the rollout in an agreed window is what the process asks for." },
      { id: "d", text: "Step 4", rationale: "A backout step that also removes the allow-list entry returns the laptops to their earlier state." },
    ],
    correct: ["b"],
    explanation: "A change that adds software to machines with application control needs an allow-list entry, and forgetting it breaks the change. The opposite mistake is adding the entry too broadly. An entry for the one signed program is enough here; an entry for a whole folder allows every program that anyone can put in that folder, so the control is weaker than before the change.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  // ------------------------------------------------------------------ 1.3
  {
    ...base,
    id: "q-1-3-401",
    objectiveId: "1.3",
    subtopicId: "1.3.c",
    lessonId: "les-1-3-encryption",
    topic: "A cipher for devices without AES hardware",
    difficulty: "intermediate",
    type: "single",
    stem: "Northgate Robotics is choosing the symmetric cipher for an encrypted tunnel between its warehouse scanners and a gateway. The scanners use a low-cost processor with no hardware support for AES, and the tunnel must still encrypt a steady flow of data quickly. Which cipher is the BEST fit?",
    choices: [
      { id: "a", text: "ChaCha20, a stream cipher that is fast even without AES hardware", rationale: "Correct. ChaCha20 is a modern stream cipher used in TLS and many VPNs, especially on devices that lack AES hardware support." },
      { id: "b", text: "3DES, a block cipher that applies its algorithm three times", rationale: "3DES is deprecated, and running an old cipher three times makes it slow as well." },
      { id: "c", text: "RSA-2048, a public-key cipher that needs no shared secret", rationale: "RSA is asymmetric. It is far too slow for a flow of data and can only encrypt very small inputs." },
      { id: "d", text: "RC4, a stream cipher that many older devices still support", rationale: "RC4 is a weak, deprecated cipher and should not be chosen for a new design." },
    ],
    correct: ["a"],
    explanation: "Bulk data calls for a symmetric cipher. AES is the standard, but it is at its best where the processor has AES instructions. ChaCha20 is the usual alternative on devices without them, which is why TLS and many VPNs offer it. DES, 3DES and RC4 are the older ciphers to recognize as weak or deprecated.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
  {
    ...base,
    id: "q-1-3-402",
    objectiveId: "1.3",
    subtopicId: "1.3.c",
    lessonId: "les-1-3-encryption",
    topic: "Transport encryption and stored copies",
    difficulty: "intermediate",
    type: "single",
    stem: "Sales staff at Lakeside Outfitters download customer price lists from a portal that uses HTTPS and keep the files on their laptops. A manager says the price lists are 'already encrypted, because the portal uses TLS'. One of the laptops, which has no disk encryption, is then stolen. What is wrong with the manager's statement?",
    choices: [
      { id: "a", text: "TLS keeps downloaded files encrypted only while the browser stays open", rationale: "TLS never encrypts a saved file, whether or not the browser is open. It protects the connection." },
      { id: "b", text: "TLS protects stored files only when the portal's certificate is valid", rationale: "The certificate matters to the connection. It has no effect on files that have already been saved." },
      { id: "c", text: "TLS protected the files in transit, not the copies saved on the laptop", rationale: "Correct. Transport encryption ends when the data arrives. The saved copies are data at rest and need their own encryption." },
      { id: "d", text: "TLS checks the portal's identity and does not encrypt any of the data", rationale: "TLS does authenticate the server, but it also encrypts the data while it crosses the network." },
    ],
    correct: ["c"],
    explanation: "Data in transit and data at rest need separate controls. TLS protects the price lists while they travel between the portal and the browser. Once a file is saved, it is ordinary data on a disk, and HTTPS does nothing for a stolen laptop. Full disk encryption is the level that protects a lost or stolen device.",
    sourceIds: ["comptia-secplus-v8-objectives", "rfc-8446"],
  },
  {
    ...base,
    id: "q-1-3-403",
    objectiveId: "1.3",
    subtopicId: "1.3.e",
    lessonId: "les-1-3-hashing-signatures",
    topic: "What a pepper adds",
    difficulty: "exam",
    type: "single",
    stem: "A web application at Harborview Dental stores a unique salt and a slow password hash for each user. The developers now add a pepper: one secret value, kept on a separate server and not in the database, that is mixed into every hash. An attacker later steals a full copy of the database and nothing else. What does the pepper add in this situation?",
    choices: [
      { id: "a", text: "Two users who choose the same password no longer share a stored hash", rationale: "The unique salt already does this. The pepper is the same for every user, so it cannot make two users differ." },
      { id: "b", text: "Precomputed tables of hashes for common passwords are no longer useful", rationale: "The salt already defeats precomputed tables, so this is not what the pepper adds." },
      { id: "c", text: "Every guess takes far longer to compute than one fast hash would take", rationale: "That is key stretching, which the slow password hash already provides." },
      { id: "d", text: "The attacker cannot test any guess without a secret the database lacks", rationale: "Correct. The salts were stolen with the hashes, but the pepper was stored elsewhere, and a guess cannot be checked without it." },
    ],
    correct: ["d"],
    explanation: "A salt is unique to each password and stored beside the hash, so it is stolen with the database; it still defeats precomputed tables and hides shared passwords. A pepper is one secret used for every password and stored away from the database. An attacker who has only the database is missing an input to the hash and cannot check guesses offline.",
    sourceIds: ["nist-sp800-63b-4"],
  },
  {
    ...base,
    id: "q-1-3-404",
    objectiveId: "1.3",
    subtopicId: "1.3.d",
    lessonId: "les-1-3-hashing-signatures",
    topic: "Digital signature algorithms",
    difficulty: "intermediate",
    type: "multiple",
    stem: "A code-signing policy at Willowcreek Analytics must name the algorithms that developers may use to create digital signatures on software releases. Which TWO of these are digital signature algorithms? (Choose TWO.)",
    choices: [
      { id: "a", text: "ECDSA", rationale: "Correct. ECDSA is an approved digital signature algorithm based on elliptic curves." },
      { id: "b", text: "AES-GCM", rationale: "AES-GCM is authenticated symmetric encryption. Its tag depends on a shared key, so it is not a signature." },
      { id: "c", text: "HMAC-SHA-256", rationale: "An HMAC uses a secret key that both sides hold, so either could have produced it. It is not a signature." },
      { id: "d", text: "EdDSA", rationale: "Correct. EdDSA is an approved digital signature algorithm." },
      { id: "e", text: "ECDH", rationale: "ECDH is a key agreement method. It produces a shared secret and signs nothing." },
    ],
    correct: ["a", "d"],
    explanation: "FIPS 186-5 approves three digital signature algorithms: RSA, ECDSA and EdDSA. Each signs with a private key that only one party holds, which is what gives non-repudiation. AES-GCM and HMAC both rely on a shared secret key, and ECDH only agrees a key, so none of them can show which party produced a release.",
    sourceIds: ["nist-fips-186-5"],
  },
  {
    ...base,
    id: "q-1-3-405",
    objectiveId: "1.3",
    subtopicId: "1.3.b",
    lessonId: "les-1-3-pki-certificates",
    topic: "A certificate that is not valid yet",
    difficulty: "exam",
    type: "single",
    stem: "A new kiosk at Pinecrest Timber refuses to connect to the intranet site and reports a certificate error, while every other device connects normally. A technician collects the details in the exhibit. What is the MOST likely cause of the error on the kiosk?",
    exhibit:
      "Site requested    intranet.pinecrest.example\n" +
      "Subject           intranet.pinecrest.example\n" +
      "SAN               intranet.pinecrest.example\n" +
      "Issuer            Pinecrest Issuing CA 2 (its root is in the kiosk's trust store)\n" +
      "Not before        2027-03-01 00:00 UTC\n" +
      "Not after         2028-03-01 00:00 UTC\n" +
      "Revocation        OCSP status: good\n" +
      "Kiosk clock       2027-01-04 09:14 UTC\n" +
      "Other devices     2027-03-18 09:14 UTC",
    choices: [
      { id: "a", text: "The certificate has expired, so every device should be rejecting it", rationale: "The certificate runs until March 2028, and the other devices accept it." },
      { id: "b", text: "The certificate was revoked, and only the kiosk has checked its status", rationale: "The exhibit shows an OCSP status of good." },
      { id: "c", text: "The kiosk's clock is earlier than the start of the validity period", rationale: "Correct. The kiosk believes it is January, two months before the notBefore date, so to the kiosk the certificate is not valid yet." },
      { id: "d", text: "The requested site name is absent from the subject alternative name", rationale: "The SAN holds exactly the name that was requested." },
    ],
    correct: ["c"],
    explanation: "A client checks that the current date falls between notBefore and notAfter, and it uses its own clock to do so. The kiosk's clock was never set and reads 4 January, which is before the certificate's start date of 1 March, so the kiosk alone rejects a certificate that is fine. Setting the clock fixes it; reissuing the certificate would not.",
    sourceIds: ["rfc-5280"],
  },
  {
    ...base,
    id: "q-1-3-406",
    objectiveId: "1.3",
    subtopicId: "1.3.b",
    lessonId: "les-1-3-pki-certificates",
    topic: "Basic constraints and the cA flag",
    difficulty: "exam",
    type: "single",
    stem: "An attacker properly obtains a server certificate from a public CA for a site that she owns. She then uses that certificate's private key to sign a new certificate for the name pay.lakeside-outfitters.example, and her server presents both certificates to a victim's browser. Which check during path validation makes the browser reject the forged certificate?",
    choices: [
      { id: "a", text: "The certificate that signed it is not marked as a CA certificate", rationale: "Correct. Only a certificate with the cA flag set in its basic constraints may sign other certificates, and an ordinary server certificate does not have it." },
      { id: "b", text: "The forged certificate's validity dates exclude the current date", rationale: "The attacker writes the forged certificate herself and can give it any dates she likes." },
      { id: "c", text: "The forged certificate's serial number is on the public CA's CRL", rationale: "The public CA never issued the forged certificate, so it has no reason to list it." },
      { id: "d", text: "The requested hostname is missing from the forged certificate's SAN", rationale: "The attacker put the victim site's name in the forged certificate, so the name matches." },
    ],
    correct: ["a"],
    explanation: "Every certificate in a path that signs another must be a CA certificate: the cA flag in its basic constraints must be set. A public CA issues server certificates without that flag, so the attacker's certificate is valid for her own site and useless for signing anything. Without this check, anyone holding one certificate could issue certificates for every name.",
    sourceIds: ["rfc-5280"],
  },
  {
    ...base,
    id: "q-1-3-407",
    objectiveId: "1.3",
    subtopicId: "1.3.f",
    lessonId: "les-1-3-tls-tools",
    topic: "Why tokens cannot be reversed",
    difficulty: "exam",
    type: "single",
    stem: "Lakeside Outfitters replaces the card numbers in its order database with random tokens supplied by a tokenization service. An attacker copies the entire order database and has unlimited computing power. Why is the attacker still unable to recover the card numbers from the tokens?",
    choices: [
      { id: "a", text: "Each token is a salted hash, and the salts are kept in another database", rationale: "A token is not a hash of the card number. A hash of a 16-digit number could also be guessed with enough computing power." },
      { id: "b", text: "A token has no mathematical link to its card number; a vault maps it", rationale: "Correct. A token is a random substitute. Nothing can be computed from it, and only the protected token vault can map it back." },
      { id: "c", text: "Each token is ciphertext, and its key can only be used inside an HSM", rationale: "That describes encryption. Ciphertext is mathematically tied to its plaintext by a key; a token is not." },
      { id: "d", text: "A token keeps only the last four digits, and the rest is thrown away", rationale: "Showing only the last four digits is masking, which hides part of a value on display." },
    ],
    correct: ["b"],
    explanation: "Encrypted data can be decrypted by whoever has the key, so it is always tied to the original by mathematics. A token is a random value with no such tie, and only the token vault holds the mapping. Computing power is no help against it. After tokenization, the vault is what must be protected, and systems that hold only tokens carry much less of the risk.",
    sourceIds: ["comptia-secplus-v8-objectives"],
  },
];
