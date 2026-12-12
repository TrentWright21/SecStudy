import { describe, expect, it } from "vitest";
import { compareToRequired, decide, permissionsOf, sodConflicts, type RbacModel } from "@/lib/iam/rbac";

const model: RbacModel = {
  roles: {
    clerk: ["invoice.view", "invoice.create"],
    manager: ["invoice.view", "payment.approve"],
    auditor: ["invoice.view", "audit.view"],
  },
  assignments: { dana: ["clerk"], sven: ["manager"], cover: ["clerk", "manager"], ghost: ["retired-role"] },
};
const PAIRS = [["invoice.create", "payment.approve"]] as const;

describe("decide", () => {
  it("allows a permission granted by one of the user's roles and names the role", () => {
    expect(decide(model, "dana", "invoice.create")).toEqual({ allowed: true, via: ["clerk"] });
    expect(decide(model, "cover", "invoice.view").via).toEqual(["clerk", "manager"]);
  });
  it("denies by default: ungranted permission, unknown user, unknown role", () => {
    expect(decide(model, "dana", "payment.approve")).toEqual({ allowed: false, via: [] });
    expect(decide(model, "nobody", "invoice.view").allowed).toBe(false);
    expect(decide(model, "ghost", "invoice.view").allowed).toBe(false);
  });
});

describe("permissionsOf", () => {
  it("returns the union of all roles without duplicates", () => {
    expect(permissionsOf(model, "cover")).toEqual(["invoice.create", "invoice.view", "payment.approve"]);
    expect(permissionsOf(model, "nobody")).toEqual([]);
  });
});

describe("sodConflicts", () => {
  it("finds a conflict created by holding two clean roles together", () => {
    expect(sodConflicts(model, PAIRS)).toEqual([{ user: "cover", pair: PAIRS[0] }]);
  });
  it("finds a conflict inside a single over-granted role", () => {
    const bad: RbacModel = { roles: { clerk: ["invoice.create", "payment.approve"] }, assignments: { dana: ["clerk"] } };
    expect(sodConflicts(bad, PAIRS).map((c) => c.user)).toEqual(["dana"]);
  });
  it("reports nothing when no user holds both halves", () => {
    const withoutCover = Object.fromEntries(Object.entries(model.assignments).filter(([user]) => user !== "cover"));
    expect(sodConflicts({ ...model, assignments: withoutCover }, PAIRS)).toEqual([]);
  });
});

describe("compareToRequired", () => {
  it("separates missing grants from excess grants", () => {
    const required = { clerk: ["invoice.view", "invoice.create"], manager: ["invoice.view", "payment.approve"], auditor: ["invoice.view", "audit.view"] };
    expect(compareToRequired(model.roles, required)).toEqual({ missing: [], excess: [] });
    const drifted = { ...model.roles, clerk: ["invoice.view", "payment.approve"] };
    expect(compareToRequired(drifted, required)).toEqual({
      missing: [{ role: "clerk", permission: "invoice.create" }],
      excess: [{ role: "clerk", permission: "payment.approve" }],
    });
  });
  it("treats a role with no configuration as missing everything it needs", () => {
    expect(compareToRequired({}, { auditor: ["audit.view"] }).missing).toEqual([{ role: "auditor", permission: "audit.view" }]);
  });
});
