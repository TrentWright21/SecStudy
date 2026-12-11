"use client";
/** Browser-side helpers for the tutor endpoint. No keys ever live here. */
import type { TutorRequest } from "./request";

export interface AiStatusDto {
  enabled: boolean;
  reason: string | null;
  provider: string | null;
  model: string | null;
  maxRequestsPerDay: number;
}

let statusPromise: Promise<AiStatusDto> | null = null;
export function fetchAiStatus(): Promise<AiStatusDto> {
  statusPromise ??= fetch("/api/tutor", { cache: "no-store" })
    .then((r) => r.json() as Promise<AiStatusDto>)
    .catch(() => ({ enabled: false, reason: "The tutor endpoint could not be reached.", provider: null, model: null, maxRequestsPerDay: 0 }));
  return statusPromise;
}

export async function streamTutor(req: TutorRequest, onChunk: (text: string) => void, signal?: AbortSignal): Promise<void> {
  const res = await fetch("/api/tutor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req), signal });
  if (!res.ok || !res.body) {
    const err = (await res.json().catch(() => ({ error: `HTTP ${res.status}` }))) as { error?: string };
    throw new Error(err.error ?? `HTTP ${res.status}`);
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(dec.decode(value, { stream: true }));
  }
}
