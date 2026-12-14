import { describe, expect, it } from "vitest";
import { publicStatus, readAiConfig } from "@/lib/ai/config";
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

describe("configurable limits", () => {
  it("uses the defaults when nothing is set", () => {
    const c = readAiConfig(good);
    expect(c.maxRequestsPerDay).toBe(100);
    expect(c.maxOutputTokens).toBe(1200);
  });
  it("reads whole numbers within bounds and falls back on anything else", () => {
    expect(readAiConfig({ ...good, AI_MAX_REQUESTS_PER_DAY: "25", AI_MAX_OUTPUT_TOKENS: "3000" })).toMatchObject({ maxRequestsPerDay: 25, maxOutputTokens: 3000 });
    for (const bad of ["0", "-5", "abc", "12abc", "1.5", ""]) expect(readAiConfig({ ...good, AI_MAX_REQUESTS_PER_DAY: bad }).maxRequestsPerDay).toBe(100);
    // The reply limit cannot be set so low that nothing fits, or without bound.
    for (const bad of ["50", "999999", "lots"]) expect(readAiConfig({ ...good, AI_MAX_OUTPUT_TOKENS: bad }).maxOutputTokens).toBe(1200);
  });
  it("the public status carries the limits", () => {
    expect(publicStatus(readAiConfig({ ...good, AI_MAX_OUTPUT_TOKENS: "2000" }))).toMatchObject({ maxRequestsPerDay: 100, maxOutputTokens: 2000 });
  });
});
