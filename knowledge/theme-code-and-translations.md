# Theme code: translations, CSS, JS, performance, third-party scripts

What this covers: locale files and translation rules, Translate & Adapt versus langify, Hebrew and RTL, `custom-style.css`, jQuery and the `window.*` globals, re-initialising after DOM swaps, the performance work and its lessons, and vendored and third-party scripts and app embeds.
Sources: [H20] [H22] [H23] [H24] [H34] [Plan S12] [S2] [S3] [ND Copy, Translation, Markets and B2B]
Sorted from the KT files on 2026-12-29.

## Locale files
- There are 31 storefront locale files (`bg-BG` … `zh-TW`, plus `en.default.json`) and 21 `*.schema.json` files, Dawn's set [H22].
- Rule: a new storefront string goes into every storefront locale file with a real translation, not an English copy. See `.claude/skills/localization/SKILL.md`. Gate G4 warns on copies [H22] [S3 43:36] [Plan S12].
- State per line: on 2.7.4 most languages miss about 300 custom keys, so German shows English. On 2.8 (`main`) everything is complete except Shopify's own `shopify.*` keys. Spanish is nearly complete everywhere [H22].
- Missing translations are acceptable on our stores. We only prove that the theme supports several languages, and one translated language (Spanish) is enough proof. Partners translate their own stores [H22] [S3 43:36].
- Dawn's sections use `t:` schema labels. Custom sections and `settings_schema.json` use plain English, so new settings normally need no schema keys [H22].

## Settings copy and Translate & Adapt
- Merchant-editable copy lives in theme settings, not locales. Examples: badge texts, NMP headlines and legal text, trade-in texts, store locator messages, notify-modal copy [H22].
- That copy is translated per theme in Translate & Adapt (Online Store › Theme content). Translate & Adapt offers a setting only after it has a saved value in the editor [H22] [ND Copy, Translation, Markets and B2B].
- Settings copy belongs to one theme. A new theme (a release push to a new theme, or a zip upload) starts without it, so plan the copy work for each release theme [H22].
- `color_translation`, `case_finish_translation` and `band_color_translation` hold the option names that PDP 1.0 compares against. Translate them to match the translated option names, or the special handling stops in that locale [H22].
- When translating AOP and other setting texts, keep `{{ … }}` tokens and pipe characters exactly as written [ND Copy, Translation, Markets and B2B].
- Translate & Adapt is the one in use: `settings.language_selector = translate_adapt` on every branch, and the header uses Shopify's native localization form [H22] [H20].
- langify is still installed, with its embed disabled. QA switches it on during big regressions (e.g. 2.7 → 2.8) to check that its language dropdown still works. It has custom styles in the theme. Partners have never asked about it [H24] [S3 40:24] [S3 43:36].
- The langify code (`langify-language-localization.liquid`, `header-drawer-langify.js`, `component-langify-localization-form.css`) never renders while the setting is `translate_adapt` [H20].

## Product data translations
- Translated product data changes Liquid values: on `/es/…`, `product.type`, titles and option names are the translated ones [H22].
- Product, option and option-value translations are exported and imported as CSV in Settings › Languages [H22].
- In Nov 2026 the `es` and `he` product-type translations were reset to the English types. A bad "Mac" → "Impermeable" translation had broken AOP's lookups [H22].
- Product types are business logic here: LOB tax-free, AOP, breadcrumbs, analytics `lob`. Keep them equal to English and check them after every product import [H22] [S2 1:50:25] [S3 1:44:08].
- The checkout extensions don't use theme locales. Their texts are JSON shop metafields edited in the app's "Extension Translations" page. Checkout Blocks keeps its own metaobjects [H22] [S1 1:59:09].
- Location metafield messages are translated through language-code keys inside the JSON (see `shopify-admin-and-apps.md`) [S3 19:49].

## Hebrew and RTL
- The theme ships no Hebrew locale file, though the demo store publishes Hebrew [H22] [H24].
- RTL isn't supported. `<html>` has `lang` but no `dir`, CSS uses physical sides, and Slick runs LTR. The only RTL code is the disabled langify embed's `rtl_css` [H22] [H20].
- RTL is planned for Horizon only, and was pushed to a later Horizon version [H22] [S3 1:36:18].
- `translation.yml` is Dawn's config for Shopify's internal translation platform and is not used [H22].

