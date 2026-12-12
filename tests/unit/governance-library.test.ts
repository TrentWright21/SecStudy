import { describe, expect, it } from "vitest";
import { auditLibrary, monthsBetween, type GovDoc } from "@/lib/governance/library";

const TODAY = "2026-12";

const sound: GovDoc[] = [
  { id: "POL-01", title: "Information security policy", type: "policy", owner: "CISO", approvedBy: "executive", lastReviewed: "2026-06", mandatory: true },
  { id: "STD-01", title: "Password standard", type: "standard", owner: "Identity lead", approvedBy: "department-head", lastReviewed: "2026-03", supports: "POL-01", mandatory: true },
  { id: "PRO-01", title: "Password reset procedure", type: "procedure", owner: "Service desk lead", approvedBy: "team-lead", lastReviewed: "2026-09", supports: "STD-01", mandatory: true },
  { id: "GDL-01", title: "Choosing a passphrase", type: "guideline", owner: "Awareness lead", approvedBy: "team-lead", lastReviewed: "2026-01", supports: "STD-01", mandatory: false },
];

const change = (id: string, patch: Partial<GovDoc>): GovDoc[] => sound.map((d) => (d.id === id ? { ...d, ...patch } : d));

describe("monthsBetween", () => {
  it("counts whole months across years", () => {
    expect(monthsBetween("2026-06", "2026-12")).toBe(6);
    expect(monthsBetween("2025-12", "2026-12")).toBe(12);
    expect(monthsBetween("2023-09", "2026-12")).toBe(39);
  });
});

describe("auditLibrary", () => {
  it("accepts a library where every document has an owner, approval, a recent review and a place in the hierarchy", () => {
    expect(auditLibrary(sound, TODAY)).toEqual([]);
  });
  it("flags a document with no owner and one that was never approved", () => {
    expect(auditLibrary(change("PRO-01", { owner: " " }), TODAY)).toEqual([{ id: "PRO-01", issue: "no-owner" }]);
    expect(auditLibrary(change("STD-01", { approvedBy: undefined }), TODAY)).toEqual([{ id: "STD-01", issue: "not-approved" }]);
  });
  it("requires a policy to be approved at executive level, but not a procedure", () => {
    expect(auditLibrary(change("POL-01", { approvedBy: "team-lead" }), TODAY)).toEqual([{ id: "POL-01", issue: "policy-approved-too-low" }]);
    expect(auditLibrary(change("PRO-01", { approvedBy: "team-lead" }), TODAY)).toEqual([]);
  });
  it("flags a review older than the limit, and accepts one exactly on it", () => {
    expect(auditLibrary(change("STD-01", { lastReviewed: "2025-11" }), TODAY)).toEqual([{ id: "STD-01", issue: "review-overdue" }]);
    expect(auditLibrary(change("STD-01", { lastReviewed: "2025-12" }), TODAY)).toEqual([]);
    expect(auditLibrary(change("STD-01", { lastReviewed: "2025-12" }), TODAY, 6)).toEqual([
      { id: "STD-01", issue: "review-overdue" },
      { id: "GDL-01", issue: "review-overdue" },
    ]);
  });
  it("flags a standard or procedure that supports nothing, or something that does not exist", () => {
    expect(auditLibrary(change("STD-01", { supports: undefined }), TODAY)).toEqual([{ id: "STD-01", issue: "orphan" }]);
    expect(auditLibrary(change("PRO-01", { supports: "STD-99" }), TODAY)).toEqual([{ id: "PRO-01", issue: "orphan" }]);
  });
  it("lets a guideline stand alone", () => {
    expect(auditLibrary(change("GDL-01", { supports: undefined }), TODAY)).toEqual([]);
  });
  it("flags a document that hangs from the wrong level", () => {
    expect(auditLibrary(change("PRO-01", { supports: "GDL-01" }), TODAY)).toEqual([{ id: "PRO-01", issue: "wrong-parent" }]);
    expect(auditLibrary(change("STD-01", { supports: "PRO-01" }), TODAY)).toEqual([{ id: "STD-01", issue: "wrong-parent" }]);
  });
  it("flags optional wording in a policy or standard, and mandatory wording in a guideline", () => {
    expect(auditLibrary(change("STD-01", { mandatory: false }), TODAY)).toEqual([{ id: "STD-01", issue: "optional-rule" }]);
    expect(auditLibrary(change("GDL-01", { mandatory: true }), TODAY)).toEqual([{ id: "GDL-01", issue: "mandatory-guideline" }]);
  });
  it("reports every problem a document has", () => {
    const bad = change("STD-01", { owner: undefined, lastReviewed: "2022-01", mandatory: false });
    expect(auditLibrary(bad, TODAY).map((f) => f.issue)).toEqual(["no-owner", "review-overdue", "optional-rule"]);
  });
});
