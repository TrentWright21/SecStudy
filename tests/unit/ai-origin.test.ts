import { afterEach, describe, expect, it, vi } from "vitest";
import { callerProblem, hostName } from "@/lib/ai/origin";

const headers = (h: Record<string, string>) => new Headers(h);
const own = { host: "localhost:3000", "content-type": "application/json" };

describe("who may call the tutor endpoint", () => {
  it("reads the host name with or without a port, for names and for both kinds of address", () => {
    expect(hostName("localhost:3000")).toBe("localhost");
    expect(hostName("LOCALHOST")).toBe("localhost");
    expect(hostName("127.0.0.1:3000")).toBe("127.0.0.1");
    expect(hostName("[::1]:3000")).toBe("[::1]");
    expect(hostName("study.example:3000")).toBe("study.example");
  });

  it("accepts this app's own page on this computer", () => {
    expect(callerProblem(headers({ ...own, origin: "http://localhost:3000", "sec-fetch-site": "same-origin" }))).toBeNull();
    expect(callerProblem(headers({ host: "127.0.0.1:3000", "content-type": "application/json; charset=utf-8", origin: "http://127.0.0.1:3000" }))).toBeNull();
    expect(callerProblem(headers({ host: "[::1]:3000", "content-type": "application/json" }))).toBeNull();
  });

  it("accepts a local program that sends no browser headers", () => {
    expect(callerProblem(headers(own))).toBeNull();
  });

  it("refuses an address that is not this computer, which is what a rebinding page or another device on the network uses", () => {
    for (const host of ["study.example:3000", "192.168.1.20:3000", "localhost.study.example", ""]) {
      expect(callerProblem(headers({ host, "content-type": "application/json", origin: `http://${host}` }))?.status).toBe(403);
    }
    expect(callerProblem(new Headers({ "content-type": "application/json" }))?.status).toBe(403);
  });

  it("refuses a body not declared as JSON, which is the only kind another site can post without asking", () => {
    for (const type of ["text/plain", "application/x-www-form-urlencoded", "multipart/form-data; boundary=x", ""]) {
      expect(callerProblem(headers({ host: "localhost:3000", "content-type": type }))?.status).toBe(415);
    }
    expect(callerProblem(headers({ host: "localhost:3000" }))?.status).toBe(415);
  });

  it("refuses a request a browser says came from another site", () => {
    expect(callerProblem(headers({ ...own, origin: "https://other.example" }))?.status).toBe(403);
    expect(callerProblem(headers({ ...own, origin: "http://localhost:4000" }))?.status).toBe(403);
    expect(callerProblem(headers({ ...own, origin: "null" }))?.status).toBe(403);
    expect(callerProblem(headers({ ...own, origin: "http://localhost:3000", "sec-fetch-site": "cross-site" }))?.status).toBe(403);
    expect(callerProblem(headers({ ...own, "sec-fetch-site": "same-site" }))?.status).toBe(403);
  });
});

describe("the tutor endpoint itself", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  const post = async (h: Record<string, string>, body: unknown = { mode: "teach", message: "What is a hash?" }) => {
    const { POST } = await import("@/app/api/tutor/route");
    return POST(new Request("http://localhost:3000/api/tutor", { method: "POST", headers: h, body: typeof body === "string" ? body : JSON.stringify(body) }));
  };
  const enable = () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("AI_ENABLED", "true");
    vi.stubEnv("AI_PROVIDER", "openai-compatible");
    vi.stubEnv("AI_MODEL", "test-model");
    vi.stubEnv("AI_BASE_URL", "http://127.0.0.1:9/v1");
    vi.stubEnv("OPENAI_API_KEY", "not-a-real-key");
  };

  it("says it is off, and nothing else, when AI is not enabled", async () => {
    vi.stubEnv("AI_ENABLED", "false");
    const res = await post({ host: "localhost:3000", "content-type": "application/json" });
    expect(res.status).toBe(503);
  });

  it("refuses another site, a rebinding name and a non-JSON post before it reads the body", async () => {
    enable();
    expect((await post({ host: "localhost:3000", "content-type": "application/json", origin: "https://other.example" })).status).toBe(403);
    expect((await post({ host: "study.example:3000", "content-type": "application/json" })).status).toBe(403);
    expect((await post({ host: "localhost:3000", "content-type": "text/plain" })).status).toBe(415);
  });

  it("goes on to validate a request from its own page", async () => {
    enable();
    const res = await post({ host: "localhost:3000", "content-type": "application/json", origin: "http://localhost:3000", "sec-fetch-site": "same-origin" }, { mode: "teach", message: "x", surprise: true });
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: "Invalid request." });
  });

  it("stops reading a body that is too large, even when no length was declared", async () => {
    enable();
    const { POST } = await import("@/app/api/tutor/route");
    let sent = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(c) {
        sent += 1;
        if (sent > 200) c.close();
        else c.enqueue(new TextEncoder().encode("x".repeat(4096)));
      },
    });
    const res = await POST(new Request("http://localhost:3000/api/tutor", { method: "POST", headers: { host: "localhost:3000", "content-type": "application/json" }, body, duplex: "half" } as RequestInit));
    expect(res.status).toBe(413);
    // 64 KB is sixteen chunks; the route gave up soon after instead of reading all 200.
    expect(sent).toBeLessThan(20);
  });

  it("refuses a request marked as made during an exam", async () => {
    enable();
    const res = await post({ host: "localhost:3000", "content-type": "application/json" }, { mode: "teach", message: "What is a hash?", examMode: true });
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ error: expect.stringMatching(/mock exam is in progress/) });
  });
});
