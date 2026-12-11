import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "1.3",
  subtopicId: "1.3.c",
  lessonId: "les-1-3-encryption",
  status: "authored" as const,
};

export const FLASHCARDS_1_3_ENCRYPTION: Flashcard[] = [
  { ...base, id: "fc-1-3-001", kind: "acronym", front: "AES", back: "Advanced Encryption Standard", note: "Symmetric; 128-bit blocks; 128/192/256-bit keys." },
  { ...base, id: "fc-1-3-002", kind: "acronym", front: "ECC", back: "Elliptic Curve Cryptography" },
  { ...base, id: "fc-1-3-003", kind: "acronym", front: "DH / ECDHE", back: "Diffie-Hellman / Elliptic Curve Diffie-Hellman Ephemeral" },
  { ...base, id: "fc-1-3-004", kind: "acronym", front: "FDE", back: "Full Disk Encryption" },
  { ...base, id: "fc-1-3-005", kind: "comparison", front: "Symmetric vs asymmetric", back: "Symmetric: one shared key, fast, bulk data. Asymmetric: public/private pair, slow, keys and signatures." },
  { ...base, id: "fc-1-3-006", kind: "concept", front: "To send someone a confidential message, encrypt with…", back: "…the recipient's public key." },
  { ...base, id: "fc-1-3-007", kind: "term", front: "Forward secrecy", back: "Stealing a long-term private key doesn't expose past sessions; comes from ephemeral key exchange (DHE/ECDHE)." },
  { ...base, id: "fc-1-3-008", kind: "term", front: "Hybrid encryption", back: "Asymmetric crypto establishes or protects a symmetric key; symmetric crypto encrypts the data." },
  { ...base, id: "fc-1-3-009", kind: "concept", front: "AES key sizes and rounds (FIPS 197)", back: "128-bit key: 10 rounds; 192-bit: 12 rounds; 256-bit: 14 rounds." },
  { ...base, id: "fc-1-3-010", kind: "concept", front: "Why ECC on IoT devices?", back: "Comparable strength with smaller keys and less computation than RSA." },
  { ...base, id: "fc-1-3-011", kind: "concept", front: "Weak/deprecated encryption to recognize", back: "DES, 3DES, RC4, ECB mode, short RSA keys." },
  { ...base, id: "fc-1-3-012", kind: "scenario", front: "Analysts can query a DB but must not see card numbers. Encryption level?", back: "Record (field/column) level encryption." },
  { ...base, id: "fc-1-3-013", kind: "scenario", front: "Protect data on lost laptops. Encryption level?", back: "Full disk encryption." },
  { ...base, id: "fc-1-3-014", kind: "term", front: "Authenticated encryption", back: "Encryption that also detects tampering with a tag, such as AES-GCM." },
  { ...base, id: "fc-1-3-015", kind: "formula", front: "Adding n bits to a key multiplies brute-force effort by…", back: "2^n (each extra bit doubles the key space)." },
];
