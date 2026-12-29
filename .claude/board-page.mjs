// Turns project-board.md and dev-board.md into one page for the Browser panel.
// Live: board-server.mjs serves it at http://127.0.0.1:4717; a tick there writes "- [x]" into the .md.
// Static: lead.mjs also writes .claude/board.html after every answer (read-only, reloads every 10 seconds).
// The .md files stay the source: edit those, never the html.
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export const hub = join(homedir(), "hub");
export const BOARDS = ["project-board.md", "dev-board.md"];
export const PORT = 4717;
// Tab icon: the Claude app icon (favicon.png, made from Claude.app with sips), inlined so the static page has it too.
const icon = (() => { try { return `<link rel="icon" type="image/png" href="data:image/png;base64,${readFileSync(join(hub, ".claude", "favicon.png")).toString("base64")}">`; } catch { return ""; } })();
export const stamp = () => BOARDS.map((f) => { try { return statSync(join(hub, f)).mtimeMs; } catch { return 0; } }).join("-");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Plain links in the text become links; every link on the page opens in a new tab.
const link = (html) => html.replace(/https?:\/\/(?:(?!&quot;|&lt;|&gt;)[^\s<])+/g, (u) => {
  const tail = u.match(/(?:[.,;:!?)]|&#39;)+$/)?.[0] ?? "";
  if (tail) u = u.slice(0, -tail.length);
  return `<a href="${u}" target="_blank" rel="noopener">${u}</a>${tail}`;
});
const inline = (s) => link(esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"));
const CHECK = /^\s*- \[( |x|X|-)\] (.*)$/; // [ ] open, [x] done, [-] skipped

// A running task in the board format (sop/preferences.md): a paragraph that starts with **title**, then
// "- " steps marked ✓ done, → now, · next, and "Risk:" lines. It renders as a card with a progress bar
// and a step timeline. Anything else renders as plain text, as before.
const STEP = { "✓": "done", "→": "now", "·": "next" };
const ESTIMATE = /~\s?[\d.,]+(?:\s?[–-]\s?[\d.,]+)?\s?(?:h|min|mins|hours?|days?)\b(?:\s*\(guess\))?/g;
const pills = (html) => html.split(/(<code>.*?<\/code>)/).map((part, i) => i % 2 ? part : part.replace(ESTIMATE, (e) => {
  const guess = /\(guess\)/.test(e);
  return `<span class="pill${guess ? " guess" : ""}"${guess ? ' title="a guess"' : ""}>${e.replace(/\s*\(guess\)/, "")}${guess ? "?" : ""}</span>`;
})).join("");

// "Short title — detail": the short part reads first, the detail is quieter.
const step = (t) => {
  const i = t.indexOf(" — ");
  if (i >= 0 && (t.slice(0, i).match(/\*\*/g) || []).length % 2) return pills(inline(t)); // " — " inside **bold**
  return i < 0 ? pills(inline(t)) : `<b>${pills(inline(t.slice(0, i)))}</b> <span class="detail">— ${pills(inline(t.slice(i + 3)))}</span>`;
};

// Hours in an estimate like "~1–2 h" or "~30 min", as [low, high]; null when there is none.
const hours = (t) => {
  const m = t.replace(/<[^>]*>/g, "").match(/~\s?([\d.,]+)(?:\s?[–-]\s?([\d.,]+))?\s?(h|hours?|min|mins|days?)\b/);
  if (!m) return null;
  const k = /^m/.test(m[3]) ? 1 / 60 : /^d/.test(m[3]) ? 8 : 1, n = (x) => parseFloat(x.replace(",", ".")) * k;
  return [n(m[1]), n(m[2] ?? m[1])];
};
const span = ([lo, hi]) => {
  const f = (x) => (x < 1 ? `${Math.round(x * 60)} min` : `${Math.round(x * 2) / 2} h`);
  return lo === hi || f(lo) === f(hi) ? `~${f(hi)}` : hi < 1 ? `~${Math.round(lo * 60)}–${f(hi)}` : `~${Math.round(lo * 2) / 2}–${f(hi)}`;
};
const label = (t) => { const i = t.indexOf(" — "); return (i < 0 ? t : t.slice(0, i)).replace(ESTIMATE, "").trim(); };
const short = (t, n = 48) => (t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t);

// One card. Without a click: progress, the short step labels and time left, a red badge when it waits on me,
// the deadline, a risk badge and the preview button. The why, meta, step details and risk text open on a click.
function card(c, ctx) {
  const m = c.head.match(/^\*\*(.+?)\*\*\s*(.*)$/);
  let rest = m[2], link = "", deadline = "";
  // The preview link: after "Preview:", or a bare link at the end of the paragraph. Other links stay in the text.
  const take = (re) => { const m = rest.match(re); if (!m) return false; link = m[1]; rest = rest.replace(m[0], " "); return true; };
  take(/Preview:\s*(https?:\/\/[^\s)]+?)[.,;]?(?=[\s)]|$)/) || take(/(?:^|\s)(https?:\/\/[^\s)]+?)[.,;]?\s*$/);
  rest = rest.replace(/Deadline:\s*([^.;,)]+)[.;,]?/i, (_, d) => { deadline = d.trim(); return " "; });
  rest = rest.replace(/\(\s*\)/, "").replace(/\s+([.,;)])/g, "$1").replace(/\s+/g, " ").trim();
  const meta = rest.match(/^\(([^)]*)\)[.:]?\s*/);
  if (meta) rest = rest.slice(meta[0].length);
  rest = rest.replace(/^[—–-]\s*/, "");
  const why = rest.replace(/^Why:\s*/, "");
  const title = m[1], key = title.split(" · ").pop().toLowerCase();
  const done = c.steps.filter((s) => s.kind === "done").length, now = c.steps.filter((s) => s.kind === "now").length;
  const all = c.steps.length, pct = (n) => (all ? (100 * n) / all : 0).toFixed(1);
  const left = c.steps.filter((s) => s.kind !== "done").map((s) => hours(s.text)).filter(Boolean)
    .reduce((a, b) => (a ? [a[0] + b[0], a[1] + b[1]] : b), null);
  // Waits on me: an open "- [ ]" item that names the task, or a step whose label starts with "Your".
  const box = ctx.open.find((t) => key.length > 3 && t.toLowerCase().includes(key));
  const mine = c.steps.find((s) => s.kind !== "done" && /^Your\b/.test(s.text));
  let you = "";
  if (box) you = `<span class="badge you" title="${esc(box)}">You: ${esc(short(box.replace(new RegExp(`^.*?${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*[:—-]?\\s*`, "i"), "")))}</span>`;
  else if (mine) you = `<span class="badge you${mine.kind === "now" ? "" : " later"}" title="${esc(mine.text)}">${mine.kind === "now" ? "You now" : "You next"}: ${esc(short(label(mine.text).replace(/^Your\s+/, "")))}</span>`;
  ctx.cards.push({ left, you: !!(box || (mine && mine.kind === "now")) });
  let h = `<details class="card" data-key="${esc(title)}"><summary${why ? ` title="${esc(why.replace(/\*\*|`/g, ""))}"` : ""}><div class="card-head"><h3>${inline(title)}</h3>`
    + (deadline ? `<span class="badge due">Due ${esc(deadline)}</span>` : "") + you
    + (c.risks.length ? `<span class="badge risky" title="${esc(c.risks.join("; "))}">Risk</span>` : "")
    + (link ? `<a class="btn" href="${esc(link)}" target="_blank" rel="noopener">Preview ↗</a>` : "") + "</div>";
  if (all) h += `<div class="progress" title="${done} of ${all} steps done"><div class="bar"><i class="d" style="width:${pct(done)}%"></i><i class="n" style="width:${pct(now)}%"></i></div>`
    + `<span>${done}/${all}${left ? ` · ${span(left)} left` : ""}</span></div>`;
  if (all) h += `<ol class="steps">${c.steps.map((s) => `<li class="${s.kind}"${s.text.includes(" — ") ? ` title="${esc(s.text.slice(s.text.indexOf(" — ") + 3))}"` : ""}><span>${s.kind === "now" ? '<em class="tag">Now</em> ' : ""}${step(s.text)}</span></li>`).join("")}</ol>`;
  h += `</summary><div class="more">`;
  if (meta) h += `<div class="meta">${inline(meta[1])}</div>`;
  if (why) h += `<p class="why">${/^Why:/.test(rest) ? "<b>Why</b> " : ""}${pills(inline(why))}</p>`;
  h += c.risks.map((r) => `<div class="risk"><em class="tag">Risk</em> ${step(r)}</div>`).join("");
  return h + "</div></details>";
}

