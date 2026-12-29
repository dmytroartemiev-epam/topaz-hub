# 4631947989 · Horizon fixes from Alex's scan

## What and why (project coordinator)
Source: Wrike 4631947989 "Misc Horizon bugs from Alex", created by Hy on 2026-12-23, status In Development (PDF in tasks/). Alex scanned the Horizon theme code and sent 10 "issues to fix".

**Who does what** (Dmytro, 2026-12-29): Volodymyr told Dmytro to take points 7-10; Volodymyr does the first ones. Dmytro starts from 10 and works back, so they meet in the middle. Not confirmed yet: whether Volodymyr also answers the questions 4-6.

**Our part, in Alex's words:**
- 10. Faster collection and cart pages. Lighthouse, simulated phone, median of 3 runs, preview bar off, no apps: home 83, collection 74, product 80, cart 74. Main content took about 7 seconds on the collection and cart pages. Their copy had no Adobe tag and none of our images, so real pages are heavier. Causes they see:
  - each product card adds its own style links (card-product-slider.liquid, net-monthly-pricing.liquid); the cart page carries 187 of them and its HTML is 865 KB;
  - the store locator, AppleCare modal and Font Awesome load on every page, used or not;
  - custom-style.css is 222 KB and loads everywhere. "This is legacy architecture, what can be done to improve here?"
- 9. Cleanup: 11 uses of deprecated image filters (img_url, img_tag), an unbalanced tag in snippets/pdp-price.liquid, 9 files over Shopify's template complexity limit.
- 8. Test leftovers: four test templates (collection.cyberweektest, collection.migrated-banner-test, list-collections.migrated-test, page.migrated-sectionstest), image links to appstaging.dev in marketing-style.css, and a second identical copy of that 766 KB file.
- 7. templates/product.json uses 20 blocks that blocks/_product-details.liquid doesn't list as allowed. It uploads and renders, but theme check reports 20 errors.

**Why it matters:** Hy put it into Horizon 3.0. Slow collection and cart pages cost shoppers on every partner store, and theme check errors and test leftovers would ship to ~100 brands at go-live.

**What's unclear:**
- 10 is partly a question ("what can be done?"). Is the expected answer fixes, a proposal for Hy, or both? My guess: fix the clear wins, propose the custom-style.css work. Hy decides scope.
- Do the four test templates or the duplicate stylesheet have any use left (a preview link QA still uses)? Ask Volodymyr before deleting.
- Item 9's "9 files over the complexity limit": which files, and does splitting them change behaviour? To be found in the code.

**Good result:**
- 10: our own baseline measured the same way as Alex (Lighthouse mobile, median of 3, preview bar off) on a Horizon dev theme on APPStaging Demo; then the clear wins (each card stylesheet loaded once; locator, AppleCare modal and Font Awesome only where used) with before/after numbers, and no new layout shift at 375 / 768 / 1440. custom-style.css: a short proposal for Hy, no rewrite now.
- 7-9: theme check clean for these items, test leftovers gone, nothing visible changes.
- Cart page changes: a short plan and Dmytro's go first (workflow step 2).
- One pull request per item or small group, into Horizon main, branches bugfix/4631947989-<slug>.

**Notes that apply:** horizon.md (repo rules, /migration-gate, Core Rules: no !important), theme-code-and-translations.md (Performance and CLS lessons: head order is load-bearing, measure CLS after any head or CSS change), branching-deploys-releases.md.

## Plan, status, result (development coordinator)

### Item 10 plan (2026-12-29, go from Dmytro 2026-12-29; thread running)
What the code shows (local main 9f32cf0, 21 Dec; GitHub fetch blocked here, Dmytro pulls):
- component-card-product-slider.css and component-net-monthly-pricing.css are linked inside the card and NMP snippets, so once per card. NMP renders from about 20 places, the cart drawer carousels and cart lines among them.
- custom-head-styles.liquid loads ac-modal.min.css render-blocking on every page, plus ac-modal-custom, component-apple-care-modal and fontawesome.min.css deferred. The store locator CSS (two files) is render-blocking whenever settings.enable_my_store_locator is on, and the header uses the locator, so it's on every page.

Steps, one code thread, worktree off main:
0. Baseline: `shopify theme dev -s <APPStaging Demo>` makes the dev theme; share its preview link. Real Lighthouse mobile, median of 3, preview bar off, on home, collection, product and cart (Chrome DevTools MCP, else Dmytro runs it in Terminal), plus Gate L. The staging store has apps, so compare our before/after, not Alex's scores.
1. PR A, bugfix/4631947989-card-styles-once: move the two card stylesheet links out of the per-card snippets into the sections and snippets that render the cards, so each page links each one once. No CSS change. Risk (Mykhailo, KT 3, 43:36-47:54): a repeated link re-applies the file later in the cascade, and in topa removing a duplicate custom-style.css broke styles. So check with a computed-style diff of every element on collection, cart page, cart drawer and PDP at 3 widths; any difference gets fixed or reported.
2. PR B, bugfix/4631947989-lazy-global-css: store locator only (Dmytro, 2026-12-29). Its CSS is split: header button, popover, mobile bar and drawer closed state stay blocking (12 KB), the drawer's insides are deferred (14.6 KB). ac-modal.min.css stays blocking: it is the shared modal engine's sheet (23 snippets, energy labels on every card), styles visible triggers and hides modals, so deferring it would flash them (thread, 2026-12-29; my earlier premise was wrong). The AppleCare sheet and Font Awesome are already deferred.
3. After each PR: Lighthouse + Gate L again, CLS at 375 / 768 / 1440, the full /migration-gate.
4. custom-style.css: a short proposal for Hy (size, unused share per template from Gate L coverage, how to split it). No code. In Horizon it is linked once, has 397 !important and many Horizon snippets cite its line numbers, so it is load-bearing; Mykhailo: cleaning it is near impossible, rewriting from zero is easier.

Cart: PR A changes only where stylesheets are linked on the cart page and drawer, not cart logic. QA opens the cart drawer, cart page, NMP modal, AppleCare modal and store locator drawer on a typical brand and the one that differs most.

### Status (development coordinator, 2026-12-29 17:35)
- Thread "4631947989 · Faster collection, cart" (successor tab 928C1370 in the Development coordinator session; details in threads/4631947989-horizon-collection-cart-speed.md, Status).
- Dev theme 191288377529 on APPStaging Demo, preview https://appstaging-demo.myshopify.com?preview_theme_id=191288377529. Gate L baseline on main done (4 pages × 3 widths). PR A cuts stylesheet links home 105→59, collection 87→43, cart 59→36; PR B takes 12.4 KB off the blocking path.
- Chrome DevTools MCP can't connect from the thread, and its Lighthouse has no performance score. So real Lighthouse: Dmytro runs a script from the thread in Terminal (asked: main on its own unpublished baseline theme, PR A+B on the dev theme, 3 runs median, pb=0).
- Collection = the PLP with the most cards, not a base collection. Daily note given to Dmytro 2026-12-29 (open questions: Volodymyr on item 8 templates, Hy on custom-style.css scope, Alex on the collection URL measured).
- Queued to the thread at 17:33, maybe not delivered yet: the baseline-theme + Lighthouse-script request and the shopify.dev note. After a restart, check its Status and resend if it doesn't mention them.
- Next for me: PR checks against the task, then a QA thread, then the summary with the preview link and PR texts.
