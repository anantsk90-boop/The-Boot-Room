const $ = (id) => document.getElementById(id);
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const KEY = "boot-room-friend";
let messages = [];
try {
  messages = JSON.parse(localStorage.getItem(KEY)) ?? [];
} catch {}

let turn = 0; // bumping this cancels a reply in progress
let request = null;
let sendTimer;

// ---------- messages ----------

const LABEL = { confirmed: "Confirmed", reported: "Reported", rumour: "Rumour", analysis: "Analysis" };

function sourceLink({ status, source, date, url }) {
  const day = new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const a = el("a", `source ${status}`, `${LABEL[status]} · ${source} · ${day}`);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

function renderMessage(m, previous) {
  const li = el("li", m.from === "me" ? "me" : "");
  li.classList.toggle("first", previous?.from !== m.from);
  const bubble = el("div", "bubble", m.text);
  bubble.append(el("span", "meta", new Date(m.t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })));
  li.append(bubble, ...(m.sources ?? []).map(sourceLink));
  return li;
}

function render() {
  const list = $("messages");
  list.replaceChildren(...messages.map((m, i) => renderMessage(m, messages[i - 1])));
  list.scrollTop = list.scrollHeight;
}

function add(message) {
  messages.push({ t: Date.now(), ...message });
  try {
    localStorage.setItem(KEY, JSON.stringify(messages.slice(-300)));
  } catch {}
  render();
}

const setTyping = (on) => ($("subtitle").textContent = on ? "typing…" : "Liverpool manager, old friend");
const setNotice = (text) => {
  $("notice").hidden = !text;
  $("notice").textContent = text ?? "";
};

// ---------- conversation ----------

function cancelTurn() {
  turn++;
  request?.abort();
  clearTimeout(sendTimer);
  setTyping(false);
}

async function runTurn(trigger) {
  cancelTurn();
  const mine = turn;
  request = new AbortController();
  setTyping(true);
  let reply;
  try {
    const res = await fetch("/api/turn", {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: request.signal,
      body: JSON.stringify({
        trigger,
        now: new Date().toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }),
        history: messages.slice(-20).map(({ from, text }) => ({ from, text })),
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    reply = await res.json();
  } catch {
    if (mine !== turn) return;
    setTyping(false);
    return setNotice("Can't reach the server. Is it still running?");
  }
  if (mine !== turn) return;
  setNotice(reply.notice);
  for (const m of reply.messages) {
    setTyping(true);
    await wait(Math.min(300 + m.text.length * 6, 1500));
    if (mine !== turn) return;
    add({ from: "friend", ...m });
  }
  setTyping(false);
}

function sendMessage() {
  const text = $("input").value.trim();
  if (!text) return;
  cancelTurn();
  add({ from: "me", text });
  $("input").value = "";
  // A short pause groups quick messages into one paid request.
  sendTimer = setTimeout(() => runTurn("user"), 1000);
}

$("composer").onsubmit = (e) => { e.preventDefault(); sendMessage(); };
$("input").onkeydown = (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendMessage(); }
};

// ---------- reports ----------

async function loadReports() {
  const { asOf, items, refreshing, error } = await fetch("/api/briefing").then((r) => r.json());
  const when = new Date(asOf).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  $("reports-summary").textContent = `${items.length} reports, as of ${when}`;
  $("reports").replaceChildren(...items.map((i) => {
    const li = el("li", "", i.text);
    li.append(sourceLink(i));
    return li;
  }));
  $("refresh").disabled = refreshing;
  $("refresh-status").textContent = refreshing ? "Searching. This can take a few minutes." : error ?? "Searches the web. Uses credits.";
  if (refreshing) setTimeout(loadReports, 5000);
}

$("refresh").onclick = async () => {
  await fetch("/api/briefing/refresh", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
  loadReports();
};
$("open-info").onclick = () => { loadReports(); $("info").showModal(); };
$("close-info").onclick = () => $("info").close();
$("clear").onclick = () => {
  if (!confirm("Clear this chat? The history will be deleted.")) return;
  cancelTurn();
  messages = [];
  localStorage.removeItem(KEY);
  setNotice(null);
  render();
  $("info").close();
  runTurn("open");
};

setTyping(false);
render();
$("input").focus();
if (!messages.length) runTurn("open");
