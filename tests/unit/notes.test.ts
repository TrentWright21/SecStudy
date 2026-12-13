import { describe, expect, it } from "vitest";
import { LESSON_BY_ID, QUESTIONS } from "@/lib/content";
import { deleteNote, upsertNote } from "@/lib/state/actions";
import { initialState } from "@/lib/state/initial";
import { cleanNote, cleanTags, defaultNoteTitle, filterNotes, noteAttachment, notesFor, notesToMarkdown, NOTE_LIMITS } from "@/lib/state/notes";
import { exportState, importState } from "@/lib/storage/migrate";

const t0 = new Date("2027-01-04T18:00:00Z");
const later = (min: number) => new Date(t0.getTime() + min * 60_000);
const LESSON = "les-1-3-pki-certificates";
const question = QUESTIONS.find((q) => q.pool === "practice" && q.type === "single" && q.objectiveId === "1.3")!;

/** Four notes: one on a lesson, one on another lesson, one on a question, one on nothing. */
function fourNotes() {
  let s = upsertNote(initialState(t0), { title: "Chain", body: "Leaf, intermediate, root.", tags: ["pki"], lessonId: LESSON }, later(1));
  s = upsertNote(s, { title: "Other lesson", body: "x", tags: [], lessonId: "les-1-1-controls" }, later(2));
  s = upsertNote(s, { title: "Why I missed it", body: "Read the stem twice.", tags: ["review"], questionId: question.id }, later(3));
  s = upsertNote(s, { title: "Loose", body: "A thought.", tags: [] }, later(4));
  return s;
}

describe("cleaning a note before it is saved", () => {
  it("turns typed tags into a short clean list", () => {
    expect(cleanTags(" PKI, ports ,pki,, Ports ")).toEqual(["pki", "ports"]);
    expect(cleanTags(["A", "a", " b "])).toEqual(["a", "b"]);
    expect(cleanTags("x".repeat(60))).toEqual(["x".repeat(NOTE_LIMITS.tag)]);
    expect(cleanTags(Array.from({ length: 30 }, (_, i) => `t${i}`))).toHaveLength(NOTE_LIMITS.tags);
  });

  it("never stores an empty title and cuts the title and body at their limits", () => {
    expect(cleanNote({ title: "   ", body: "b", tags: "" })).toEqual({ title: "Untitled", body: "b", tags: [] });
    const long = cleanNote({ title: "t".repeat(300), body: "b".repeat(NOTE_LIMITS.body + 10), tags: "one" });
    expect(long.title).toHaveLength(NOTE_LIMITS.title);
    expect(long.body).toHaveLength(NOTE_LIMITS.body);
  });
});

