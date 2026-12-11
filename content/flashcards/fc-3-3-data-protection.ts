import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "3.3",
  lessonId: "les-3-3-data-protection",
  status: "authored" as const,
};

export const FLASHCARDS_3_3_DATA_PROTECTION: Flashcard[] = [
  { ...base, id: "fc-3-3-011", subtopicId: "3.3.c", kind: "comparison", front: "How tokenization works", back: "Token: random, no mathematical link, mapped back only by the vault. Ciphertext: anyone with the key can decrypt." },
  { ...base, id: "fc-3-3-012", subtopicId: "3.3.c", kind: "term", front: "Masking", back: "Hide part of a value from the viewer, e.g. last four digits only; original stays in the system." },
  { ...base, id: "fc-3-3-013", subtopicId: "3.3.c", kind: "comparison", front: "Hashing vs encryption", back: "Hashing: one-way, verify. Encryption: two-way with a key, confidentiality." },
  { ...base, id: "fc-3-3-014", subtopicId: "3.3.c", kind: "term", front: "Data filtering", back: "Removing or blocking sensitive data from output, logs or traffic (e.g. DLP rules)." },
  { ...base, id: "fc-3-3-015", subtopicId: "3.3.c", kind: "term", front: "Data transpose", back: "Rearranging characters or fields to obscure data; weak and reversible." },
  { ...base, id: "fc-3-3-016", subtopicId: "3.3.c", kind: "term", front: "De-identification", back: "Removing the association between identifying data and the person (NIST SP 800-188)." },
  { ...base, id: "fc-3-3-017", subtopicId: "3.3.c", kind: "term", front: "Pseudonymization", back: "Replace identifiers with pseudonyms; re-linking info kept separately and protected." },
  { ...base, id: "fc-3-3-018", subtopicId: "3.3.d", kind: "comparison", front: "Data owner vs custodian vs steward", back: "Owner: decides classification and access. Custodian: runs controls. Steward: quality and correct use." },
  { ...base, id: "fc-3-3-019", subtopicId: "3.3.d", kind: "term", front: "Data controller", back: "Determines the purposes and means of processing personal data (GDPR Art. 4)." },
  { ...base, id: "fc-3-3-020", subtopicId: "3.3.d", kind: "term", front: "Data processor", back: "Processes personal data on behalf of the controller." },
  { ...base, id: "fc-3-3-021", subtopicId: "3.3.d", kind: "term", front: "Data subprocessor", back: "Engaged by a processor, with the controller's authorization; same obligations flow down (GDPR Art. 28)." },
  { ...base, id: "fc-3-3-022", subtopicId: "3.3.e", kind: "process", front: "Data life cycle stages", back: "Creation, management, distribution, retention, disposal." },
  { ...base, id: "fc-3-3-023", subtopicId: "3.3.e", kind: "concept", front: "Sanitization methods (NIST SP 800-88)", back: "Clear (overwrite, one pass), purge (degauss, crypto erase), destroy (e.g. incinerate SSDs)." },
  { ...base, id: "fc-3-3-024", subtopicId: "3.3.e", kind: "term", front: "Geofencing", back: "Allowing or blocking access based on a device's physical location." },
  { ...base, id: "fc-3-3-025", subtopicId: "3.3.f", kind: "concept", front: "3.3 data compliance categories", back: "Standards, health, personal, financial, child/minor, intellectual property, legal data." },
];
