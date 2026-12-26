const $ = (id) => document.getElementById(id);
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const KEY = "boot-room";
const IDLE_AFTER = [45_000, 100_000];
const MAX_IDLE_RUNS = 3; // then stop until you speak, so an open tab doesn't run up a bill

const fresh = () => ({ me: null, messages: [], nextId: 1, idle: true });
let state = fresh();
try {
  state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) };
} catch {}

const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, messages: state.messages.slice(-300) }));
  } catch {}
};

const squad = await fetch("/api/squad").then((r) => r.json());
const byId = new Map(squad.map((p, i) => [p.id, { ...p, hue: Math.round((i * 137.5) % 360) }]));
const nameOf = (from) => (from === "me" ? "You" : byId.get(from)?.name ?? "Unknown");

let replyTo = null;
let turn = 0; // bumping this cancels whatever the lads were about to say
let request = null;
let sendTimer, idleTimer, idleRuns = 0;

// ---------- rendering ----------

const time = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

function avatar(p) {
  const a = el("span", "avatar", p.number);
  a.style.setProperty("--h", p.hue);
  a.ariaHidden = "true";
  return a;
}

function renderMessage(m, previous) {
  const li = el("li");
  if (m.system) {
    li.className = "system";
    li.textContent = m.text;
    return li;
  }
  const first = previous?.system || previous?.from !== m.from;
  li.classList.toggle("first", first);
  li.classList.toggle("me", m.from === "me");
  const player = byId.get(m.from);
  if (first && player) li.append(avatar(player));

  const bubble = el("button", "bubble");
  bubble.type = "button";
  bubble.title = "Reply";
  bubble.onclick = () => setReply(m);
  if (first && player) {
    const who = el("span", "who", player.name);
    who.style.setProperty("--h", player.hue);
    bubble.append(who);
  }
  const quoted = m.replyTo != null && state.messages.find((x) => x.id === m.replyTo);
  if (quoted) bubble.append(el("span", "quoted", `${nameOf(quoted.from)}: ${quoted.text.slice(0, 120)}`));
  bubble.append(el("span", "text", m.text));
  const meta = el("span", "meta", time(m.t));
  if (m.from === "me") meta.append(" ", el("span", `ticks${m.read ? " read" : ""}`, "✓✓"));
  bubble.append(meta);
  if (m.reactions?.length) {
    li.classList.add("reacted");
    const emojis = [...new Set(m.reactions.map((r) => r.emoji))].join("");
    const badge = el("span", "reactions", m.reactions.length > 1 ? `${emojis} ${m.reactions.length}` : emojis);
    badge.title = m.reactions.map((r) => `${nameOf(r.from)} ${r.emoji}`).join("\n");
    bubble.append(badge);
  }
  li.append(bubble);
  return li;
}

function render({ stick = false } = {}) {
  const list = $("messages");
  const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
  const top = list.scrollTop;
  list.replaceChildren(...state.messages.map((m, i) => renderMessage(m, state.messages[i - 1])));
  list.scrollTop = stick || atBottom ? list.scrollHeight : top;
}

const setTyping = (from) => {
  $("subtitle").textContent = from
    ? `${nameOf(from)} is typing…`
    : `You, ${squad.map((p) => p.name).join(", ")}`;
};

const setNotice = (text) => {
  $("notice").hidden = !text;
  $("notice").textContent = text ?? "";
};

function setReply(m) {
  const list = $("messages");
  const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
  replyTo = m?.id ?? null;
  $("quote").hidden = !m;
  $("quote-text").textContent = m ? `${nameOf(m.from)}: ${m.text}` : "";
  if (atBottom) list.scrollTop = list.scrollHeight; // the quote bar shrinks the list
  if (m) $("input").focus();
}

function add(message, options) {
  const m = { id: state.nextId++, t: Date.now(), ...message };
  state.messages.push(m);
  save();
  render(options);
  return m;
}

// ---------- conversation ----------

function cancelTurn() {
  turn++;
  request?.abort();
  clearTimeout(sendTimer);
  clearTimeout(idleTimer);
  setTyping(null);
}

