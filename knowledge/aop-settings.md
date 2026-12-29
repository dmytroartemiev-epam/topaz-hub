# AOP settings reference

What this covers: the theme settings that control AOP (Theme settings › AOP (Financing & Trade-In)), the AOP-related settings in other sections, the checkout extension settings and texts, and the set-up order. Companion to aop.md.
Sources: [AOP guide] [ND Settings] [ND Checkout Ext] [ND Landing Page] [ND Copy] [ND Performance] [H15] [H32] [Plan S17] [S4]
Sorted from the KT files on 2026-12-29.

## Basics
- One panel, store-wide; no per-market AOP settings. Markets differ only through contextual templates (e.g. a product template with the tile checkbox on or off) [AOP guide p9] [ND Settings].
- The guide counts 61 settings: an untitled first part and four headers (Financing messages, CTO product payment options, Financing modal, Trade-in messages) [AOP guide p50].
- "AOP mode" = provider set to AOP + merchant slug + https SDK URL, for a retail customer [AOP guide p50]. `snippets/aop-mode.liquid` and `aop-config.liquid` turn this into one answer every surface reads [H32].
- Copy settings are blank by default and fall back to the matching NMP / Trade-In (Third-Party) setting. An AOP copy cannot blank a text whose release setting has text: empty the release setting instead [AOP guide p75] [ND Copy].
- Theme settings use `{{ token }}`; section and block settings use `[token]`, because Shopify refuses braces there [ND Settings].
- Most settings are texts; Mykhailo does not remember each one. Read the help text or ask Claude [S4 34:20].

## Providers and connection (first part)
- Financing Provider (`financing_provider`): "NMP (price ÷ divisible factor)" (default) or "AOP / LiftForward". NMP placement switches still apply [H32] [ND Settings].
- Trade-In Provider (`trade_in_provider`): "Third-party / Test mode" (default) or "AOP Trade-In Kit". The two providers can be mixed [H32] [Plan S17].
- AOP Merchant Slug: from LiftForward; may differ per store. AOP stays off while blank [ND Settings] [S4 34:20].
- AOP Environment: Sandbox (default), Validation or Production; must match the SDK URL. The demo store runs Sandbox [ND Settings] [S4 34:20].
- AOP Bridge SDK URL: the environment's script URL, listed in the setting's help text. Must start with https:// [ND Settings].
- AOP Locale: blank = page language + country (unsupported languages fall back to English). Passed when the SDK is initialised. Set only if AOP asks [ND Copy] [S4 34:20].
- AOP Products API URL: optional override of the Products API host (the default is hard-coded). Needed for Validation, which has no host of its own [ND Settings] [S4 54:32].

## Financing rules
- AOP Financing Offer: Lowest monthly price (default) or Lowest total cost over the term. Ties go to the lower total (or monthly), then the longer term [AOP guide p10].
- AOP Financing Plans Offered: All plans (default) or "Upgrade+ plans when offered, else Standard" (for checkouts that hide Standard next to Upgrade+) [AOP guide p10].
- The same plan drives the APR, the upgrade line, the cart total, the checkout text and the modal's opening tab [AOP guide p10].

## Trade-in amounts and behaviour
- Trade-In 'up to' value: fallback number, in store currency, not converted. Blank + no AOP amount = the sentence is hidden [AOP guide p31-32].
- AOP Trade-In Up-To Format: with cents, without trailing zeros, or with currency code; a currency mark next to the token is not repeated [AOP guide p32].
- AOP Trade-In Up-To Lines by Product Type: default `iPhone:phone, Mac:computer, iMac M4:computer, iPad:tablet, Watch:watch, Apple Watch:watch`. Matching ignores case, spaces and punctuation [AOP guide p31].
- Keep Trade-In Within Base Collection: off by default; on = trade-in kept across variants and products of the base collection in the tab (sessionStorage) [AOP guide p32].
- Show Cart Total After Trade-In: display-only "Estimated total after trade-in" on /cart. In the guide only, not in ND Settings [AOP guide p34].

## Financing messages
- AOP Long-Form Financing Message. Tokens `{{ full_price }}`, `{{ price_per_month }}`, `{{ price_calculation }}`, `{{ upgrade_after }}`. Blank or no `{{ price_per_month }}` = short form. On PDP 1.0, text starting with "From" drops the theme's "or" [AOP guide p11].
- Show the cart's total monthly price (AOP): on by default [AOP guide p54].
- Cart Payment Block Headline / Copy / Link / Financing CTA (AOP), plus CTA Style (button or link). Extra token `{{ plan_name }}` (untranslated, from AOP). Both AOP and NMP CTA blank = no CTA [AOP guide p20].
- Checkout Line Message (AOP): the text written to `_aop_monthly`. Default `From {{ price_per_month }}/mo. for {{ price_calculation }} mo. {{ upgrade_after }}`. Not written if it holds another token, quotes or apostrophes, backslashes, brackets, or more than 200 characters. Save it once before translating [ND Settings] [ND Checkout Ext].
- Product Detail Page Financing CTA (AOP): the sticky-bar financing link; not visible in the current layout [AOP guide p54].

