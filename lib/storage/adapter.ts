/**
 * Storage abstraction. The app holds one AppState document per learner and
 * persists it through an adapter:
 *
 *   - IndexedDBAdapter (default, local mode): no account, no network.
 *   - MemoryAdapter: tests and environments without IndexedDB.
 *   - Cloud (Supabase) mode: planned; see docs/ARCHITECTURE.md#cloud-sync.
 *     It will implement this same interface, so the UI does not change.
 */
import { openDB, type IDBPDatabase } from "idb";
import type { AppState } from "@/lib/state/types";
import { parseStoredState } from "./migrate";

export interface StorageAdapter {
  readonly kind: "indexeddb" | "memory" | "supabase";
  load(): Promise<AppState | null>;
  save(state: AppState): Promise<void>;
  clear(): Promise<void>;
}

export class MemoryAdapter implements StorageAdapter {
  readonly kind = "memory" as const;
  private data: string | null = null;
  async load() {
    return this.data ? parseStoredState(JSON.parse(this.data)) : null;
  }
  async save(state: AppState) {
    this.data = JSON.stringify(state);
  }
  async clear() {
    this.data = null;
  }
}

const DB_NAME = "security-plus-academy";
const STORE = "state";
const KEY = "current";
const BACKUP_KEY = "backup";

export class IndexedDBAdapter implements StorageAdapter {
  readonly kind = "indexeddb" as const;
  private dbp: Promise<IDBPDatabase> | null = null;
  /** The last good document this adapter loaded or saved. The next save writes it as the backup. */
  private last: unknown = null;

  private db() {
    this.dbp ??= openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      },
    });
    return this.dbp;
  }

  async load() {
    const db = await this.db();
    const raw = await db.get(STORE, KEY);
    if (!raw) return null;
    try {
      const state = parseStoredState(raw);
      this.last = raw;
      return state;
    } catch (err) {
      // Fall back to the last good backup rather than lose everything.
      const backup = await db.get(STORE, BACKUP_KEY);
      if (backup) {
        const state = parseStoredState(backup);
        this.last = backup;
        return state;
      }
      throw err;
    }
  }

  /**
   * Both writes are issued in the same tick and the transaction is committed at once.
   * A save that reads first and writes in a later tick is lost if the tab reloads or
   * closes in between, which is exactly when the final save of a study session happens.
   */
  async save(state: AppState) {
    const db = await this.db();
    const tx = db.transaction(STORE, "readwrite");
    const writes: Promise<unknown>[] = [];
    if (this.last) writes.push(tx.store.put(this.last, BACKUP_KEY));
    writes.push(tx.store.put(state, KEY));
    // Ask the browser to commit without waiting for the request callbacks (not in every engine).
    if (typeof tx.commit === "function") tx.commit();
    await Promise.all([...writes, tx.done]);
    this.last = state;
  }

  async clear() {
    const db = await this.db();
    await db.clear(STORE);
    this.last = null;
  }
}

export function defaultAdapter(): StorageAdapter {
  if (typeof indexedDB === "undefined") return new MemoryAdapter();
  return new IndexedDBAdapter();
}
