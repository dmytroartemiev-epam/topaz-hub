// Turns project-board.md and dev-board.md into one page, .claude/board.html, for the Browser panel.
// lead.mjs runs it at the start of a chat and after every answer. The page reloads itself every 10 seconds.
// The .md files stay the source: edit those, never the html.
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const hub = join(homedir(), "hub");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");

function board(file) {
  let md = "";
  try { md = readFileSync(join(hub, file), "utf8"); } catch { return ""; }
  let title = file, html = "", open = false, section = "";
  const close = () => { if (open) html += "</ul>"; open = false; };
  const end = () => { close(); if (section) html += "</section>"; section = ""; };
  for (const line of md.split("\n")) {
    if (line.startsWith("# ")) title = line.slice(2);
    else if (line.startsWith("## ")) {
      end();
      section = line.slice(3).trim();
      const cls = section.toLowerCase().replace(/[^a-z]+/g, "-");
      html += `<section class="${cls}"><h2>${inline(section)}</h2>`;
    } else if (/^\s*- /.test(line)) {
      if (!open) { html += "<ul>"; open = true; }
      html += `<li>${inline(line.replace(/^\s*- /, ""))}</li>`;
    } else if (line.trim()) { close(); html += `<p>${inline(line)}</p>`; }
  }
  end();
  html = html.replace(/<h2>([^<]*)<\/h2><\/section>/g, '<h2>$1</h2><p class="none">Nothing.</p></section>');
  return `<article><h1>${inline(title)}</h1>${html}</article>`;
}

export function renderBoards() {
  const stamp = new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
  const page = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="10">
<title>Boards</title><style>
:root { color-scheme: light dark; --fg: #1d1d1f; --dim: #6e6e73; --line: #d2d2d7; --wait: #b25000; --run: #0a6ed1; }
@media (prefers-color-scheme: dark) { :root { --fg: #f5f5f7; --dim: #98989d; --line: #3a3a3c; --wait: #ff9f0a; --run: #64a8ff; } }
body { font: 14px/1.45 -apple-system, system-ui, sans-serif; color: var(--fg); margin: 16px 18px; }
h1 { font-size: 17px; margin: 0 0 6px; }
h2 { font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: var(--dim); margin: 14px 0 4px; }
ul { margin: 0; padding-left: 18px; } li { margin: 3px 0; } p { margin: 4px 0; }
.none { color: var(--dim); }
.waiting-for-me h2 { color: var(--wait); } .running h2 { color: var(--run); }
.done { color: var(--dim); font-size: 13px; }
article + article { border-top: 1px solid var(--line); margin-top: 18px; padding-top: 14px; }
code { font: 12px ui-monospace, Menlo, monospace; }
footer { color: var(--dim); font-size: 11px; margin-top: 18px; }
</style></head><body>
${board("project-board.md")}
${board("dev-board.md")}
<footer>Made from the .md boards, ${esc(stamp)}. Reloads every 10 seconds.</footer>
</body></html>`;
  writeFileSync(join(hub, ".claude", "board.html"), page);
}

if (import.meta.url === `file://${process.argv[1]}`) renderBoards();