// Totals for the strip at the top: tasks running, how many wait on me, rough finish, threads in use.
function strip(ctx) {
  const waiting = ctx.cards.filter((c) => c.you).length;
  const finish = ctx.cards.map((c) => c.left).filter(Boolean).reduce((a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1])], [0, 0]);
  const cell = (n, l, cls = "") => `<div class="cell${cls}"><b>${n}</b><span>${l}</span></div>`;
  return `<div class="strip">${cell(ctx.cards.length, "running")}${cell(waiting, "wait on you", waiting ? " hot" : "")}`
    + cell(ctx.open.length, "to tick", ctx.open.length ? " warm" : "")
    + cell(finish[1] ? span(finish) : "–", "rough finish")
    + ctx.threads.map(([who, n]) => cell(`${n}/3`, `${who} threads`, n > 3 ? " hot" : "")).join("") + "</div>";
}

function board(file, live, ctx) {
  let md = "";
  try { md = readFileSync(join(hub, file), "utf8"); } catch { return ""; }
  let title = file, html = "", open = false, section = "", task = null, running = 0;
  const flush = () => { if (task) { html += card(task, ctx); if (/^running$/i.test(section)) running++; } task = null; };
  const close = () => { flush(); if (open) html += "</ul>"; open = false; };
  const end = () => { close(); if (section) html += "</section>"; section = ""; };
  const lines = md.split("\n");
  lines.forEach((line, n) => {
    const box = line.match(CHECK);
    const item = !box && line.match(/^\s*- (.*)$/);
    const step = item && item[1].match(/^([✓→·])\s*(?:Now:\s*)?(.*)$/);
    const risk = task && line.match(/^\s*(?:- )?Risk:\s*(.*)$/i);
    if (task && step) task.steps.push({ kind: STEP[step[1]], text: step[2] });
    else if (task && risk) task.risks.push(risk[1]);
    else if (task && !line.trim()) {}
    else if (task && task.steps.length && /^\s+\S/.test(line) && !item) task.steps.at(-1).text += " " + line.trim(); // wrapped step
    else if (line.startsWith("# ")) title = line.slice(2);
    else if (line.startsWith("## ")) {
      end();
      section = line.slice(3).trim();
      html += `<section class="${section.toLowerCase().replace(/[^a-z]+/g, "-")}"><h2>${inline(section)}</h2>`;
    } else if (/^\*\*[^*]+\*\*/.test(line) && /^\s*- [✓→·]/.test(lines[n + 1] ?? "")) { close(); task = { head: line.trim(), steps: [], risks: [] }; }
    else if (box || item) {
      flush();
      if (!open) { html += "<ul>"; open = true; }
      if (box) {
        const done = /x/i.test(box[1]), skipped = box[1] === "-";
        const data = ` data-file="${esc(file)}" data-line="${n}" data-text="${esc(box[2])}"`;
        html += `<li class="box${done ? " ticked" : ""}${skipped ? " skipped" : ""}"><label><input type="checkbox"${done ? " checked" : ""}${live ? "" : " disabled"}${data}>`
          + `<span>${inline(box[2])}</span></label>${live ? `<button class="skip" title="${skipped ? "Bring back" : "Skip"}"${data}>×</button>` : ""}</li>`;
      } else html += `<li>${inline(item[1])}</li>`;
    } else if (line.trim()) { close(); html += `<p>${inline(line)}</p>`; }
  });
  end();
  html = html.replace(/<h2>([^<]*)<\/h2><\/section>/g, '<h2>$1</h2><p class="none">Nothing.</p></section>');
  ctx.threads.push([/^dev/.test(file) ? "D" : "P", running]);
  return `<article><h1>${inline(title)}</h1>${html}</article>`;
}

