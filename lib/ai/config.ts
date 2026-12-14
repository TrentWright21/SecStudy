/**
 * Server-only AI configuration. Never import this from client components:
 * it reads secret environment variables.
 */
// Imported only by app/api route handlers. Non-NEXT_PUBLIC env vars are never inlined into client bundles.

export type Provider = "openai" | "anthropic" | "openai-compatible";

export interface AiStatus {
  enabled: boolean;
  /** Why AI is unavailable, phrased for the learner. */
  reason: string | null;
  provider: Provider | null;
  model: string | null;
  maxRequestsPerDay: number;
  /** The most tokens one reply may use (AI_MAX_OUTPUT_TOKENS). */
  maxOutputTokens: number;
}

export interface AiConfig extends AiStatus {
  apiKey: string | null;
  baseURL: string | null;
}

const PROVIDERS: Provider[] = ["openai", "anthropic", "openai-compatible"];

export const DEFAULT_MAX_REQUESTS_PER_DAY = 100;
export const DEFAULT_MAX_OUTPUT_TOKENS = 1200;
/** The reply limit can be raised for a model that thinks before it answers, but not without bound. */
export const MAX_OUTPUT_TOKENS_CEILING = 8000;

/** A whole number from the environment within [min, max], or the fallback when it is missing or not one. */
function wholeNumber(raw: string | undefined, fallback: number, min: number, max: number): number {
  if (raw === undefined || !/^\s*\d+\s*$/.test(raw)) return fallback;
  const n = Number.parseInt(raw, 10);
  return n >= min && n <= max ? n : fallback;
}

export function readAiConfig(env: NodeJS.ProcessEnv = process.env): AiConfig {
  const base: AiConfig = {
    enabled: false,
    reason: null,
    provider: null,
    model: null,
    maxRequestsPerDay: wholeNumber(env.AI_MAX_REQUESTS_PER_DAY, DEFAULT_MAX_REQUESTS_PER_DAY, 1, 100_000),
    maxOutputTokens: wholeNumber(env.AI_MAX_OUTPUT_TOKENS, DEFAULT_MAX_OUTPUT_TOKENS, 100, MAX_OUTPUT_TOKENS_CEILING),
    apiKey: null,
    baseURL: null,
  };
  if ((env.AI_ENABLED ?? "false").toLowerCase() !== "true") return { ...base, reason: "AI is turned off (AI_ENABLED is not true in .env.local)." };

  const provider = (env.AI_PROVIDER ?? "") as Provider;
  if (!PROVIDERS.includes(provider)) return { ...base, reason: "AI_PROVIDER must be openai, anthropic or openai-compatible." };
  const model = (env.AI_MODEL ?? "").trim();
  if (!model) return { ...base, provider, reason: "AI_MODEL is empty. Set it to a current model ID from your provider's documentation." };

  const apiKey = provider === "anthropic" ? env.ANTHROPIC_API_KEY : env.OPENAI_API_KEY;
  if (!apiKey) return { ...base, provider, model, reason: `No API key found for ${provider} on the server.` };
  const baseURL = env.AI_BASE_URL?.trim() || null;
  if (provider === "openai-compatible" && !baseURL) return { ...base, provider, model, reason: "AI_BASE_URL is required for openai-compatible providers." };

  // Fail closed for deployments: the endpoint has no authentication yet, so it
  // only runs on a local development server.
  const deployed = env.NODE_ENV === "production" || !!env.VERCEL;
  if (deployed) {
    return {
      ...base,
      provider,
      model,
      reason: "AI is disabled in production builds until sign-in (Supabase auth) is set up. Use `npm run dev` locally to use the tutor.",
    };
  }

  return { ...base, enabled: true, provider, model, apiKey, baseURL };
}

export function publicStatus(c: AiConfig): AiStatus {
  return { enabled: c.enabled, reason: c.reason, provider: c.provider, model: c.model, maxRequestsPerDay: c.maxRequestsPerDay, maxOutputTokens: c.maxOutputTokens };
}
