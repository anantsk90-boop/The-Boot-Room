// The briefing is the dated set of public reports the chat is allowed to use.
// data/briefing.json is the starting copy; refreshed copies go in .cache/.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";

export const KINDS = ["tactics", "match", "team-news", "transfer", "debate"];
export const STATUSES = ["confirmed", "reported", "rumour", "analysis"];

const SEED = new URL("../data/briefing.json", import.meta.url);
const CACHE_DIR = new URL("../.cache/", import.meta.url);
const CACHE = new URL("briefing.json", CACHE_DIR);

const isUrl = (u) => typeof u === "string" && /^https?:\/\//.test(u) && URL.canParse(u);

/** Keeps well-formed items. With `seenUrls`, also drops any whose link wasn't in the search results. */
export function cleanItems(items, seenUrls) {
  const ids = new Set();
  return items.filter((i) => {
    const ok = i.id && !ids.has(i.id) && i.text && i.source && KINDS.includes(i.kind) && STATUSES.includes(i.status)
      && isUrl(i.url) && /^\d{4}-\d{2}-\d{2}$/.test(i.date) && (!seenUrls || seenUrls.has(i.url));
    if (ok) ids.add(i.id);
    return ok;
  });
}

export function loadBriefing() {
  const read = (file) => {
    const data = JSON.parse(readFileSync(file, "utf8"));
    const items = cleanItems(data.items);
    if (!items.length || Number.isNaN(Date.parse(data.asOf))) throw new Error("empty briefing");
    return { asOf: data.asOf, items };
  };
  const seed = read(SEED);
  try {
    const cached = read(CACHE);
    return Date.parse(cached.asOf) > Date.parse(seed.asOf) ? cached : seed;
  } catch {
    return seed;
  }
}

export function saveBriefing(briefing) {
  mkdirSync(CACHE_DIR, { recursive: true });
  const tmp = new URL("briefing.tmp", CACHE_DIR);
  writeFileSync(tmp, JSON.stringify(briefing, null, 2));
  renameSync(tmp, CACHE);
}
