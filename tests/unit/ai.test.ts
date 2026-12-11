import { describe, expect, it } from "vitest";
import { publicStatus, readAiConfig } from "@/lib/ai/config";
import { MemoryDailyLimiter } from "@/lib/ai/rate-limit";
import { TutorRequestSchema, MAX_MESSAGE_CHARS } from "@/lib/ai/request";

const good = { AI_ENABLED: "true", AI_PROVIDER: "anthropic", AI_MODEL: "some-model", ANTHROPIC_API_KEY: "sk-test-not-real", NODE_ENV: "development" } as NodeJS.ProcessEnv;

describe("AI config fails closed", () => {
  it("is disabled by default", () => {
    expect(readAiConfig({ NODE_ENV: "development" } as NodeJS.ProcessEnv).enabled).toBe(false);
  });
  it("is enabled locally only when fully configured", () => {
    expect(readAiConfig(good).enabled).toBe(true);
    expect(readAiConfig({ ...good, AI_MODEL: "" }).enabled).toBe(false);
    expect(readAiConfig({ ...good, ANTHROPIC_API_KEY: "" }).enabled).toBe(false);
    expect(readAiConfig({ ...good, AI_PROVIDER: "other" }).enabled).toBe(false);
    expect(readAiConfig({ ...good, AI_PROVIDER: "openai-compatible", OPENAI_API_KEY: "x" }).enabled).toBe(false);
  });
  it("is disabled in production and on Vercel until auth exists", () => {
    expect(readAiConfig({ ...good, NODE_ENV: "production" }).enabled).toBe(false);
    expect(readAiConfig({ ...good, VERCEL: "1" }).enabled).toBe(false);
  });
  it("public status never contains the key", () => {
    const st = publicStatus(readAiConfig(good));
    expect(JSON.stringify(st)).not.toContain("sk-test-not-real");
  });
});

describe("tutor request validation", () => {
  it("accepts a minimal request", () => {
    expect(TutorRequestSchema.safeParse({ mode: "teach", message: "What is AAA?" }).success).toBe(true);
  });
  it("rejects unknown fields, bad ids and oversized input", () => {
    expect(TutorRequestSchema.safeParse({ mode: "teach", message: "hi", apiKey: "x" }).success).toBe(false);
    expect(TutorRequestSchema.safeParse({ mode: "teach", message: "hi", lessonId: "../etc" }).success).toBe(false);
    expect(TutorRequestSchema.safeParse({ mode: "teach", message: "x".repeat(MAX_MESSAGE_CHARS + 1) }).success).toBe(false);
    expect(TutorRequestSchema.safeParse({ mode: "hack", message: "hi" }).success).toBe(false);
    expect(TutorRequestSchema.safeParse({ mode: "teach", message: "   " }).success).toBe(false);
  });
});

describe("daily rate limiter", () => {
  it("allows up to the limit per key per day", () => {
    const l = new MemoryDailyLimiter();
    const d = new Date("2027-01-01T12:00:00Z");
    expect(l.check("u", 2, d).allowed).toBe(true);
    expect(l.check("u", 2, d).allowed).toBe(true);
    expect(l.check("u", 2, d).allowed).toBe(false);
    expect(l.check("v", 2, d).allowed).toBe(true);
    expect(l.check("u", 2, new Date("2027-01-02T12:00:00Z")).allowed).toBe(true);
  });
});
