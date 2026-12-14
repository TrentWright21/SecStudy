"use client";
/** Browser-side helpers for the tutor endpoint. No keys ever live here. */
import type { TutorRequest } from "./request";
import type { UsageReport } from "./usage";

export interface AiStatusDto {
  enabled: boolean;
  reason: string | null;
  provider: string | null;
  model: string | null;
  maxRequestsPerDay: number;
  maxOutputTokens: number;
  /** Null when the endpoint could not be reached. */
  usage: UsageReport | null;
}

const UNREACHABLE: AiStatusDto = {
  enabled: false,
  reason: "The tutor endpoint could not be reached.",
  provider: null,
  model: null,
  maxRequestsPerDay: 0,
  maxOutputTokens: 0,
  usage: null,
};

function load(): Promise<AiStatusDto> {
  return fetch("/api/tutor", { cache: "no-store" })
    .then((r) => r.json() as Promise<AiStatusDto>)
    .catch(() => UNREACHABLE);
}

let statusPromise: Promise<AiStatusDto> | null = null;
const listeners = new Set<(s: AiStatusDto) => void>();

/** The tutor's status, asked for once and shared by every part of the page. */
export function fetchAiStatus(): Promise<AiStatusDto> {
  statusPromise ??= load();
  return statusPromise;
}

/** Asks again (the usage figures change with every request) and tells every part of the page showing them. */
export function refreshAiStatus(): Promise<AiStatusDto> {
  const next = load();
  statusPromise = next;
  void next.then((s) => {
    if (statusPromise === next) for (const l of listeners) l(s);
  });
  return next;
}

export function onAiStatus(listener: (s: AiStatusDto) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function streamTutor(req: TutorRequest, onChunk: (text: string) => void, signal?: AbortSignal): Promise<void> {
  try {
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
  } finally {
    // Whatever happened, the count of requests left today may have changed.
    void refreshAiStatus();
  }
}
