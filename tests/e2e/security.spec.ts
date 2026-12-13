import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { securityHeaders } from "../../lib/security/headers";

/** Every file under a folder, at any depth. */
function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? filesUnder(full) : [full];
  });
}

/**
 * The response headers of the built app (lib/security/headers.ts), read from real answers:
 * a page, the tutor's status address, and a script file.
 */
test("pages, the tutor address and script files all carry the security headers", async ({ page, request }) => {
  await page.goto("/onboarding");
  const script = await page.locator("script[src]").first().getAttribute("src");
  expect(script).toBeTruthy();

  for (const address of ["/onboarding", "/api/tutor", script!]) {
    const response = await request.get(address);
    expect(response.status(), address).toBe(200);
    const headers = response.headers();
    for (const { key, value } of securityHeaders(false)) expect(headers[key.toLowerCase()], `${key} on ${address}`).toBe(value);
    expect(headers["x-powered-by"], `x-powered-by on ${address}`).toBeUndefined();
  }
});

test("the tutor is off in the built app and refuses a question", async ({ request }) => {
  const status = await request.get("/api/tutor");
  expect(await status.json()).toMatchObject({ enabled: false });
  const answer = await request.post("/api/tutor", { data: { mode: "teach", message: "What is a hash?" } });
  expect(answer.status()).toBe(503);
  expect(JSON.stringify(await answer.json())).not.toMatch(/sk-|api[_-]?key/i);
});

test("no file sent to the browser names a provider key or reads the tutor's settings", () => {
  // The files of the build these tests run against: everything the browser can download.
  const files = filesUnder(path.join(process.cwd(), ".next", "static")).filter((f) => /\.(js|css|json|map)$/.test(f));
  expect(files.length).toBeGreaterThan(20);
  const named = files.filter((f) => /OPENAI_API_KEY|ANTHROPIC_API_KEY|AI_BASE_URL|process\.env\.AI_|x-api-key|Bearer /.test(readFileSync(f, "utf8")));
  expect(named.map((f) => path.basename(f))).toEqual([]);
});
