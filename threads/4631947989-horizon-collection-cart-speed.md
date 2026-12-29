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
