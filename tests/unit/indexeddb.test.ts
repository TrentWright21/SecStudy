import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { openDB } from "idb";
import { IndexedDBAdapter } from "@/lib/storage/adapter";
import { initialState } from "@/lib/state/initial";

describe("IndexedDB adapter", () => {
  it("saves, loads, keeps a backup and recovers from corruption", async () => {
    const a = new IndexedDBAdapter();
    const s1 = initialState(new Date("2027-01-01T00:00:00Z"));
    const s2 = { ...s1, profile: { ...s1.profile, displayName: "Second" } };
    await a.save(s1);
    await a.save(s2);
    expect((await a.load())?.profile.displayName).toBe("Second");

    // Corrupt the current document: load falls back to the backup (s1).
    const db = await openDB("security-plus-academy", 1);
    await db.put("state", { garbage: true }, "current");
    expect(await a.load()).toEqual(s1);

    await a.clear();
    expect(await a.load()).toBeNull();
  });

  it("does not copy a corrupt document over the backup on the next save", async () => {
    const a = new IndexedDBAdapter();
    const s1 = initialState(new Date("2027-01-01T00:00:00Z"));
    const s2 = { ...s1, profile: { ...s1.profile, displayName: "Second" } };
    const s3 = { ...s1, profile: { ...s1.profile, displayName: "Third" } };
    await a.save(s1);
    await a.save(s2);
    const db = await openDB("security-plus-academy", 1);
    await db.put("state", { garbage: true }, "current");

    // A new session recovers from the backup, and its next save keeps a good backup.
    const b = new IndexedDBAdapter();
    expect(await b.load()).toEqual(s1);
    await b.save(s3);
    expect(await db.get("state", "current")).toEqual(s3);
    expect(await db.get("state", "backup")).toEqual(s1);
    await b.clear();
  });

  it("writes the current document and the backup in a single save", async () => {
    const a = new IndexedDBAdapter();
    const s1 = initialState(new Date("2027-01-01T00:00:00Z"));
    const s2 = { ...s1, profile: { ...s1.profile, displayName: "Second" } };
    await a.save(s1);
    const db = await openDB("security-plus-academy", 1);
    expect(await db.get("state", "backup")).toBeUndefined();
    await a.save(s2);
    expect(await db.get("state", "current")).toEqual(s2);
    expect(await db.get("state", "backup")).toEqual(s1);
    await a.clear();
  });
});
