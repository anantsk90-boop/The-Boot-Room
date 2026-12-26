const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Returns a clean turn request, or null if the body is unusable. */
export function parseTurn(body) {
  if (!["open", "user"].includes(body?.trigger) || !Array.isArray(body.history)) return null;
  const history = body.history
    .slice(-20) // enough context; more would cost more
    .filter((m) => ["me", "friend"].includes(m?.from) && str(m.text, 2000))
    .map((m) => ({ from: m.from, text: str(m.text, 2000) }));
  if (body.trigger === "user" && history.at(-1)?.from !== "me") return null;
  return { history, trigger: body.trigger, now: str(body.now, 60) };
}

/** Drops anything the chat can't display and turns source ids into real links. */
export function cleanReply(reply, items) {
  const byId = new Map(items.map((i) => [i.id, i]));
  return (reply.messages ?? [])
    .filter((m) => str(m.text, 4000))
    .slice(0, 6)
    .map((m) => ({
      text: str(m.text, 4000),
      sources: [...new Set(m.sources ?? [])]
        .filter((id) => byId.has(id))
        .map((id) => byId.get(id))
        .map(({ status, source, date, url }) => ({ status, source, date, url })),
    }));
}
