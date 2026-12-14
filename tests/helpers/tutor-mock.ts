/**
 * Browser-test helper: a tutor that is switched on, answered by the test itself.
 *
 * The built app the browser tests run against keeps the real tutor off (it fails closed in a
 * production build), so the screens that need it on are tested by answering the app's requests
 * to /api/tutor here. This shows what the screens do and what they send. It does not show the
 * endpoint (tests/unit/tutor-route.test.ts drives that) or any real provider (never contacted).
 */
import type { Page } from "@playwright/test";
import type { TutorRequest } from "../../lib/ai/request";
import { emptyDay, recentDays, usageDate, type Prices, type UsageFile } from "../../lib/ai/usage";

export const MOCK_REPLY: Record<string, string> = {
  coach: "Start **day 13** today. First spend ten minutes on objective 2.3, then clear the due flashcards.",
  flashcards: "Q: What does a CRL list?\nA: Certificates revoked before their expiry date.\n\nQ: What does OCSP stapling change?\nA: The server sends a fresh OCSP answer with its certificate.",
  "review-note": "Your note is mostly right. One correction: a CRL is not live; OCSP is.",
  default: "A certificate revocation list is a signed list of revoked certificates.\n\n- It is published on a schedule.\n- OCSP answers for one certificate, live.",
};

export interface TutorMock {
  /** Every request the page sent to the tutor, in order. */
  sent: TutorRequest[];
}

export async function mockTutor(page: Page, opts: { limit?: number; prices?: Prices | null; refuse?: { status: number; error: string } } = {}): Promise<TutorMock> {
  const limit = opts.limit ?? 40;
  const mock: TutorMock = { sent: [] };
  await page.route("**/api/tutor", async (route) => {
    const today = usageDate(new Date());
    if (route.request().method() === "GET") {
      const n = mock.sent.length;
      const day = { ...emptyDay(today), requests: n, inputTokens: n * 1500, outputTokens: n * 60, reported: n };
      const file: UsageFile = { version: 1, days: n ? [day] : [] };
      await route.fulfill({
        json: {
          enabled: true,
          reason: null,
          provider: "stand-in",
          model: "stand-in-model",
          maxRequestsPerDay: limit,
          maxOutputTokens: 1200,
          usage: { today: day, remaining: Math.max(0, limit - n), recent: recentDays(file, today), prices: opts.prices ?? null, saved: true },
        },
      });
      return;
    }
    const body = route.request().postDataJSON() as TutorRequest;
    if (opts.refuse) {
      await route.fulfill({ status: opts.refuse.status, json: { error: opts.refuse.error } });
      return;
    }
    mock.sent.push(body);
    await route.fulfill({ status: 200, contentType: "text/plain; charset=utf-8", body: MOCK_REPLY[body.mode] ?? MOCK_REPLY.default });
  });
  return mock;
}
