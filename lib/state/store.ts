"use client";
/**
 * Client store. Holds the AppState in memory, applies pure actions, and
 * autosaves through the storage adapter (debounced, plus on page hide).
 */
import { create } from "zustand";
import type { AppState } from "./types";
import { initialState } from "./initial";
import { defaultAdapter, type StorageAdapter } from "@/lib/storage/adapter";

type Status = "loading" | "ready" | "error";

interface Store {
  status: Status;
  error: string | null;
  state: AppState;
  saving: boolean;
  lastSavedAt: string | null;
  adapter: StorageAdapter | null;
  init: (adapter?: StorageAdapter) => Promise<void>;
  /** Apply a pure transition. */
  apply: (f: (s: AppState, now: Date) => AppState) => void;
  replace: (s: AppState) => Promise<void>;
  reset: () => Promise<void>;
  flush: () => Promise<void>;
}

let timer: ReturnType<typeof setTimeout> | null = null;

export const useStore = create<Store>((set, get) => ({
  status: "loading",
  error: null,
  state: initialState(),
  saving: false,
  lastSavedAt: null,
  adapter: null,

  async init(adapter) {
    if (get().adapter) return;
    const a = adapter ?? defaultAdapter();
    set({ adapter: a });
    try {
      const loaded = await a.load();
      set({ state: loaded ?? initialState(), status: "ready" });
    } catch (e) {
      set({ status: "error", error: e instanceof Error ? e.message : String(e) });
    }
  },

  apply(f) {
    const next = f(get().state, new Date());
    if (next === get().state) return;
    set({ state: next });
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => void get().flush(), 400);
  },

  async replace(s) {
    set({ state: s });
    await get().flush();
  },

  async reset() {
    const a = get().adapter;
    if (a) await a.clear();
    set({ state: initialState(), lastSavedAt: null });
  },

  async flush() {
    const a = get().adapter;
    if (!a || get().status !== "ready") return;
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    set({ saving: true });
    try {
      await a.save(get().state);
      set({ lastSavedAt: new Date().toISOString(), saving: false });
    } catch (e) {
      set({ saving: false, error: e instanceof Error ? e.message : String(e) });
    }
  },
}));
