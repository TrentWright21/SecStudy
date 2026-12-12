import { describe, expect, it } from "vitest";
import { auditPasswordPolicy, requiredMinLength, type PasswordPolicy } from "@/lib/iam/password-policy";

const good: PasswordPolicy = {
  minLength: 15,
  usedOnlyWithMfa: false,
  maxLength: 64,
  compositionRules: false,
  expiryDays: null,
  blocklistCheck: true,
  allowPasswordManagers: true,
  hintsAtSignIn: false,
  forceChangeOnCompromise: true,
};

describe("auditPasswordPolicy", () => {
  it("passes a policy that follows SP 800-63B-4", () => {
    expect(auditPasswordPolicy(good)).toEqual([]);
  });
  it("requires 15 characters for single-factor use and 8 when the password is only used with MFA", () => {
    expect(requiredMinLength(false)).toBe(15);
    expect(requiredMinLength(true)).toBe(8);
    expect(auditPasswordPolicy({ ...good, minLength: 12 })).toEqual(["too-short"]);
    expect(auditPasswordPolicy({ ...good, minLength: 12, usedOnlyWithMfa: true })).toEqual([]);
    expect(auditPasswordPolicy({ ...good, minLength: 7, usedOnlyWithMfa: true })).toEqual(["too-short"]);
  });
  it("flags each legacy setting on its own", () => {
    expect(auditPasswordPolicy({ ...good, maxLength: 20 })).toEqual(["max-too-low"]);
    expect(auditPasswordPolicy({ ...good, compositionRules: true })).toEqual(["composition-rules"]);
    expect(auditPasswordPolicy({ ...good, expiryDays: 60 })).toEqual(["periodic-expiry"]);
    expect(auditPasswordPolicy({ ...good, blocklistCheck: false })).toEqual(["no-blocklist"]);
    expect(auditPasswordPolicy({ ...good, allowPasswordManagers: false })).toEqual(["blocks-password-managers"]);
    expect(auditPasswordPolicy({ ...good, hintsAtSignIn: true })).toEqual(["hints"]);
    expect(auditPasswordPolicy({ ...good, forceChangeOnCompromise: false })).toEqual(["no-change-on-compromise"]);
  });
  it("reports every problem in a legacy policy", () => {
    const legacy: PasswordPolicy = { minLength: 8, usedOnlyWithMfa: false, maxLength: 16, compositionRules: true, expiryDays: 60, blocklistCheck: false, allowPasswordManagers: false, hintsAtSignIn: true, forceChangeOnCompromise: true };
    expect(auditPasswordPolicy(legacy)).toHaveLength(7);
  });
  it("rejects impossible lengths", () => {
    expect(() => auditPasswordPolicy({ ...good, minLength: 0 })).toThrow(RangeError);
    expect(() => auditPasswordPolicy({ ...good, minLength: 20, maxLength: 10 })).toThrow(RangeError);
  });
});
