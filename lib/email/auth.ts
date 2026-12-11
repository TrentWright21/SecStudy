/**
 * Simplified SPF / DKIM / DMARC evaluation for the Day 34 tracer.
 *
 * Follows the logic of RFC 7208 (SPF checks the MAIL FROM domain against the
 * hosts that domain authorizes), RFC 6376 (a valid DKIM signature names a
 * signing domain in d=) and RFC 9989 (DMARC passes when at least one of
 * them passes AND aligns with the domain in the visible From header).
 *
 * Simplifications, on purpose: the organizational domain is taken as the last
 * two labels (enough for the .example domains used here), alignment is always
 * relaxed, and receivers always apply the published policy. Real receivers
 * may choose not to.
 */
export type AuthResult = "pass" | "fail" | "none";
export type DmarcPolicy = "none" | "quarantine" | "reject";
export type Disposition = "deliver" | "quarantine" | "reject";

export interface EmailMessage {
  /** Domain in the From header the reader sees. */
  headerFrom: string;
  /** Domain in the envelope sender (MAIL FROM / Return-Path). */
  mailFrom: string;
  sendingIp: string;
  dkim: { d: string; valid: boolean } | null;
}

export interface DnsRecords {
  /** SPF: domain -> IP addresses it authorizes to send. */
  spf: Record<string, string[]>;
  /** DMARC: organizational domain -> published policy. */
  dmarc: Record<string, DmarcPolicy>;
}

export interface EmailVerdict {
  spf: AuthResult;
  spfAligned: boolean;
  dkim: AuthResult;
  dkimAligned: boolean;
  dmarc: AuthResult;
  policy: DmarcPolicy | null;
  disposition: Disposition;
}

export function orgDomain(domain: string): string {
  return domain.toLowerCase().split(".").slice(-2).join(".");
}

export function aligned(a: string, b: string): boolean {
  return orgDomain(a) === orgDomain(b);
}

export function evaluateEmail(msg: EmailMessage, dns: DnsRecords): EmailVerdict {
  const spfRecord = dns.spf[msg.mailFrom.toLowerCase()];
  const spf: AuthResult = !spfRecord ? "none" : spfRecord.includes(msg.sendingIp) ? "pass" : "fail";
  const spfAligned = aligned(msg.mailFrom, msg.headerFrom);

  const dkim: AuthResult = !msg.dkim ? "none" : msg.dkim.valid ? "pass" : "fail";
  const dkimAligned = msg.dkim ? aligned(msg.dkim.d, msg.headerFrom) : false;

  const policy = dns.dmarc[orgDomain(msg.headerFrom)] ?? null;
  if (policy === null) {
    return { spf, spfAligned, dkim, dkimAligned, dmarc: "none", policy, disposition: "deliver" };
  }
  const pass = (spf === "pass" && spfAligned) || (dkim === "pass" && dkimAligned);
  const disposition: Disposition = pass || policy === "none" ? "deliver" : policy;
  return { spf, spfAligned, dkim, dkimAligned, dmarc: pass ? "pass" : "fail", policy, disposition };
}
