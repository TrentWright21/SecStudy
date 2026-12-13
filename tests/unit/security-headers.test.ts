import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, securityHeaders } from "../../lib/security/headers";

const directive = (dev: boolean, name: string) => contentSecurityPolicy(dev).find((d) => d.startsWith(name + " "));

describe("the content security policy", () => {
  it("loads scripts, styles, fonts and data from the app's own address only", () => {
    expect(directive(false, "default-src")).toBe("default-src 'self'");
    expect(directive(false, "script-src")).toBe("script-src 'self' 'unsafe-inline'");
    expect(directive(false, "connect-src")).toBe("connect-src 'self'");
    for (const d of contentSecurityPolicy(false)) expect(d).not.toMatch(/https?:|\*/);
  });

  it("allows eval and a websocket in development only", () => {
    expect(directive(true, "script-src")).toContain("'unsafe-eval'");
    expect(directive(true, "connect-src")).toContain("ws:");
    expect(contentSecurityPolicy(false).join("; ")).not.toMatch(/unsafe-eval|ws:/);
  });

  it("forbids plugins, framing, and a base address or form target on another site", () => {
    const policy = contentSecurityPolicy(false);
    for (const d of ["object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'"]) expect(policy).toContain(d);
  });
});

describe("the response headers", () => {
  it("names each header once, with a value that fits on one line", () => {
    const headers = securityHeaders(false);
    expect(new Set(headers.map((h) => h.key)).size).toBe(headers.length);
    for (const h of headers) expect(h.value).not.toMatch(/[\r\n]/);
    expect(headers.map((h) => h.key)).toEqual([
      "Content-Security-Policy",
      "X-Content-Type-Options",
      "Referrer-Policy",
      "X-Frame-Options",
      "Permissions-Policy",
      "Cross-Origin-Opener-Policy",
      "Cross-Origin-Resource-Policy",
    ]);
  });

  it("carries the whole policy in one header", () => {
    const csp = securityHeaders(false).find((h) => h.key === "Content-Security-Policy")!.value;
    expect(csp.split("; ")).toEqual(contentSecurityPolicy(false));
  });
});