async function runTurn(trigger) {
  cancelTurn();
  const mine = turn;
  request = new AbortController();
  let reply;
  try {
    const res = await fetch("/api/turn", {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: request.signal,
      body: JSON.stringify({
        me: state.me,
        trigger,
        now: new Date().toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }),
        history: state.messages.filter((m) => !m.system).slice(-60).map(({ id, from, text, replyTo }) => ({ id, from, text, replyTo })),
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    reply = await res.json();
  } catch {
    if (mine === turn) setNotice("Can't reach the server. Is it still running?");
    return;
  }
  if (mine !== turn) return;
  setNotice(reply.notice);

  for (const m of state.messages) if (m.from === "me") m.read = true;
  for (const r of reply.reactions) {
    const target = state.messages.find((m) => m.id === r.messageId);
    if (target) target.reactions = [...(target.reactions ?? []).filter((x) => x.from !== r.from), { from: r.from, emoji: r.emoji }];
  }
  save();
  render();

  for (const m of reply.messages) {
    await wait(300 + Math.random() * 700);
    if (mine !== turn) return;
    setTyping(m.from);
    await wait(Math.min(600 + m.text.length * 35, 3500));
    if (mine !== turn) return;
    setTyping(null);
    add(m);
  }
  scheduleIdle();
}

function scheduleIdle() {
  clearTimeout(idleTimer);
  if (!state.idle || !state.me || idleRuns >= MAX_IDLE_RUNS) return;
  const [min, max] = IDLE_AFTER;
  idleTimer = setTimeout(() => {
    if (document.hidden || $("input").value) return scheduleIdle();
    idleRuns++;
    runTurn("idle");
  }, min + Math.random() * (max - min));
}

function sendMessage() {
  const text = $("input").value.trim();
  if (!text) return;
  cancelTurn();
  idleRuns = 0;
  add({ from: "me", text, replyTo }, { stick: true });
  $("input").value = "";
  setReply(null);
  suggest();
  // A short pause lets you fire off several messages before anyone answers.
  sendTimer = setTimeout(() => runTurn("user"), 1000);
}

// ---------- @mentions ----------

let picks = [];
let active = 0;

function suggest() {
  const input = $("input");
  const query = input.value.slice(0, input.selectionStart).match(/(?:^|\s)@([\p{L}]*)$/u)?.[1];
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  picks = query == null ? [] : squad.filter((p) => norm(p.name).split(" ").some((w) => w.startsWith(norm(query)))).slice(0, 5);
  active = 0;
  drawPicks();
}

function drawPicks() {
  $("suggest").hidden = !picks.length;
  $("suggest").replaceChildren(...picks.map((p, i) => {
    const b = el("button", i === active ? "active" : "", p.name);
    b.type = "button";
    b.onclick = () => pick(p);
    return b;
  }));
}

function pick(p) {
  const input = $("input");
  const before = input.value.slice(0, input.selectionStart).replace(/@[\p{L}]*$/u, `@${p.name} `);
  input.value = before + input.value.slice(input.selectionStart);
  input.setSelectionRange(before.length, before.length);
  input.focus();
  suggest();
}

// ---------- wiring ----------

$("composer").onsubmit = (e) => { e.preventDefault(); sendMessage(); };
$("input").oninput = suggest;
$("input").onkeydown = (e) => {
  if (e.isComposing) return;
  if (picks.length) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      active = (active + (e.key === "ArrowDown" ? 1 : picks.length - 1)) % picks.length;
      return drawPicks();
    }
    if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); return pick(picks[active]); }
    if (e.key === "Escape") { picks = []; return drawPicks(); }
  }
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
};
$("quote-clear").onclick = () => setReply(null);

$("role").onchange = () => {
  const custom = $("role").value === "custom";
  $("custom-label").hidden = !custom;
  $("custom").required = custom;
};
$("setup-form").onsubmit = (e) => {
  e.preventDefault();
  const name = $("name").value.trim();
  const role = ($("role").value === "custom" ? $("custom").value : $("role").value).trim();
  if (!name || !role) return;
  state = { ...fresh(), me: { name, role } };
  show();
  add({ system: true, text: "Virgil added you" });
  runTurn("open");
};

$("open-info").onclick = () => $("info").showModal();
$("close-info").onclick = () => $("info").close();
$("idle").onchange = () => {
  state.idle = $("idle").checked;
  idleRuns = 0;
  save();
  scheduleIdle();
};
$("leave").onclick = () => {
  if (!confirm("Leave the group? This deletes the chat history.")) return;
  cancelTurn();
  state = fresh();
  idleRuns = 0;
  setReply(null);
  setNotice(null);
  save();
  $("info").close();
  show();
};

$("members").append(...[...byId.values()].map((p) => {
  const li = el("li");
  li.append(avatar(p), el("span", "", p.name));
  if (p.admin) li.append(el("span", "tag", "Group admin"));
  return li;
}));

function show() {
  $("setup").hidden = !!state.me;
  $("chat").hidden = !state.me;
  $("idle").checked = state.idle;
  setTyping(null);
  if (!state.me) return $("name").focus();
  render({ stick: true });
  $("input").focus();
}

show();
if (state.me) {
  // Pick up a message that never got an answer, e.g. after a reload.
  if (state.messages.at(-1)?.from === "me") runTurn("user");
  else scheduleIdle();
}
