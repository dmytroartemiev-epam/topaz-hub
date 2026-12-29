# Dev board
## Running
Paused 2026-12-29 ~19:00 for the usage limit: every thread writes its Status and stops; continue from the thread files.
**4631947989 · Faster collection, cart** — Alex's item 10: collection and cart score 74 on phones; ships to ~100 brands. Thread High. Preview: https://appstaging-demo.myshopify.com?preview_theme_id=191288377529
- ✓ Plan approved — your go, 29 Dec
- ✓ PR A coded — 4 card stylesheets once per page; links home 105→59, collection 87→43, cart 59→36
- ✓ PR B coded — store locator drawer CSS off the first paint, 12 KB
- ✓ Baseline measured — Gate L on main, 4 pages × 3 widths
- ✓ Fixes measured — Gate L on PR A + B; 16 screenshots, no visible change
- ✓ Committed — PR A 4a51cd8, PR B 8b19657, local; Gate 4b hand-checked
- → QA — code reading passed, no blocker; browser checks next session (free the Playwright browser first)
- → Your Lighthouse run ~20 min — command on the list below, visible Chrome
- · Your review — before/after, screenshots, PR texts; you merge
- Risk: Volodymyr's branch — touches 2 of the same files; whoever merges second rebases

**Tools · Meeting recorder** — menu bar app, records with consent, transcribes on this Mac into raw/meetings. Thread Medium, hub-1e.
- ✓ App built — whisper.cpp and model installed
- ✓ Mic test passed — Ukrainian almost word for word
- ✓ Echo test passed — 0 network sockets; how-to and merge note written
- → Device-switch fix — coded (8fe9de6), builds; live test next (switch output mid-recording)
- · QA ~1 h — fresh thread
- · Your checks — Wi-Fi off once; tccutil reset before the first real meeting (README)
- · Your merge

**Board · Decision cards** — "Decide:" items get option buttons; a click writes the choice into the .md. Thread Medium.
- → Building ~45 min — cards, ★ recommended, Yes/No
- · Your merge

## Waiting for me
- [ ] Ask Mykhailo for "DEFECTS_LEDGER 10 3 1.md" and where it should live (Horizon Gate 4b needs it; he leaves end of Dec)
- [ ] 4631947989: run the Lighthouse command (~20 min, 24 Chrome windows), then tell D
## Next
- Items 7–9 of Alex's scan, after item 10
## Done
- 2026-12-29: recorder test transcripts deleted, daily folder empty
- 2026-12-29: boards page cards merged into hub and live
- 2026-12-29: demo store and Shopify login domains allowed, shopify.dev for docs
- 2026-12-29: Shopify Dev MCP added (user scope, telemetry off)
