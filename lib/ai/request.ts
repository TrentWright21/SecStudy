/** Tutor request schema and limits. Shared by the route and tests. */
import { z } from "zod";
import { LearnerSummarySchema } from "./learner";

export const TUTOR_MODES = [
  "teach",
  "beginner",
  "deep-dive",
  "quiz",
  "socratic",
  "scenario",
  "exam-coach",
  "explain-mistake",
  "explain-this",
  "summarize",
  "flashcards",
  "review-note",
  "coach",
] as const;
export type TutorMode = (typeof TUTOR_MODES)[number];

export const MAX_MESSAGE_CHARS = 2000;
export const MAX_HISTORY = 8;
/** An earlier turn sent back as history is cut to this length by the browser before sending. */
export const MAX_HISTORY_TURN_CHARS = MAX_MESSAGE_CHARS * 2;
/** One of the learner's own notes can go with a request; a longer note is cut by the browser before sending. */
export const MAX_NOTE_CHARS = 2000;
export const MAX_NOTE_TITLE_CHARS = 200;
export const REQUEST_TIMEOUT_MS = 45_000;

const id = z.string().max(80).regex(/^[a-z0-9.-]+$/i);

export const TutorRequestSchema = z
  .object({
    mode: z.enum(TUTOR_MODES),
    message: z.string().trim().min(1).max(MAX_MESSAGE_CHARS),
    lessonId: id.optional(),
    objectiveId: z.string().regex(/^[1-5]\.[1-9]$/).optional(),
    questionId: id.optional(),
    selected: z.array(z.string().regex(/^[a-h]$/)).max(8).optional(),
    history: z
      .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(MAX_HISTORY_TURN_CHARS) }))
      .max(MAX_HISTORY)
      .optional(),
    /** A short progress summary: ids and numbers only (lib/ai/learner.ts). Sent only while the learner shares it. */
    learner: LearnerSummarySchema.optional(),
    /** One of the learner's own notes, chosen by the learner. Untrusted text. */
    note: z.object({ title: z.string().max(MAX_NOTE_TITLE_CHARS), body: z.string().trim().min(1).max(MAX_NOTE_CHARS) }).strict().optional(),
    /** Set by the client during realistic exam mode; the server refuses. */
    examMode: z.boolean().optional(),
  })
  .strict();
export type TutorRequest = z.infer<typeof TutorRequestSchema>;

/**
 * Reads a request body as text, giving up as soon as it passes `maxBytes` (null means too large).
 * A sender can leave out or misstate Content-Length, so the cap is applied to the bytes that arrive.
 */
export async function readCapped(request: Request, maxBytes: number): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}
