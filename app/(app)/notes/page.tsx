"use client";
import { useState } from "react";
import { Download, Plus, Save, Search, Trash2 } from "lucide-react";
import { Badge, Button, Card, CardBody, EmptyState, PageHeader } from "@/components/ui";
import { RichText } from "@/components/learning/rich-text";
import { useStore } from "@/lib/state/store";
import { deleteNote, upsertNote } from "@/lib/state/actions";
import { LESSON_BY_ID } from "@/lib/content";
import type { Note } from "@/lib/state/types";

type Draft = { id?: string; title: string; body: string; tags: string };
const empty: Draft = { title: "", body: "", tags: "" };

function toMarkdown(notes: Note[]): string {
  return notes
    .map((n) => `# ${n.title || "Untitled"}\n\n${n.tags.length ? `Tags: ${n.tags.join(", ")}\n\n` : ""}${n.body}\n`)
    .join("\n---\n\n");
}

export default function NotesPage() {
  const notes = useStore((s) => s.state.notes);
  const apply = useStore((s) => s.apply);
  const [q, setQ] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [preview, setPreview] = useState(false);

  const allTags = [...new Set(notes.flatMap((n) => n.tags))].sort();
  const needle = q.trim().toLowerCase();
  const shown = notes
    .filter((n) => (!tag || n.tags.includes(tag)) && (!needle || `${n.title}\n${n.body}\n${n.tags.join(" ")}`.toLowerCase().includes(needle)))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const save = () => {
    if (!draft) return;
    const tags = [...new Set(draft.tags.split(",").map((t) => t.trim().toLowerCase().slice(0, 40)).filter(Boolean))].slice(0, 20);
    apply((s, now) => upsertNote(s, { id: draft.id, title: draft.title.trim().slice(0, 200) || "Untitled", body: draft.body.slice(0, 50_000), tags }, now));
    setDraft(null);
  };

  const exportMd = () => {
    const blob = new Blob([toMarkdown(shown)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "security-plus-notes.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notes"
        description="Your own notes, plus reflections saved when you finish a study day. Stored locally; exported only when you choose."
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={exportMd} disabled={shown.length === 0}>
              <Download className="h-4 w-4" /> Export Markdown
            </Button>
            <Button onClick={() => { setDraft(empty); setPreview(false); }}>
              <Plus className="h-4 w-4" /> New note
            </Button>
          </div>
        }
      />

      {draft && (
        <Card>
          <CardBody className="space-y-3 pt-5">
            <input className="input" placeholder="Title" aria-label="Note title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            <div className="flex gap-2 text-xs">
              <button type="button" className={!preview ? "font-semibold text-text" : "text-muted"} onClick={() => setPreview(false)}>Write</button>
              <button type="button" className={preview ? "font-semibold text-text" : "text-muted"} onClick={() => setPreview(true)}>Preview</button>
            </div>
            {preview ? (
              <div className="prose-lesson min-h-40 rounded-lg bg-surface-2 p-3 text-sm"><RichText text={draft.body || "Nothing yet."} /></div>
            ) : (
              <textarea
                className="input min-h-40 font-mono"
                aria-label="Note body"
                placeholder="Markdown subset: **bold**, `code`, - bullets"
                value={draft.body}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              />
            )}
            <input className="input" placeholder="Tags, comma separated (e.g. pki, ports)" aria-label="Tags" value={draft.tags} onChange={(e) => setDraft({ ...draft, tags: e.target.value })} />
            <div className="flex gap-2">
              <Button onClick={save}>
                <Save className="h-4 w-4" /> Save
              </Button>
              <Button variant="ghost" onClick={() => setDraft(null)}>Cancel</Button>
            </div>
          </CardBody>
        </Card>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" aria-hidden />
          <input className="input pl-9" placeholder="Search notes" aria-label="Search notes" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {allTags.map((t) => (
          <button key={t} type="button" onClick={() => setTag(tag === t ? null : t)} aria-pressed={tag === t}>
            <Badge color={tag === t ? "#5b8def" : undefined}>#{t}</Badge>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState title={notes.length ? "No notes match" : "No notes yet"}>
          {notes.length ? "Try another search or tag." : "Write one here, or finish a study day: your reflection is saved as a note."}
        </EmptyState>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {shown.map((n) => (
            <Card key={n.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-medium">{n.title}</h3>
                <div className="flex shrink-0 gap-1">
                  <Button size="sm" variant="ghost" onClick={() => { setDraft({ id: n.id, title: n.title, body: n.body, tags: n.tags.join(", ") }); setPreview(false); window.scrollTo({ top: 0 }); }}>
                    Edit
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Delete note ${n.title}`}
                    onClick={() => {
                      if (window.confirm(`Delete "${n.title}"?`)) apply((s, now) => deleteNote(s, n.id, now));
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <p className="mt-1 text-xs text-muted">
                Updated {new Date(n.updatedAt).toLocaleString()}
                {n.lessonId && LESSON_BY_ID.get(n.lessonId) && <> · {LESSON_BY_ID.get(n.lessonId)!.title}</>}
              </p>
              <div className="prose-lesson mt-2 line-clamp-6 text-sm"><RichText text={n.body} /></div>
              {n.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">{n.tags.map((t) => <Badge key={t}>#{t}</Badge>)}</div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
