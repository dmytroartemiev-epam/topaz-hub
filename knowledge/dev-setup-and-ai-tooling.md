# Dev set-up and AI tooling

What this covers: local set-up for the theme and the checkout app, Claude Code (plain sessions, CLAUDE.md, the orchestrator), quotas, the Playwright MCP and its rules, the checker scripts.
Sources: [H3] [H5] [H6] [H8] handbook; [Plan 3] [Plan 7] [Plan 11] [Plan S2] [Plan S13] [Plan S14] [Plan S15] KT plan; [S2 mm:ss] 21 Dec, [S3 h:mm:ss] 22 Dec.
Sorted from the KT files on 2026-12-29.

## Tools to install
- git (recent: G10/G11 use `git merge-tree --merge-base`; non-interactive autosquash needs 2.44+), Node 20 + `npm i -g @shopify/cli`, Python 3, flyctl, Claude Code with the company licence [H8] [Plan 3].
- flyctl is only for deploying the checkout app's admin to Fly.io [S2 11:30] [Plan S13].
- Clone the three repos side by side [Plan 3].

## Theme (topa-app): what the repo is
- Everything deployable is in `theme/`. No build step, no bundler, no test suite, no lint config; files upload as they are [H3].
- CLAUDE.md at the root is the best one-page summary [H3].
- Root README.md, release-notes.md and translation.yml are Dawn's stock files, not ours [H3].
- package.json still names SDG's repo (`TeamSDG/apple-shopify`) [H3].

## Theme: running it locally
- `shopify theme dev` inside `theme/` (or `--path theme` from the root); pick APPStaging Demo. It creates or reuses your own development theme (dev themes belong to the CLI user) and syncs within seconds [H3] [Plan 3].
- The dev theme renders whatever branch is checked out in that folder; switching branches changes what you and every agent see [H3].
- `theme dev` uploads your local `config/settings_data.json`; without `--theme-editor-sync` your file overrides editor saves on that dev theme. Handy for settings states; never commit dev-state JSON [H3].
- Pull editor JSON from a store theme: `shopify theme pull --theme <id> --only "templates/*.json" --only "sections/*.json" --only "config/settings_data.json"` inside `theme/`. Pull from the live theme before a release, or from a feature's draft theme for its JSON [H3].
- Ignore `shopify.theme.toml.sample` and the npm scripts (`dev`, `start`, `pull:staging`): SDG leftovers pointing at SDG's old store `apple-x-sdg-staging-plus`. `npm start` would overwrite your local JSON from it. CLAUDE.md's Commands section still describes them: ignore that part [H3] [Plan 3].
- Set it up however suits you; there is no team guideline, the toml files were never used [S2 13:23] [S2 1:08:45] [Plan S2].
- Preview URLs redirect to `appstaging-demo.dev`; if the domain lapses, previews break. Always check `Shopify.theme.id` on the page [H3].
- Treat `settings_data.json` as sensitive: it holds API token settings (Storefront API, map keys). Don't add credentials or copy its values into tickets or docs [H5].

## Checkout app (topa-app-checkout): local set-up
- Use your own development app and your own development store; our two stores may not accept a dev connection (maybe not created as dev stores) [Plan 3] [S2 13:23].
- Never run `npm run dev` against APP-Stage or APP-Demo: it repoints the shared app to your machine [Plan 3].
- Deploys: `shopify app deploy` (`npm run deploy`) for extensions and functions; a Fly deploy (`flyctl`, `-c` with the stage or demo config) when the admin app changes. Mykhailo asks Claude for the exact command [Plan S13] [S3 56:15] [S3 57:00].
- Mykhailo shared his local Fly config files with Dmytro [Plan 7].
- Details: handbook H27-H31 (not covered in this note).

