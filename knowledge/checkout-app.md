# Checkout app (topa-app-checkout)

What this covers: the custom Shopify app that customises checkout, Thank you and order status for the APP stores: its two halves, extensions and functions, admin pages, data flows, hosting (Fly.io, Trigger.dev), deploys, dev and testing rules, partner installation, feature history, common tasks.
Sources: [H5] [H25] [H26] [H27] [H28] [H29] [H30] [H31] [Plan S10] [Plan S11] [Plan S13] [Plan sec 3] [S1] [S2] [S3] [S4]
Sorted from the KT files on 2026-12-29.

## The two halves
- Repo `epam/topa-app-checkout`. The Shopify CLI ships both halves together [H25].
- `app/`: embedded Remix v2 admin app (Vite, Polaris, flat routes, Prisma session storage, Admin API 2024-10). Hosted on Fly.io. No tests [H25].
- `extensions/`: 19 UI extensions (Preact; checkout, Thank you, order status targets) and 4 Shopify Functions (JS to Wasm). Shopify hosts them; most business logic is here [H25].
- Best short summary: the repo's CLAUDE.md on `feat/aop-integration`. Volodymyr keeps his own local copy; agree on one shared file. README.md is the stock template [H25].
- Code came from the previous vendor SDG ("code from SDG", 2025-06-16). SDG names (`sdg:translations`, `sdg:app`) are live data; don't rename [H25] [H30].
- Checkout extensibility needs Shopify Plus; all partners are on Plus [H30] [S1 1:51:46].

## Admin pages
- Home: links; shows "Finish Setup for Translations" when saved entries differ from `DEFAULT_TRANSLATION_KEYS`. Finish Setup writes missing defaults, keeps saved ones [H25].
- Custom Checkout Styles: per checkout profile picks base/bold font files and saves with `checkoutBrandingUpsert`. Never used by the team: the checkout config was copied from the old store with a GraphQL query [H25] [S1 1:59:09].
- Save also sends fixed H1-H3, button fonts and LARGE corner radius; Reset nulls the whole designSystem and customizations. No undo [H25] [H31].
- Extension Translations: one JSON editor card per entry; Save writes that entry. Lets the client change texts without a redeploy [H25] [S1 2:00:59].
- Tasks & Bulk Jobs ("APP-sync"): not in the nav, does not work (below) [H25] [H27].
- Pixels page: dead SDG code; redirects to Home on render, and the app has no web-pixel extension. Don't revive it [H25] [H27].

## Extensions and functions (short catalogue)
- Functions: `bopis-rules` (local pickup options and instructions, API `unstable`, most fragile), `bopis-location-reorder` (store chosen on the storefront goes first), `bundle-discount-controller` (cart transform expanding CTO bundles), `quantity-limits` (cart validation) [H25] [H26].
- Why the bundle function: Shopify's Bundles app spreads the discount over all items; Apple wanted the main product at full price and the whole discount on the other item(s). Volodymyr wrote it, with the per-item price metafields [H26] [S1 2:07:35] [S1 2:13:52].
- Why the reorder: Shopify auto-selects the first pickup option, so buyers could order to the wrong store. Matches on the exact location name: renaming a location breaks it silently [H26] [S3 16:23] [S3 19:49].
- Activation is per shop and done by hand: bundle-discount-controller active, quantity-limits inactive (Checkout rules), "Reorder Delivery by Location" listed under delivery customisations [H26].
- Main UI extensions: applecare-parent-validation (invisible, must be placed), smb-guest-user-form, terms-and-conditions, tax-id-block, personal-pickup-info, pickup-location-confirmation-message, shipping-message-block, estimated-shipping-block, line-item-details, checkout-attributes-block, wire-transfer, trade-in-block, trade-in-shipping-label (Thank you), line-item-monthly-price, gift-wrap-product, gift-wrap-message, order-note, checkout-cart-link-ui, buy-again-button [H26].
- AOP extensions (Mykhailo): line-item-monthly-price, the Thank-you trade-in message, trade-in-block reworked [H30] [S2 1:06:21] [S4 1:19:24].
- The Thank-you block dropped its label button because Dipli issues the shipping label only after the order exists [H26] [S4 1:29:06].
- Not every extension is placed on checkout [S1 2:00:59]. Placement on APPStaging Demo (19 Dec 2026) is listed in [H26].
- `buyerJourney.intercept` is deprecated on 2026-07; terms, tax ID, SMB form and pickup person depend on it [H26].
- Checkout Blocks (B2B payment methods, renaming, reordering) is a separate store app, not ours [Plan S11] [S3 16:23].

