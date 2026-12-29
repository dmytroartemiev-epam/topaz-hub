// Safety gate. Runs before every shell command and file edit, in every permission mode.
// deny = never. ask = you get a prompt. No output = normal permission rules decide.
// It reads command text, so it can be fooled by a script that hides a command.
// The real protection is that this machine holds no production store tokens.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// ---- edit these two lists ----
const TEST_STORES = [];             // your dev stores, e.g. "my-dev.myshopify.com": Claude may write to these without asking
const PROTECTED_BRANCHES = ["main", "master", "production", "release", "live", "staging"];
// ------------------------------

const answer = (permissionDecision, why) => {
  console.log(JSON.stringify({
    hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision, permissionDecisionReason: why },
  }));
  process.exit(0);
};
const deny = (why) => answer("deny", `Blocked: ${why} A person has to do this outside Claude.`);
const ask = (why) => answer("ask", why);

let input;
try { input = JSON.parse(readFileSync(0, "utf8")); }
catch { console.error("guard: could not read the tool call, so it is blocked"); process.exit(2); }

const tool = input.tool_name ?? "";
const args = input.tool_input ?? {};

// ---- file edits ----
if (/^(Edit|Write|MultiEdit|NotebookEdit)$/.test(tool)) {
  const file = String(args.file_path ?? args.notebook_path ?? "").replaceAll("\\", "/");
  if (/\/knowledge\/raw\//.test(file)) deny("knowledge/raw holds the original sources and is never edited.");
  if (/\/shopify\.(theme|app)[^/]*\.toml$/.test(file)) ask("This file can switch on live pushes or change app access. OK to edit?");
  if (/\/\.env[^/]*$/.test(file)) ask("This is a secrets file. OK to edit?");
  if (/\/\.claude\/(settings[^/]*\.json|hooks\/)/.test(file)) ask("This changes the safety settings. OK to edit?");
  process.exit(0);
}
if (tool !== "Bash" && tool !== "PowerShell") process.exit(0);

// ---- shell commands ----
const RISKY = ["LIVE", "ALLOW_LIVE", "PUBLISH", "FORCE", "ALLOW_MUTATIONS", "ALLOW_UPDATES", "ALLOW_DELETES"];
const cmd = readable(String(args.command ?? ""));
if (new RegExp(`SHOPIFY_FLAG_(${RISKY.join("|")})\\b`).test(cmd)) deny("this variable switches on live or forced changes.");
if (/shopify/i.test(cmd))
  for (const name of RISKY) if (process.env[`SHOPIFY_FLAG_${name}`]) deny(`SHOPIFY_FLAG_${name} is set in this shell.`);
if (/\b(themePublish|themeDelete)\b/.test(cmd) && /\b(curl|wget|shopify)\b/.test(cmd)) deny("this API call puts a theme live or deletes one.");
if (/knowledge\/raw/.test(cmd) && /(>\s*\S*knowledge\/raw|\b(rm|mv|tee|truncate|shred|dd|chmod|chown|sed\s+(-\S+\s+)*-i)\b[^;&|]*knowledge\/raw|\bcp\b[^;&|]*\s\S*knowledge\/raw\S*\s*$)/m.test(cmd))
  deny("knowledge/raw holds the original sources.");

const parts = cmd.split(/&&|\|\||[;|\n&]|\$\(|`/).map((s) => s.trim()).filter(Boolean);
let question = null;
const later = (why) => { question ??= why; };       // keep looking for a deny before asking

for (const part of parts) {
  if (/^(git\s+(commit|log|grep|show|diff)|grep|rg)\b/.test(part)) continue;   // text, not a command

  // Shopify CLI, also through npx, pnpm exec, bash -c "..."
  const m = part.match(/(?:^|[\s"'/])(?:@shopify\/cli(?:@\S+)?|shopify(?:\.cmd)?)[)"']?(?:\s+--)?\s+((?:theme|app|store|auth|config|hydrogen|plugins|organization|webhook|version|help|search|upgrade)\b[^"']*)/);
  if (m) checkShopify(m[1].trim().replace(/\s+/g, " "));

  if (/\bgit\b.*\bpush\b/.test(part)) checkPush(part);
  if (/\b(gh\s+pr|glab\s+mr)\s+merge\b|\bgh\s+api\b.*\/merge\b/.test(part)) deny("a person merges.");
  if (/\bgh\s+(workflow\s+run|release\s+create|run\s+rerun)\b|\bglab\s+(ci\s+(run|trigger)|release\s+create)\b/.test(part))
    later("This can start a pipeline or a release. Go ahead?");
  if (looksLikeRelease(part)) later("This script name looks like a deploy, publish or release. Run it?");
}
if (question) ask(question);
process.exit(0);

// Drops text that isn't a command: commit messages, pull request texts and notes written to .md or .txt files.
function readable(text) {
  return text
    .replace(/\\\r?\n/g, " ")
    .replace(/^([^\n]*<<-?\s*(['"])(\w+)\2[^\n]*)\n[\s\S]*?\n[ \t]*\3(?=\W|$)/gm,
      (all, first) => (/\b(git\b[^&|;]*\bcommit|gh\s+pr|glab\s+mr)\b[^&|;]*<<|>\s*[^\s&|;]+\.(md|txt)["']?\s*<<|<<[^&|;]*>\s*[^\s&|;]+\.(md|txt)["']?\s*$/.test(first) ? first : all))
    .replace(/(\bgit\b[^\n;|&]*\bcommit\b[^\n;|&"']*(?:-\w*m|--message)[\s=]*)("[^"$`]*"|'[^']*')/g, '$1""');
}

function looksLikeRelease(part) {
  const m = part.match(/\b(?:npm|pnpm|yarn|bun)\s+(.*)$/);
  if (!m) return false;
  const words = m[1].split(/\s+--(?:\s|$)/)[0].split(/\s+/);
  if (/^(i|ci|install|add|remove|uninstall|view|info|why|ls|list|outdated)$/.test(words[0])) return false;
  return words.some((w) => !/[/.]/.test(w) && !w.startsWith("-") && /deploy|publish|release/i.test(w));
}

function checkShopify(rest) {
  const has = (re) => re.test(` ${rest} `);
  const envs = (rest.match(/(?:^|\s)(?:-e|--environment)(?=[\s=])/g) ?? []).length;

  if (/^theme publish\b/.test(rest)) deny("theme publish puts a theme live.");
  if (/^theme delete\b/.test(rest)) deny("theme delete can't be undone.");
  if (/^app (deploy|release)\b/.test(rest)) deny("this releases an app version.");
  if (/^store delete\b/.test(rest)) deny("this deletes a store.");
  if (has(/\s--allow-mutations(?=[\s=])/)) deny("--allow-mutations lets a query change store data.");
  if (/^theme (push|dev|rename|share)\b/.test(rest)) {
    if (has(/\s--(live|allow-live|publish)(?=[\s=])/)) deny("this flag touches the live theme.");
    // short flags: -l live, -a allow live, -p publish
    if (has(/\s-[a-zA-Z]*[lap][a-zA-Z]*(?=[\s=])/)) deny("-l, -a and -p touch the live theme.");
  }
  if (/^theme (push|pull|publish|delete|rename)\b/.test(rest) && envs > 1)
    deny("one command must not write to several stores.");

  const readOnly = /^(version|help|--help|--version|search|theme (check|list|info|pull|console|profile|package|language-server|metafields pull)|app (info|build|config validate|function (build|run|typegen|info|schema)))\b/;
  if (readOnly.test(rest) || has(/\s--help\b/)) return;

  if (/^theme (dev|push|preview|share)\b/.test(rest)) {
    const store = rest.match(/(?:^|\s)(?:-s|--store)[\s=]+(\S+)/)?.[1]?.replace(/^https?:\/\//, "").replace(/\/$/, "");
    const full = store && !store.includes(".") ? `${store}.myshopify.com` : store;
    if (full && TEST_STORES.includes(full) && !has(/\s(--force|-f)\b/)
        && (!/^theme push\b/.test(rest) || has(/\s(--unpublished|--development|-u|-d)(?=[\s=])/))) return;
    later(`This writes to ${full ?? "a store that isn't named in the command"}. Go ahead?`);
    return;
  }
  if (/^app dev\b/.test(rest)) { later("app dev changes the app on its development store. Go ahead?"); return; }
  later("This Shopify command isn't on the read-only list. Go ahead?");
}

function checkPush(part) {
  const words = part.slice(part.search(/\bpush\b/) + 4).trim().split(/\s+/).map((w) => w.replace(/["']/g, "")).filter(Boolean);
  const plain = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (/^(-o|--push-option|--repo|--receive-pack|--exec)$/.test(w)) { i++; continue; }
    if (/^--(force|force-with-lease|force-if-includes|mirror|delete|all|branches|prune)(=|$)/.test(w) || /^-[a-z]*[fd]/.test(w))
      deny("force push, pushing every branch and deleting remote branches are off.");
    if (w === "--tags" || w === "--follow-tags") later("Pushing tags can start a release. Go ahead?");
    if (/^\d*>/.test(w)) break;
    if (!w.startsWith("-")) plain.push(w);
  }
  if (/\$/.test(part) || plain.some((w) => /[*$]/.test(w))) later("Can't tell which branch this pushes to. OK?");
  const refs = plain.slice(1);                          // the first word is the remote
  if (refs.length === 0) refs.push("HEAD");
  for (const ref of refs) {
    if (ref.startsWith("+") || ref.startsWith(":")) deny("force push and deleting remote branches are off.");
    let target = ref.split(":").pop().replace(/^refs\/heads\//, "");
    if (target === "HEAD" || target === "@") {
      if (/\bgit\s+-C\b/.test(part) || /(^|[;&|\n]\s*)cd\s/.test(cmd)) { later("Push without a branch name, from another folder. OK?"); continue; }
      try {
        target = execFileSync("git", ["branch", "--show-current"], { cwd: input.cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
      } catch { target = ""; }
      if (!target) { later("Can't tell which branch this pushes to. OK?"); continue; }
    }
    if (target.startsWith("refs/tags/")) later("Pushing a tag can start a release. Go ahead?");
    if (PROTECTED_BRANCHES.some((b) => target.toLowerCase() === b || target.toLowerCase().startsWith(`${b}/`)))
      deny(`"${target}" is protected and may be connected to a live theme.`);
  }
}
