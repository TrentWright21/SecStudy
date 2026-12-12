import { describe, expect, it } from "vitest";
import { reviewAccount, type Account } from "@/lib/iam/account-review";

const base: Account = { name: "a.ferrari", type: "user", holder: "current", lastSignInDays: 1, enabled: true };

describe("account review rules", () => {
  it("passes a current, active account and ignores accounts that are already disabled", () => {
    expect(reviewAccount(base)).toEqual([]);
    expect(reviewAccount({ ...base, holder: "left", enabled: false })).toEqual([]);
  });

  it("flags a leaver's account even when it is in active use", () => {
    expect(reviewAccount({ ...base, holder: "left", lastSignInDays: 2 })).toEqual(["holder-left"]);
  });

  it("flags inactivity past the limit and accounts never used", () => {
    expect(reviewAccount({ ...base, lastSignInDays: 90 })).toEqual([]);
    expect(reviewAccount({ ...base, lastSignInDays: 91 })).toEqual(["inactive"]);
    expect(reviewAccount({ ...base, lastSignInDays: null })).toEqual(["inactive"]);
    expect(reviewAccount({ ...base, lastSignInDays: 40 }, 30)).toEqual(["inactive"]);
  });

  it("flags third-party accounts after the contract ends and service accounts with no owner", () => {
    expect(reviewAccount({ ...base, type: "third-party", holder: "contract-ended", lastSignInDays: 400 })).toEqual(["contract-ended", "inactive"]);
    expect(reviewAccount({ ...base, type: "service", holder: "no-owner", lastSignInDays: 12 })).toEqual(["no-owner"]);
  });

  it("expects emergency accounts to be idle and flags recent use instead", () => {
    const breakglass: Account = { name: "breakglass-01", type: "emergency", holder: "current", lastSignInDays: 700, enabled: true };
    expect(reviewAccount(breakglass)).toEqual([]);
    expect(reviewAccount({ ...breakglass, lastSignInDays: null })).toEqual([]);
    expect(reviewAccount({ ...breakglass, lastSignInDays: 6 })).toEqual(["emergency-used"]);
  });

  it("rejects a non-positive inactivity limit", () => {
    expect(() => reviewAccount(base, 0)).toThrow(RangeError);
  });
});