describe("notes attached to a lesson or a question", () => {
  it("are stored with what they are attached to", () => {
    const s = fourNotes();
    expect(s.notes.map((n) => [n.title, n.lessonId, n.questionId])).toEqual([
      ["Chain", LESSON, null],
      ["Other lesson", "les-1-1-controls", null],
      ["Why I missed it", null, question.id],
      ["Loose", null, null],
    ]);
  });

  it("are found by their lesson or their question, newest change first", () => {
    let s = fourNotes();
    s = upsertNote(s, { title: "Second on the lesson", body: "CRL or OCSP.", tags: [], lessonId: LESSON }, later(5));
    expect(notesFor(s, { lessonId: LESSON }).map((n) => n.title)).toEqual(["Second on the lesson", "Chain"]);
    expect(notesFor(s, { questionId: question.id }).map((n) => n.title)).toEqual(["Why I missed it"]);
    expect(notesFor(s, { lessonId: "les-5-6-awareness" })).toEqual([]);
    // Editing the older one moves it to the front.
    const chain = s.notes.find((n) => n.title === "Chain")!;
    s = upsertNote(s, { id: chain.id, title: "Chain", body: "Leaf, intermediate, root. Trust the root.", tags: ["pki"] }, later(6));
    expect(notesFor(s, { lessonId: LESSON }).map((n) => n.title)).toEqual(["Chain", "Second on the lesson"]);
  });

  it("keep their attachment when edited, and when exported and imported", () => {
    let s = fourNotes();
    const onQuestion = s.notes.find((n) => n.questionId)!;
    s = upsertNote(s, { id: onQuestion.id, title: "Changed", body: "New text.", tags: [] }, later(9));
    const after = s.notes.find((n) => n.id === onQuestion.id)!;
    expect(after).toMatchObject({ title: "Changed", body: "New text.", questionId: question.id, lessonId: null, createdAt: onQuestion.createdAt });
    expect(after.updatedAt).toBe(later(9).toISOString());
    expect(importState(exportState(s)).notes).toEqual(s.notes);
  });

  it("go when deleted, leaving the others", () => {
    const s = fourNotes();
    const gone = deleteNote(s, notesFor(s, { lessonId: LESSON })[0].id, later(9));
    expect(notesFor(gone, { lessonId: LESSON })).toEqual([]);
    expect(gone.notes).toHaveLength(3);
  });

  it("offer a title that names the lesson or starts with the question", () => {
    expect(defaultNoteTitle({ lessonId: LESSON })).toBe(LESSON_BY_ID.get(LESSON)!.title);
    const title = defaultNoteTitle({ questionId: question.id });
    expect(title.startsWith("Question: ")).toBe(true);
    expect(title.length).toBeLessThanOrEqual(90);
    expect(defaultNoteTitle({ lessonId: "les-none" })).toBe("Lesson note");
    expect(defaultNoteTitle({ questionId: "q-none" })).toBe("Question note");
  });
});

describe("showing what a note is attached to", () => {
  it("gives a lesson with its link", () => {
    expect(noteAttachment({ lessonId: LESSON, questionId: null })).toEqual({ kind: "lesson", lessonId: LESSON, label: LESSON_BY_ID.get(LESSON)!.title, href: `/modules/${LESSON}` });
  });

  it("gives a question with its text, its correct answer in words and its explanation", () => {
    const a = noteAttachment({ lessonId: null, questionId: question.id });
    expect(a).toMatchObject({ kind: "question", questionId: question.id, stem: question.stem, explanation: question.explanation });
    if (a?.kind !== "question") throw new Error("expected a question");
    expect(a.answer).toEqual(question.choices.filter((c) => question.correct.includes(c.id)).map((c) => c.text));
    expect(a.label.length).toBeLessThanOrEqual(160);
  });

  it("gives nothing for a note on nothing, or on something that no longer exists", () => {
    expect(noteAttachment({ lessonId: null, questionId: null })).toBeNull();
    expect(noteAttachment({ lessonId: "les-none", questionId: null })).toBeNull();
    expect(noteAttachment({ lessonId: null, questionId: "q-none" })).toBeNull();
  });

  it("filters notes by what they are on", () => {
    const { notes } = fourNotes();
    expect(filterNotes(notes, "all")).toHaveLength(4);
    expect(filterNotes(notes, "lesson").map((n) => n.title)).toEqual(["Chain", "Other lesson"]);
    expect(filterNotes(notes, "question").map((n) => n.title)).toEqual(["Why I missed it"]);
    expect(filterNotes(notes, "none").map((n) => n.title)).toEqual(["Loose"]);
  });

  it("exports each note with its lesson or its question", () => {
    const md = notesToMarkdown(fourNotes().notes);
    expect(md).toContain(`# Chain\n\nLesson: ${LESSON_BY_ID.get(LESSON)!.title}\n\nTags: pki\n\nLeaf, intermediate, root.`);
    expect(md).toContain(`# Why I missed it\n\nQuestion (${question.objectiveId}): ${question.stem}\n\nTags: review\n\nRead the stem twice.`);
    expect(md).toContain("# Loose\n\nA thought.");
    expect(md.split("\n---\n\n")).toHaveLength(4);
  });
});
