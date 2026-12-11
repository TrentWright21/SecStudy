import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "1.3",
  lessonId: "les-1-3-pki-certificates",
  status: "authored" as const,
};

export const FLASHCARDS_1_3_PKI: Flashcard[] = [
  { ...base, id: "fc-1-3-031", subtopicId: "1.3.a", kind: "acronym", front: "PKI", back: "Public Key Infrastructure" },
  { ...base, id: "fc-1-3-032", subtopicId: "1.3.b", kind: "acronym", front: "CA (PKI)", back: "Certificate Authority" },
  { ...base, id: "fc-1-3-033", subtopicId: "1.3.b", kind: "acronym", front: "CRL", back: "Certificate Revocation List" },
  { ...base, id: "fc-1-3-034", subtopicId: "1.3.b", kind: "acronym", front: "OCSP", back: "Online Certificate Status Protocol" },
  { ...base, id: "fc-1-3-035", subtopicId: "1.3.b", kind: "acronym", front: "CSR", back: "Certificate Signing Request" },
  { ...base, id: "fc-1-3-036", subtopicId: "1.3.b", kind: "acronym", front: "SAN (certificates)", back: "Subject Alternative Name" },
  { ...base, id: "fc-1-3-037", subtopicId: "1.3.b", kind: "process", front: "What a client checks on each certificate in a chain", back: "Signature, validity dates, revocation, CA flag; for the server cert, hostname in SAN; chain ends at a trusted root." },
  { ...base, id: "fc-1-3-038", subtopicId: "1.3.b", kind: "comparison", front: "CRL vs OCSP", back: "CRL: periodic signed list. OCSP: real-time signed status (good/revoked/unknown) for one cert." },
  { ...base, id: "fc-1-3-039", subtopicId: "1.3.b", kind: "term", front: "OCSP stapling", back: "Server attaches a recent OCSP response to the TLS handshake." },
  { ...base, id: "fc-1-3-040", subtopicId: "1.3.b", kind: "concept", front: "What does *.example.com cover?", back: "One label: www.example.com yes; example.com and a.b.example.com no." },
  { ...base, id: "fc-1-3-041", subtopicId: "1.3.b", kind: "concept", front: "What is inside a CSR?", back: "Public key + requested identity, signed by the private key. Never the private key." },
  { ...base, id: "fc-1-3-042", subtopicId: "1.3.b", kind: "scenario", front: "Private key of a web server stolen. Steps?", back: "Revoke the certificate, generate a NEW key pair and CSR, install the new certificate." },
  { ...base, id: "fc-1-3-043", subtopicId: "1.3.a", kind: "term", front: "Key escrow", back: "A trusted party holds a copy of a private key so data can be recovered; protect with controls like split knowledge." },
  { ...base, id: "fc-1-3-044", subtopicId: "1.3.b", kind: "term", front: "Root of trust", back: "The trusted root CA certificates in a trust store that every chain must reach." },
  { ...base, id: "fc-1-3-045", subtopicId: "1.3.b", kind: "concept", front: "Why keep the root CA offline?", back: "So a compromised intermediate can be revoked without replacing the root on every device." },
];
