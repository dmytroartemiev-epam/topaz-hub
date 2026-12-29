# Analytics and the custom pixel

What this covers: the storefront tracking channels (Adobe Launch data layer, GTM-style dataLayer, Shopify custom events), the checkout Custom Pixel and what it sends, the AOP additions, how pixel changes reach partners, and who verifies them.
Sources: [H21] [H24] [H27] [H32] [H5] [Plan S18] [Plan] [S3]
Sorted from the KT files on 2026-12-29.

## People and ownership
- Pavel Salkevich (analytics) verifies every pixel or data-layer change. We have no Adobe access [H21] [Plan] [S3 39:52].
- Pavel collects every partner's analytics in his own dashboards. Ask him what to send and where [Plan S18] [S3 39:52].
- How Mykhailo worked with him: Pavel names the event, the object and the properties, but gives no code. You implement it, raise any limits (for example data you can't get), and he checks the result. Communication was never a problem [S3 32:39].
- The Launch property (rules, the `adobeTrack*` functions, what it fetches) belongs to the analytics team and is outside git. We push what they specify [H21].
- Pixel changes are done by whoever works on the pixel, together with Pavel [Plan S18].

## Three storefront channels
- Adobe Launch data layer: `window.APLdigitalData.push({...})` plus Launch-owned functions. It carries page data, product and cart data blocks, add-to-cart, list impressions, marketing iframe clicks and the AOP trade-in funnel [H21].
- GTM-style e-commerce: `dataLayer.push({ event, ecommerce: { items } })` in GA4 shape, with the events `view_item_list`, `select_item`, `view_item`, `add_to_cart`, `remove_from_cart`, `view_cart` and `begin_checkout` [H21].
- Shopify custom events: `Shopify.analytics.publish('APLdigitalDataEvent', {...})` from `facets.js` (filter_click) and `b2b-form-style.liquid` (form_submit). These are leftovers of SDG's older design [H21].
- Checkout and Thank-you aren't theme pages. Their events come only from the Custom Pixel [H21].

## Adobe on the storefront
- `layout/theme.liquid` builds `SDG.Data.adobeAnalyticsData`: page name, type, url and title, language, country, currency, login status, customer id, and `user_status` (SMB / B2C / guest) [H21].
- It copies login status and `user_status` into localStorage for the pixel, then loads Launch from `assets.adobedtm.com` (async). The same Launch environment URL is hard-coded on every line and in the pixel [H21].
- The theme calls functions defined in Launch [H21]:
  - `adobeTrackAddToCart({ items, context, $trigger })`, where context is "PDP Add to Cart", "Check out with Apple Pay", "Quick Add" or "Frequently Bought Together". Since #296 it also gets `paymentMethod: 'pdp_apple_pay'`;
  - `adobeTrackProductListImpressions()`;
  - `adobeTrackMarketingPageIframeCtaClick` / `…Scroll`. These two are not wrapped in try / if.
- Data blocks Launch reads [H21]:
  - `#adobeAnalyticsProductData`: product name, MPN, currency, prices, brand ("Apple" or "Third-party"), `lob` (= `product.type`), `sub_lob`. It is in `product-adobe-analytics.liquid` on PDP 1.0 and inline in `product-cto.liquid` on PDP 2.0;
  - fetch-only sections `/cart?section_id=adobe-track-cart` and `<product url>?section_id=adobe-track-product`. Their names appear nowhere else in the repo, so never delete or rename them.
- No GTM container is loaded on the storefront. `theme.liquid` only initialises `window.dataLayer = []`. What reads `dataLayer` is the analytics team's side [H21].
- Items carry storefront-language names. List attribution passes through localStorage (`cart`, `cart_updated`, `cart_item_list_name`) [H21].
- Known data bug: on PDP 1.0 products with more than 250 configurations, configurations after the first 250 send `item_name` with HTML entities (`iMac 24&quot;`) [H21].

## AOP trade-in funnel (feature/aop-integration)
- As agreed with the analytics team, `assets/aop-trade-in.js` and `aop-trade-in-cart.js` push straight to `window.APLdigitalData` in the pixel's click shape [H21]:
  - `event: 'click'`, `event_category: 'trade-in'`, with `event_action` set to 'Trade-In Started', 'Trade-In Completed' (adds `trade_in_device` and `trade_in_value`) or 'Trade-In Declined';
  - `event: 'view'` with 'Step: <step>' on each kit step change.
- Surfaces: PDP, PDP 2.0, Collection CTO, Cart. Product fields: `product_name`, `mpn_id`, `price`, `brand`, `lob` [H21].
- Never sent: the session id, IMEI or serials, the kit's answers, shopper data. Step ids must be lower-case-hyphen strings of at most 40 characters. Retail only [H21].

## The Custom Pixel (checkout)
- Where: Shopify admin › Settings › Customer events. The code exists only in the admin, not in git [H21] [H24].
- The admin shows three custom pixels plus Selleasy's app pixel. Only "AdobeAnalytics+Bundles+AOP NEW" is connected. "Adobe Analytics" and "Adobe Analytics + Bundles NEW" are kept, disconnected, as earlier versions [H21] [H24].
- Origin: copied from the previous vendor (SDG), then updated by Hy with Pavel [S3 32:39] [Plan S18].
- It runs in Shopify's sandbox, so it loads its own copy of Launch (`loadAdobeScriptOnce()`) and pushes to `window.APLdigitalData` [H21].
- Events it maps [H21]:

  | Shopify event | Push |
  |---|---|
  | `checkout_started` | `scCheckout` |
  | `checkout_contact_info_submitted` | `contact_info_submitted` |
  | `checkout_shipping_info_submitted` | `shipping_info_submitted` (store name for pickup, delivery fields) |
  | `payment_info_submitted` | `payment_info_submitted`, only when contact and shipping are complete |
  | `checkout_completed` | `purchase` (revenue, currency, `payment_method`, shipping, store) |
  | custom bundle events | `bundle_option_modal_click`, `bundle_option_selected` |
  | custom `return_to_cart_clicked` | a click, published by the checkout app's `checkout-cart-link-ui` |

- Product list via `mapProducts()`: only Apple and Beats lines, with `product_name`, `mpn_id`, `price`, `units`, `brand`, `lob`, `trade_in_device`, `trade_in_value` (`_tradeIn_value` ÷ 100) and `trade_in_eligible` [H21].
- Login and user status come from the localStorage keys the theme writes [H21].
- `return_to_cart_clicked` is the only link between the checkout app and the pixel. The app manages no web pixel: SDG's `app.checkout.pixels.jsx` GTM form is dead code [H27].

## AOP additions (custom-pixel-aop.js, in the AOP release package)
- `trade_in_session` on each product entry comes from the line property `_tradeIn_session` (AOP's session id). It is null without an AOP trade-in, or after the buyer's "No" at the checkout trade-in question [H21] [Plan S18].
- `paymentReferrer` on purchase is the host of the external payment site, e.g. LiftForward's, else "none". It returns "none" when all transaction types are ones Shopify captures itself (creditCard, manualPayment, paymentOnDelivery, redeemable, deferred) or when the referrer is empty, the store's own host or a Shopify host [H21] [S3 39:09].
- Mykhailo added these few lines with Claude's help. Otherwise he did not know the pixel's internals [S3 32:39] [S3 38:58].

## How changes are made and tested
- By hand: paste the new code into the admin pixel, save, connect. There is no deploy, history or diff, which is why versions are kept as separate "NEW" pixels [H21].
- If the admin copy has changed since the baseline, apply the `.patch` instead of pasting the whole file [H21].
- When you connect a new pixel, disconnect the old one. Two connected pixels send double events [H21].
- Test [H21]:
  1. Customer events › the pixel › Test (or the Shopify Pixel Helper extension), and run a checkout.
  2. The pixel logs `APLdigitalData` on every push. Check the event order, the product list, and `payment_method` and `paymentReferrer` on purchase.
  3. With an AOP trade-in, `trade_in_session` is set on the line, and it is null after "No". LiftForward payment gives its host; a card gives "none".
  4. Logged in, check that login status and `user_status` aren't stuck at the fallbacks.
- Then have Pavel verify [H21].

## How changes reach partners
- With a release, the developer gives Hy the pixel together with the release files: a `.patch` with only the changed lines and the whole pixel file [S3 36:42] [Plan S18] [H5].
- Partners' pixels differ from ours, so they add the new lines. A new partner can take the whole file [S3 32:39] [S3 36:42].
- How partners actually apply it is unknown to us [S3 36:42].
- AOP order: checkout app first, then theme, then pixel [H32].
- A Horizon store needs the same pixel pasted separately [H27].

## Rules
- Don't rename payload keys or switch values to English without the analytics team. Add fields instead (`.claude/skills/analytics/SKILL.md`) [H21].
- No PII in any push. One push per user action: AJAX re-renders must not re-fire events [H21].
- Line-item properties are the contract between theme, checkout app and pixel: `_tradeIn_device`, `_tradeIn_value` (minor units), `_tradeInEligible`, `_tradeIn_session` [H21].
- `lob` is `product.type`, so it is in the storefront language and breaks with bad product-type translations [H21].
- A theme change can break analytics with no code reference to show it, e.g. renaming `adobe-track-cart` or changing `#adobeAnalyticsProductData` [H21].

## Where sources disagree
- Nobody listens to `APLdigitalDataEvent`: the 2026-11-09 pixel has no `analytics.subscribe` for it, so `filter_click` and `form_submit` reach nothing unless another pixel subscribes. Nothing in our repos publishes the bundle events either, yet the pixel maps them. These are gaps, not a conflict between docs [H21].
- Who created the pixel: the handbook calls the pixels earlier versions kept by the team. On the call it was "copied from the previous vendor, later updated by Hy with Pavel" [H21] [S3 32:39].

## Open questions
- Should `APLdigitalDataEvent` (filter / B2B form) be subscribed by the pixel or dropped? Ask Pavel.
- Who publishes the bundle events the pixel maps? Ask Volodymyr or Pavel.
- Does the theme need any account or property id per partner store? Dmytro asked and Mykhailo didn't know. The Launch URL is the same everywhere [S3 38:15] [S3 38:41].
- The UA script (`google_analytics_finacing.js`) still loads on PDP 1.0. Remove it? Hy decides (see `theme-code-and-translations.md`).