## Strict-mode Liquid and the checkers
- Shopify parses uploads in lax or strict mode depending on the store; nothing lets you choose. We don't know which partner stores are strict, so every delivery must be strict-clean [H3].
- APPStaging Demo parses strictly. 2.8 (`main`) is clean since PR #374 (2026-09-10); 2.7.4 is not and its lines differ [H3].
- Typical breakers: brace-wrapped render args `render 'x', { a: 1 }`, no comma after the snippet name, trailing comma, `{{ }}` inside a condition, `paginate` without `by`. Correct: `{%- render 'x', a: 1, b: 2 -%}` [H3].
- To test 2.7.4 on the demo store: test-only strict fixes on a throwaway branch, then upload the theme zip in the admin (CLI push fails) [H3].
- `shopify theme check`: Dawn's linter; misses strict-mode errors; about 9,700 pre-existing offences make a full run noise; OrphanedSnippet is unreliable [H3].
- `python3 strict-liquid-check.py theme` (repo root): port of Ruby Liquid's strict lexer plus render/include grammar; prints JSON, `"findings": []` = clean [H3].
- `.claude/scripts/gate-check.py` runs both, scoped to your diff (G1 strict Liquid, G2 theme check on added lines). G1 reports SKIP without the strict checker [H3]. Full gate list in branching-deploys-releases.md.
- Don't copy usage examples from snippet header comments: some still show the brace syntax [H3].

## Claude Code: two ways to work
- Plain session: loads CLAUDE.md; skills in `.claude/skills/` load by area (liquid-schema, pricing-market, commerce-state, styling, localization, accessibility, analytics, component-behavior, service-integration, resilience-fallback) or by name (`/release-gate`, feature-guide, browser-verification). Run `/release-gate` before committing theme code [H8].
- Plain sessions were the main mode March-October 2026: a prompt with a ticket batch and a preview URL. For bug batches Mykhailo wrote an .md with the prompt and the bug list [H8] [S3 1:16:21] [Plan S15].
- The orchestrator: used daily on AOP since 2026-10-20. Less hand-holding ("like working with a buddy"), but very expensive: for big features only [H8] [S3 1:16:21].
- Mykhailo wrote the ~90-page AOP technical doc with Claude driving the Playwright window while he was logged into the admin [S2 24:55].

## CLAUDE.md and .claude/ locations
- topa-app: CLAUDE.md, `.claude/` and `strict-liquid-check.py` are on `main` (merged at hand-over; before that main had hardly any Claude files, transcript unclear on which) [Plan 3] [Plan 7] [S2 11:59] [S3 1:29:16].
- Checkout app: Mykhailo's CLAUDE.md is only on `feat/aop-integration` (will come out of the branch in a separate commit if needed); Volodymyr keeps his own locally. Agree on one shared file [Plan S15] [S3 1:33:53] [S3 1:35:46].
- Horizon: its own `.claude/` with `/migration-gate`, `/migration-batch` and many gates (Web Vitals, visual parity, security, defect re-scan) [Plan S14] [S3 1:16:21].
- One orchestrator per developer: Mykhailo's in topa-app (built during AOP), Volodymyr's for Horizon; may need merging later. On Horizon, take Volodymyr's and adapt [H8] [S2 39:24] [S2 39:50].
- Hard-coded ids: replace Mykhailo's dev theme id (187052032185) with yours in CLAUDE.md, ORCHESTRATOR.md and the browser-verification skill; the AOP QA theme 186564772025 is also hard-coded [H3] [H8].
- Agents read `.claude/` from the main checkout, because a worktree cut from a branch without the tooling has none [H8].

