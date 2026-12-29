// Runs by itself for Lead. "load": every new or cleared chat gets the role, the board and the index.
// "stop": after an answer, reminds Lead to save, or that the chat is getting long.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const SAVE_AFTER = 8;          // answers without a saved note
const LONG_CHAT = 400_000;     // tokens in the chat (the limit for every chat, sop/workflow.md Costs); reminds again every 50,000
const TIDY_DAYS = 7;

const hub = join(homedir(), "hub");
const dev = process.env.HUB_ROLE === "development";
const stateFile = join(hub, ".claude", dev ? "development-state.json" : "lead-state.json");
const now = Date.now();
const read = (f) => { try { return readFileSync(f, "utf8"); } catch { return ""; } };
const json = (t) => { try { return JSON.parse(t); } catch { return {}; } };
const state = json(read(stateFile));
const keep = (s) => writeFileSync(stateFile, JSON.stringify({ ...state, ...s }));
try { (await import("./board-page.mjs")).renderBoards(); } catch {} // boards page for the Browser panel; a broken page never stops this hook
try { // the live boards page, started at chat start and after every answer so it comes back if it stopped; a second copy exits by itself
  const { spawn } = await import("node:child_process");
  spawn(process.execPath, [join(hub, ".claude", "board-server.mjs")], { detached: true, stdio: "ignore" }).unref();
} catch {}

if (process.argv[2] === "load") {
  const part = (f, max) => {
    const t = read(join(hub, f));
    return t.length > max ? `${t.slice(0, max)}\n(cut: ${f} is too long, shorten it)` : t;
  };
  let out = part(dev ? "roles/development-coordinator.md" : "roles/project-coordinator.md", 5000);
  for (const [f, max] of [["sop/preferences.md", 1500], [dev ? "dev-board.md" : "project-board.md", 3500], ["knowledge/index.md", 1300]])
    out += `\n\n# ~/hub/${f}\n${part(f, max) || "(nothing here yet)"}`;
  const tidied = state.tidied ?? now;
  if (now - tidied > TIDY_DAYS * 864e5) {
    out += "\n\nA tidy of ~/hub is due. Offer it to me in one line after your first answer.";
    keep({ saved: now, answers: 0, warned: 0, tidied: now });
  } else keep({ saved: now, answers: 0, warned: 0, tidied });
  console.log(out);
  process.exit(0);
}

const input = json(read(0));
if (input.stop_hook_active) process.exit(0);

const notes = ["", "knowledge", "tasks", "roles", "sop", "threads"];
const newest = Math.max(0, ...notes.flatMap((d) => {
  const dir = join(hub, d);
  if (!existsSync(dir)) return [];
  const deep = d === "knowledge" || d === "tasks";
  return readdirSync(dir, { recursive: deep }).filter((f) => String(f).endsWith(".md"))
    .map((f) => { try { return statSync(join(dir, String(f))).mtimeMs; } catch { return 0; } });
}));

// the last answer in the chat's log says how many tokens the chat holds
let size = 0;
for (const line of read(input.transcript_path ?? "").trimEnd().split("\n").reverse()) {
  const e = json(line), u = e.message?.usage;
  if (!u || e.isSidechain) continue;
  size = (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
  break;
}

const saved = newest > (state.saved ?? 0);
const answers = saved ? 0 : (state.answers ?? 0) + 1;
const level = size < LONG_CHAT ? 0 : 1 + Math.floor((size - LONG_CHAT) / 50_000);
let say = "";
if (level > (state.warned ?? 0))
  say = `This chat now holds about ${Math.round(size / 1000)}k tokens, and every answer pays for all of it. That's the 400k limit. Save what isn't in ~/hub yet. Then tell me in one line that it's saved and I can type /clear, or that we should finish this topic first.`;
else if (answers >= SAVE_AFTER)
  say = `Nothing was saved in the last ${SAVE_AFTER} answers. If we learned or decided something, save it in ~/hub now. If not, just say: nothing to save.`;

keep({ saved: saved ? now : state.saved ?? now, answers: say ? 0 : answers, warned: level });
if (say) { console.error(say); process.exit(2); }