## Locale traps
- CI deletes what git doesn't have: `shopify theme push` removes remote files that aren't in the repo. A locale added in the admin code editor (like Hebrew) disappears from that theme on the next push [H22].
- Admin edits to locale files ("Edit default theme content") reach git only through a deliberate `shopify theme pull` [H22].

## CSS
- Load order in `layout/theme.liquid`:
  1. at the top of `<head>`: `base.min.css` and `custom-style.css` (preloaded), and `product-cto.css` on pdp-2.0 / cto templates;
  2. the rest deferred with `media="print" onload="this.media='all'"`;
  3. sections load their own component CSS [H23].
- `custom-style.css` is about 230 KB, full of `!important`, and loaded on every page. It holds SDG-era and later overrides, inherited from the previous vendor. Search it before adding a rule: an older, more specific rule often wins (#391 video fix) [H23] [S3 43:36].
- It is linked more than once: again in `header.liquid`, `main-cart-items.liquid`, `main-product.liquid` and `cart-notification.liquid`. The later copies re-apply its rules after the section CSS, so removing one breaks that page's styles. Leave them [H23] [S3 43:36] [S3 47:54].
- The browser fetches a repeated URL once, so the duplicates cost bytes, not requests. A stylesheet printed late in the body lets earlier content paint unstyled [H23].
- `product-cto*.css` is PDP 2.0 only [H23].
- Horizon's rule: no `!important` and no overrides [S3 47:54] [Plan S12].
- In Horizon, `custom-style.css` (222 KB, 397 `!important`) is ported as is and linked once, from `snippets/custom-head-styles.liquid`. Dozens of Horizon cart, header and PDP snippets compensate for its rules by line number, so it is load-bearing there too (code, 2026-12-29).

## JavaScript
- The mix: jQuery 1.11.1 (2014), loaded synchronously in `<head>` on every page, plus Slick, fancyBox 3.5.7 and Apple's minified `ac-modal`, next to Dawn's custom elements. `product-form.js` and much of `cart.js` are jQuery [H20] [H23].
- Most section JS is inline `<script>` with Liquid values. `SDG.Data` (set in `theme.liquid`) carries page data and settings [H23].
- jQuery can't be deferred. It blocks rendering, but deferring it breaks features and every `$(document).ready` that changes visible DOM runs after first paint. Inline scripts call `$` during parsing [H23] [S3 50:19] [Plan S12].
- `window.*` globals connect files: `onCartUpdate`, `refreshModals`, `toggleAddOnButtons`, `pauseAllMedia`, the `vat_*` values and more [H23] [S3 50:55].
- Re-initialise after a DOM swap. Section Rendering and `?view=` responses replace markup without running listeners, so the code calls the refresh globals by hand [H23] [S3 50:55]:
  - the cart: `CartItems.onCartUpdate()`;
  - lazy sections: `<lazyload-section data-callback>`;
  - PDP 1.0 variants: `product-variant-scripts.liquid`;
  - PDP 2.0: `product-cto-configurable.js`;
  - `collection-cto-app.js` re-executes the injected page's scripts.
  New interactive markup must hook into the matching refresh.
- `<lazyload-section>` renders a placeholder and re-fetches via `?section_id=` within 1000 px of the viewport. It is used by header dropdowns, footer, collection slider, partner stripe, conversion module and cart notification [H23].
- `ac-modal.min.js` is a black box. Change behaviour only in `ac-modal-custom.js` / `.css`. `refreshModals()` must run after any DOM swap that adds triggers [H20].
- Duplicated ids appear easily, because sections render twice (mobile and desktop copies, lazy re-renders). Use `section.id` / `block.id` in every id [H23].

## Performance and CLS
- March 2026: an aggressive PDP 2.0 attempt (deferred jQuery and CTO CSS, a hand-picked core CSS) caused large CLS and was reverted [H23].
- #266 shipped the safe subset [H23]:
  - preloads at the top of `<head>`;
  - no fancyBox on PDP 2.0;
  - a lighter `base.min.css` and non-blocking modal CSS;
  - fewer Slick shifts.
  Later fixes restored preconnects and added Semibold / Bold font preloads [H23] [S2 57:23].
- Wrapping inline scripts in `{% javascript %}` raised server response time and lowered the Lighthouse score. Inline `<script>` stays and `{% javascript %}` is not used [H23] [S3 53:57] [Plan S12].
- Hy did performance work on the homepage video banner (#389–#391). Mykhailo didn't remember the details [H23] [S3 55:08].
- Lessons [H23]:
  - Defer CSS only for things hidden at first paint. Collapsed accordions are visible.
  - Smaller CSS exposes shifts that slow CSS used to hide.
  - Async content (prices, AOP monthly prices, pickup text, videos) must reserve its space.
  - Measure CLS at 375 / 768 / 1440 after any head or CSS change (`.claude/skills/browser-verification/SKILL.md`).
  - Head order is load-bearing: treat changes there as performance work, not cleanup.

## Accessibility (short)
- Two waves on 2.8: Volodymyr's a11y bugfixes (Oct 2025 – Jun 2026) and `patch-2.7.3-accessibility-update` (Sep–Oct 2026), merged with 2.7.4 [H23].
- Rules are in `.claude/skills/accessibility/SKILL.md`: focus in and back, Esc closes, names from locale keys, a polite live region for price changes. No automated scanner [H23].

## Vendored libraries and third-party scripts
- Vendored [H20]:
  - jQuery 1.11.1;
  - Slick (`slick.a11y.js` is present but not loaded);
  - fancyBox 3.5.7 (GPLv3 or commercial licence; not loaded on PDP 2.0 / CTO);
  - ac-modal;
  - `jquery.validate`, `jquery.matchHeight`;
  - `mapkit.js` / `google-maps.js` for the store locator. The provider and access tokens are theme settings: never paste their values.
- App embeds live in `config/settings_data.json` → `current.blocks` [H20]:
  - `langify`: disabled;
  - `amp-back-in-stock`: enabled. It provides `window.BIS` for `assets/notify.js`. Without the app, the notify modal closes and logs "BIS is not defined".
- App block: Shopify Forms (`shopify://apps/forms/blocks/inline`) in `page.smb.json` and `page.smb-business-page.json`. `@app` slots exist in apps, main-product, featured-product, main-cart-footer, newsletter, main-article and marketing-article [H20].
- Embeds are per theme: their on/off state is in each theme's `settings_data.json`. CI ignores it on 2.8 but pushes it on `main` [H20].
- Dormant and dead [H20]:
  - Spurit PO2 (pre-orders are now the theme's own);
  - Swym;
  - SCM customer attributes;
  - Appikon back-in-stock;
  - Universal Analytics (`google_analytics_finacing.js`, which still loads on PDP 1.0 even though `ga()` has been dead since 2023);
  - the legacy `layout/checkout.liquid` with GTM.
  Removing them needs a regression check and is Hy's decision, tied to the Horizon "what not to port" work.
- Store apps touching the theme: Search & Discovery (filters and recommendations), Forms, Translate & Adapt, and Metafields Guru / Matrixify (data the theme reads). Selleasy and Dealeasy can change carts outside the theme's knowledge [H20].
- Horizon has no jQuery (since 2026-08-21) and no Slick (since 2026-11-11). Ported CSS uses logical properties [H34].

## Where sources disagree
- langify: H20 and H22 say it is disabled on every branch and its markup never renders. H24 and S3 add that QA turns it on during big regressions. Both hold: it is off by default and on only for those checks [H20] [H24] [S3 43:36].
- Hebrew: it is published on the demo store, but the theme has no Hebrew locale file. If one was added in the code editor, the next CI push deletes it [H22] [H24].

## Open questions
- Which file is the 2.7.4 locale gap list? Is there a plan to fill the ~300 missing keys?
- Should the dead integrations (UA script, Spurit) be removed on 2.8, or only left out of Horizon? Hy decides.
- Hy's exact video-banner performance changes (see the commits for #389–#391).
