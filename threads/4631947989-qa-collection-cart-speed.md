# 4631947989 · Test the speed fixes (QA)

Goal: find out if PR A and PR B of item 10 are safe for Dmytro to merge. You test; you don't fix. Role: ~/hub/roles/thread-qa.md.
Task in Dmytro's words: ~/hub/tasks/4631947989-horizon-scan-fixes.md, item 10 and "Item 10 plan". Expected results come from there: pages load fewer stylesheets and less blocking CSS, and nothing a shopper sees or uses changes.
Code thread's file (PR texts with QA click-paths, gate report, measurements): ~/hub/threads/4631947989-horizon-collection-cart-speed.md.

What to test:
- PR A 4a51cd8 on bugfix/4631947989-card-styles-once, PR B 8b19657 on bugfix/4631947989-lazy-global-css, both on main 9f32cf0, not pushed. Repo ~/hub/repos/topa-app-horizon; read the diffs with git there (no worktree needed, you change no code).
- Preview with A+B: https://appstaging-demo.myshopify.com?preview_theme_id=191288377529 (main for comparison: preview_theme_id=191290048697).
- Checks already run by the code thread: migration gates 0-8, L, V (computed-style diff of every element, 0 differences); Gate 4b skipped (ledger file missing).

Rules for this run:
- Dmytro may be running Lighthouse on both themes: don't change their theme settings or files. A test that needs a setting off (store locator off) goes on your own unpublished copy (shopify theme push --unpublished, SHOPIFY_HTTPS_PROXY=http://localhost:5984), deleted when you're done.
- Test carts are fine on the demo store; no orders.
- No Xcode on this Mac: for Safari use Playwright's WebKit and say so under Not tested.
- Shared Playwright browser: close it when you're done.
- Shopify docs: shopify.dev or the Shopify Dev MCP, in general words.

Good result: the report in this file as thread-qa.md asks: first line ready / not ready / ready except, then problems, then Not tested and why, and how each pass was seen. Size: M.

## Status (QA thread, 2026-12-29 ~19:00)
Checks (size M), expected results from the task: fewer stylesheet links and less blocking CSS; nothing a shopper sees or uses changes.
- ✓ Preview holds the commits: the 11 changed theme files pulled from theme 191288377529 are byte-identical to 4a51cd8 + 8b19657 (shopify theme pull, cmp).
- ✓ Code read, PR A: the strip matches the cards' exact tag string (`asset_url | stylesheet_tag` in all four snippets). Every collection-topa-card caller (main-collection ×3, search-results) has its up-front sheets under the same condition. Editorial card links only energy-rating, as printed. Where the drawer carousels can show (header-actions `drawer_carousels`), all four sheets are already loaded deferred. Elsewhere a grid collection or search now always gets all four up front: a page whose cards never linked one (all pre-sale, so no price-carousel) gains price-carousel.css and its global `.price-item` rules. Edge case, to check in the browser if such a collection exists. Morph: the printed links are plain (no media=print), so a section morph can't switch them off.
- Finding (code read, to confirm in browser): PR A's header-actions change wraps only the EMPTY drawer state (`force_empty: true`), so it's a no-op. The filled drawer (cart-drawer-lines, drawer carousels via cart-drawer-carousel-slide → card-product-slider) is untouched and keeps one link per card. No harm; the PR text's "cart (page and drawer)" overstates it. Fix: later (reword PR text now).
- ✓ Code read, PR B: only one template contains 'stores-locator' (page.stores-locator-map), so the drawer sheet is blocking exactly there.
- Blocked: the shared Playwright browser says "already in use" (another chat holds it); my own headless Chrome can't start (sandbox blocks its socket); curl now gets Shopify's bot check (429 "Verifying your connection"). Browser checks not started: collection (390/1440, filter, page 2), add to cart + drawer on a page with and without cards, cart page (line prices = drawer, remove, qty, back), PDP NMP + AppleCare modals, store popover/drawer right after load on slow network, store locator off copy, WebKit.
