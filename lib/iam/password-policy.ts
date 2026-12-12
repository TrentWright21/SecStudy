/**
 * Password policy audit for the Day 39 lab. Pure function.
 * Each rule is a verifier requirement from NIST SP 800-63B-4 section 3.1.1.2.
 */
export interface PasswordPolicy {
  minLength: number;
  /** True when passwords are only ever used together with a second factor. */
  usedOnlyWithMfa: boolean;
  maxLength: number;
  /** Requires mixtures of character types (upper case, digit, symbol). */
  compositionRules: boolean;
  /** Days between forced routine changes; null means no periodic change. */
  expiryDays: number | null;
  /** New passwords are compared with a list of commonly used, expected or compromised passwords. */
  blocklistCheck: boolean;
  /** Password managers, autofill and paste are permitted on the password field. */
  allowPasswordManagers: boolean;
  /** A hint is available to someone who has not signed in. */
  hintsAtSignIn: boolean;
  /** A change is forced when there is evidence the password has been compromised. */
  forceChangeOnCompromise: boolean;
}

export type PolicyFinding =
  | "too-short"
  | "max-too-low"
  | "composition-rules"
  | "periodic-expiry"
  | "no-blocklist"
  | "blocks-password-managers"
  | "hints"
  | "no-change-on-compromise";

export const MIN_LENGTH_SINGLE_FACTOR = 15;
export const MIN_LENGTH_WITH_MFA = 8;
export const MAX_LENGTH_TO_PERMIT = 64;

export function requiredMinLength(usedOnlyWithMfa: boolean): number {
  return usedOnlyWithMfa ? MIN_LENGTH_WITH_MFA : MIN_LENGTH_SINGLE_FACTOR;
}

export function auditPasswordPolicy(p: PasswordPolicy): PolicyFinding[] {
  if (!(p.minLength > 0) || !(p.maxLength >= p.minLength)) throw new RangeError("lengths must be positive and maxLength must not be below minLength");
  const out: PolicyFinding[] = [];
  if (p.minLength < requiredMinLength(p.usedOnlyWithMfa)) out.push("too-short");
  if (p.maxLength < MAX_LENGTH_TO_PERMIT) out.push("max-too-low");
  if (p.compositionRules) out.push("composition-rules");
  if (p.expiryDays !== null) out.push("periodic-expiry");
  if (!p.blocklistCheck) out.push("no-blocklist");
  if (!p.allowPasswordManagers) out.push("blocks-password-managers");
  if (p.hintsAtSignIn) out.push("hints");
  if (!p.forceChangeOnCompromise) out.push("no-change-on-compromise");
  return out;
}
