/**
 * Notes and what they are attached to. A note can belong to a lesson or to a
 * question; a study day's reflection is saved as a note on that day's lesson.
 * Pure functions; the state changes are upsertNote and deleteNote in actions.ts.
 */
import { LESSON_BY_ID, QUESTION_BY_ID, topicLabel } from "@/lib/content";
import type { AppState, Note } from "./types";

export const NOTE_LIMITS = { title: 200, body: 50_000, tags: 20, tag: 40 } as const;

/** What a note is attached to: one lesson or one question. */
export type NoteTarget = { lessonId: string; questionId?: undefined } | { questionId: string; lessonId?: undefined };

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/** Tags as typed ("PKI, ports , pki") become a short list: trimmed, lower case, no repeats. */
export function cleanTags(tags: string | readonly string[]): string[] {
  const list = typeof tags === "string" ? tags.split(",") : tags;
  return [...new Set(list.map((t) => t.trim().toLowerCase().slice(0, NOTE_LIMITS.tag)).filter(Boolean))].slice(0, NOTE_LIMITS.tags);
}

/** The text of a note as it is stored: a title (never empty), the body cut at the limit, and clean tags. */
export function cleanNote(input: { title: string; body: string; tags: string | readonly string[] }): { title: string; body: string; tags: string[] } {
  return { title: input.title.trim().slice(0, NOTE_LIMITS.title) || "Untitled", body: input.body.slice(0, NOTE_LIMITS.body), tags: cleanTags(input.tags) };
}

/** The notes attached to a lesson or a question, newest change first. */
export function notesFor(s: Pick<AppState, "notes">, target: NoteTarget): Note[] {
  return s.notes
    .filter((n) => (target.lessonId !== undefined ? n.lessonId === target.lessonId : n.questionId === target.questionId))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

/** The title offered for a new note on a lesson or a question; the learner can change it. */
export function defaultNoteTitle(target: NoteTarget): string {
  if (target.lessonId !== undefined) return clip(LESSON_BY_ID.get(target.lessonId)?.title ?? "Lesson note", NOTE_LIMITS.title);
  const q = QUESTION_BY_ID.get(target.questionId);
  return q ? clip(`Question: ${q.stem}`, 90) : "Question note";
}

export type NoteAttachment =
  | { kind: "lesson"; lessonId: string; label: string; href: string }
  | { kind: "question"; questionId: string; label: string; topic: string; stem: string; answer: string[]; explanation: string };

/**
 * What a note is attached to, ready to show: a lesson with its link, or a
 * question with its text and answer (a note can only be put on a question
 * after its answer was shown). Null for a note on nothing, and for a note
 * whose lesson or question no longer exists.
 */
export function noteAttachment(note: Pick<Note, "lessonId" | "questionId">): NoteAttachment | null {
  if (note.questionId) {
    const q = QUESTION_BY_ID.get(note.questionId);
    if (!q) return null;
    return {
      kind: "question",
      questionId: q.id,
      label: clip(q.stem, 160),
      topic: topicLabel(q.objectiveId),
      stem: q.stem,
      answer: q.choices.filter((c) => q.correct.includes(c.id)).map((c) => c.text),
      explanation: q.explanation,
    };
  }
  if (note.lessonId) {
    const l = LESSON_BY_ID.get(note.lessonId);
    return l ? { kind: "lesson", lessonId: l.id, label: l.title, href: `/modules/${l.id}` } : null;
  }
  return null;
}

export type NoteFilter = "all" | "lesson" | "question" | "none";

/** Notes by what they are attached to. "none" is every note on neither a lesson nor a question. */
export function filterNotes(notes: readonly Note[], filter: NoteFilter): Note[] {
  if (filter === "all") return [...notes];
  return notes.filter((n) => (filter === "question" ? Boolean(n.questionId) : filter === "lesson" ? Boolean(n.lessonId) && !n.questionId : !n.lessonId && !n.questionId));
}

/** Notes as one Markdown document, each with what it is attached to. */
export function notesToMarkdown(notes: readonly Note[]): string {
  return notes
    .map((n) => {
      const a = noteAttachment(n);
      const about = a ? (a.kind === "lesson" ? `Lesson: ${a.label}\n\n` : `Question (${a.topic}): ${a.stem}\n\n`) : "";
      return `# ${n.title || "Untitled"}\n\n${about}${n.tags.length ? `Tags: ${n.tags.join(", ")}\n\n` : ""}${n.body}\n`;
    })
    .join("\n---\n\n");
}
