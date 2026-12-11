import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "1.3",
  lessonId: "les-1-3-hashing-signatures",
  status: "authored" as const,
};

export const FLASHCARDS_1_3_HASHING: Flashcard[] = [
  { ...base, id: "fc-1-3-016", subtopicId: "1.3.e", kind: "acronym", front: "SHA", back: "Secure Hash Algorithm" },
  { ...base, id: "fc-1-3-017", subtopicId: "1.3.e", kind: "acronym", front: "HMAC", back: "Hash-based Message Authentication Code" },
  { ...base, id: "fc-1-3-018", subtopicId: "1.3.d", kind: "acronym", front: "ECDSA", back: "Elliptic Curve Digital Signature Algorithm" },
  { ...base, id: "fc-1-3-019", subtopicId: "1.3.e", kind: "concept", front: "Two properties that make a hash 'secure' (FIPS 180-4)", back: "Infeasible to find a message for a given digest (preimage) or two messages with the same digest (collision)." },
  { ...base, id: "fc-1-3-020", subtopicId: "1.3.e", kind: "concept", front: "Digest sizes: MD5, SHA-1, SHA-256, SHA-512", back: "128, 160, 256, 512 bits." },
  { ...base, id: "fc-1-3-021", subtopicId: "1.3.e", kind: "concept", front: "Why not MD5 or SHA-1 for signatures?", back: "Practical collisions exist, so one signature could validate two different documents." },
  { ...base, id: "fc-1-3-022", subtopicId: "1.3.e", kind: "term", front: "Salt", back: "Unique random value per password, stored with the hash, so identical passwords hash differently." },
  { ...base, id: "fc-1-3-023", subtopicId: "1.3.e", kind: "term", front: "Key stretching", back: "Making password hashing deliberately slow (PBKDF2, bcrypt, scrypt, Argon2) to resist brute force." },
  { ...base, id: "fc-1-3-024", subtopicId: "1.3.e", kind: "concept", front: "NIST SP 800-63B-4 minimum salt length", back: "At least 32 bits." },
  { ...base, id: "fc-1-3-025", subtopicId: "1.3.d", kind: "process", front: "Create and verify a digital signature", back: "Hash message, sign digest with sender's private key; receiver re-hashes and verifies with sender's public key." },
  { ...base, id: "fc-1-3-026", subtopicId: "1.3.d", kind: "concept", front: "What a signature provides (and doesn't)", back: "Integrity, authentication, non-repudiation. NOT confidentiality." },
  { ...base, id: "fc-1-3-027", subtopicId: "1.3.d", kind: "comparison", front: "HMAC vs digital signature", back: "HMAC: shared key, no non-repudiation. Signature: private key, gives non-repudiation." },
  { ...base, id: "fc-1-3-028", subtopicId: "1.3.d", kind: "concept", front: "Signature algorithms approved in FIPS 186-5", back: "RSA, ECDSA and EdDSA." },
  { ...base, id: "fc-1-3-029", subtopicId: "1.3.e", kind: "comparison", front: "Salt vs pepper", back: "Salt: per-password, stored with hash. Pepper: shared secret stored separately from the database." },
  { ...base, id: "fc-1-3-030", subtopicId: "1.3.e", kind: "term", front: "Avalanche effect", back: "A tiny input change flips about half the output bits of a hash." },
];
