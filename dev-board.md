# Dev board
## Running
**4631947989 · Faster collection, cart** (item 10 of Alex's Horizon scan; thread High). Why: collection and cart score 74 on phones, main content ~7 s; ships to ~100 brands. Preview: https://appstaging-demo.myshopify.com?preview_theme_id=191288377529
- ✓ Plan, your go (29 Dec)
- ✓ Code for PR A: the 4 card stylesheets linked once per page, not once per card (links: home 105→59, collection 87→43, cart 59→36)
- ✓ Code for PR B: store locator drawer CSS off the first paint (12 KB); header button CSS stays
- ✓ Gate L baseline on main: 4 pages × 3 widths
- → Now: Gate L on PR A + B, every element's style compared with main (Mykhailo's cascade risk). ~1 h (guess)
- · Your Lighthouse run in Terminal, visible Chrome, 3 runs × 4 pages × 2 themes. ~15 min, script coming
- · I check the PRs against the task, then a fresh QA thread (cart drawer, cart page, NMP, AppleCare, store locator; 2 brands). ~1–2 h
- · You get before/after, screenshots, what wasn't tested, PR texts. Then you review and merge
- · custom-style.css proposal for Hy (no code)
- Risk: Volodymyr's open branch touches 2 of the same files; whoever merges second rebases

**Tools · Meeting transcript recorder** (thread Medium, reach as hub-1e). Menu bar app: records mic + Mac sound after "Everyone agreed?", transcribes on this Mac (Whisper, en/uk/ru), saves to knowledge/raw/meetings.
- ✓ App built, whisper.cpp and model installed
- ✓ Live mic test: Ukrainian almost word for word; freeze after Start fixed
- → Now: echo test with speakers, Wi-Fi-off check. ~30 min (guess)
- · How-to, delete test transcripts (your OK), merge note for me, then QA
- **Board · Visual task progress** (thread Medium): the boards page shows each running task as a card with a progress bar and a step timeline. → Now: building. ~1 h (guess)
## Waiting for me
- [ ] Meeting recorder: OK to delete the test transcripts in raw/meetings/daily
## Next
- Items 7–9 of Alex's scan, after item 10
## Done
- 2026-12-29: demo store and Shopify login domains allowed, shopify.dev for docs
- 2026-12-29: Shopify Dev MCP added (user scope, telemetry off)
