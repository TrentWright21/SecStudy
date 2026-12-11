import type { Lesson } from "@/lib/content/schemas";

export const LES_1_3_HASHING_SIGNATURES: Lesson = {
  id: "les-1-3-hashing-signatures",
  examVersion: "SY0-801",
  objectiveIds: ["1.3"],
  subtopicIds: ["1.3.d", "1.3.e"],
  title: "Hashing, salting and digital signatures",
  estimatedMinutes: 25,
  status: "authored",
  overview:
    "Hashing is the integrity half of cryptography. A hash turns any input into a short, fixed-size fingerprint; change one bit of input and the fingerprint changes completely. " +
    "Add a salt and hashes become safe for storing passwords. Sign a hash with a private key and you get a digital signature: integrity, authentication and non-repudiation in one step.",
  foundation: {
    heading: "The plain-English version",
    body:
      "- A **hash** is like a fingerprint of a document. You can't rebuild the person from the fingerprint, but you can check whether two prints came from the same person.\n" +
      "- **Salting** is like adding a different secret ingredient to each user's recipe before fingerprinting it, so two people with the same password end up with different fingerprints.\n" +
      "- A **digital signature** is a wax seal made with a stamp only you own (your private key). Anyone can compare the seal to your public pattern (your public key). If the letter was opened and changed, the seal no longer fits.",
  },
  technical: [
    {
      heading: "Hashing algorithms",
      body:
        "A cryptographic hash function maps input of any length to a fixed-length **digest**. FIPS 180-4 calls a hash algorithm secure when it is computationally infeasible to:\n\n" +
        "1. find a message that produces a given digest (**preimage resistance**), or\n" +
        "2. find two different messages that produce the same digest (**collision resistance**).\n\n" +
        "Any change to the message produces a different digest with very high probability; in practice about half the bits flip (the **avalanche effect**). Hashing is **one-way**: there is no key and no decryption.\n\n" +
        "Algorithms to know:\n\n" +
        "- **SHA-2 family**: SHA-224, SHA-256, SHA-384, SHA-512 (digest size in the name). Current standard.\n" +
        "- **SHA-3**: a newer, differently designed family, also approved.\n" +
        "- **SHA-1** (160-bit) and **MD5** (128-bit): collisions have been demonstrated. Do not use them for signatures or certificates; you may still see them as non-security checksums.\n" +
        "- **HMAC**: a hash combined with a secret key. It proves integrity and that the sender knew the shared key, but because both sides share that key it does not give non-repudiation.\n\n" +
        "Uses: file integrity checks (download checksums, file integrity monitoring), password storage, digital signatures, blockchain, and forensics (proving evidence is unchanged).",
      deepDive:
        "Collision resistance matters most for signatures: if an attacker can make two documents with the same hash, a signature on the harmless one is also valid on the malicious one. " +
        "That is exactly why certificate authorities stopped issuing SHA-1 certificates.",
    },
    {
      heading: "Salting and password storage",
      body:
        "Systems should never store passwords, only something derived from them. A plain fast hash is not enough:\n\n" +
        "- Identical passwords give identical hashes, revealing users who share a password.\n" +
        "- Attackers use **precomputed tables** (rainbow tables) of hashes for common passwords.\n" +
        "- Fast hashes let GPUs test billions of guesses per second.\n\n" +
        "Fixes:\n\n" +
        "- **Salt**: a unique random value per password, stored alongside the hash (it is not secret). NIST SP 800-63B-4 requires passwords to be salted and hashed, with a salt of at least 32 bits.\n" +
        "- **Key stretching / cost factor**: a deliberately slow password hashing scheme (for example PBKDF2, bcrypt, scrypt or Argon2). NIST says the cost factor should be as high as practical and raised over time.\n" +
        "- **Pepper** (optional): an additional secret key kept separately from the database, matching NIST's suggestion of an extra keyed hashing step.",
    },
    {
      heading: "Digital signatures",
      body:
        "FIPS 186-5 states that digital signatures detect unauthorized modification of data and authenticate the signatory, and that the signatory cannot easily repudiate the signature later.\n\n" +
        "How it works:\n\n" +
        "1. The sender hashes the message.\n" +
        "2. The sender signs the digest with **their own private key**.\n" +
        "3. The receiver hashes the received message and uses the **sender's public key** to verify the signature against that digest.\n" +
        "4. If the message changed, or a different key signed it, verification fails.\n\n" +
        "Approved signature algorithms in FIPS 186-5: **RSA**, **ECDSA** and **EdDSA**.\n\n" +
        "What signatures give you: **integrity**, **authentication of origin** and **non-repudiation**. What they do not give: **confidentiality**. A signed message is still readable; encrypt it with the recipient's public key if it must be secret.\n\n" +
        "Where you meet them: code signing, signed software updates, signed email (S/MIME), certificates (a CA signs each certificate), DNSSEC, and signed commits.",
    },
  ],
  visuals: [
    {
      component: "HashSignatureDemo",
      caption: "Hash, salt and sign for real in your browser (SHA-2 and ECDSA)",
      teaches: "Shows the avalanche effect and fixed digest size, why salts make identical passwords store differently, and how a signature fails verification after a one-character change.",
    },
  ],
  realWorld: {
    heading: "Example: shipping software updates at a fictional vendor",
    body:
      "Brightline Software (fictional) ships a desktop app that updates itself.\n\n" +
      "- The build server hashes each release with SHA-256 and signs the digest with the company's code-signing private key, which is kept in an HSM.\n" +
      "- The app verifies the signature with the public key embedded in it before installing. A tampered installer from a compromised mirror fails verification and is rejected.\n" +
      "- The download page also lists SHA-256 checksums so administrators can check files manually; that checks integrity, but only the signature proves the file came from Brightline.\n" +
      "- Customer account passwords are stored with Argon2, a unique salt per user and a cost factor reviewed each year.",
  },
  examFocus: [
    "Hashing = integrity, one-way, no key. Encryption = confidentiality, reversible with a key.",
    "Salts defeat rainbow tables and hide identical passwords; key stretching slows brute force.",
    "Signing uses the SENDER's PRIVATE key; verifying uses the sender's PUBLIC key.",
    "Signatures give integrity + authentication + non-repudiation, not confidentiality.",
    "MD5 and SHA-1 are weak for signatures because of collisions; choose SHA-256 or stronger.",
    "HMAC proves integrity and shared-key authentication, but not non-repudiation.",
  ],
  confusions: [
    { a: "Hashing", b: "Encryption", distinction: "Hashing is one-way and keyless, used for integrity. Encryption is reversible with a key, used for confidentiality." },
    { a: "Salt", b: "Pepper", distinction: "A salt is unique per password and stored with the hash. A pepper is a secret shared across passwords and stored separately from the database." },
    { a: "HMAC", b: "Digital signature", distinction: "HMAC uses a shared secret key, so either party could have produced it. A signature uses one party's private key, so it provides non-repudiation." },
    { a: "Collision", b: "Preimage", distinction: "A collision is two inputs with the same digest. A preimage attack finds an input for a specific given digest." },
  ],
  terminology: [
    { term: "Hash function", definition: "A one-way function that maps input of any length to a fixed-length digest." },
    { term: "Message digest", definition: "The fixed-length output of a hash function." },
    { term: "Collision", definition: "Two different inputs that produce the same hash digest." },
    { term: "Avalanche effect", definition: "A small change to the input changes roughly half of the output bits." },
    { term: "SHA-256", definition: "A SHA-2 hash algorithm with a 256-bit digest, specified in FIPS 180-4." },
    { term: "Salt", definition: "A unique random value combined with a password before hashing so identical passwords produce different hashes." },
    { term: "Key stretching", definition: "Deliberately slowing password hashing with many iterations or memory-hard work to resist brute force (for example PBKDF2, bcrypt, Argon2)." },
    { term: "Rainbow table", definition: "A precomputed table of hashes for likely passwords, defeated by salting." },
    { term: "HMAC", definition: "Hash-based message authentication code: a hash computed with a shared secret key to provide integrity and authentication." },
    { term: "Digital signature", definition: "A value computed over a message digest with a private key that anyone can verify with the matching public key." },
  ],
  memoryAids: [
    "Hash = fingerprint: same input, same print; can't rebuild the person.",
    "Sign with what only you have (private); verify with what everyone has (public).",
    "Salt stops the rainbow; stretching stops the brute force.",
  ],
  checks: [
    { questionId: "q-1-3-013" },
    { questionId: "q-1-3-014" },
    { questionId: "q-1-3-015" },
    { questionId: "q-1-3-016" },
    { questionId: "q-1-3-017" },
    { questionId: "q-1-3-018" },
  ],
  summary: [
    "A hash is a fixed-size, one-way fingerprint; any change to the input changes the digest.",
    "Use SHA-2 or SHA-3; MD5 and SHA-1 have demonstrated collisions.",
    "Store passwords with a unique salt and a slow, cost-tunable password hashing scheme.",
    "A digital signature is a hash signed with the sender's private key and verified with their public key.",
    "Signatures provide integrity, authentication and non-repudiation, but not confidentiality.",
  ],
  sourceIds: ["comptia-secplus-v8-objectives", "nist-fips-180-4", "nist-fips-186-5", "nist-sp800-63b-4"],
};
