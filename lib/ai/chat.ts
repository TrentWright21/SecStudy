/**
 * Pure helpers for the tutor chat: which earlier turns go back as history, how one of the
 * learner's notes is cut to fit, and how flashcards are read out of a reply.
 */
import { CUSTOM_CARD_LIMITS, type Note, type TutorTurn } from "@/lib/state/types";
import { MAX_HISTORY, MAX_HISTORY_TURN_CHARS, MAX_NOTE_CHARS, MAX_NOTE_TITLE_CHARS } from "./request";

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/**
 * The earlier turns to send with a new message: whole question-and-answer pairs only, newest
 * last, at most MAX_HISTORY turns, each cut to the length the server accepts. A question that
 * got no reply (stopped, or failed) is left out, so the list always starts with the learner
 * and alternates, which providers require.
 */
export function historyFor(turns: readonly TutorTurn[]): TutorTurn[] {
  const pairs: TutorTurn[] = [];
  for (let i = 0; i + 1 < turns.length; i++) {
    const ask = turns[i];
    const reply = turns[i + 1];
    if (ask.role === "user" && reply.role === "assistant" && ask.content.trim() && reply.content.trim()) {
      pairs.push({ role: "user", content: clip(ask.content, MAX_HISTORY_TURN_CHARS) }, { role: "assistant", content: clip(reply.content, MAX_HISTORY_TURN_CHARS) });
      i++;
    }
  }
  return pairs.slice(-(MAX_HISTORY - (MAX_HISTORY % 2)));
}

/** One of the learner's notes as it is sent: the title and the first MAX_NOTE_CHARS characters. Null for an empty note. */
export function noteForRequest(note: Pick<Note, "title" | "body">): { title: string; body: string; cut: boolean } | null {
  const body = note.body.trim();
  if (!body) return null;
  return { title: note.title.slice(0, MAX_NOTE_TITLE_CHARS), body: body.slice(0, MAX_NOTE_CHARS), cut: body.length > MAX_NOTE_CHARS };
}

export interface SuggestedCard {
  front: string;
  back: string;
}

const CARD_LINE = /^\s*(?:[-*•]\s+|\d+[.)]\s+)?(?:\*\*|__)?\s*(Q|A)\s*(?:\*\*|__)?\s*[:：]\s*(?:\*\*|__)?\s*(.*)$/i;
const MAX_SUGGESTED_CARDS = 10;

/**
 * Flashcards written in a reply as "Q: ..." and "A: ..." lines. A line that follows a Q or A
 * line without a blank line between continues it. Only cards with both sides are returned,
 * cut to the lengths an own card may have.
 */
export function parseFlashcards(text: string): SuggestedCard[] {
  const cards: SuggestedCard[] = [];
  let front = "";
  let back = "";
  let side: "front" | "back" | null = null;
  const flush = () => {
    if (front.trim() && back.trim()) cards.push({ front: clip(front.trim(), CUSTOM_CARD_LIMITS.front), back: clip(back.trim(), CUSTOM_CARD_LIMITS.back) });
    front = "";
    back = "";
    side = null;
  };
  for (const line of text.split(/\r?\n/)) {
    const m = CARD_LINE.exec(line);
    if (m) {
      if (m[1].toUpperCase() === "Q") {
        flush();
        front = m[2];
        side = "front";
      } else if (front) {
        back = back ? `${back} ${m[2]}` : m[2];
        side = "back";
      }
    } else if (line.trim() === "") {
      if (side === "back") flush();
      else side = null;
    } else if (side === "front") front += ` ${line.trim()}`;
    else if (side === "back") back += ` ${line.trim()}`;
  }
  flush();
  return cards.slice(0, MAX_SUGGESTED_CARDS);
}
