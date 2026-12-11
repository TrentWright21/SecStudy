import { describe, expect, it } from "vitest";
import { reconcile, type Asset } from "@/lib/vuln/reconcile";

const INVENTORY: Asset[] = [
  { ip: "10.40.1.10", name: "web-01", owner: "Web team", status: "in-service" },
  { ip: "10.40.1.11", name: "db-01", owner: "Data team", status: "in-service" },
  { ip: "10.40.1.20", name: "hr-laptop-07", owner: "HR", status: "in-service" },
  { ip: "10.40.1.40", name: "old-app-01", owner: "IT operations", status: "decommissioned" },
];

describe("scan and inventory reconciliation", () => {
  it("reports nothing when the scan matches the inventory", () => {
    const r = reconcile(INVENTORY, ["10.40.1.10", "10.40.1.11", "10.40.1.20"]);
    expect(r).toEqual({ unknown: [], notScanned: [], stillOnline: [] });
  });

  it("flags responding addresses that have no inventory record", () => {
    const r = reconcile(INVENTORY, ["10.40.1.10", "10.40.1.11", "10.40.1.20", "10.40.1.77", "10.40.1.77"]);
    expect(r.unknown).toEqual(["10.40.1.77"]);
  });

  it("flags in-service assets the scan did not reach, but not decommissioned ones that are off", () => {
    const r = reconcile(INVENTORY, ["10.40.1.10", "10.40.1.11"]);
    expect(r.notScanned.map((a) => a.name)).toEqual(["hr-laptop-07"]);
    expect(r.stillOnline).toEqual([]);
  });

  it("flags decommissioned assets that still answer", () => {
    const r = reconcile(INVENTORY, ["10.40.1.10", "10.40.1.11", "10.40.1.20", "10.40.1.40"]);
    expect(r.stillOnline.map((a) => a.name)).toEqual(["old-app-01"]);
  });

  it("rejects an inventory that lists the same address twice", () => {
    expect(() => reconcile([...INVENTORY, { ...INVENTORY[0], name: "copy" }], [])).toThrow(RangeError);
  });
});
