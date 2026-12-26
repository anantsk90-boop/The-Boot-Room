import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { SYSTEM, buildTurn } from "./prompt.js";
import { IDS } from "./squad.js";

export const MODEL = process.env.CHAT_MODEL || "claude-opus-5-6";

const Reply = z.object({
  messages: z.array(
    z.object({
      from: z.enum(IDS),
      text: z.string(),
      replyTo: z.number().int().nullable().describe("id of the message being quoted; null for most messages"),
    }),
  ),
  reactions: z.array(z.object({ from: z.enum(IDS), messageId: z.number().int(), emoji: z.string() })),
});

let client;

export async function claudeReply(turn, { signal } = {}) {
  client ??= new Anthropic({ timeout: 60_000, maxRetries: 1 });
  const response = await client.beta.messages.parse(
    {
      model: MODEL,
      max_tokens: 16000,
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: buildTurn(turn) }],
      // Low effort: a chat needs quick replies more than deep thought.
      output_config: { effort: "low", format: betaZodOutputFormat(Reply) },
      // If the model declines a turn, the API retries it on a fallback model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    },
    { signal },
  );
  if (response.stop_reason !== "end_turn" || !response.parsed_output) {
    throw new Error(`No usable reply (stop_reason: ${response.stop_reason})`);
  }
  return response.parsed_output;
}

/** Short explanation for the UI. `permanent` means retrying won't help until restart. */
export function describeFailure(error) {
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError)
    return { permanent: true, notice: "Claude rejected the credentials. Using scripted replies." };
  if (error instanceof Anthropic.RateLimitError) return { notice: "Claude is rate limited. That reply was scripted." };
  if (error instanceof Anthropic.APIConnectionError) return { notice: "Couldn't reach Claude. That reply was scripted." };
  if (error instanceof Anthropic.APIError && error.status) return { notice: `Claude returned an error (${error.status}). That reply was scripted.` };
  if (/authentication|api ?key|credential/i.test(error.message))
    return { permanent: true, notice: "No Claude credentials found. Using scripted replies." };
  return { notice: "Claude had no usable reply. That one was scripted." };
}
