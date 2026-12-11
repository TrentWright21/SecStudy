/**
 * Reconcile the hosts a network scan found against the asset inventory.
 * Pure function, used by the Day 35 scan review lab.
 *
 * Three questions an analyst asks before reading a single finding:
 *  - unknown:     which responding addresses have no inventory record?
 *  - notScanned:  which in-service assets did the scan fail to reach?
 *  - stillOnline: which assets recorded as decommissioned still answered?
 */
export type AssetStatus = "in-service" | "decommissioned";

export interface Asset {
  ip: string;
  name: string;
  owner: string;
  status: AssetStatus;
}

export interface Reconciliation {
  unknown: string[];
  notScanned: Asset[];
  stillOnline: Asset[];
}

export function reconcile(inventory: Asset[], respondingIps: string[]): Reconciliation {
  const byIp = new Map<string, Asset>();
  for (const a of inventory) {
    if (byIp.has(a.ip)) throw new RangeError(`Duplicate inventory address: ${a.ip}`);
    byIp.set(a.ip, a);
  }
  const seen = new Set(respondingIps);
  return {
    unknown: [...seen].filter((ip) => !byIp.has(ip)),
    notScanned: inventory.filter((a) => a.status === "in-service" && !seen.has(a.ip)),
    stillOnline: inventory.filter((a) => a.status === "decommissioned" && seen.has(a.ip)),
  };
}
