"use client";
import { Bot, RefreshCw } from "lucide-react";
import { Badge, Button, Card, CardBody, CardHeader } from "@/components/ui";
import { DataTable, StatTile } from "@/components/analytics/chart-kit";
import { useAiStatus } from "@/hooks/use-ai-status";
import { refreshAiStatus } from "@/lib/ai/client";
import { estimateCost, formatCost, sumDays, type UsageDay } from "@/lib/ai/usage";
import { formatDate } from "@/lib/scheduling/dates";

const n = (x: number) => x.toLocaleString("en-US");

/** Where a day's token counts came from, in one sentence. */
export function tokenSource(d: Pick<UsageDay, "requests" | "reported" | "estimated" | "failed">): string {
  if (d.requests === 0) return "No requests yet.";
  const parts: string[] = [];
  if (d.reported) parts.push(`${n(d.reported)} counted by the provider`);
  if (d.estimated) parts.push(`${n(d.estimated)} estimated from the length of the text`);
  if (d.failed) parts.push(`${n(d.failed)} failed with no figures`);
  const open = d.requests - d.reported - d.estimated - d.failed;
  if (open > 0) parts.push(`${n(open)} still running or cut short`);
  return `Of ${n(d.requests)} request${d.requests === 1 ? "" : "s"}: ${parts.join(", ")}.`;
}

/**
 * The AI usage dashboard (spec section 21): availability, provider and model, the limits in
 * force, today's requests and tokens, a spending estimate when the owner has typed in prices,
 * and the last seven days. Every figure is this app's own count, never the provider's bill.
 */
export function AiUsageCard() {
  const ai = useAiStatus();
  const usage = ai?.usage ?? null;

  return (
    <Card data-testid="ai-usage">
      <CardHeader
        title="AI tutor"
        description="Optional. The app works fully without it."
        action={
          <Button size="sm" variant="ghost" onClick={() => void refreshAiStatus()} aria-label="Refresh the tutor's status and usage figures">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Refresh
          </Button>
        }
      />
      <CardBody className="space-y-4 text-sm">
        <div>
          <p className="flex flex-wrap items-center gap-2" data-testid="ai-availability">
            <Bot className="h-4 w-4" aria-hidden /> Status: {ai === null ? "checking" : ai.enabled ? <Badge color="#34d399">Enabled</Badge> : <Badge>Disabled</Badge>}
          </p>
          {ai && !ai.enabled && ai.reason && <p className="mt-2 text-muted">{ai.reason}</p>}
        </div>

        {ai && (
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2" data-testid="ai-settings">
            <div>
              <dt className="text-xs text-muted">Provider and model</dt>
              <dd>{ai.provider && ai.model ? `${ai.provider}, ${ai.model}` : ai.provider ? `${ai.provider}, no model set` : "None chosen"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Limits in force</dt>
              <dd>
                {n(ai.maxRequestsPerDay)} requests a day, replies up to {n(ai.maxOutputTokens)} tokens
              </dd>
            </div>
          </dl>
        )}

        {usage && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <StatTile
                testId="ai-requests-today"
                label="Requests today"
                value={`${n(usage.today.requests)} of ${n(ai?.maxRequestsPerDay ?? 0)}`}
                detail={`${n(usage.remaining)} left. The count resets at midnight.`}
              />
              <StatTile testId="ai-input-today" label="Input tokens today" value={n(usage.today.inputTokens)} detail="What was sent: your message, lesson text, the instructions." />
              <StatTile testId="ai-output-today" label="Output tokens today" value={n(usage.today.outputTokens)} detail="What the model wrote, including any thinking it bills." />
              <StatTile
                testId="ai-cost-today"
                label="Estimated spending today"
                value={usage.prices ? formatCost(estimateCost(usage.today, usage.prices)) : "No estimate"}
                detail={usage.prices ? "Tokens times the prices you entered. Not your bill." : "No prices are set, and the app holds no price list."}
              />
            </div>
            <p className="text-xs text-muted" data-testid="ai-token-source">
              {tokenSource(usage.today)}
              {usage.today.estimated > 0 && " An estimate assumes about four characters to a token and can be well off."}
            </p>

            <div>
              <h3 className="mb-2 text-xs font-medium text-muted">Last 7 days</h3>
              <DataTable
                caption="Tutor usage over the last 7 days"
                head={usage.prices ? ["Day", "Requests", "Input tokens", "Output tokens", "Estimated spending"] : ["Day", "Requests", "Input tokens", "Output tokens"]}
                rows={[
                  ...[...usage.recent].reverse().map((d) => usageRow(formatDate(d.date, { weekday: "short", month: "short", day: "numeric" }), d, usage.prices)),
                  usageRow("7-day total", sumDays(usage.recent), usage.prices),
                ]}
              />
            </div>

            <div className="space-y-1 text-xs text-muted">
              <p>
                These are this app&apos;s own counts, kept in a small file on this computer. They are not your provider&apos;s bill: check the provider&apos;s
                billing page for what you are actually charged.
              </p>
              {usage.prices ? (
                <p>
                  Spending uses the prices in your <code>.env.local</code>: ${usage.prices.inputPerMTok} for a million input tokens and $
                  {usage.prices.outputPerMTok} for a million output tokens. Update them if your provider&apos;s prices change.
                </p>
              ) : (
                <p>
                  To see a spending estimate, copy your model&apos;s two prices from your provider&apos;s price page into <code>AI_PRICE_INPUT_PER_MTOK</code>{" "}
                  and <code>AI_PRICE_OUTPUT_PER_MTOK</code> in <code>.env.local</code>.
                </p>
              )}
              {!usage.saved && (
                <p role="alert" className="text-danger">
                  The usage file could not be written, so these figures and the daily limit last only until the server stops.
                </p>
              )}
            </div>
          </>
        )}

        <p className="text-muted">
          The tutor is configured only through server environment variables in <code>.env.local</code> on your own machine (see README). Keys are never
          entered, stored or shown in this app.
        </p>
      </CardBody>
    </Card>
  );
}

function usageRow(label: string, d: UsageDay, prices: { inputPerMTok: number; outputPerMTok: number } | null): (string | number)[] {
  const row: (string | number)[] = [label, n(d.requests), n(d.inputTokens), n(d.outputTokens)];
  if (prices) row.push(formatCost(estimateCost(d, prices)));
  return row;
}
