/**
 * Account review rules for the Day 38 lab. Pure function.
 * The rules follow the conditions in NIST SP 800-53 AC-2(3) for disabling accounts
 * (expired, no longer associated with a user, inactive), plus one for emergency accounts.
 */
export type AccountType = "user" | "privileged" | "service" | "third-party" | "emergency";

export interface Account {
  name: string;
  type: AccountType;
  /**
   * Who stands behind the account now. A person's account has a holder who is current or has left;
   * a third-party account depends on a contract; service and emergency accounts need a named owner.
   */
  holder: "current" | "left" | "contract-ended" | "no-owner";
  /** Days since the last sign-in; null means it has never been used. */
  lastSignInDays: number | null;
  enabled: boolean;
}

export type ReviewReason = "holder-left" | "contract-ended" | "no-owner" | "inactive" | "emergency-used";

export const EMERGENCY_USE_WINDOW_DAYS = 30;

export function reviewAccount(a: Account, maxInactiveDays = 90): ReviewReason[] {
  if (!(maxInactiveDays > 0)) throw new RangeError("maxInactiveDays must be positive");
  if (!a.enabled) return [];
  const reasons: ReviewReason[] = [];
  if (a.holder === "left") reasons.push("holder-left");
  if (a.holder === "contract-ended") reasons.push("contract-ended");
  if (a.holder === "no-owner") reasons.push("no-owner");
  if (a.type === "emergency") {
    // Emergency accounts are meant to sit unused; any recent use has to be explained.
    if (a.lastSignInDays !== null && a.lastSignInDays <= EMERGENCY_USE_WINDOW_DAYS) reasons.push("emergency-used");
  } else if (a.lastSignInDays === null || a.lastSignInDays > maxInactiveDays) {
    reasons.push("inactive");
  }
  return reasons;
}
