import { BY_ID } from "./squad.js";

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Returns a clean turn request, or null if the body is unusable. */
export function parseTurn(body) {
  if (!body || typeof body !== "object") return null;
  const me = { name: str(body.me?.name, 40), role: str(body.me?.role, 300) };
  if (!me.name || !["open", "user", "idle"].includes(body.trigger)) return null;
  if (!Array.isArray(body.history)) return null;
  const history = body.history
    .slice(-60)
    .filter((m) => Number.isInteger(m?.id) && (m.from === "me" || BY_ID.has(m.from)) && str(m.text, 2000))
    .map((m) => ({
      id: m.id,
      from: m.from,
      text: str(m.text, 2000),
      replyTo: Number.isInteger(m.replyTo) ? m.replyTo : null,
    }));
  if (body.trigger === "user" && !history.some((m) => m.from === "me")) return null;
  return { me, history, trigger: body.trigger, now: str(body.now, 60) };
}

/** Drops anything the engine produced that the chat can't display. */
export function cleanReply(reply, history) {
  const ids = new Set(history.map((m) => m.id));
  return {
    messages: (reply.messages ?? [])
      .filter((m) => BY_ID.has(m.from) && str(m.text, 1000))
      .slice(0, 10)
      .map((m) => ({ from: m.from, text: str(m.text, 1000), replyTo: ids.has(m.replyTo) ? m.replyTo : null })),
    reactions: (reply.reactions ?? [])
      .filter((r) => BY_ID.has(r.from) && ids.has(r.messageId) && str(r.emoji, 16))
      .slice(0, 8)
      .map((r) => ({ from: r.from, messageId: r.messageId, emoji: str(r.emoji, 16) })),
  };
}
