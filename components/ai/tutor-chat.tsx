"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Bot, Check, Plus, RotateCcw, Send, Square } from "lucide-react";
import { Button, cn } from "@/components/ui";
import { RichText } from "@/components/learning/rich-text";
import { useAiStatus } from "@/hooks/use-ai-status";
import { historyFor, noteForRequest, parseFlashcards, type SuggestedCard } from "@/lib/ai/chat";
import { streamTutor } from "@/lib/ai/client";
import { LEARNER_SUMMARY_PARTS, learnerSummary } from "@/lib/ai/learner-summary";
import { MAX_HISTORY, MAX_MESSAGE_CHARS, MAX_NOTE_CHARS, type TutorMode, type TutorRequest } from "@/lib/ai/request";
import { LESSON_BY_ID } from "@/lib/content";
import { addCustomCard, newId, saveTutorChat, setTutorShareProgress } from "@/lib/state/actions";
import { assessmentInProgress } from "@/lib/state/derived";
import { useStore } from "@/lib/state/store";
import type { TutorChat as SavedChat, TutorTurn } from "@/lib/state/types";

export const TUTOR_MODE_OPTIONS: { id: TutorMode; label: string }[] = [
  { id: "teach", label: "Teach me" },
  { id: "beginner", label: "Explain like I'm new" },
  { id: "deep-dive", label: "Technical deep dive" },
  { id: "quiz", label: "Quiz me" },
  { id: "socratic", label: "Socratic" },
  { id: "scenario", label: "Scenario practice" },
  { id: "exam-coach", label: "Exam coach" },
];

/** A one-press request. `needsNote` starters are offered only while a note is attached. */
export interface ChatStarter {
  label: string;
  mode: TutorMode;
  message: string;
  needsNote?: boolean;
}

const CARD_NOTE = "Suggested by the AI tutor. Check it against the lesson before relying on it.";

/**
 * The tutor conversation, shared by the AI Tutor page and the side panel in lessons. It
 * assumes the tutor is on and no exam is being sat: the caller shows the off and blocked
 * states. Each finished reply saves the conversation to the learner's record.
 */
