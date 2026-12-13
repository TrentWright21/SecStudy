/**
 * AI tutor endpoint.
 * GET  -> availability status (never includes keys)
 * POST -> streams a tutor reply as text/plain
 *
 * Fails closed: disabled unless configured, and disabled in production
 * builds until authentication exists (lib/ai/config.ts). When enabled it
 * answers only this app's own pages on this computer (lib/ai/origin.ts).
 */
import { connection } from "next/server";
import { publicStatus, readAiConfig } from "@/lib/ai/config";
import { callerProblem } from "@/lib/ai/origin";
import { limiter } from "@/lib/ai/rate-limit";
import { readCapped, REQUEST_TIMEOUT_MS, TutorRequestSchema } from "@/lib/ai/request";
import { systemPrompt, userTurn } from "@/lib/ai/prompt";
import { retrieve } from "@/lib/retrieval/context";
import { streamCompletion } from "@/lib/ai/providers";

const MAX_BODY_BYTES = 32_000;

export async function GET() {
  // Read configuration per request, never at build time.
  await connection();
  return Response.json(publicStatus(readAiConfig()), { headers: { "Cache-Control": "no-store" } });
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

  const rl = limiter.check("local", cfg.maxRequestsPerDay);
  if (!rl.allowed) return Response.json({ error: `Daily AI limit of ${cfg.maxRequestsPerDay} requests reached.` }, { status: 429 });

  const ctx = retrieve(req);
  const turns = [...(req.history ?? []), { role: "user" as const, content: userTurn(req.message, ctx.text) }];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  request.signal.addEventListener("abort", () => controller.abort());

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(c) {
      try {
        for await (const chunk of streamCompletion(cfg, systemPrompt(req.mode), turns, controller.signal)) c.enqueue(encoder.encode(chunk));
      } catch (e) {
        // Never echo provider errors verbatim: they can contain request details.
        const name = e instanceof Error ? e.name : "Error";
        console.error(`[tutor] provider error: ${name}`);
        c.enqueue(encoder.encode("\n\n(The AI provider could not be reached or returned an error. Core study features still work.)"));
      } finally {
        clearTimeout(timer);
        c.close();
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
