/**
 * Provider adapters. Each returns an async iterable of text chunks.
 * Official SDKs only; the model ID always comes from configuration.
 */
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import type { AiConfig } from "./config";
import { REQUEST_TIMEOUT_MS } from "./request";
import type { TokenUsage } from "./usage";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

const CUT_OFF = "\n\n(Response cut off at the length limit.)";

/**
 * Streams a reply as text. `onUsage` is called once with the provider's own token counts when
 * the provider reports them; when it is never called, the caller has only text lengths to go on.
 */
export async function* streamCompletion(
  cfg: AiConfig,
  system: string,
  turns: ChatTurn[],
  signal: AbortSignal,
  onUsage?: (usage: TokenUsage) => void,
): AsyncGenerator<string> {
  if (!cfg.enabled || !cfg.apiKey || !cfg.model) throw new Error("AI is not configured");

  if (cfg.provider === "anthropic") {
    const client = new Anthropic({ apiKey: cfg.apiKey, timeout: REQUEST_TIMEOUT_MS, maxRetries: 1 });
    const stream = client.messages.stream({ model: cfg.model, max_tokens: cfg.maxOutputTokens, system, messages: turns }, { signal });
    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") yield event.delta.text;
    }
    const final = await stream.finalMessage();
    // Cache counts are separate fields; this app sends no cache markers, so they are normally absent.
    const u = final.usage;
    onUsage?.({ input: u.input_tokens + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0), output: u.output_tokens, source: "reported" });
    if (final.stop_reason === "refusal") yield "\n\n(The model declined to answer this request.)";
    if (final.stop_reason === "max_tokens") yield CUT_OFF;
    return;
  }

  const client = new OpenAI({ apiKey: cfg.apiKey, baseURL: cfg.baseURL ?? undefined, timeout: REQUEST_TIMEOUT_MS, maxRetries: 1 });

  if (cfg.provider === "openai") {
    const stream = await client.responses.create(
      { model: cfg.model, instructions: system, input: turns, max_output_tokens: cfg.maxOutputTokens, stream: true },
      { signal },
    );
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") yield event.delta;
      // The closing event carries the counts, whether the reply finished or hit the length limit.
      if (event.type === "response.completed" || event.type === "response.incomplete") {
        const u = event.response.usage;
        if (u) onUsage?.({ input: u.input_tokens, output: u.output_tokens, source: "reported" });
        if (event.type === "response.incomplete" && event.response.incomplete_details?.reason === "max_output_tokens") yield CUT_OFF;
      }
    }
    return;
  }

  // openai-compatible servers generally implement Chat Completions, not Responses.
  // No stream_options here: some compatible servers reject it. A server that sends counts anyway is believed.
  const stream = await client.chat.completions.create(
    { model: cfg.model, messages: [{ role: "system", content: system }, ...turns], max_tokens: cfg.maxOutputTokens, stream: true },
    { signal },
  );
  let cutOff = false;
  for await (const chunk of stream) {
    const t = chunk.choices[0]?.delta?.content;
    if (t) yield t;
    if (chunk.choices[0]?.finish_reason === "length") cutOff = true;
    if (chunk.usage) onUsage?.({ input: chunk.usage.prompt_tokens, output: chunk.usage.completion_tokens, source: "reported" });
  }
  if (cutOff) yield CUT_OFF;
}