// When the page is live, ticking posts to the server; it reloads when a board file changes.
const SCRIPT = `<script>
let seen = null;
const save = async (b, state) => {
  const r = await fetch("/toggle", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ file: b.dataset.file, line: +b.dataset.line, text: b.dataset.text, state }) });
  if (!r.ok) location.reload();
};
document.addEventListener("change", (e) => {
  const b = e.target; if (!b.matches("input[type=checkbox]")) return;
  const li = b.closest("li"); li.classList.toggle("ticked", b.checked); li.classList.remove("skipped");
  save(b, b.checked ? "x" : " ");
});
document.addEventListener("click", (e) => {
  const b = e.target; if (!b.matches("button.skip")) return;
  const li = b.closest("li"), skip = !li.classList.contains("skipped");
  li.classList.toggle("skipped", skip); li.classList.remove("ticked"); li.querySelector("input").checked = false;
  save(b, skip ? "-" : " ");
});
setInterval(async () => {
  try { const s = await (await fetch("/stamp")).text(); if (seen && s !== seen) location.reload(); seen = s; } catch {}
}, 2000);
</script>`;

// Open cards stay open across reloads (the page reloads when a board changes), so nothing jumps.
const OPEN = `<script>
const K = "board-open", o = new Set(JSON.parse(localStorage.getItem(K) || "[]"));
document.querySelectorAll("details.card").forEach((d) => { if (o.has(d.dataset.key)) d.open = true;
  d.addEventListener("toggle", () => { d.open ? o.add(d.dataset.key) : o.delete(d.dataset.key); localStorage.setItem(K, JSON.stringify([...o])); }); });
document.querySelectorAll("details.card a").forEach((a) => a.addEventListener("click", (e) => e.stopPropagation()));
</script>`;