export function TutorChat({
  place,
  lessonId,
  objectiveId,
  resume,
  starters = [],
  controls,
  compact = false,
  emptyText,
  inputId,
}: {
  place: SavedChat["place"];
  lessonId?: string;
  objectiveId?: string;
  /** A saved conversation to continue. Read once, when the chat is first shown. */
  resume?: SavedChat;
  starters?: ChatStarter[];
  /** Extra controls beside the mode list (the page's objective list). */
  controls?: ReactNode;
  /** The side-panel layout: the messages scroll inside the panel and the mode list is left out. */
  compact?: boolean;
  emptyText: string;
  inputId?: string;
}) {
  const status = useAiStatus();
  const apply = useStore((s) => s.apply);
  const share = useStore((s) => s.state.tutor.shareProgress);
  const notes = useStore((s) => s.state.notes);
  const ownFronts = useStore((s) => s.state.customCards);
  const [mode, setMode] = useState<TutorMode>("teach");
  const [turns, setTurns] = useState<TutorTurn[]>(() => resume?.turns ?? []);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noteId, setNoteId] = useState("");
  const chatId = useRef<string | null>(resume?.id ?? null);
  const abort = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  const attached = notes.find((n) => n.id === noteId);
  const note = attached ? noteForRequest(attached) : null;
  const noteChoices = [...notes].filter((n) => n.body.trim()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 50);

  // In the panel the messages scroll in their own box: keep the newest text in view as it arrives.
  useEffect(() => {
    if (compact && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [compact, turns]);

  // Leaving the page or closing the lesson stops a reply that is still arriving.
  useEffect(() => () => abort.current?.abort(), []);

  const send = async (starter?: ChatStarter) => {
    const message = (starter?.message ?? input).trim();
    if (!message || busy) return;
    const state = useStore.getState().state;
    const now = new Date();
    const before = turns;
    const ask: TutorTurn = { role: "user", content: message };
    const req: TutorRequest = {
      mode: starter?.mode ?? mode,
      message,
      history: historyFor(before),
      ...(lessonId ? { lessonId } : {}),
      ...(objectiveId ? { objectiveId } : {}),
      ...(state.tutor.shareProgress ? { learner: learnerSummary(state, now) } : {}),
      ...(note ? { note: { title: note.title, body: note.body } } : {}),
      // Read again at send time: the server refuses the request while an exam or an exam-mode PBQ is being sat.
      ...(assessmentInProgress(state, now) ? { examMode: true } : {}),
    };
    let reply = "";
    setTurns([...before, ask, { role: "assistant", content: "" }]);
    if (!starter) setInput("");
    // The button just pressed is about to be disabled or replaced; keep the keyboard's place in the chat.
    box.current?.focus();
    setBusy(true);
    setError(null);
    const controller = new AbortController();
    abort.current = controller;
    try {
      await streamTutor(
        req,
        (chunk) => {
          reply += chunk;
          setTurns([...before, ask, { role: "assistant", content: reply }]);
        },
        controller.signal,
      );
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message || "The tutor request failed.");
    } finally {
      setBusy(false);
      if (reply) {
        const after: TutorTurn[] = [...before, ask, { role: "assistant", content: reply }];
        setTurns(after);
        const id = (chatId.current ??= newId());
        apply((s, at) => saveTutorChat(s, { id, place, lessonId, objectiveId, turns: after }, at));
      } else {
        // Nothing came back: take the question out of the conversation and hand it back to be sent again.
        setTurns(before);
        if (!starter) setInput(message);
      }
    }
  };

  const startOver = () => {
    abort.current?.abort();
    chatId.current = null;
    setTurns([]);
    setError(null);
  };

  const addCard = (card: SuggestedCard) => {
    const topic = objectiveId ?? (lessonId ? LESSON_BY_ID.get(lessonId)?.objectiveIds[0] : undefined) ?? null;
    apply((s, now) => addCustomCard(s, { front: card.front, back: card.back, note: CARD_NOTE, objectiveId: topic }, now).state);
  };

  const offered = starters.filter((s) => !s.needsNote || note);
  const usage = status?.usage;

  return (
    <div className={cn("flex min-h-0 flex-col gap-3", compact && "h-full")} data-testid="tutor-chat">
      {(!compact || controls) && (
        <div className="flex flex-wrap gap-2">
          {!compact && (
            <select className="input w-auto" aria-label="Tutor mode" value={mode} onChange={(e) => setMode(e.target.value as TutorMode)}>
              {TUTOR_MODE_OPTIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          )}
          {controls}
        </div>
      )}

      <div
        ref={log}
        role="log"
        aria-label="Conversation with the tutor"
        aria-busy={busy}
        tabIndex={0}
        className={cn("space-y-4 rounded-xl border border-border bg-surface p-4", compact ? "min-h-40 flex-1 overflow-y-auto" : "min-h-64")}
      >
        {turns.length === 0 && <p className="text-sm text-muted">{emptyText}</p>}
        {turns.map((t, i) => {
          const streaming = busy && i === turns.length - 1;
          const cards = t.role === "assistant" && !streaming ? parseFlashcards(t.content) : [];
          return (
            <div key={i} className={t.role === "user" ? "ml-auto max-w-[85%] rounded-lg bg-accent/15 p-3 text-sm" : "flex gap-2 text-sm"}>
              {t.role === "assistant" && <Bot className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />}
              <div className="min-w-0 flex-1">
                <span className="sr-only">{t.role === "user" ? "You: " : "Tutor: "}</span>
                <div className="prose-lesson">{t.content ? <RichText text={t.content} /> : <span className="text-muted">Thinking…</span>}</div>
                {cards.length > 0 && (
                  <ul className="mt-3 space-y-2" aria-label="Flashcards in this reply" data-testid="suggested-cards">
                    {cards.map((c, j) => {
                      const added = ownFronts.some((x) => x.front === c.front);
                      return (
                        <li key={j} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2">
                          <span className="min-w-48 flex-1 text-xs">{c.front}</span>
                          {/* One button for both states: swapping it for text would drop the keyboard's focus. */}
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => !added && addCard(c)}
                            aria-disabled={added}
                            aria-label={`${added ? "In your cards" : "Add to my cards"}: ${c.front}`}
                            className={added ? "opacity-70" : undefined}
                          >
                            {added ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Plus className="h-3.5 w-3.5" aria-hidden />}
                            {added ? "In your cards" : "Add to my cards"}
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
        {turns.some((t) => t.role === "assistant" && t.content) && (
          <p className="text-[11px] text-muted">AI-generated. It can be wrong: check it against the lesson and its sources.</p>
        )}
        {error && (
          <p className="text-sm text-danger" role="alert">
            {error}
          </p>
        )}
      </div>

      {offered.length > 0 && (
        <div className="flex flex-wrap gap-2" aria-label="Quick requests" role="group">
          {offered.map((s) => (
            <Button key={s.label} size="sm" variant="secondary" disabled={busy} onClick={() => void send(s)}>
              {s.label}
            </Button>
          ))}
        </div>
      )}

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <textarea
          ref={box}
          id={inputId}
          className="input min-h-12 flex-1"
          aria-label="Message the tutor"
          maxLength={MAX_MESSAGE_CHARS}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
        />
        {busy ? (
          <Button variant="secondary" onClick={() => abort.current?.abort()} aria-label="Stop">
            <Square className="h-4 w-4" aria-hidden />
          </Button>
        ) : (
          <Button type="submit" disabled={!input.trim()} aria-label="Send">
            <Send className="h-4 w-4" aria-hidden />
          </Button>
        )}
      </form>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted">
        <span data-testid="tutor-requests-left">
          {usage && status ? `${usage.remaining} of ${status.maxRequestsPerDay} requests left today` : ""}
          {usage && (
            <>
              {" · "}
              <Link href="/settings" className="text-accent underline">
                Usage
              </Link>
            </>
          )}
        </span>
        {turns.length > 0 && (
          <button type="button" className="flex items-center gap-1 underline hover:text-text" onClick={startOver}>
            <RotateCcw className="h-3 w-3" aria-hidden /> New conversation
          </button>
        )}
      </div>

      <details className="rounded-lg border border-border bg-surface px-3 py-2 text-xs text-muted" data-testid="tutor-sent">
        <summary className="cursor-pointer text-text">What is sent to the AI provider</summary>
        <div className="mt-2 space-y-2">
          <label className="flex items-start gap-2">
            <input type="checkbox" className="mt-0.5" checked={share} onChange={(e) => apply((s, now) => setTutorShareProgress(s, e.target.checked, now))} />
            <span>
              <span className="text-text">Include my progress summary.</span> It holds {LEARNER_SUMMARY_PARTS}. No name, no dates and no full history.
            </span>
          </label>
          {noteChoices.length > 0 && (
            <label className="block">
              <span className="text-text">Attach one of my notes</span>
              <select className="input mt-1 max-w-full" value={noteId} onChange={(e) => setNoteId(e.target.value)}>
                <option value="">No note</option>
                {noteChoices.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.title.length > 70 ? `${n.title.slice(0, 69)}…` : n.title}
                  </option>
                ))}
              </select>
              {note?.cut && <span className="mt-1 block">This note is long: only its first {MAX_NOTE_CHARS.toLocaleString("en-US")} characters are sent.</span>}
            </label>
          )}
          <p data-testid="tutor-sent-list">
            Each request goes to {status?.provider ?? "your provider"} ({status?.model ?? "your model"}) with: your message; up to the last {MAX_HISTORY / 2}{" "}
            exchanges of this conversation; the lesson or objective in focus and the matching lesson text from this app
            {share ? "; your progress summary" : ""}
            {note ? `; the note "${note.title}"` : ""}. Not sent: your name, your other notes, or the rest of your record.
          </p>
        </div>
      </details>
    </div>
  );
}
