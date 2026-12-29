# 4631947989 · Faster collection and cart pages

Goal: item 10 of Alex's Horizon scan. Load the card stylesheets once per page and the global CSS only where it's used, measured before and after.
Task file: ~/hub/tasks/4631947989-horizon-scan-fixes.md (read "Our part" item 10 and "Item 10 plan"; Dmytro approved the plan on 2026-12-29).
Repo: ~/hub/repos/topa-app-horizon, base main (9f32cf0, pulled 2026-12-29).
Branches: bugfix/4631947989-card-styles-once (PR A), then bugfix/4631947989-lazy-global-css (PR B). Worktree per branch under .claude/worktrees/<branch>.

What we know:
- component-card-product-slider.css (snippets/card-product-slider.liquid:34) and component-net-monthly-pricing.css (snippets/net-monthly-pricing.liquid:16) are linked once per card. NMP renders from about 20 places, the cart drawer carousels and cart lines among them.
- snippets/custom-head-styles.liquid: ac-modal.min.css render-blocking on every page; ac-modal-custom, component-apple-care-modal and fontawesome deferred; store locator CSS render-blocking when settings.enable_my_store_locator is on (the header uses the locator).
- Repo rules: CLAUDE.md, /migration-gate (Gate L via Playwright, real Lighthouse via the Chrome DevTools MCP lighthouse_audit, mobile, median of 3). No !important. Head order is load-bearing; measure CLS after any head or CSS change (knowledge/theme-code-and-translations.md).
- Dev theme: `shopify theme dev -s <APPStaging Demo store>` from the worktree. Give the preview link in your result. Don't commit templates, section groups or settings_data.
- One browser for all: the Playwright server at localhost:8931 is shared.

Good result:
- Baseline and after numbers (Lighthouse + Gate L) for home, collection, product and cart.
- Each card stylesheet linked once per page; AppleCare and store locator CSS don't block where they aren't needed; no new layout shift at 375 / 768 / 1440; cart drawer, cart page, NMP modal, AppleCare modal and store locator drawer look and work the same.
- /migration-gate passes; a PR text per branch (title "fix: ...", target main).
- A short custom-style.css proposal for Hy in the result (size, unused share per template, how to split). No code for it.

## Status (2026-12-29, thread)
Blocked on measuring: the sandbox blocks appstaging-demo.myshopify.com (connect EPERM), so `shopify theme dev` can't start: no dev theme, no preview link, no baseline yet. Unblock: Dashboard > Domains > add appstaging-demo.myshopify.com. Real Lighthouse also needs Chrome remote debugging (board item).

Code ready in both worktrees, staged, not committed (the repo forbids committing before /migration-gate passes, and Gate L/V need the store):
- PR A, bugfix/4631947989-card-styles-once: new snippets/card-stylesheets.liquid keeps the FIRST link of each card sheet (card-product-slider, price-carousel, net-monthly-pricing, energy-rating; all four are per card, not two) in captured lists of cards and drops the repeats. Wired into main-collection, search-results, collection_slider, conversion-module (page render; the Search & Discovery render keeps every card's links because apl-recommendations.js may drop any card), _cart-products, and the drawer's cart lines. A card rendered on its own (PDP) keeps its link.
- PR B, bugfix/4631947989-lazy-global-css, store locator only (my call 2026-12-29): the plan's premise didn't hold. ac-modal.min.css is the shared modal engine's sheet (23 snippets incl. energy labels on every card) and hides adopted modals, so deferring it would flash modals open; it, the AppleCare sheet (already deferred) and Font Awesome stay. The store locator sheet is split: blocking keeps the header button/popover, mobile bar, drawer closed state and backdrop, plus every rule with !important (no new ones, lint baseline unchanged), 12 KB; the drawer's insides go to new component-my-store-locator-drawer.css (14.6 KB), deferred right after it, blocking on the stores page. Script check: 134/134 rules identical, no cascade-order flip. Six store locator tests now read both files.
- Checks: theme check unchanged vs main (315 errors / 375 warnings, all pre-existing). check.sh: all pass except two tests that fail only in a worktree (they read ../topa-app and the untracked ledger by relative path; both pass in the main checkout).
- custom-style.css, static part: 222 KB (196 KB without comments), 10,166 lines, 380 !important, 46 @media. By selector roughly: cart 49 KB, PDP 24 KB, header/nav/footer 17 KB, marketing 11 KB, modal 8 KB, collection 6 KB, the rest (75 KB) mixed. The unused share per template needs Gate L coverage.
- Plan update from the development coordinator (2026-12-29) answered: PR A gets the computed-style diff (collection, cart page, drawer, PDP at 375/768/1440) once the store is reachable; a static scan of the four card sheets found no shared selector with an overlapping property, so the cascade-flip risk Mykhailo warned about looks low. PR B already matches "defer only the drawer part". Disagreed on deferring ac-modal.min.css (shared modal engine, styles visible triggers, hides adopted modals); it stays, as chosen in this thread.
- Open: an independent review of both diffs was running when this was written; its findings go here when it reports.
- Measuring rule from the development coordinator: "collection" means a PLP collection shoppers browse (for example MacBook Pro), the one with the most product cards on APPStaging Demo, not a base collection (apl-ps-*). Write the exact URLs measured in the result, so before and after use the same pages.
- Independent review (2026-12-29) found 4 problems, all fixed, code-checked only so far:
  - PR A: keeping the first link INSIDE the first card broke when scripts drop single items (a conversion-module fallback drops the seed / cart products; a removed cart line leaves before the server answers; a facet morph moves the first card). Now each list prints its sheets once BEFORE the list and outside its items, and every card is stripped. card-stylesheets.liquid prints only the sheets the list really links (price-carousel.css has global price rules, so it must not reach pages whose cards never had it). Paginated grids (main-collection, search-results) print their layout's sheets up front via collection-topa-card `stylesheets: true` (grid card all four, editorial card only energy), since page 2 may need a sheet page 1 didn't. collection_slider now captures its slides before the markup.
  - PR B: the header popover and mobile bar inject the store-services list (.my-location-result__services*), so those rules went back to the blocking sheet: now 14.4 KB blocking, 12.4 KB deferred; still 134/134 rules identical, no shared-selector order flip.
  - Accepted, to check in the browser: opening the store drawer before its deferred sheet arrives shows its insides unstyled for a moment (click only, no layout shift).
- Checks after the fixes: theme check equal to main on both branches; check.sh clean except the two worktree-only tests.
- 2026-12-29, after the store was allowed: `shopify theme dev` reaches the store but fails on login: accounts.shopify.com/oauth/token, connect EPERM. Stopped as asked; host to allow: accounts.shopify.com. Baseline will run from a clean main worktree (repos/topa-app-horizon/.claude/worktrees/baseline-main), then PR A, then PR B, on the same dev theme.
