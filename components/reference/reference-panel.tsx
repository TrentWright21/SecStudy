"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Library, Search, X } from "lucide-react";
import { Button } from "@/components/ui";
import { REFERENCE_LIBRARY, REFERENCE_SECTION_BY_ID } from "@/lib/content";
import { filterSection, sectionsForLesson } from "@/lib/reference/library";
import { ReferenceSectionView } from "./section-view";

/**
 * The Reference Library, opened from inside a lesson. It is a panel over the
 * lesson, not another page, so the lesson (and a study session's place and
 * timer) stay exactly as they were. It opens on the first section that draws
 * on this lesson.
 */
export function ReferenceButton({ lessonId }: { lessonId: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  return (
    <>
      <Button ref={trigger} size="sm" variant="secondary" onClick={() => setOpen(true)} aria-haspopup="dialog" data-testid="open-reference">
        <Library className="h-3.5 w-3.5" aria-hidden /> Reference
      </Button>
      {open && <ReferencePanel lessonId={lessonId} onClose={close} />}
    </>
  );
}

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])';

function ReferencePanel({ lessonId, onClose }: { lessonId: string; onClose: () => void }) {
  const mine = sectionsForLesson(REFERENCE_LIBRARY, lessonId);
  const others = REFERENCE_LIBRARY.filter((s) => !mine.includes(s));
  const [sectionId, setSectionId] = useState((mine[0] ?? REFERENCE_LIBRARY[0]).id);
  const [q, setQ] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const section = REFERENCE_SECTION_BY_ID.get(sectionId) ?? REFERENCE_LIBRARY[0];

  // The lesson behind the panel should not scroll while the panel is read.
  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    // Keep Tab inside the panel while it is open.
    const items = [...(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="reference-panel-title" onKeyDown={onKeyDown} data-testid="reference-panel">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden />
      <div ref={panel} className="relative flex h-full w-full max-w-2xl flex-col border-l border-border bg-bg shadow-2xl">
        <div className="space-y-3 border-b border-border bg-surface px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <p id="reference-panel-title" className="flex items-center gap-2 text-sm font-semibold">
              <Library className="h-4 w-4 text-accent" aria-hidden /> Reference library
            </p>
            <Button autoFocus size="sm" variant="ghost" onClick={onClose} aria-label="Close the reference library">
              <X className="h-4 w-4" aria-hidden /> Close
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label htmlFor="reference-panel-section" className="mb-1 block text-xs text-muted">
                Section
              </label>
              <select
                id="reference-panel-section"
                className="input"
                value={section.id}
                onChange={(e) => {
                  setSectionId(e.target.value);
                  setQ("");
                  body.current?.scrollTo({ top: 0 });
                }}
              >
                {mine.length > 0 && (
                  <optgroup label="Draws on this lesson">
                    {mine.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </optgroup>
                )}
                <optgroup label={mine.length > 0 ? "Other sections" : "All sections"}>
                  {others.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div>
              <label htmlFor="reference-panel-search" className="mb-1 block text-xs text-muted">
                Find in this section
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" aria-hidden />
                <input id="reference-panel-search" className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        <div ref={body} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <ReferenceSectionView section={filterSection(section, q)} headingId="reference-panel-section-title" currentLessonId={lessonId} onOpenLesson={onClose} />
        </div>
        <div className="border-t border-border bg-surface px-4 py-2.5 text-xs text-muted">
          The lesson stays where you left it.{" "}
          <Link href={`/reference?section=${section.id}#section`} onClick={onClose} className="text-accent hover:underline">
            Open this section on the Reference page
          </Link>
        </div>
      </div>
    </div>
  );
}
