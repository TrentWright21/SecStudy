import { describe, expect, it } from "vitest";
import { responseDue, triage, type PrivacyRequest, type RequestType } from "@/lib/privacy/triage";

const base: PrivacyRequest = { type: "erase", role: "controller", identityConfirmed: true, mustKeep: "none" };
const TYPES: RequestType[] = ["erase", "correct", "restrict", "object-marketing", "withdraw-consent"];

describe("privacy request triage", () => {
  it("passes every kind of request to the controller when acting as a processor", () => {
    for (const type of TYPES) {
      for (const identityConfirmed of [true, false]) {
        expect(triage({ ...base, type, role: "processor", identityConfirmed })).toMatchObject({ action: "pass-to-controller", reason: "processor-acts-for-controller" });
      }
    }
  });
  it("confirms identity before acting on any request as a controller", () => {
    for (const type of TYPES) expect(triage({ ...base, type, identityConfirmed: false }).action).toBe("confirm-identity");
  });
  it("erases when nothing requires the data to be kept, and tells the recipients", () => {
    expect(triage(base)).toEqual({ action: "erase", reason: "no-reason-to-keep", notifyRecipients: true });
  });
  it("erases after consent is withdrawn when consent was the only basis", () => {
    expect(triage({ ...base, type: "withdraw-consent" })).toEqual({ action: "erase", reason: "consent-withdrawn-nothing-else", notifyRecipients: true });
  });
  it("keeps what a law requires and refuses that part of an erasure request", () => {
    expect(triage({ ...base, mustKeep: "legal-obligation" })).toMatchObject({ action: "refuse-in-part", reason: "kept-by-law" });
    expect(triage({ ...base, type: "withdraw-consent", mustKeep: "legal-obligation" }).action).toBe("refuse-in-part");
  });
  it("lets a legal hold override an erasure request", () => {
    expect(triage({ ...base, mustKeep: "legal-hold" })).toMatchObject({ action: "refuse-in-part", reason: "kept-for-legal-claims" });
  });
  it("corrects inaccurate data and restricts contested data, telling recipients in both cases", () => {
    expect(triage({ ...base, type: "correct" })).toEqual({ action: "correct", reason: "inaccurate-data", notifyRecipients: true });
    expect(triage({ ...base, type: "restrict" })).toEqual({ action: "restrict", reason: "accuracy-contested", notifyRecipients: true });
  });
  it("always stops direct marketing on objection, whatever must be kept", () => {
    for (const mustKeep of ["none", "legal-obligation", "legal-hold"] as const) {
      expect(triage({ ...base, type: "object-marketing", mustKeep })).toMatchObject({ action: "stop-processing", reason: "marketing-objection-absolute" });
    }
  });
  it("does not let a duty to keep records block a correction", () => {
    expect(triage({ ...base, type: "correct", mustKeep: "legal-obligation" }).action).toBe("correct");
  });
});

describe("response deadline", () => {
  it("is one month from receipt", () => {
    expect(responseDue("2026-12-03")).toBe("2027-01-03");
    expect(responseDue("2026-06-15")).toBe("2026-07-15");
  });
  it("lands on the last day of a shorter month", () => {
    expect(responseDue("2027-01-31")).toBe("2027-02-28");
    expect(responseDue("2028-01-31")).toBe("2028-02-29");
    expect(responseDue("2026-08-31")).toBe("2026-09-30");
  });
  it("adds two further months when extended", () => {
    expect(responseDue("2026-12-03", true)).toBe("2027-03-03");
    expect(responseDue("2026-11-30", true)).toBe("2027-02-28");
  });
});