export function pageHtml(live) {
  // Open "- [ ]" items on every board first: a card shows a red badge when one names its task.
  const ctx = { open: [], cards: [], threads: [] };
  for (const f of BOARDS) { try { for (const l of readFileSync(join(hub, f), "utf8").split("\n")) { const m = l.match(CHECK); if (m && m[1] === " ") ctx.open.push(m[2]); } } catch {} }
  const boards = BOARDS.map((f) => board(f, live, ctx)).join("\n");
  const when = new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${live ? "" : '<meta http-equiv="refresh" content="10">'}
${icon}<title>Boards</title><script>if (/[?&]light\b/.test(location.search)) document.documentElement.className = "light";</script><style>
/* Dark by default (asked 2026-12-29); add ?light to the address for the light version. */
:root { color-scheme: dark; --bg: #000; --fg: #f5f5f7; --dim: #98989d; --line: #3a3a3c; --wait: #ff9f0a; --run: #64a8ff;
  --ok: #30d158; --card: #1c1c1e; --nowbg: #10263f; --riskbg: #3a2a12; --pill: #2c2c2e; --you: #ff453a; }
:root.light { color-scheme: light; --bg: #fff; --fg: #1d1d1f; --dim: #6e6e73; --line: #d2d2d7; --wait: #b25000; --run: #0a6ed1;
  --ok: #248a3d; --card: #f5f5f7; --nowbg: #e8f1fc; --riskbg: #fff4e5; --pill: #e5e5ea; --you: #d70015; }
body { font: 14px/1.45 -apple-system, system-ui, sans-serif; color: var(--fg); background: var(--bg); margin: 16px 18px; }
h1 { font-size: 17px; margin: 0 0 6px; }
h2 { font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: var(--dim); margin: 14px 0 4px; }
ul { margin: 0; padding-left: 18px; } li { margin: 3px 0; } p { margin: 4px 0; }
li.box { list-style: none; margin-left: -18px; } li.box label { display: flex; gap: 8px; align-items: flex-start; cursor: pointer; }
li.box { display: flex; align-items: flex-start; gap: 6px; } li.box label { flex: 1; }
li.box input { margin-top: 3px; flex: none; } li.ticked span, li.skipped span { text-decoration: line-through; color: var(--dim); }
li.skipped span::after { content: " (skipped)"; text-decoration: none; display: inline-block; margin-left: 4px; font-size: 12px; }
button.skip { border: 0; background: none; color: var(--dim); font-size: 16px; line-height: 1; padding: 2px 4px; cursor: pointer; opacity: .45; }
button.skip:hover { opacity: 1; color: var(--fg); } li.skipped button.skip { opacity: 1; }
.none { color: var(--dim); }
.waiting-for-me h2 { color: var(--wait); } .running h2 { color: var(--run); }
.done { color: var(--dim); font-size: 13px; }
article + article { border-top: 1px solid var(--line); margin-top: 18px; padding-top: 14px; }
code { font: 12px ui-monospace, Menlo, monospace; }
a { color: var(--run); text-decoration-color: color-mix(in srgb, var(--run) 40%, transparent); word-break: break-all; } a.btn { word-break: normal; }
.card { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; margin: 8px 0 10px; }
.card summary { list-style: none; cursor: pointer; } .card summary::-webkit-details-marker { display: none; }
.card-head { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; } .card h3 { font-size: 15px; margin: 0; flex: 1; min-width: 40%; }
.card h3::after { content: " ▸"; color: var(--dim); font-size: 11px; font-weight: normal; } .card[open] h3::after { content: " ▾"; }
.card:not([open]) .detail { display: none; }
.more { border-top: 1px solid var(--line); margin-top: 6px; padding-top: 6px; }
.badge { flex: none; font-size: 11px; font-weight: 600; line-height: 18px; padding: 0 7px; border-radius: 9px; white-space: nowrap; }
.badge.you { background: var(--you); color: #fff; } .badge.you.later { background: none; color: var(--you); box-shadow: inset 0 0 0 1px var(--you); }
.badge.risky { background: var(--wait); color: #000; } .badge.due { background: var(--pill); color: var(--fg); }
.strip { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 16px; }
.cell { flex: 1 1 90px; background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 6px 10px; }
.cell b { display: block; font-size: 20px; line-height: 26px; } .cell span { font-size: 11px; color: var(--dim); text-transform: uppercase; letter-spacing: .05em; }
.cell.hot b { color: var(--you); } .cell.warm b { color: var(--wait); }
.btn { flex: none; font-size: 12px; text-decoration: none; color: #fff; background: var(--run); border-radius: 6px; padding: 3px 9px; }
.meta { color: var(--dim); font-size: 12px; margin-top: 1px; } .why { margin: 6px 0 0; }
.progress { display: flex; align-items: center; gap: 8px; margin: 8px 0 2px; font-size: 12px; color: var(--dim); }
.bar { flex: 1; height: 8px; border-radius: 4px; background: var(--pill); overflow: hidden; display: flex; }
.bar i { display: block; height: 100%; } .bar .d { background: var(--ok); }
.bar .n { background: repeating-linear-gradient(45deg, var(--run) 0 4px, transparent 4px 8px); opacity: .8; }
ol.steps { list-style: none; margin: 6px 0 0; padding: 0; }
ol.steps li { position: relative; padding: 2px 6px 6px 26px; margin: 0; }
ol.steps li::before { content: ""; position: absolute; left: 8px; top: 4px; width: 12px; height: 12px; border-radius: 50%;
  box-sizing: border-box; border: 2px solid var(--line); background: var(--card); z-index: 1; font: bold 9px/8px system-ui; color: #fff; text-align: center; }
ol.steps li::after { content: ""; position: absolute; left: 13px; top: 10px; bottom: -4px; width: 2px; background: var(--line); }
ol.steps li:last-child::after { display: none; }
ol.steps li.done::before { content: "✓"; background: var(--ok); border-color: var(--ok); } ol.steps li.done::after { background: var(--ok); }
ol.steps li.done { color: var(--dim); }
ol.steps li.now { background: var(--nowbg); border-radius: 6px; } ol.steps li.now > span > b { color: var(--run); }
.tag { font-style: normal; font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; color: #fff; background: var(--run); border-radius: 4px; padding: 1px 5px; vertical-align: 1px; }
.risk .tag { background: var(--wait); } .detail { color: var(--dim); } ol.steps li.done b { font-weight: 500; }
ol.steps li.now::before { border-color: var(--run); background: var(--run); box-shadow: 0 0 0 3px var(--nowbg), 0 0 0 4px var(--run); }
ol.steps li.next { color: var(--dim); }
.pill { display: inline-block; font-size: 11px; line-height: 16px; padding: 0 6px; border-radius: 8px; background: var(--pill); color: var(--fg); white-space: nowrap; }
.pill.guess { background: none; border: 1px dashed var(--dim); line-height: 14px; }
.risk { margin-top: 6px; padding: 4px 8px; border-left: 3px solid var(--wait); background: var(--riskbg); border-radius: 4px; font-size: 13px; }

footer { color: var(--dim); font-size: 11px; margin-top: 18px; }
</style></head><body>
${strip(ctx)}
${boards}
<footer>Made from the .md boards, ${esc(when)}. ${live ? "Live: ticks save to the board." : "Read-only copy, reloads every 10 seconds."}</footer>
${OPEN}${live ? SCRIPT : ""}</body></html>`;
}

export function renderBoards() {
  writeFileSync(join(hub, ".claude", "board.html"), pageHtml(false));
}

if (import.meta.url === `file://${process.argv[1]}`) renderBoards();
