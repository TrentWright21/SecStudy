/**
 * AI tutor endpoint.
 * GET  -> availability status and usage figures (never includes keys)
 * POST -> streams a tutor reply as text/plain
 *
 * Fails closed: disabled unless configured, and disabled in production
 * builds until authentication exists (lib/ai/config.ts). When enabled it
 * answers only this app's own pages on this computer (lib/ai/origin.ts).
 */
import { connection } from "next/server";
import { publicStatus, readAiConfig } from "@/lib/ai/config";
import { callerProblem } from "@/lib/ai/origin";
import { readCapped, REQUEST_TIMEOUT_MS, TutorRequestSchema } from "@/lib/ai/request";
import { systemPrompt, userTurn } from "@/lib/ai/prompt";
import { renderLearner } from "@/lib/ai/learner";
import { retrieve } from "@/lib/retrieval/context";
import { streamCompletion } from "@/lib/ai/providers";
import { estimateTokens, type TokenUsage } from "@/lib/ai/usage";
import { usageStore } from "@/lib/ai/usage-store";

/**
 * The largest request the schema allows is about 38,000 characters (a message, eight earlier turns,
 * one note and the progress summary). The cap leaves room for text that takes more than one byte a
 * character and still stops a body that is far beyond anything the app sends.
 */
const MAX_BODY_BYTES = 64_000;

/** What kind of error it was and its HTTP status, never its message. */
function errorLabel(e: unknown): string {
  if (!(e instanceof Error)) return "Error";
  const kind = /^\w+$/.test(e.constructor.name) ? e.constructor.name : "Error";
  const status = (e as { status?: unknown }).status;
  return typeof status === "number" && Number.isInteger(status) ? `${kind} (HTTP ${status})` : kind;
}

export async function GET() {
  // Read configuration per request, never at build time.
  await connection();
  const cfg = readAiConfig();
  return Response.json({ ...publicStatus(cfg), usage: usageStore().report(cfg.maxRequestsPerDay) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const cfg = readAiConfig();
  if (!cfg.enabled) return Response.json({ error: cfg.reason }, { status: 503 });
  // Only this app's own page, opened on this computer, may spend the key (lib/ai/origin.ts).
  const caller = callerProblem(request.headers);
  if (caller) return Response.json({ error: caller.error }, { status: caller.status });

  const len = Number(request.headers.get("content-length") ?? "0");
  if (len > MAX_BODY_BYTES) return Response.json({ error: "Request too large." }, { status: 413 });
  let raw: unknown;
  try {
    const text = await readCapped(request, MAX_BODY_BYTES);
    if (text === null) return Response.json({ error: "Request too large." }, { status: 413 });
    raw = JSON.parse(text);
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = TutorRequestSchema.safeParse(raw);
  if (!parsed.success) return Response.json({ error: "Invalid request.", issues: parsed.error.issues.map((i) => i.path.join(".") + ": " + i.message) }, { status: 400 });
  const req = parsed.data;
  if (req.examMode) return Response.json({ error: "The tutor is off while a mock exam is in progress." }, { status: 403 });

  // Counted before the provider is called and kept in a file, so the limit holds across restarts (lib/ai/usage-store.ts).
  const usage = usageStore();
  const rl = usage.reserve(cfg.maxRequestsPerDay);
  if (!rl.allowed) return Response.json({ error: `Daily AI limit of ${cfg.maxRequestsPerDay} requests reached. It resets at midnight.` }, { status: 429 });

  const ctx = retrieve(req);
  const system = systemPrompt(req.mode);
  const extra = { learner: req.learner ? renderLearner(req.learner) : undefined, note: req.note };
  const turns = [...(req.history ?? []), { role: "user" as const, content: userTurn(req.message, ctx.text, extra) }];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  request.signal.addEventListener("abort", () => controller.abort());

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(c) {
      // The reader may have gone away (Stop button, closed tab); writing to it then throws.
      const send = (text: string) => {
        try {
          c.enqueue(encoder.encode(text));
        } catch {
          controller.abort();
        }
      };
      const seen: { usage: TokenUsage | null } = { usage: null };
      let outChars = 0;
      try {
        for await (const chunk of streamCompletion(cfg, system, turns, controller.signal, (u) => (seen.usage = u))) {
          outChars += chunk.length;
          send(chunk);
        }
      } catch (e) {
        // Never echo or log a provider's error text: it can contain request details. Its kind and status are enough to act on.
        console.error(`[tutor] provider error: ${errorLabel(e)}`);
        send("\n\n(The AI provider could not be reached or returned an error. Core study features still work.)");
      } finally {
        clearTimeout(timer);
        // The provider's own counts when it gave them; otherwise a rough estimate from the text, labelled as one.
        if (seen.usage) usage.record(rl.date, seen.usage);
        else if (outChars > 0) usage.record(rl.date, { input: estimateTokens(system + turns.map((t) => t.content).join("")), output: Math.ceil(outChars / 4), source: "estimated" });
        else usage.recordFailure(rl.date);
        try {
          c.close();
        } catch {
          // Already closed by the reader.
        }
      }
    },
    cancel() {
      controller.abort();
    },
  });
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Tutor-Citations": encodeURIComponent(ctx.citations.join(",")),
      "X-RateLimit-Remaining": String(rl.remaining),
    },
  });
}
