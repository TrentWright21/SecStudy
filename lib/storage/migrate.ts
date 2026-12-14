/**
 * Schema versioning, export and import.
 *
 * Every stored or imported document passes through `parseStoredState`, which
 * migrates old versions forward and then validates with Zod. Invalid data is
 * rejected with a readable error instead of corrupting progress.
 */
import { AppStateSchema, SCHEMA_VERSION, type AppState } from "@/lib/state/types";

type Migration = (doc: Record<string, unknown>) => Record<string, unknown>;

/** MIGRATIONS[n] upgrades a version-n document to version n+1. */
const MIGRATIONS: Record<number, Migration> = {
  // 1 -> 2: mock exam sittings were added.
  1: (doc) => ({ ...doc, schemaVersion: 2, exams: [] }),
  // 2 -> 3: performance-based question attempts were added.
  2: (doc) => ({ ...doc, schemaVersion: 3, pbqs: [] }),
  // 3 -> 4: lab attempts were added.
  3: (doc) => ({ ...doc, schemaVersion: 4, labs: [] }),
  // 4 -> 5: mock exams gained a performance-based section. Earlier sittings had none.
  4: (doc) => ({
    ...doc,
    schemaVersion: 5,
    exams: Array.isArray(doc.exams) ? doc.exams.map((x) => (x && typeof x === "object" ? { pbqIds: [], pbqResponses: {}, ...x } : x)) : doc.exams,
  }),
  // 5 -> 6: the learner's own flashcards.
  5: (doc) => ({ ...doc, schemaVersion: 6, customCards: Array.isArray(doc.customCards) ? doc.customCards : [] }),
  // 6 -> 7: saved tutor conversations and the progress-sharing choice. Sharing starts on, as on a new record.
  6: (doc) => ({ ...doc, schemaVersion: 7, tutor: doc.tutor && typeof doc.tutor === "object" ? doc.tutor : { shareProgress: true, chats: [] } }),
};

export class ImportError extends Error {}

export function parseStoredState(raw: unknown): AppState {
  if (!raw || typeof raw !== "object") throw new ImportError("Not a progress file.");
  let doc = raw as Record<string, unknown>;
  if (doc.app === "security-plus-academy" && doc.state) doc = doc.state as Record<string, unknown>;
  let v = typeof doc.schemaVersion === "number" ? doc.schemaVersion : NaN;
  if (!Number.isInteger(v)) throw new ImportError("Missing schemaVersion; this does not look like a Security+ Academy export.");
  if (v > SCHEMA_VERSION) throw new ImportError(`This file was made by a newer version of the app (schema ${v}). Update the app first.`);
  while (v < SCHEMA_VERSION) {
    const m = MIGRATIONS[v];
    if (!m) throw new ImportError(`No migration from schema ${v}.`);
    doc = m(doc);
    v++;
  }
  const parsed = AppStateSchema.safeParse(doc);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    throw new ImportError(`Progress file failed validation at ${first.path.join(".") || "(root)"}: ${first.message}`);
  }
  return parsed.data;
}

export interface ExportEnvelope {
  app: "security-plus-academy";
  exportedAt: string;
  schemaVersion: number;
  state: AppState;
}

export function exportState(state: AppState, now = new Date()): string {
  const env: ExportEnvelope = { app: "security-plus-academy", exportedAt: now.toISOString(), schemaVersion: SCHEMA_VERSION, state };
  return JSON.stringify(env, null, 2);
}

export function importState(json: string): AppState {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new ImportError("The file is not valid JSON.");
  }
  return parseStoredState(raw);
}
