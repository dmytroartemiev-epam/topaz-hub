# How a task runs
Read this when a task starts. It's how we usually work, not a law: if you see a better way, say so.

## Steps
1. Check the notes and the code first. Tell me in short what is asked, what is unclear and what you recommend. Challenge it if it's the wrong solution.
2. Small and easy to undo: just do it. Cart, checkout, prices, customer data, app access, live theme settings or many brands: show me a short plan and wait for my go.
3. One task, one code thread, one worktree. At most three code threads at once. Change only what the task asks; other ideas go on the board.
4. We build for about 100 brands in different countries. Differences go into settings, metafields or metaobjects, not into code for one brand.
5. QA (roles/thread-qa.md) tests what the change can reach, on a typical brand and the one that differs most. Languages, tax and checkout only if the change touches them. Problems go back to the code thread.
6. Then the development coordinator shows me what changed, screenshots, the preview link of the dev theme, what wasn't tested and the pull request text. I review and merge.
7. Coordinators send each other one message to hand over a task and one with the result. If it needs more back and forth, bring it to me. Chat names in ListAgents (hub-xx) change after a restart: when not sure which one is P or D, first send one line "are you D?" and wait, don't send the task to a guess. (2026-12-29: the 400k rule reached two threads before D)

## Costs
- Look in the notes first. Open raw files only when the notes don't have the answer.
- At most three subagents per job, split by file, so nothing is read twice. Reading and searching use Sonnet (the default for subagents). Plans, code and reviews use Opus: pass model opus.
- Context: 400k tokens per chat for everyone (both coordinators, every thread). At 400k: save, then /clear or compact (coordinators), or hand over to a successor (threads, roles/thread.md). Not before, unless a topic ends. (asked 2026-12-29)
- Threads run on Medium. High is for big plans, hard bugs, cart and checkout.
- Before a job that could cost more than about $5, tell me the rough cost and wait.

## Names
- With a ticket: "TICKET · Goal in plain words", for example "ABC-123 · Fix wrong cart discount". For QA: "ABC-123 · Test the discount fix".
- Without a ticket: "Topic · Goal", for example "Notes · Sort the first KT files". When a ticket is created later, put its number in the name. Never make up a number.
- Under 40 characters, because the sidebar cuts long names.
- When it's done, close or archive the thread. Don't write "done" in the name.
- The same ticket number goes in the task file (tasks/ABC-123-cart-discount.md), the branch and the pull request title. For branches and pull requests follow the team's rules from our notes (knowledge/branching-deploys-releases.md). If the notes don't say, ask me. Branches and files keep their first name.
- A name is set once, when the thread starts (start_thread title); no tool can rename it later. So make it clear from the start. If the goal changes completely, open a new thread.
- What waits for me goes on the board under "Waiting for me", not in the name.

## Browser
- Theme work: the app's sandbox can't bind local ports, so `shopify theme dev` doesn't run in a thread. The thread uses `shopify theme push --development -s <store>` (no local server), pushes again to the same theme id to swap code, and measures the Shopify preview URL. Shopify CLI inside the app needs `SHOPIFY_HTTPS_PROXY=http://localhost:5984`. Always share the dev theme's preview link with me so I can check (asked 2026-12-29).
- Playwright: one server (`npx @playwright/mcp@latest --port 8931`), connected for every chat. It runs as a login item (~/Library/LaunchAgents/com.hub.playwright-mcp.plist): starts at login, restarts if it drops, log in ~/Library/Logs/playwright-mcp.log. Mykhailo runs it by hand in a terminal; we automated it so a Mac restart doesn't need me (2026-12-29). It runs headless (--headless, asked 2026-12-29: the window kept popping up in front of me); show me screenshots when I need to see it. Still one browser for all, so only one thread drives it at a time. Follow the repo's CLAUDE.md browser rules. Horizon's Gate L (speed) and Gate V (visual) run through it.
- Before a thread that needs the browser, check the server answers (`curl -s -o /dev/null -w '%{http_code}' http://localhost:8931/mcp` gives 400; lsof is blocked in the app). If not, read the log and tell me; don't start a second copy. If node changes version (nvm), the path in the login item must change too.
- Lighthouse (real scores, to compare with someone else's): I run the Lighthouse CLI in Terminal from a script the thread writes, in a visible Chrome window, never headless, and I get a before/after summary with the reports and screenshots (asked 2026-12-29). The Chrome DevTools MCP's Lighthouse has no performance score, so it doesn't replace that.
- `claude` commands (mcp add, plugins) don't run inside the app: give them to me for Terminal.
