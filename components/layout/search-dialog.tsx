"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { BLUEPRINT, FLASHCARDS, FLASHCARD_BY_ID, LESSONS, REFERENCE_LIBRARY, topicLabel } from "@/lib/content";
import { NAV } from "./nav";
import { cn } from "@/components/ui";
import { useStore } from "@/lib/state/store";

interface Hit {
  kind: "Page" | "Objective" | "Reference" | "Lesson" | "Term" | "Flashcard" | "Your card" | "Card note";
  title: string;
  detail?: string;
  href: string;
  text: string;
}

function buildIndex(): Hit[] {
  const hits: Hit[] = [];
  for (const n of NAV) hits.push({ kind: "Page", title: n.label, href: n.href, text: n.label });
  for (const o of BLUEPRINT.objectives) {
    hits.push({
      kind: "Objective",
      title: `${o.id} ${o.title}`,
      href: `/objectives#obj-${o.id}`,
      text: [o.id, o.title, ...o.subtopics.flatMap((s) => [s.heading, ...s.terms])].join(" "),
    });
  }
  // A reference section is found by its title and summary; its terms are found as lesson terms.
  for (const r of REFERENCE_LIBRARY) hits.push({ kind: "Reference", title: r.title, detail: r.summary, href: `/reference?section=${r.id}#section`, text: `${r.title} ${r.summary} reference` });
  for (const l of LESSONS) {
    hits.push({ kind: "Lesson", title: l.title, detail: l.objectiveIds.map((o) => topicLabel(o)).join(", "), href: `/modules/${l.id}`, text: [l.title, l.overview].join(" ") });
    for (const t of l.terminology) hits.push({ kind: "Term", title: t.term, detail: t.definition, href: `/modules/${l.id}#terms`, text: t.term + " " + t.definition });
  }
  for (const f of FLASHCARDS) hits.push({ kind: "Flashcard", title: f.front, detail: f.back, href: `/flashcards?card=${f.id}`, text: f.front + " " + f.back });
  return hits;
}

export function searchIndex(index: Hit[], q: string): Hit[] {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return index.filter((h) => h.kind === "Page");
  return index
    .map((h) => {
      const t = h.text.toLowerCase();
      const title = h.title.toLowerCase();
      if (!terms.every((x) => t.includes(x))) return null;
      const score = terms.reduce((s, x) => s + (title.includes(x) ? 3 : 1), 0) + (h.kind === "Page" ? 1 : 0);
      return { h, score };
    })
    .filter((x): x is { h: Hit; score: number } => x !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, 30)
    .map((x) => x.h);
}

let INDEX: Hit[] | null = null;

/** Mounted only while open, so every opening starts with a fresh query. */
export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return open ? <SearchPanel onClose={onClose} /> : null;
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  // The learner's own cards are searched with the course content. They change, so they are not kept in INDEX.
  const customCards = useStore((s) => s.state.customCards);
  const srs = useStore((s) => s.state.srs);
  const results = useMemo(() => {
    const own: Hit[] = customCards.map((c) => ({ kind: "Your card", title: c.front.slice(0, 120), detail: c.back.slice(0, 160), href: `/flashcards?card=${c.id}#own-cards`, text: `${c.front} ${c.back} ${c.note}` }));
    // So are the notes the learner put on written cards.
    const noted: Hit[] = Object.values(srs).flatMap((c) => {
      const card = c.note ? FLASHCARD_BY_ID.get(c.cardId) : undefined;
      return card ? [{ kind: "Card note" as const, title: card.front, detail: c.note.slice(0, 160), href: `/flashcards?card=${card.id}`, text: `${c.note} ${card.front}` }] : [];
    });
    return searchIndex([...(INDEX ??= buildIndex()), ...own, ...noted], q);
  }, [q, customCards, srs]);

  const go = (h: Hit) => {
    onClose();
    router.push(h.href);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-xl overflow-hidden rounded-xl border border-border bg-surface shadow-2xl">
        <div className="flex items-center gap-2 border-b border-border px-4">
          <Search className="h-4 w-4 text-muted" aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSel((s) => Math.min(results.length - 1, s + 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setSel((s) => Math.max(0, s - 1));
              }
              if (e.key === "Enter" && results[sel]) go(results[sel]);
            }}
            placeholder="Search objectives, lessons, terms, flashcards…"
            aria-label="Search query"
            className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted"
          />
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox" aria-label="Results">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">No matches.</li>}
          {results.map((h, i) => (
            <li key={h.kind + h.href + h.title} role="option" aria-selected={i === sel}>
              <button
                onClick={() => go(h)}
                onMouseEnter={() => setSel(i)}
                className={cn("flex w-full items-start gap-3 rounded-md px-3 py-2 text-left", i === sel && "bg-surface-2")}
              >
                <span className="mt-0.5 w-16 shrink-0 text-[11px] uppercase tracking-wide text-muted">{h.kind}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm text-text">{h.title}</span>
                  {h.detail && <span className="block truncate text-xs text-muted">{h.detail}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