## The orchestrator
- The main session follows ORCHESTRATOR.md; it writes no theme code. It takes work in, runs discovery, writes/commissions specs, decomposes, dispatches, verifies, reconciles, hands over. Sub-agents can't spawn agents [H8].
- Workstreams: tasks on one branch, with a base (current release branch), back-port targets (AOP: main), a preview, a commit style, an optional contract [H8].
- 9 agents in `.claude/agents/`: requirements-analyst, implementer, fixer (each in its own worktree, on `agent/<id>` / `fix/<id>`), gate-verifier, market-validator, backport-verifier, browser-verifier, fault-injector, contract-capture [H8].
- 13 skills; gates in `.claude/gates/RELEASE-GATES.md`; SPEC-TEMPLATE.md; contracts in `.claude/contracts/` (only `aop.json`) [H8].
- Rules: only the owner pushes or opens PRs (a push to main or release-* deploys). Hard stops for a human: push/PR/merge, any `shopify theme push|dev|pull` or `npm run dev|start|pull:staging`, merchant JSON, switching branch in the main checkout, logins/credentials, anything ambiguous [H8].
- Spec first; bugs reproduced in the browser before code; single-writer files locked per branch (locales, settings_schema.json, theme.liquid, custom-style.css, base*.css, cart.js, product-form.js, global.js, main-product.liquid, main-cart-items.liquid) [H8].
- Defaults: up to 6 small or 3 big agents at once; browser lane serial, code lane parallel [H8].
- Start: "Read ORCHESTRATOR.md and begin" / "... and continue" / "... and take on: <ticket text, path or spec>"; add "use workflows" to allow Workflow scripts. Check out the workstream branch in the main checkout first [H8].
- Use it for features with requirement sources, regression batches, multi-line work (G10/G11), browser evidence across many states; a plain session for one small bug, lookups, JSON syncs, docs, a quick `/release-gate` [H8].
- Cost: one AOP task with 8-12 agent runs took about 2-2.5 M tokens. Estimate before launching; resume a stopped agent from its output files [H8].
- Anecdote: an early run spawned about 12 sub-agents that spawned more, burned the $100 quota in about 15 minutes and none finished [S3 1:16:21].
- Clean up local `agent/*`, `fix/*`, `batch/*` branches and worktrees once merged into a workstream [H8].