## Data flows
- Texts: JSON metafields `<namespace>/<key>`, written twice (app installation and shop). Admin reads the installation copy, checkout reads the shop copy [H27].
- Namespaces: SDG entries `sdg:translations`; new entries `apple:translations` (monthly_price, trade_in_message) [H27] [S1 1:56:32].
- Edit only values, never keys: a changed key falls back to built-in English. No history: copy the JSON first [H27] [S1 2:04:37].
- A new default string in an existing entry doesn't reach a store until that card is saved [H27].
- The app reads the `apple` product, location and shop metafields (pickup messages, toggles, pre-order, quantity limit) but never writes them [H27].
- Pickup messages are per language code on the location, because Shopify couldn't translate location metafields (checked about 8 months ago) [S3 19:49].
- SMB: `orders/create` webhook copies company name and VAT id to customer metafields; skipped silently with no offline session [H27].
- Theme to checkout contract: line properties (`_uuid`, `__bundle_*`, `_preOrder`, trade-in, `_aop_monthly`) and cart attributes (`_aop_trade_in`, `__selected_location`). Renaming either side breaks silently [H27].
- The store's Custom Pixel is merchant code; only link is the `return_to_cart_clicked` event. A Horizon store needs the pixel pasted separately [H27].

## APP-sync (Tasks & Bulk Jobs)
- Meant to rebuild `apple.apl_VariantLocationAvailability` for the whole catalogue via bulk operations and Trigger.dev [H27].
- Never used, doesn't work: key and namespace swapped, wrong task folder, SDK v3 vs v2 CLI. Trigger account deleted for inactivity [H27] [S1 2:04:54].
- Shopify Flow "Update Product Variant Metafield Location Availability" keeps the metafield current [H27] [Plan S10].
- Leave Run alone. Fix and set up Trigger only if a bulk fill is ever needed; otherwise retire the page, jobs, tables and `trigger-dev-epam` [H27].
- No Trigger access is needed [Plan sec 3] [H27].

## Hosting: Fly.io and Trigger.dev
- Fly apps `app-checkout-epam` (APP-Stage, serves APPStaging, production) and `app-checkout-epam-demo-store` (APP-Demo, serves APPStaging Demo). Region sea, 1 shared CPU, 1 GB, port 8081, 1 GB volume at `/data` [H25] [H28].
- Per-app Fly configs are gitignored; get them with `fly config save -a <app>` and keep as `fly.stage.toml` / `fly.demo.toml` [H28]. Mykhailo shared his local config files [Plan S13].
- Fly [env] still holds the old Trigger keys in plain text. Don't paste a saved config into tickets or docs. The Shopify API secret must be a Fly secret [H28].
- Fly account is Hy Serure's: he shares the login and gives a one-time code per sign-in; he pays [H28] [Plan sec 3].
- Fly was a fallback after EPAM AWS deployment failed even with DevOps help [H28] [S1 1:53:01].
- Risk (unverified): SQLite may sit on the ephemeral filesystem and reset on each deploy. Check with `fly ssh console`; open the app on each store after a Fly deploy [H25].
- `trigger/` holds the self-hosted Trigger server config; don't redeploy it [H28].

