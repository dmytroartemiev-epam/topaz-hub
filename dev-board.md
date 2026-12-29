# Dev board
## Running
- 4631947989 · Faster collection, cart (item 10 of Alex's Horizon scan, High). Why: collection and cart score 74 on phones. Fix: PR A links the 4 card stylesheets once per page, not once per card (cart 59→36 links); PR B moves the store locator drawer CSS off the first paint (12 KB). Now: Gate L baseline done, measuring PR A + B and checking every element looks the same. Next: your Lighthouse run (script coming), then QA, then PR texts. Preview: https://appstaging-demo.myshopify.com?preview_theme_id=191288377529
- Tools · Meeting transcript recorder (Medium). Menu bar app: records mic + Mac sound after "Everyone agreed?", transcribes on this Mac (Whisper), saves to knowledge/raw/meetings. Now: live mic test passed (Ukrainian almost word for word), freeze after Start fixed. Next: echo test with speakers, Wi-Fi-off check, how-to, merge note. Thread: hub-1e.
## Waiting for me
- [ ] Meeting recorder: OK to delete the test transcripts in raw/meetings/daily
## Next
- 4631947989: Volodymyr's bugfix/4602352882 (240 files, not merged) also changes collection_slider and conversion-module; whoever merges second rebases
## Done
- 2026-12-29: demo store domain allowed (4631947989 unblocked)
- 2026-12-29: Shopify Dev MCP added (user scope, telemetry off)
- 2026-12-29: recorder model downloaded, live mic test passed
