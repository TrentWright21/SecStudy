/**
 * Provider adapters. Each returns an async iterable of text chunks.
 * Official SDKs only; the model ID always comes from configuration.
 */
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import type { AiConfig } from "./config";
import { MAX_OUTPUT_TOKENS, REQUEST_TIMEOUT_MS } from "./request";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export async function* streamCompletion(cfg: AiConfig, system: string, turns: ChatTurn[], signal: AbortSignal): AsyncGenerator<string> {
  if (!cfg.enabled || !cfg.apiKey || !cfg.model) throw new Error("AI is not configured");

  if (cfg.provider === "anthropic") {
    const client = new Anthropic({ apiKey: cfg.apiKey, timeout: REQUEST_TIMEOUT_MS, maxRetries: 1 });
    const stream = client.messages.stream(
      { model: cfg.model, max_tokens: MAX_OUTPUT_TOKENS, system, messages: turns },
      { signal },
    );
    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") yield event.delta.text;
    }
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") yield "\n\n(The model declined to answer this request.)";
    if (final.stop_reason === "max_tokens") yield "\n\n(Response cut off at the length limit.)";
    return;
  }

  const client = new OpenAI({ apiKey: cfg.apiKey, baseURL: cfg.baseURL ?? undefined, timeout: REQUEST_TIMEOUT_MS, maxRetries: 1 });

  if (cfg.provider === "openai") {
    const stream = await client.responses.create(
      { model: cfg.model, instructions: system, input: turns, max_output_tokens: MAX_OUTPUT_TOKENS, stream: true },
      { signal },
    );
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") yield event.delta;
    }
    return;
  }

  // openai-compatible servers generally implement Chat Completions, not Responses.
  const stream = await client.chat.completions.create(
    { model: cfg.model, messages: [{ role: "system", content: system }, ...turns], max_tokens: MAX_OUTPUT_TOKENS, stream: true },
    { signal },
  );
  for await (const chunk of stream) {
    const t = chunk.choices[0]?.delta?.content;
    if (t) yield t;
  }
}
