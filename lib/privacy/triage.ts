/**
 * Triage of privacy requests for the Day 48 exercise. Pure functions.
 * The rules follow the GDPR articles the lesson cites: a processor passes requests to the controller (Art. 28),
 * identity is confirmed where there is reasonable doubt (Art. 12(6)), inaccurate data is corrected (Art. 16),
 * data is erased unless a legal obligation or legal claim requires it to be kept (Art. 17), contested data is
 * restricted to storage (Art. 18), an objection to direct marketing must be honoured (Art. 21), and the
 * response is due within one month (Art. 12(3)). It is a teaching model, not legal advice.
 */
export type RequestType = "erase" | "correct" | "restrict" | "object-marketing" | "withdraw-consent";
export type Role = "controller" | "processor";
/** Why some of the data cannot be deleted: a law requires it to be kept, or it is under a legal hold. */
export type MustKeep = "none" | "legal-obligation" | "legal-hold";

export interface PrivacyRequest {
  type: RequestType;
  /** The organization's role for the data in question. */
  role: Role;
  identityConfirmed: boolean;
  mustKeep: MustKeep;
}

export type Action = "confirm-identity" | "pass-to-controller" | "erase" | "correct" | "restrict" | "stop-processing" | "refuse-in-part";

export type Reason =
  | "processor-acts-for-controller"
  | "identity-in-doubt"
  | "kept-by-law"
  | "kept-for-legal-claims"
  | "no-reason-to-keep"
  | "consent-withdrawn-nothing-else"
  | "inaccurate-data"
  | "accuracy-contested"
  | "marketing-objection-absolute";

export interface Decision {
  action: Action;
  reason: Reason;
  /** True when anyone the data was shared with must be told about the change (Art. 19). */
  notifyRecipients: boolean;
}

export function triage(r: PrivacyRequest): Decision {
  // The role comes first: a processor does not decide requests about the controller's data.
  if (r.role === "processor") return { action: "pass-to-controller", reason: "processor-acts-for-controller", notifyRecipients: false };
  // Acting on a request from the wrong person would itself be a breach.
  if (!r.identityConfirmed) return { action: "confirm-identity", reason: "identity-in-doubt", notifyRecipients: false };

  switch (r.type) {
    case "correct":
      return { action: "correct", reason: "inaccurate-data", notifyRecipients: true };
    case "restrict":
      return { action: "restrict", reason: "accuracy-contested", notifyRecipients: true };
    case "object-marketing":
      return { action: "stop-processing", reason: "marketing-objection-absolute", notifyRecipients: false };
    case "erase":
    case "withdraw-consent":
      if (r.mustKeep === "legal-hold") return { action: "refuse-in-part", reason: "kept-for-legal-claims", notifyRecipients: false };
      if (r.mustKeep === "legal-obligation") return { action: "refuse-in-part", reason: "kept-by-law", notifyRecipients: false };
      return { action: "erase", reason: r.type === "withdraw-consent" ? "consent-withdrawn-nothing-else" : "no-reason-to-keep", notifyRecipients: true };
  }
}

/** The response is due within one month of receipt; `extended` adds the two further months allowed for complex requests. */
export function responseDue(receivedIso: string, extended = false): string {
  const [y, m, d] = receivedIso.split("-").map(Number);
  const months = extended ? 3 : 1;
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  // A month from the 31st lands on the last day of a shorter month.
  target.setUTCDate(Math.min(d, lastDay));
  return target.toISOString().slice(0, 10);
}
