import { describe, expect, it } from "vitest";
import { auditRegistry, availability, slaMisses, type Vendor } from "@/lib/vendors/registry";
import { TODAY, VENDORS } from "@/lib/vendors/scenario";

const good: Vendor = {
  id: "X",
  name: "Example",
  service: "Hosting",
  tier: "critical",
  data: "confidential",
  lastAssessed: "2026-06",
  attestationTo: "2027-01",
  rightToAudit: true,
  monthlyAvailability: [100, 99.95, 99.99, 100, 99.9, 100],
  slaTarget: 99.9,
  region: "home",
};
const audit = (change: Partial<Vendor>) => auditRegistry([{ ...good, ...change }], "2026-12").map((f) => f.issue);

describe("service-level arithmetic", () => {
  it("turns downtime into availability", () => {
    // A 30-day month has 43,200 minutes; 43.2 minutes down is 99.9%.
    expect(availability(43.2, 43_200)).toBeCloseTo(99.9, 6);
    expect(availability(0, 43_200)).toBe(100);
    expect(() => availability(10, 0)).toThrow(RangeError);
    expect(() => availability(50_000, 43_200)).toThrow(RangeError);
  });
  it("counts the months that fell below the target", () => {
    expect(slaMisses(good)).toBe(0);
    expect(slaMisses({ monthlyAvailability: [99.2, 99.95, 98.7, 99.4, 99.93, 99.1], slaTarget: 99.9 })).toBe(4);
    // Exactly on target is not a miss.
    expect(slaMisses({ monthlyAvailability: [99.9, 99.9], slaTarget: 99.9 })).toBe(0);
    expect(slaMisses({})).toBe(0);
  });
});

describe("vendor registry audit", () => {
  it("passes a vendor that meets the policy", () => {
    expect(audit({})).toEqual([]);
  });
  it("applies the assessment interval for the vendor's tier", () => {
    expect(audit({ lastAssessed: "2025-12" })).toEqual([]);
    expect(audit({ lastAssessed: "2025-11" })).toEqual(["assessment-overdue"]);
    expect(audit({ tier: "important", lastAssessed: "2024-12" })).toEqual([]);
    expect(audit({ tier: "important", lastAssessed: "2024-11" })).toEqual(["assessment-overdue"]);
    expect(audit({ lastAssessed: undefined })).toEqual(["never-assessed"]);
  });
  it("requires nothing of a low-tier vendor that holds no data", () => {
    expect(audit({ tier: "low", data: "none", lastAssessed: undefined, attestationTo: undefined, rightToAudit: false, monthlyAvailability: undefined, slaTarget: undefined })).toEqual([]);
  });
  it("requires a current attestation only where confidential data is held", () => {
    expect(audit({ attestationTo: undefined })).toEqual(["no-attestation"]);
    expect(audit({ attestationTo: "2026-11" })).toEqual(["attestation-expired"]);
    expect(audit({ attestationTo: "2026-12" })).toEqual([]);
    expect(audit({ data: "internal", attestationTo: undefined })).toEqual([]);
  });
  it("requires a right-to-audit clause for critical vendors and holders of confidential data", () => {
    expect(audit({ rightToAudit: false })).toEqual(["no-right-to-audit"]);
    expect(audit({ tier: "important", rightToAudit: false })).toEqual(["no-right-to-audit"]);
    expect(audit({ data: "none", attestationTo: undefined, rightToAudit: false })).toEqual(["no-right-to-audit"]);
    expect(audit({ tier: "important", data: "internal", attestationTo: undefined, rightToAudit: false })).toEqual([]);
  });
  it("escalates three missed months, not two", () => {
    expect(audit({ monthlyAvailability: [99.0, 99.0, 100, 100, 100, 100] })).toEqual([]);
    expect(audit({ monthlyAvailability: [99.0, 99.0, 99.0, 100, 100, 100] })).toEqual(["sla-repeated-miss"]);
  });
  it("keeps confidential data in the home jurisdiction", () => {
    expect(audit({ region: "abroad" })).toEqual(["data-outside-jurisdiction"]);
    expect(audit({ region: "unknown" })).toEqual(["data-outside-jurisdiction"]);
    expect(audit({ data: "none", attestationTo: undefined, region: "abroad" })).toEqual([]);
  });
  it("reports every problem a vendor has", () => {
    expect(audit({ lastAssessed: "2024-01", attestationTo: undefined, rightToAudit: false })).toEqual(["assessment-overdue", "no-attestation", "no-right-to-audit"]);
  });
});

describe("the exercise's registry", () => {
  it("has seven vendors with findings and four without", () => {
    const found = auditRegistry(VENDORS, TODAY);
    expect(found).toEqual([
      { id: "V-02", issue: "assessment-overdue" },
      { id: "V-03", issue: "attestation-expired" },
      { id: "V-04", issue: "no-right-to-audit" },
      { id: "V-05", issue: "sla-repeated-miss" },
      { id: "V-07", issue: "data-outside-jurisdiction" },
      { id: "V-09", issue: "never-assessed" },
      { id: "V-11", issue: "no-attestation" },
      { id: "V-11", issue: "no-right-to-audit" },
    ]);
    expect(new Set(found.map((f) => f.id)).size).toBe(7);
    expect(VENDORS.length - 7).toBe(4);
  });
  it("includes near misses that are inside the policy", () => {
    const tallybook = VENDORS.find((v) => v.id === "V-08")!;
    // Assessed 21 months ago (limit 24 for an important vendor) and one missed month (limit three).
    expect(slaMisses(tallybook)).toBe(1);
    expect(auditRegistry([tallybook], TODAY)).toEqual([]);
  });
});
