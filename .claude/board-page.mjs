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
const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
const CHECK = /^\s*- \[( |x|X|-)\] (.*)$/; // [ ] open, [x] done, [-] skipped

function board(file, live) {
  let md = "";
  try { md = readFileSync(join(hub, file), "utf8"); } catch { return ""; }
  let title = file, html = "", open = false, section = "";
  const close = () => { if (open) html += "</ul>"; open = false; };
  const end = () => { close(); if (section) html += "</section>"; section = ""; };
  md.split("\n").forEach((line, n) => {
    const box = line.match(CHECK);
    if (line.startsWith("# ")) title = line.slice(2);
    else if (line.startsWith("## ")) {
      end();
      section = line.slice(3).trim();
      html += `<section class="${section.toLowerCase().replace(/[^a-z]+/g, "-")}"><h2>${inline(section)}</h2>`;
    } else if (box || /^\s*- /.test(line)) {
      if (!open) { html += "<ul>"; open = true; }
      if (box) {
        const done = /x/i.test(box[1]), skipped = box[1] === "-";
        const data = ` data-file="${esc(file)}" data-line="${n}" data-text="${esc(box[2])}"`;
        html += `<li class="box${done ? " ticked" : ""}${skipped ? " skipped" : ""}"><label><input type="checkbox"${done ? " checked" : ""}${live ? "" : " disabled"}${data}>`
          + `<span>${inline(box[2])}</span></label>${live ? `<button class="skip" title="${skipped ? "Bring back" : "Skip"}"${data}>×</button>` : ""}</li>`;
      } else html += `<li>${inline(line.replace(/^\s*- /, ""))}</li>`;
    } else if (line.trim()) { close(); html += `<p>${inline(line)}</p>`; }
  });
  end();
  html = html.replace(/<h2>([^<]*)<\/h2><\/section>/g, '<h2>$1</h2><p class="none">Nothing.</p></section>');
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

export function pageHtml(live) {
  const when = new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
  return `<!DOCTYPE html><html><head><meta charset="utf-8">${live ? "" : '<meta http-equiv="refresh" content="10">'}
${icon}<title>Boards</title><style>
:root { color-scheme: light dark; --fg: #1d1d1f; --dim: #6e6e73; --line: #d2d2d7; --wait: #b25000; --run: #0a6ed1; }
@media (prefers-color-scheme: dark) { :root { --fg: #f5f5f7; --dim: #98989d; --line: #3a3a3c; --wait: #ff9f0a; --run: #64a8ff; } }
body { font: 14px/1.45 -apple-system, system-ui, sans-serif; color: var(--fg); margin: 16px 18px; }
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
footer { color: var(--dim); font-size: 11px; margin-top: 18px; }
</style></head><body>
${BOARDS.map((f) => board(f, live)).join("\n")}
<footer>Made from the .md boards, ${esc(when)}. ${live ? "Live: ticks save to the board." : "Read-only copy, reloads every 10 seconds."}</footer>
${live ? SCRIPT : ""}</body></html>`;
}

export function renderBoards() {
  writeFileSync(join(hub, ".claude", "board.html"), pageHtml(false));
}

if (import.meta.url === `file://${process.argv[1]}`) renderBoards();
