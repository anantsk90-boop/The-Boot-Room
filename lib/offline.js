// Works with no API credentials: finds briefing items that match the question
// and relays them. It looks things up; it doesn't reason.
const STOP = new Set("the and for are was were who what when where why how you your our his her they them this that with have has had can could would should will about from into any there their does did do is in on of to we us it me my be by if or an at as so not but all get got its lads think thoughts tell more doing going know say anything latest news through explain work works won".split(" "));

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
const tokens = (s) => (norm(s).match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []).filter((w) => w.length > 1 && !STOP.has(w));

export function search(items, text) {
  const words = [...new Set(tokens(text))];
  return items
    .map((item) => {
      const keys = new Set(item.keywords?.map(norm));
      const body = new Set(tokens(item.text));
      return { item, score: words.reduce((n, w) => n + (keys.has(w) ? 3 : body.has(w) ? 1 : 0), 0) };
    })
    .filter((r) => r.score >= 3) // at least one keyword; body words alone match too loosely
    .sort((a, b) => b.score - a.score)
    .map((r) => r.item);
}

export function offlineReply({ history, trigger }, { items }) {
  const relay = (list) => ({ messages: list.map((i) => ({ text: i.text, sources: [i.id] })) });
  const say = (text) => ({ messages: [{ text, sources: [] }] });

  if (trigger === "open") {
    const next = ["team-news", "tactics"].map((k) => items.find((i) => i.kind === k)).filter(Boolean);
    return { messages: [...say("Good to hear from you. Here's where things stand. Ask me anything.").messages, ...relay(next).messages] };
  }
  const said = new Set(history.map((m) => m.text));
  const hits = search(items, history.at(-1).text);
  const fresh = hits.filter((i) => !said.has(i.text)).slice(0, 2);
  if (fresh.length) return relay(fresh);
  if (hits.length) return say("That's everything I've seen published on that.");
  return say("I haven't seen anything published on that. The current reports cover the next match, team news, the press, build-up, midfield balance and the January window.");
}