## CTO product payment options (PDP 2.0)
- Heading, Subheading, 'start financing' and 'pay in full' texts, Summary Text, learn-more modal trigger, learn-more text and URL. Blank falls back to Net Monthly Pricing (NMP) CTO Product [AOP guide p56-57].
- The Financing / Pay in full choice is display only, not sent to checkout [AOP guide p78].

## Financing modal
- Heading Content, Title, AOP Financing Logo (no fallback), Upgrade+ Plans Tab Copy, Standard Financing Tab Copy, Calculator Title / Length / Payment / Total labels, Legal. Blanks fall back to NMP Test Mode / NMP legal [AOP guide p59-60].
- Show My Other Financing Programs: adds a tab per NMP Test Mode plan (A, B, C) and shows the NMP third-party script after AOP's monthly [AOP guide p60]. Turn on only if needed, it adds a script [ND Performance].

## Trade-in messages (AOP Trade-In Kit mode only)
- PDP 1.0: PDP Block Description (token `{{ highest_available_value }}`), PDP Radio Options (`Start|No trade-in`), PDP Success Message, Edit Trigger Text, PDP Link Text [AOP guide p62].
- PDP 2.0: the same set with "CTO Product" names, plus CTO Product Trade-In Heading [AOP guide p63].
- Learn-more modal: Title, Content, Text Link, URL, Disclaimer, Start Trade-In Modal Trigger Text [AOP guide p63].
- Cart card: Title (token = that line's "up to"), Description, Learn More Link. The "Added" texts have no AOP copy [AOP guide p63] [ND Copy].

## Settings in other sections
- NMP (First-Party) placements govern AOP too: Product Card, Product Detail Page, Cart Line Item, Cart Payment Block [ND Settings].
- New PLP grid: "Show monthly pricing for products" [ND Settings].
- Pop-up custom block: "Show the AOP financing tile" and "Open by default", per product template. PDP 1.0 in Product information; PDP 2.0 in CTO Details Accordion (ND only) [ND Settings].
- Collection slider and Conversion Module: Anchor ID (e.g. `browse-products`), used by the hero's "Scroll to section ID" [ND Settings].
- AOP Financing hero section: images (mobile below 750 px), layout, first heading level (H1/H2), colour scheme, paddings; blocks Heading, Text, AOP monthly price (one; product + optional MPN/SKU; text `Starting from [price_per_month] / mo.`), Button (up to two) [ND Landing Page]. The landing template still carries demo content [H32].

## Checkout extension settings and texts
- Trade In Block: Enable Block (shows while True or never set). Texts: heading, summary, yes/no labels (stored on the order, settle them before go-live), modal trigger, heading, content (placeholders) [ND Checkout Ext].
- Trade-in Thank-you Message: no settings; heading and message texts; default names Dipli and a 14-day window [ND Checkout Ext].
- Line Item Monthly Price: no settings; wording is the theme's Checkout Line Message [ND Checkout Ext].
- Texts: Apps › checkout app › Extension Translations, one JSON object per language, Save per card; "Finish Setup" saves defaults. A language with no object gets built-in English [ND Checkout Ext].

## Set-up order
- Unpublished theme copy -> connection -> rules -> placements -> copy -> trade-in amounts -> tiles -> landing page -> switch providers -> translate (Translate & Adapt or Langify) -> test incl. a checkout from a theme Checkout button -> publish [ND Settings].

## NMP settings (for comparison)
- Keys are built from the placement (`nmp_<placement>_placement`), `b2b_` prefix for B2B; PDP 2.0 uses `nmp_cto_*`, gated by `nmp_pdp_placement` [H15].
- VAT, LOB and NMP settings are global per store, not per market [H15].

## Where sources disagree
- Checkout message: the guide has a fixed app text with `{{monthly}}` and no theme setting; ND v1.2 has the theme setting Checkout Line Message (AOP).
- Show Cart Total After Trade-In and the thank-you Shipping label URL appear only in the guide; ND v1.2 drops the URL (the block has no settings).
- Hero button style: guide lists Outline pill and Primary; ND Landing Page adds Link.
- ND Settings calls the default Financing Provider "NMP"; the guide shows the label "NMP (price ÷ divisible factor)".

## Open questions
- Production and Validation SDK URLs and the Products API host per environment (only "in the help text").
- Which merchant slug and environment each partner store gets, and who hands them over (LiftForward through Hy?).
- Is Show Cart Total After Trade-In still in the theme?