## Quotas
- Personal daily quota about $100; shared project quota about $250/day via your own project token from Hy. Personal first; project quota only when it runs out (Hy's instruction; it may cost more) [H8] [S3 1:16:21] [S3 1:27:55].
- When the personal quota is gone, Claude retries the API about ten times and stops. Wait for that, then start Claude with the project token in a new terminal and `resume` the session. Resuming earlier lost the last updates for Mykhailo [H8] [S3 1:21:42] [S3 1:23:48] [Plan S15].
- Mykhailo's project token dies with his account; Dmytro needs his own from Hy. On 22 Dec Dmytro's meter showed only the $100 personal quota [S3 1:23:14] [S3 1:23:48].
- In about 90% of cases the personal quota is enough; Mykhailo hit it often only during the AOP rush [S3 1:21:42] [S3 1:29:16].
- A board update costs about $0.08-0.10 at list price (mostly resending the chat from cache); about $2 on a busy day. Kept as is for now; batching would cut it to about a third [estimated from P's usage log, 2026-12-29].
- Local models (Ollama/LM Studio on the M5 Pro, 48 GB): not now. Consider them only if we keep hitting the quota, starting with summarizing meeting transcripts before Claude reads them; code and plans stay on Claude. Installing them may need EPAM's OK [decided with Dmytro, 2026-12-29].

## Playwright MCP set-up
- One standalone server, started by you in a separate terminal and kept running: `npx @playwright/mcp@latest --port 8931`. One server serves all repos [H8] [Plan 3] [S2 15:48].
- In each repo, once: `claude mcp add --transport http playwright http://localhost:8931/mcp` (local scope, in `~/.claude.json`). The handbook says Horizon uses the `/sse` endpoint [H8] [Plan 3] [S2 16:21].
- It drops rarely (about once every few weeks): restart the server and reconnect in Claude's `/mcp` [Plan 3] [S2 17:19].
- Here the server runs as a macOS login item (com.hub.playwright-mcp, KeepAlive, headless), not by hand; reconnect in `/mcp` after it restarts [set up 2026-12-29].
- The boards page (127.0.0.1:4717) also runs as a login item, com.hub.boards, log in ~/Library/Logs/hub-boards.log. Chats can't start it: the sandbox blocks opening ports (EPERM) [2026-12-29].
- The project also lists `shopify-dev-mcp` (stdio, via npx) [H8].
- Dmytro first had trouble letting Claude open the browser itself; the separate-terminal server is the workaround [S2 15:12] [S2 15:29].

## Playwright rules (in the Claude files)
- One visible browser shared by every session and project; one driver at a time (the orchestrator holds a browser lock) [H8].
- Navigate with `browser_run_code_unsafe` → `page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })`, then wait for the element; `browser_navigate` times out on this storefront [H8].
- Enter the dev theme through the sharing endpoint (`https://appstaging-demo.dev/services/access_tokens/create_sharing/<dev theme id>?return_to=...`), then plain URLs; check `Shopify.theme.id` on every page. Never copy preview keys into commits, PRs or docs [H8].
- No downloads, no new tabs, windows or contexts, no `bringToFront()`: they steal focus from the person at the desk. Return data from `browser_evaluate` and write it with the Write tool; read assets with in-page `fetch()` [H8] [S3 1:29:16] [Plan S15].
- Never complete a checkout: abort `/checkout` and `/checkouts/*` with `page.route`, abort POSTs to `/cart` containing `checkout`, use `redirect: 'manual'` on cart fetches [H8].
- Never type credentials (the owner logs in, e.g. for B2B); never inject third-party scripts [H8].
- Judge visibility with `checkVisibility()` or computed styles, not `innerText`/`textContent` [H8].
- Settings states: edit the local `settings_data.json` in the main checkout; never commit it [H8].
- A denied `browser_run_code_unsafe` in auto mode is reported as SKIP, not worked around [H8].
- If the Claude Code sandbox blocks github.com, agents can't `git fetch`; fetch yourself when a target branch may have moved [H8].
- Headless mode: Dmytro suggested it; Mykhailo thinks it is blocked for us (untested) [S3 1:31:09] [S3 1:31:23].

## In our hub set-up (checked 2026-12-29)
- The app's network proxy blocks hosts not on the allowlist (~/.claude/apple/dangerous_allowed_domains.csv). Allowed so far: appstaging-demo.myshopify.com, accounts.shopify.com, shopify.dev (docs; search in general words). github.com stays blocked. Allowing a domain is Dmytro's call [checked 2026-12-29].
- Shopify CLI inside the app needs `SHOPIFY_HTTPS_PROXY=http://localhost:5984` (it ignores HTTPS_PROXY). The sandbox can't bind local ports, so `shopify theme dev` doesn't run in the app; `shopify theme push --development` does and gives a preview link [checked 2026-12-29].
- `shopify theme check` runs offline. On topa-app-horizon main (9f32cf0): 690 offenses in 156 of 749 files, 315 errors and 375 warnings [checked 2026-12-29].
- Playwright MCP runs as a login item on port 8931, headless (see sop/workflow.md, Browser). Horizon's render-backed gates need it: Gate L (web vitals via Playwright + CDP, `.claude/scripts/lib/cwv-*`) and Gate V call `browser_run_code_unsafe`. The Chrome DevTools tools we have are different and don't replace it [checked in topa-app-horizon CLAUDE.md and .claude/, 2026-12-29].
- VS Code shows the threads' worktrees under Source Control > Repositories when the main repo is open, with git.repositoryScanMaxDepth 4 and git.detectWorktrees on [checked 2026-12-29].
- The Chrome browser tools need Chrome open with remote debugging allowed (chrome://inspect/#remote-debugging) [checked 2026-12-29].
- Shopify Dev MCP (`npx -y @shopify/dev-mcp@latest`, npm 1.19.8): docs and API schema search, GraphQL/Liquid/theme validation, no store access. Published builds send tool inputs and results to shopify.dev; opt out with an empty ~/.config/shopify-ai-toolkit/opt-out (made 2026-12-29) or OPT_OUT_INSTRUMENTATION=true. Shopify also offers an "AI Toolkit" plugin [npm readme, 2026-12-29].
- Installed 2026-12-29 at user scope as `shopify-dev-mcp`, with OPT_OUT_INSTRUMENTATION=true. Tools: learn_shopify_api, search_docs_chunks, validate, validate_theme, feedback. Don't use feedback: it sends text to Shopify. New chats only [checked 2026-12-29].

## Where sources disagree
- MCP endpoint: the plan says add `http://localhost:8931/mcp` in each repo [Plan 3]; the handbook says Horizon uses `/sse` [H8].
- Timing of the Claude files on main: handbook (19 Dec) says on main [H8]; Mykhailo merged them on 21 Dec [S2 11:59].

## Open questions
- Which shared CLAUDE.md for the checkout app (Mykhailo's vs Volodymyr's)? Ask Volodymyr.
- Will the topa-app and Horizon orchestrators be merged, and by whom? (Hy, Volodymyr)
- Exact Fly deploy command and config file names: only in Mykhailo's shared configs / H28.
- Dmytro's project quota token: requested from Hy?
