import { describe, expect, it } from "vitest";
import { custodyIssues, type CustodyEntry } from "@/lib/ir/custody";

const clean: CustodyEntry[] = [
  { at: 552, holder: "handler", receivedFrom: null, action: "collected", hash: "9f2c" },
  { at: 580, holder: "custodian", receivedFrom: "handler", action: "transferred" },
  { at: 600, holder: "analyst", receivedFrom: "custodian", action: "examined", hash: "9f2c" },
  { at: 700, holder: "custodian", receivedFrom: "analyst", action: "stored", hash: "9f2c" },
];

describe("custodyIssues", () => {
  it("accepts an unbroken log with matching hashes", () => {
    expect(custodyIssues(clean)).toEqual([]);
  });
  it("flags a handover from someone the log never gave the item to", () => {
    const log = clean.map((e, i) => (i === 2 ? { ...e, receivedFrom: "intern" } : e));
    expect(custodyIssues(log)).toEqual([{ index: 2, issue: "broken-handover" }]);
  });
  it("flags an entry dated before the one above it", () => {
    const log = clean.map((e, i) => (i === 3 ? { ...e, at: 590 } : e));
    expect(custodyIssues(log)).toEqual([{ index: 3, issue: "out-of-order" }]);
  });
  it("flags a hash that differs from the one recorded at collection", () => {
    const log = clean.map((e, i) => (i === 3 ? { ...e, hash: "a771" } : e));
    expect(custodyIssues(log)).toEqual([{ index: 3, issue: "hash-mismatch" }]);
  });
  it("flags a collection with no hash and an entry nobody signed", () => {
    const log: CustodyEntry[] = [
      { at: 10, holder: "handler", receivedFrom: null, action: "collected" },
      { at: 20, holder: " ", receivedFrom: "handler", action: "stored" },
    ];
    expect(custodyIssues(log)).toEqual([
      { index: 0, issue: "no-hash-at-collection" },
      { index: 1, issue: "unsigned" },
    ]);
  });
  it("can report more than one issue on the same entry", () => {
    const log = clean.map((e, i) => (i === 2 ? { ...e, receivedFrom: "intern", hash: "0000" } : e));
    expect(custodyIssues(log).filter((f) => f.index === 2).map((f) => f.issue)).toEqual(["broken-handover", "hash-mismatch"]);
  });
  it("returns nothing for an empty log", () => {
    expect(custodyIssues([])).toEqual([]);
  });
});
