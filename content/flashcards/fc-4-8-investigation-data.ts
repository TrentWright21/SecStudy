import type { Flashcard } from "@/lib/content/schemas";

const base = {
  examVersion: "SY0-801" as const,
  objectiveId: "4.8",
  lessonId: "les-4-8-investigation-data",
  status: "authored" as const,
};

export const FLASHCARDS_4_8_INVESTIGATION_DATA: Flashcard[] = [
  { ...base, id: "fc-4-8-001", subtopicId: "4.8.a", kind: "concept", front: "Which log shows whether a password was guessed?", back: "The authentication log: a run of failures before the success, with the source address and whether MFA was passed." },
  { ...base, id: "fc-4-8-002", subtopicId: "4.8.a", kind: "comparison", front: "Logical vs physical access records", back: "Logical: who used which system or resource, such as VPN sessions and file access. Physical: who went through which door, from badge readers." },
  { ...base, id: "fc-4-8-003", subtopicId: "4.8.a", kind: "term", front: "Audit log", back: "A record of security-relevant actions kept for accountability: privilege use, account changes, policy changes, access to sensitive records." },
  { ...base, id: "fc-4-8-004", subtopicId: "4.8.a", kind: "term", front: "Metadata (investigations)", back: "Data about data: a file's timestamps, owner and author, an email's headers, the location stored in a photo." },
  { ...base, id: "fc-4-8-005", subtopicId: "4.8.a", kind: "concept", front: "What an application log records (SP 800-92)", back: "Client requests and server responses, account information, usage information, and significant operational actions." },
  { ...base, id: "fc-4-8-006", subtopicId: "4.8.b", kind: "comparison", front: "Flow records vs packet capture in an investigation", back: "Flow: who talked to whom, when and how much; kept for months; no content. Capture: the content itself; large; kept briefly." },
  { ...base, id: "fc-4-8-007", subtopicId: "4.8.b", kind: "concept", front: "Why request surveillance footage early?", back: "It shows who was actually holding a badge, and it is normally overwritten after a fixed period." },
  { ...base, id: "fc-4-8-008", subtopicId: "4.8.b", kind: "concept", front: "What can a vulnerability scan tell an investigator?", back: "What was exposed and since when, which helps identify the likely way in. It does not show who did what." },
  { ...base, id: "fc-4-8-009", subtopicId: "4.8.c", kind: "process", front: "Log-parsing techniques (SP 800-92)", back: "Parsing extracts fields; filtering hides the irrelevant; aggregation counts repeats; normalization makes formats consistent; correlation links entries." },
  { ...base, id: "fc-4-8-010", subtopicId: "4.8.c", kind: "concept", front: "First step before merging logs from several systems", back: "Convert every timestamp to one time zone, usually UTC, and check each source's clock. Otherwise events appear in the wrong order." },
  { ...base, id: "fc-4-8-011", subtopicId: "4.8.c", kind: "term", front: "Memory dump", back: "A copy of the contents of RAM written to a file. It holds running programs, connections and keys, and is taken first because it is lost at power-off." },
  { ...base, id: "fc-4-8-012", subtopicId: "4.8.c", kind: "term", front: "Bit-level copy", back: "A bit-for-bit copy of the original media, including free space and slack space, so deleted data is included. Also called bit stream imaging." },
  { ...base, id: "fc-4-8-013", subtopicId: "4.8.c", kind: "term", front: "Write blocker", back: "A device or tool that prevents anything being written to the media being examined, so that imaging does not change the original." },
  { ...base, id: "fc-4-8-014", subtopicId: "4.8.c", kind: "term", front: "Snapshot (as evidence)", back: "A record of the state of a virtual machine or volume at a point in time. Fast, needs no physical access; check whether it includes memory." },
  { ...base, id: "fc-4-8-015", subtopicId: "4.8.d", kind: "concept", front: "Investigation stakeholders in objective 4.8", back: "HR when staff are involved; accounts when payments or financial records are involved; legal for what may be collected, preserved and reported." },
];
