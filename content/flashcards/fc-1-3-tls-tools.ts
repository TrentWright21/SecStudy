import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "1.3",
  lessonId: "les-1-3-tls-tools",
  status: "authored" as const,
};

export const FLASHCARDS_1_3_TLS_TOOLS: Flashcard[] = [
  { ...base, id: "fc-1-3-046", subtopicId: "1.3.c", kind: "acronym", front: "TLS", back: "Transport Layer Security" },
  { ...base, id: "fc-1-3-047", subtopicId: "1.3.f", kind: "acronym", front: "TPM", back: "Trusted Platform Module" },
  { ...base, id: "fc-1-3-048", subtopicId: "1.3.f", kind: "acronym", front: "HSM", back: "Hardware Security Module" },
  { ...base, id: "fc-1-3-049", subtopicId: "1.3.f", kind: "acronym", front: "KMS", back: "Key Management System" },
  { ...base, id: "fc-1-3-050", subtopicId: "1.3.c", kind: "process", front: "TLS 1.3 handshake order", back: "ClientHello (key_share), ServerHello (key_share), then encrypted: EncryptedExtensions, Certificate, CertificateVerify, Finished; client Finished." },
  { ...base, id: "fc-1-3-051", subtopicId: "1.3.c", kind: "concept", front: "What TLS 1.3 removed for forward secrecy", back: "Static RSA and static Diffie-Hellman key exchange." },
  { ...base, id: "fc-1-3-052", subtopicId: "1.3.c", kind: "concept", front: "TLS versions to disable", back: "SSL 2.0, SSL 3.0, TLS 1.0, TLS 1.1." },
  { ...base, id: "fc-1-3-053", subtopicId: "1.3.c", kind: "term", front: "CertificateVerify (TLS 1.3)", back: "Server's signature over the handshake, proving it holds the certificate's private key." },
  { ...base, id: "fc-1-3-054", subtopicId: "1.3.f", kind: "comparison", front: "TPM vs HSM", back: "TPM: chip in one device, boot integrity and local keys. HSM: dedicated tamper-resistant hardware for many high-value keys." },
  { ...base, id: "fc-1-3-055", subtopicId: "1.3.f", kind: "term", front: "Secure enclave", back: "Isolated processor area for sensitive code and data, protected from the main OS." },
  { ...base, id: "fc-1-3-056", subtopicId: "1.3.f", kind: "term", front: "Tokenization", back: "Replace sensitive data with a random token; only a protected vault maps it back." },
  { ...base, id: "fc-1-3-057", subtopicId: "1.3.f", kind: "term", front: "Data masking", back: "Hide all or part of a value (e.g. show last 4 digits) or substitute fake data." },
  { ...base, id: "fc-1-3-058", subtopicId: "1.3.f", kind: "term", front: "Steganography", back: "Hiding data inside another file or medium so its existence is concealed." },
  { ...base, id: "fc-1-3-059", subtopicId: "1.3.f", kind: "comparison", front: "Tokenization vs encryption", back: "Encryption is reversible with a key; a token has no mathematical link and needs the vault." },
  { ...base, id: "fc-1-3-060", subtopicId: "1.3.c", kind: "concept", front: "Three properties TLS provides (RFC 8446)", back: "Authentication, confidentiality, integrity." },
];
