import { describe, expect, it } from "vitest";
import { aligned, evaluateEmail, orgDomain, type DnsRecords } from "@/lib/email/auth";

const dns: DnsRecords = {
  spf: { "lakeside.example": ["192.0.2.10"], "mailer.example": ["198.51.100.20"], "evil.example": ["203.0.113.99"] },
  dmarc: { "lakeside.example": "reject", "copperline.example": "none" },
};

describe("email authentication", () => {
  it("finds organizational domains and relaxed alignment", () => {
    expect(orgDomain("mail.Lakeside.example")).toBe("lakeside.example");
    expect(aligned("news.lakeside.example", "lakeside.example")).toBe(true);
    expect(aligned("evil.example", "lakeside.example")).toBe(false);
  });

  it("passes DMARC when aligned SPF and DKIM both pass", () => {
    const v = evaluateEmail({ headerFrom: "lakeside.example", mailFrom: "lakeside.example", sendingIp: "192.0.2.10", dkim: { d: "lakeside.example", valid: true } }, dns);
    expect(v).toMatchObject({ spf: "pass", spfAligned: true, dkim: "pass", dkimAligned: true, dmarc: "pass", disposition: "deliver" });
  });

  it("passes DMARC on aligned DKIM alone when SPF passes for a different domain", () => {
    const v = evaluateEmail({ headerFrom: "lakeside.example", mailFrom: "mailer.example", sendingIp: "198.51.100.20", dkim: { d: "lakeside.example", valid: true } }, dns);
    expect(v).toMatchObject({ spf: "pass", spfAligned: false, dkimAligned: true, dmarc: "pass", disposition: "deliver" });
  });

  it("fails a spoofed From even though the attacker's own SPF and DKIM pass", () => {
    const v = evaluateEmail({ headerFrom: "lakeside.example", mailFrom: "evil.example", sendingIp: "203.0.113.99", dkim: { d: "evil.example", valid: true } }, dns);
    expect(v).toMatchObject({ spf: "pass", spfAligned: false, dkim: "pass", dkimAligned: false, dmarc: "fail", policy: "reject", disposition: "reject" });
  });

  it("survives forwarding through DKIM when SPF fails", () => {
    const v = evaluateEmail({ headerFrom: "lakeside.example", mailFrom: "lakeside.example", sendingIp: "203.0.113.50", dkim: { d: "lakeside.example", valid: true } }, dns);
    expect(v).toMatchObject({ spf: "fail", dkim: "pass", dmarc: "pass", disposition: "deliver" });
  });

  it("delivers failing mail when the policy is none, and when no policy exists", () => {
    const monitored = evaluateEmail({ headerFrom: "copperline.example", mailFrom: "evil.example", sendingIp: "203.0.113.99", dkim: null }, dns);
    expect(monitored).toMatchObject({ dkim: "none", dmarc: "fail", policy: "none", disposition: "deliver" });
    const noRecord = evaluateEmail({ headerFrom: "unknown.example", mailFrom: "unknown.example", sendingIp: "203.0.113.1", dkim: null }, dns);
    expect(noRecord).toMatchObject({ spf: "none", dmarc: "none", policy: null, disposition: "deliver" });
  });

  it("treats a broken DKIM signature as a failure", () => {
    const v = evaluateEmail({ headerFrom: "lakeside.example", mailFrom: "lakeside.example", sendingIp: "203.0.113.50", dkim: { d: "lakeside.example", valid: false } }, dns);
    expect(v).toMatchObject({ spf: "fail", dkim: "fail", dmarc: "fail", disposition: "reject" });
  });
});
