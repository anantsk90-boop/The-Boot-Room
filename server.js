import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { claudeReply, describeFailure } from "./lib/claude.js";
import { offlineReply } from "./lib/offline.js";
import { SQUAD } from "./lib/squad.js";
import { cleanReply, parseTurn } from "./lib/validate.js";

const FILES = {
  "/": ["index.html", "text/html"],
  "/app.js": ["app.js", "text/javascript"],
  "/style.css": ["style.css", "text/css"],
};
const MAX_BODY = 512 * 1024;

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) return null;
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return null;
  }
}

export function createApp({ live = claudeReply, offline = process.env.OFFLINE === "1" } = {}) {
  let disabled = offline ? "Scripted replies (OFFLINE=1)." : null;

  async function takeTurn(turn, signal) {
    if (disabled) return { ...offlineReply(turn), engine: "offline", notice: disabled };
    try {
      return { ...(await live(turn, { signal })), engine: "claude" };
    } catch (error) {
      if (signal.aborted) return null;
      const { notice, permanent } = describeFailure(error);
      console.error(`[claude] ${error.message}`);
      if (permanent) disabled = notice;
      return { ...offlineReply(turn), engine: "offline", notice };
    }
  }

  return createServer(async (req, res) => {
    const send = (status, body, type = "application/json") => {
      res.writeHead(status, {
        "content-type": `${type}; charset=utf-8`,
        "content-security-policy": "default-src 'self'",
        "x-content-type-options": "nosniff",
        "cache-control": "no-cache",
      });
      res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
    };
    try {
      const { pathname } = new URL(req.url, "http://localhost");
      if (req.method === "GET" && Object.hasOwn(FILES, pathname)) {
        const [file, type] = FILES[pathname];
        return send(200, await readFile(new URL(`./public/${file}`, import.meta.url)), type);
      }
      if (req.method === "GET" && pathname === "/api/squad") {
        return send(200, SQUAD.map(({ voice, ...p }) => p));
      }
      if (req.method === "POST" && pathname === "/api/turn") {
        // Requiring JSON stops other websites from posting here and spending your credits.
        if (!req.headers["content-type"]?.startsWith("application/json")) return send(415, { error: "Send JSON" });
        const turn = parseTurn(await readJson(req));
        if (!turn) return send(400, { error: "Bad turn" });
        const gone = new AbortController();
        res.on("close", () => gone.abort());
        const result = await takeTurn(turn, gone.signal);
        if (!result || res.destroyed) return;
        return send(200, { ...cleanReply(result, turn.history), engine: result.engine, notice: result.notice ?? null });
      }
      send(404, { error: "Not found" });
    } catch (error) {
      console.error(error);
      if (!res.headersSent) send(500, { error: "Something went wrong" });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, "127.0.0.1", () => console.log(`The Boot Room: http://localhost:${port}`));
}
