/** Tutor request schema and limits. Shared by the route and tests. */
import { z } from "zod";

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
] as const;
export type TutorMode = (typeof TUTOR_MODES)[number];

export const MAX_MESSAGE_CHARS = 2000;
export const MAX_HISTORY = 8;
export const MAX_OUTPUT_TOKENS = 1200;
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
      .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(MAX_MESSAGE_CHARS * 2) }))
      .max(MAX_HISTORY)
      .optional(),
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