## Fly config files in the KT folder
These are Mykhailo's shared local configs (fly.toml, fly.stage.toml, fly.demo.toml) plus a file named env, which was not opened. Settings only here, no key values. [raw fly*.toml]
- fly.toml and fly.demo.toml are identical: both point to the APP-Demo app `app-checkout-epam-demo-store`. So a bare `fly deploy` in that folder deploys to APP-Demo, not to production. [raw fly*.toml]
- fly.stage.toml points to `app-checkout-epam` (APP-Stage, production). It differs only in the app name and URL, the Shopify API key, number style (8_081) and a missing `auto_extend_size_threshold` on the volume. [raw fly*.toml]
- All three: region sea, PORT 8081, force HTTPS, auto start/stop with 1 machine always on, process `app`, 1 GB volume `data` at /data, 1 shared CPU, 1024 MB. This matches H25/H28. [raw fly*.toml]
- [env] settings: PORT; SCOPES (the Admin API scopes: products, checkout branding, files, themes, pixels, customer events, inventory, locations, orders, customers); SHOPIFY_API_KEY (the app's client id, one per app); SHOPIFY_APP_URL (the Fly URL); TRIGGER_API_URL (the self-hosted `trigger-dev-epam` server); TRIGGER_API_KEY and TRIGGER_PUBLIC_API_KEY. [raw fly*.toml]
- Warning: the Trigger secret and public keys are in plain text in all three files. They are the same staging-type keys in stage and demo. That is the same pattern as the known partner problem, "a staging key in a production Fly config". Trigger was never used on our stores. [raw fly*.toml] [Plan S13] [H28]
- No Shopify API secret is in these files, which matches "the secret must be a Fly secret". The env file (1.2 KB) probably holds secrets; it was not opened (guess). [raw fly*.toml] [H28]
- These files do not show the `write_delivery_customizations` scope that H25 says the configs disagree on. [raw fly*.toml] [H25]

## Deploys: app deploy vs Fly deploy
- `npm run config:use`, then `npm run deploy` (`shopify app deploy`): extensions, functions and app config. Releases at once to every store with the app; `--no-release` to release from the dashboard [H28] [S3 56:15].
- `fly deploy -c fly.stage.toml` or `-c fly.demo.toml`: admin pages, webhooks, Prisma, default texts. A bare `fly deploy` uses whatever fly.toml is in the folder [H25] [H28] [S3 57:00].
- Before the AOP work, only extensions were deployed via the CLI; the Fly app was redeployed for the first time in about 1.5 years for the AOP texts [S1 1:56:32] [H28].
- Order: Fly first when server code handles a new webhook or scope or new texts; then the app deploy; then open the app on each store. Checkout app before a dependent theme change [H28].
- Last deploy 2026-12-14 (AOP) went to APP-Demo [H25]. Mykhailo had not yet deployed the AOP changes to the stage store on 18 Dec [S1 1:56:32].
- Rollback: `shopify app release --version <name>`; Fly: `fly releases`, then `fly deploy --image <ref>` [H31].

## Dev and testing rules
- Never run `npm run dev` against APP-Stage or APP-Demo: `automatically_update_urls_on_dev = true` repoints the shared app to your tunnel [H28] [Plan sec 3].
- Use your own dev app (`npm run config:link`) and dev store; don't commit the new toml [H28].
- Tests: `npm run test:extensions` (vitest, happy-dom); only extensions have tests. Typecheck with `npx tsc -p extensions/<name>`. Run `npm run typegen` after editing a function query [H29].
- Preact rules (API 2026-07, PR #22): named `Extension` export, signals not hooks, one module per target, interceptors read live values [H29].
- Shared helpers are copied per extension (translations.js x15, buyerJourney.js x4, events.js x7): fix every copy [H29].
- Tests pin SDG oddities on purpose; ask before "cleaning up" [H30].
- No CI; no lockfile; `npm run lint` fails [H25] [H29].
- Branches: `main` has 2.8; `feat/aop-integration` = main + AOP, deployed to APP-Demo [H29].

## Partner installation
- We don't deploy to partner stores. Package (patch, changed files, whole project) goes to Hy, who publishes it in Bloomfire with Shivali Gupta [H5] [H31].
- Partners follow SDG's installation guide v2.1 in Bloomfire (outdated in places): own Partners app, own Fly app, `config:link`, `config:push`, `deploy`, Custom distribution install link, then Finish Setup [H30] [S3 57:53].
- Only two partner problems so far: the Admin API token (now via API requests; Mykhailo recorded a video), and a failing function because a production Fly config had the staging app's key (Volodymyr found it) [H30] [Plan S13] [S3 57:53].
- Partners set up their own checkout and order pages [Plan S11] [S3 16:23].

## Feature history (short)
- 2025-06-16 SDG import; 2025-07-22 Mykhailo's vendor-transfer set-up (new config, Fly, Trigger, env) [H30].
- The app first lived in Mykhailo's own partner account (no EPAM partner access yet), then moved to the EPAM partner org (2025-10-07). The old app can probably be deleted [S1 1:49:09] [S2 1:06:21] [H25].
- 2025-10 to 2026-10, Volodymyr: bundle transform, CTO messages, reorder function, cart link, buy again, analytics event, Preact migration [H30].
- 2026-11-11 Release 2.8 squash into main; 2026-11-17 to 12-14 AOP on `feat/aop-integration` [H30].

## Common tasks
- New translatable extension: generate, copy translations.js, add `[[extensions.metafields]]` in `apple:translations`, add defaults, Fly deploy, app deploy, then Finish Setup, place the block, add languages [H31].
- Change settings: edit `[extensions.settings.fields]`; renaming a key drops saved values [H31].
- Release to a store: test, `config:use`, Fly deploy if `app/` or `prisma/` changed, `npm run deploy`, accept scopes, Finish Setup, place blocks, activate functions, run a real checkout [H31].

## Where sources disagree
- Functions: the handbook lists 4; in S1 Mykhailo saw only 2 in the dashboard and said there were no more [H26] [S1 2:09:52].
- Wire transfer: Mykhailo had never seen it and thought it might not be placed; the handbook lists it on the demo Thank you page [S1 2:00:59] [H26].
- Partner function failure: the handbook says function; Mykhailo wasn't sure if it was a webhook or a function [H30] [S3 57:53].
- Scopes: three copies (two tomls, Fly SCOPES) already disagree on `write_delivery_customizations` [H25].

## Open questions
- Does the SQLite DB survive a Fly deploy? Nobody has checked [H25].
- Shopify Partners EPAM access: the access table says "from January", but the row is garbled [Plan sec 3].
- Admin API 2024-10 is out of support: who does the upgrade, and when? Ask Volodymyr [H28] [H29].
- Retire APP-sync and `trigger-dev-epam`, or fix it?
- Can the old app in Mykhailo's partner account be deleted? [S1 1:49:09]
- Which CLAUDE.md copy is the shared one? [H25]
