"use client";
import { useState } from "react";
import Link from "next/link";
import { StickyNote } from "lucide-react";
import { Badge, Button, cn } from "@/components/ui";
import { RichText } from "@/components/learning/rich-text";
import { upsertNote } from "@/lib/state/actions";
import { cleanNote, defaultNoteTitle, notesFor, NOTE_LIMITS, type NoteTarget } from "@/lib/state/notes";
import { useStore } from "@/lib/state/store";
import { formatDate, localDate } from "@/lib/scheduling/dates";

interface Draft {
  id?: string;
  title: string;
  body: string;
  tags: string;
}

/**
 * "Add a note" on a lesson or a question. The button opens the notes already
 * attached to it and a short form; a saved note is an ordinary note on the
 * Notes page, shown with a link to its lesson or with its question's text.
 *
 * Give exactly one of `lessonId` and `questionId`. On a question, show it only
 * where the answer is already on screen: the Notes page prints the answer
 * beside a question's note.
 */
export function AttachNote({ lessonId, questionId, className }: { lessonId?: string; questionId?: string; className?: string }) {
  const target: NoteTarget = questionId !== undefined ? { questionId } : { lessonId: lessonId ?? "" };
  const key = questionId ?? lessonId ?? "";
  const apply = useStore((s) => s.apply);
  const stored = useStore((s) => s.state.notes);
  const notes = notesFor({ notes: stored }, target);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saved, setSaved] = useState(false);
  const blank = (): Draft => ({ title: defaultNoteTitle(target), body: "", tags: "" });
  const what = questionId !== undefined ? "question" : "lesson";
  const fieldId = (name: string) => `note-${key}-${name}`;

  const toggle = () => {
    setSaved(false);
    // With nothing to list, the form is what the button is for.
    setDraft(!open && notes.length === 0 ? blank() : null);
    setOpen(!open);
  };

  const save = () => {
    if (!draft || !draft.body.trim()) return;
    apply((s, now) => upsertNote(s, { id: draft.id, ...cleanNote(draft), ...(draft.id ? {} : target) }, now));
    setDraft(null);
    setSaved(true);
  };

  return (
    <div className={cn(open && "basis-full", className)} data-testid="attach-note">
      <Button size="sm" variant={what === "lesson" ? "secondary" : "ghost"} onClick={toggle} aria-expanded={open} data-testid="note-toggle">
        <StickyNote className={what === "lesson" ? "h-3.5 w-3.5" : "h-4 w-4"} aria-hidden />
        {notes.length ? `Your notes on this ${what} (${notes.length})` : `Add a note on this ${what}`}
      </Button>
      {open && (
        <div className="mt-2 space-y-3 rounded-lg border border-border bg-surface p-3 text-left text-sm" data-testid="note-panel">
          {saved && (
            <p role="status" className="text-xs text-muted">
              Saved. It is on the{" "}
              <Link href="/notes" className="text-accent hover:underline">
                Notes page
              </Link>
              {what === "lesson" ? ", with a link back to this lesson." : ", shown with this question and its answer."}
            </p>
          )}
          {notes.length > 0 && (
            <ul className="space-y-2">
              {notes.map((n) => (
                <li key={n.id} className="rounded-lg border border-border px-3 py-2" data-testid="attached-note">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="min-w-0 flex-1 font-medium">{n.title}</p>
                    <span className="text-xs text-muted">{formatDate(localDate(n.updatedAt), { month: "short", day: "numeric", year: "numeric" })}</span>
                    <Button size="sm" variant="ghost" onClick={() => { setSaved(false); setDraft({ id: n.id, title: n.title, body: n.body, tags: n.tags.join(", ") }); }} aria-label={`Edit note: ${n.title}`}>
                      Edit
                    </Button>
                  </div>
                  <div className="prose-lesson mt-1 text-sm text-muted">
                    <RichText text={n.body} />
                  </div>
                  {n.tags.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {n.tags.map((t) => (
                        <Badge key={t}>#{t}</Badge>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          {draft ? (
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              <div>
                <label htmlFor={fieldId("title")} className="mb-1 block text-xs text-muted">
                  Note title
                </label>
                <input id={fieldId("title")} className="input" maxLength={NOTE_LIMITS.title} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              </div>
              <div>
                <label htmlFor={fieldId("body")} className="mb-1 block text-xs text-muted">
                  Note text (Markdown: **bold**, `code`, - bullets)
                </label>
                <textarea id={fieldId("body")} autoFocus className="input min-h-28 font-mono" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
              </div>
              <div>
                <label htmlFor={fieldId("tags")} className="mb-1 block text-xs text-muted">
                  Tags, comma separated (optional)
                </label>
                <input id={fieldId("tags")} className="input" value={draft.tags} onChange={(e) => setDraft({ ...draft, tags: e.target.value })} />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" type="submit" disabled={!draft.body.trim()}>
                  {draft.id ? "Save changes" : "Save note"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => (notes.length ? setDraft(null) : toggle())}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => { setSaved(false); setDraft(blank()); }}>
              Write another note
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
