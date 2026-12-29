# AOP financing and trade-in (with NMP and the old trade-in)

What this covers: what AOP is, who does what, the two APIs, prices/discounts/bundles, the trade-in flow, the checkout hand-off and extensions, the sandbox checkout, delivery state, limitations, the partner documents, and the pre-AOP NMP and trade-in. Settings are in aop-settings.md.
Sources: [H1] [H4] [H6] [H11] [H15] [H21] [H24] [H32] [Plan 4] [Plan 5] [Plan 8] [Plan S1] [Plan S17] [AOP guide] [ND ...] (Nemanja's AOP Word docs) [S2] [S3] [S4]
Sorted from the KT files on 2026-12-29.

## What AOP is
- Financing through LiftForward (Apple Upgrade+ and Standard plans) and trade-in through AOP's Trade-In Kit (run by Dipli). It replaces NMP monthly prices and the old trade-in [H32]. ND expands AOP as "Apple Offers Platform" [ND Release Notes]; Mykhailo did not remember the name [S4 2:04].
- Retail only. B2B keeps NMP and the old trade-in; no AOP script, figure or request for B2B [H32] [AOP guide p77].
- Built by Mykhailo from 20 Oct to 16 Dec 2026 with the Claude orchestrator (workstream `aop`), under fixed deadlines. It is the largest single change in the theme, plus three checkout extensions [H32] [S3 1:21:42].
- The theme only shows figures and embeds the kit. The shopper never applies for credit on the storefront: they choose LiftForward as the payment method in checkout (`liftforward-payments`, an offsite payment) [H32] [AOP guide p4].

## Who does what
- LiftForward: plans, monthly prices, catalogue sync (on their side, no admin access for us), the payment app, the financing application [H32] [S4 34:20]. Prices follow Shopify within a few minutes [ND Prices].
- Dipli: AOP's trade-in partner. The kit is an iframe from the SDK. Dipli checks the device after the order, emails the shipping label, and tells LiftForward to take the value off the loan [Plan S17] [S4 22:29] [ND Checkout Ext].
- Theme: shows figures, embeds the kit, writes line properties, pushes trade-in analytics [H32] [S4 22:29].
- Checkout app (ours): the three AOP extensions [H32]. Its texts are edited in the app [S3 56:15].
- Custom pixel: adds `aop_monthly` and `trade_in_session` to product entries and `paymentReferrer` (host of the external payment site, else "none") to the purchase event [H32] [H21].
- Contact: there is no LiftForward account for us. LiftForward is reached only through Hy; developers are sometimes invited to the calls [H1] [Plan 4].

## The two APIs
- LiftForward Products API: single products (cards, browse modules, a PDP line with no add-ons). Keyless GET, at most 50 variant ids, once per page view, lazy near the viewport, 10 s timeout. It needs the storefront domain whitelisted by LiftForward [H32] [AOP guide p10, p82].
- AOP Bridge SDK `getPromotions({items:[{sku,quantity}]})`: sets (the cart, PDP plus add-ons, bundles, PDP 2.0 protection options). Script URL per environment from theme settings, loaded once, https only [H32] [AOP guide p82].
- Other SDK calls: `getTradeInUpToPrices()` (cached 1 h) and `createTradeInSession()` -> `createTradeInElement()` -> `getTradeInResults()` (10 s each). The theme never calls `createSession` or `redirectToConfirmation` [AOP guide p83].
- A cart can get a plan that none of its products shows alone [H32] [S4 54:32].

## Prices, discounts and bundles
- Pick rule: AOP Financing Plans Offered filters (all, or Upgrade+ only when offered), then AOP Financing Offer picks (lowest monthly or lowest total cost). The theme only sorts what the API returns [AOP guide p10] [S4 54:32].
- Long form (a settings text with tokens) on PDP callouts, tiles, browse modules, PLP cards. Short form "[monthly]/mo. for [n] mo." (locale files) everywhere else [AOP guide p10].
- New: Partner stripe and bento box cards on a Dynamic Collection now get a monthly [H32] [S4 34:20].
- Cart = one set: one plan for the whole cart, each row shows its share (±1 cent). One unfinanceable line, or a total outside plan limits, removes every monthly in the cart. By design [H32] [AOP guide p21].
- Cart discounts: each line at its paid price after line and order-level discounts (codes included). The automatic-discount fix was added during development [H32] [S4 10:27]. Same product on two lines at two prices: sent once at the average, split back by price [ND Prices].
- PDPs and cards show the price without discounts, because Shopify applies discounts in the cart [H32].
- A code entered later inside checkout is not reflected: `_aop_monthly` is written before checkout [H32].
- AppleCare+ and other protection add-ons are financed; checking one re-prices the device lines as a set [AOP guide p19]. Free gifts ($0) and trade-ins do not change the monthly [ND Prices].
- Bundles ("Bundle and save."): priced as their components at in-bundle prices (`apl_bundle_item_prices`), read in the cart from `/cart?view=aop-components` [ND Prices] [H32]. No monthly if a component also sits elsewhere at another price, or AOP answers in another currency [ND Prices].
- No monthly for $0 lines, pre-sale products, B2B [AOP guide p10]. The theme never shows an NMP figure in place of a missing AOP one [AOP guide p27].

## Trade-in flow
- PDP 1.0, PDP 2.0 and the cart card open the kit. Done returns a session and an estimate; Edit replaces, "No trade-in" removes [AOP guide p29].
- Line properties: `_tradeInEligible`, `_tradeIn_device`, `_tradeIn_value` (minor units), `_tradeIn_session`, `_lf_trade_in_session_ids` (LiftForward's copy). `_uuid` gets `-tradein`. Cart attribute `_aop_trade_in` marks an AOP trade-in cart [H32] [AOP guide p81].
- Never lowers a price. Dipli validates after the order; LiftForward deducts the value from the financing via `_lf_trade_in_session_ids` [H32] [S4 31:40].
- One trade-in per cart line, any number of lines [AOP guide p33]. Offered on every product in AOP mode except pre-sale, gift cards, AppleCare/SecondWarranty types, all-$0 products [AOP guide p32].
- "Up to" amount: AOP returns one per line (phone, computer, tablet, watch), mapped from product type; otherwise the fallback number from settings [AOP guide p31] [S4 1:08:23].
- Keeping the trade-in across options of a base collection was a fix made during AOP (before, a variant switch lost it); a setting turns it off [S4 34:20] [H32].
- Analytics: Started, each kit step, Completed/Declined to `window.APLdigitalData`, for Pavel. The kit dispatches the step events; the theme listens [AOP guide p35] [S4 10:27] [S4 31:40].
- Trade-in only (financing not AOP) is supported in the theme, but how Dipli pays the shopper then is untested and unknown [S4 47:42].

## Checkout hand-off and extensions
- At a theme Checkout button, `aop-financing.js` writes each financeable line's finished message to `_aop_monthly`, waits for the cart quote (max 5 s), then opens checkout [H32] [AOP guide p37].
- Express buttons, typed `/checkout`, Back into checkout and cart permalinks skip this, so no monthly [H32] [AOP guide p38].
- Line Item Monthly Price (`line-item-monthly-price`, cart-line-item.render-after): prints `_aop_monthly` under the line; wording from theme setting Checkout Line Message (AOP) [ND Checkout Ext].
- Trade In Block (`trade-in-block`, existed before AOP): Yes/No. "No" removes the four trade-in properties, "Yes" restores them; answer saved as order attribute `tradein` (the label text) [H32] [ND Checkout Ext]. Old behaviour was the same idea for the old trade-in [S4 1:19:24].
- Thank-you block (`trade-in-shipping-label`): text only. It first had a label-download button, but Dipli makes the label only after the order exists, and fetching it would have needed a backend in our app, so it was dropped [S4 1:27:35] [Plan S17].
- Order: checkout app first, then theme, then pixel [H32]. Checkout-step extensions need Shopify Plus [AOP guide p39]. Release with `npm run config:use` then `npm run deploy` [AOP guide p49].
- Flow hides LiftForward for B2B ("Hide Liftforward for B2B") [H24].

## Sandbox checkout (demo store)
- LiftForward is installed as a payment method on the demo store [S3 11:35].
- One order per email in the sandbox: use a new random email each time [H32] [S4 1:10:58].
- No verification code is emailed; LiftForward gave a fixed sandbox code (see H32 and Plan S17). Then approve in the payment simulator; you land on Shopify's thank-you page, order paid [H32] [S4 1:24:53].
- The sandbox answers in USD; dev-store figures can mix currencies. Do not "fix" that in the theme [H32].
- Chrome may block the sandbox kit host (Local network access permission); the kit refuses IP or http://localhost pages [AOP guide p80].

## Delivery state
- Delivered 16 Dec 2026 as patches and zips for 2.7.4 and 2.8, plus the checkout app and the pixel. Patch only until the Horizon release [Plan 8] [H32].
- Not merged into topa-app main. Branches: `feature/aop-integration` (theme), `feat/aop-integration` (checkout app, rebased onto main, runs on APP-Demo) [Plan 8] [H32].
- Not on APPStaging: LiftForward did not configure their app, payment and sync for APPStaging [Plan 8].
- Partners are expected to install it in January [Plan 8] [S4 1:19:24]. Nobody uses it yet [S4 1:19:24].
- Both patches have identical content and must strict-apply; gate G11 checks this. Every change must pass `strict-liquid-check.py` and `git apply --check --whitespace=error` on 2.7.4 and main (temporary `GIT_INDEX_FILE`) [H32] [H4] [H6].
- Never ship your dev `settings_data.json`; only the JSON the feature needs [H32].
- 23 Dec: the promotions API answered 500 on the demo store cart (also on the 2.8 + LiftForward theme), so no cart monthly and no checkout message; the LiftForward checkout still worked. If it still fails, raise it with Hy for LiftForward [Plan 8] [S4 1:10:58] [S4 1:18:47].
- Horizon: AOP is not ported yet; Dmytro takes the port [H32] [Plan 5]. CCD II was taken out of AOP on 10 Dec and lives on `feature/ccd2` [H32].

## Limitations and troubleshooting
- Most "AOP doesn't show" reports: provider settings, missing slug or SDK URL, domain not whitelisted, product not in LiftForward's catalogue. Read the guide's troubleshooting chapter before the code [H32].
- Look for `<script id="aop-config">` (absent = AOP off), `data-aop-state` on lines, console prefixes `[AOP financing]`, `[AOP trade-in]`, `AOPBridge:` [AOP guide p79].
- Stale monthly after a price change: ask LiftForward (through Hy) to sync again [H32] [S4 34:20].
- Apostrophe thousands separator (`1'234.00`) cannot be used: the checkout gate refuses quotes [H32].
- `paymentMethod.type` comes as `customOnsite` (docs: `customOnSite`): compare without case [H32].
- One currency per store, store-wide settings (no per market), plan names in one language, product types must not be translated [AOP guide p78].
- Returning from checkout and re-adding the same product can make a second cart row [AOP guide p78].
- During development LiftForward's side had many bugs (add-ons missing, discounts ignored); they fixed them [S4 1:24:53].

## Partner documents (Nemanja, published for partners)
- [ND Release Notes]: what AOP adds/changes/keeps. [ND Financing Use Cases]: journey, touchpoints, FIN criteria, test cases. [ND Trade-in Use Cases]: journey, Dipli steps, tracking, TI criteria.
- [ND Prices]: which price is financed, discounts, bundles. [ND Settings]: every setting. [ND Checkout Ext]: the three extensions.
- [ND Landing Page]: AOP Financing hero. [ND Copy]: fallbacks, translation, markets, B2B. [ND Troubleshooting]: first checks, limitations.
- [ND Accessibility]: audit findings on AOP surfaces. [ND Performance]: what loads when, time limits.
- The AOP feature guide was written by Mykhailo for Nemanja, who turned it into these docs to share with partners [S4 1:24:53] [S3 1:36:18]. `.claude/contracts/aop.json` holds the integration facts for the Horizon port [H32].

## NMP and the old trade-in (pre-AOP)
- NMP: price ÷ months from settings (e.g. 5000/12), no integration [S4 8:25] [Plan S17]. `snippets/net-monthly-pricing.liquid`, placements product_card, pdp, cart_line_item, cart_payment_block [H15].
- Providers: First-party (price ÷ `nmp_price_calculation`, legal modal), Third-party (merchant JS `nmp_tp_<placement>_javascript`, gets cents), Test mode (`enable_nmp_test_mode`, up to 3 plans) [H15] [S4 34:20].
- "CTO" settings mean PDP 2.0; every text has an SMB (`b2b_`) twin [S4 2:04] [H15]. APPStaging runs NMP test mode [H15].
- We inherited NMP; no bugs or partner questions in 1.5 years. Partners mostly use their own widgets (e.g. Klarna) [S4 9:44] [S4 19:34].
- Old trade-in: informative only. Texts in settings, device values from a metafield, saved as line properties; no integration, nobody processes it [Plan S17] [S4 22:29] [H11].
- AOP rule: an empty AOP text falls back to its NMP or old trade-in twin [H32]. In `net-monthly-pricing.liquid` retail renders `aop-monthly-pricing`, B2B keeps NMP [H15].

## Where sources disagree
- Thank-you block: guide 7.4 has a Shipping label URL and a download button shown after "Yes"; ND Checkout Ext v1.2, H32 and S4 1:27 say text only, no settings, shown when a line carries a session. Guide is older.
- Checkout message: guide 7.2 has an app text "From {{monthly}} with Apple Upgrade+" and a 100-character limit; ND v1.2 has the theme setting Checkout Line Message (AOP), 200 characters, apostrophes refused.
- "No" in Trade In Block: guide removes only `_lf_trade_in_session_ids`; H32 and ND remove all four trade-in properties. ND adds the cart marker (handbook: `_aop_trade_in`).
- Cart bundles: guide 6.4 prices the bundle's own variant; ND Prices prices components at in-bundle prices.
- Checkout busy state: guide shows a spinner; ND Accessibility/Performance say dimmed with a progress cursor, nothing added.
- Trade-in credit: ND Trade-in Use Cases summary says "with a toggle for applying it as a Cart discount"; all other sources say it is never deducted. Guide's "Show Cart Total After Trade-In" is not in ND Settings.
- Partner route: H32 says the usual partner route (Bloomfire); Plan S1 and S2 40:41 say the patch was for one partner and went through a Box folder.
- PDP API: S4 54:32 says the promotions API serves the PDP; at S4 1:16:30 he corrects it to Products API on PDP, promotions in the cart (matches H32).
- ND Accessibility: 17 findings in the summary, 16 in the table, "four not fixed" vs three listed.

## Open questions
- Is the 23 Dec promotions-API 500 fixed? When will LiftForward set up APPStaging?
- Which partner gets the patch first, and through Box or Bloomfire?
- Does the code on the branches match ND v1.2 or the guide (thank-you block, checkout message, bundles)?
- Which order fields does Dipli read (open with AOP, guide 6.5)? LiftForward reading the session ids is not yet seen at a live checkout.
- Production SDK URL and Products API host are not in the notes; only "listed in the setting's help text".
- Trade-in-only mode: how is the shopper paid?
