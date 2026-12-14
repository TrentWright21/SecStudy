"use client";
import { useEffect, useRef, useState } from "react";
import { Bot, PanelRightClose } from "lucide-react";
import { Button } from "@/components/ui";
import { TutorChat, type ChatStarter } from "@/components/ai/tutor-chat";
import { useAiStatus } from "@/hooks/use-ai-status";
import { useNow } from "@/hooks/use-now";
import { assessmentInProgress } from "@/lib/state/derived";
import { useStore } from "@/lib/state/store";

const STARTERS: ChatStarter[] = [
  { label: "Summarize this lesson", mode: "summarize", message: "Summarize this lesson and name the two points most likely to be tested." },
  { label: "Quiz me on it", mode: "quiz", message: "Quiz me on this lesson, one question at a time." },
  { label: "Make flashcards", mode: "flashcards", message: "Write flashcards on this lesson." },
  { label: "Review my attached note", mode: "review-note", message: "Review the note I attached against this lesson: correct anything wrong and add what is missing.", needsNote: true },
];

const PANEL_ID = "tutor-panel";
const INPUT_ID = "tutor-panel-message";

/**
 * The tutor as a side panel inside a lesson (spec section 18). It opens beside the lesson, not
 * over it, so the lesson stays readable and scrollable; on a narrow screen it covers the lesson
 * until it is closed. Closing it keeps the conversation, which is also saved with the lesson and
 * comes back the next time the lesson is opened. Nothing is shown while the tutor is off: the
 * lesson's own line says why.
 */
export function TutorPanel({ lessonId, lessonTitle }: { lessonId: string; lessonTitle: string }) {
  const status = useAiStatus();
  const now = useNow();
  const blocked = useStore((s) => assessmentInProgress(s.state, now));
  const saved = useStore((s) => s.state.tutor.chats.findLast((c) => c.place === "lesson" && c.lessonId === lessonId));
  const [open, setOpen] = useState(false);
  // The chat is made the first time the panel opens and then kept, so closing the panel loses nothing.
  const [made, setMade] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  // While the panel is open on a wide screen the page makes room for it (app/globals.css).
  useEffect(() => {
    if (!open) return;
    document.documentElement.dataset.tutorPanel = "open";
    return () => {
      delete document.documentElement.dataset.tutorPanel;
    };
  }, [open]);

  // Escape closes the panel from anywhere on the page, unless a dialog is open on top of it (that dialog takes the key).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!status?.enabled) return null;

  const show = () => {
    setMade(true);
    setOpen(true);
    // The message box exists only after this render.
    requestAnimationFrame(() => document.getElementById(INPUT_ID)?.focus());
  };
  const hide = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <>
      <Button
        ref={trigger}
        size="sm"
        variant="secondary"
        onClick={open ? hide : show}
        aria-expanded={open}
        aria-controls={PANEL_ID}
        data-testid="open-tutor-panel"
      >
        <Bot className="h-3.5 w-3.5" aria-hidden /> {open ? "Close the tutor" : "Ask the tutor"}
      </Button>
      <aside
        id={PANEL_ID}
        hidden={!open}
        aria-label="AI tutor for this lesson"
        data-testid="tutor-panel"
        className="fixed inset-y-0 right-0 z-40 flex w-full flex-col border-l border-border bg-bg shadow-2xl sm:w-[26rem]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Bot className="h-4 w-4 text-accent" aria-hidden /> Tutor
            </h2>
            <p className="truncate text-xs text-muted">{lessonTitle}</p>
          </div>
          <Button size="sm" variant="ghost" onClick={hide} aria-label="Close the tutor panel">
            <PanelRightClose className="h-4 w-4" aria-hidden /> Close
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {blocked ? (
            <p className="text-sm text-muted" data-testid="tutor-panel-blocked">
              The tutor is off while a mock exam or an exam-mode PBQ is in progress. It comes back when you submit it.
            </p>
          ) : (
            made && (
              <TutorChat
                place="lesson"
                lessonId={lessonId}
                resume={saved}
                starters={STARTERS}
                compact
                inputId={INPUT_ID}
                emptyText="Ask anything about this lesson. The tutor is given the lesson's text, so you do not need to paste it."
              />
            )
          )}
        </div>
      </aside>
    </>
  );
}
