# Pricing, VAT and tax, B2B (SMB), markets

What this covers: how the theme shows prices and the tax-free (excl. VAT) price, tax by LOB, what Shopify does at checkout, the B2B / SMB twin settings and metafields, and markets with contextual templates. NMP (monthly payments) only in short.
Sources: [H15] [H16] [H17] [H24] [H13] [Plan S9] [Plan S11] [S1] [S2] [S3] [ND Copy, Translation, Markets and B2B] [Metafields xlsx]
Sorted from the KT files on 2026-12-29.

## Where prices come from
- Shopify supplies every price: Markets conversion, B2B catalog price lists, volume pricing (`quantity_price_breaks`). The theme only formats them [H15].
- Prices in the store always include tax. Shopify collects tax at checkout [S2 47:38] [H15].
- Price snippets: `snippets/price.liquid` is the main one (PDP 1.0, CTO header, configurator and summary, predictive search, featured product, FBT cards). `price-carousel.liquid` is for slider cards, `h-plp-price.liquid` for PLP cards, and `main-cart-item-price.liquid` for the cart [H15].
- `price.liquid` also re-derives the base collection and the three protection metaobjects, so it can print price-with-care / with-secWarranty / with-theftloss (and their VAT variants) as `data-` attributes for JS [H15].
- Appearance settings: `currency_code_enabled` (money with currency code), `enable_discount_display` + `discount_display_type` (percentage or currency badge), `select_lowest_available` / `cart_select_lowest_available` (a card shows the cheapest available sibling with the same `apl_PrimaryDisplayTitle`, unless `apl_DynamicProductPrioritization` on the base collection names a preferred product) [H15].
- Collection metafields `apl_ProductPlpFromPricing` ("From" copy) and `apl_FinancingOption` (financing tag) feed the PLP [H15].
- Pre-sale status hides prices in several places (#257). The product can be shown before the partner knows its price, but it can't be added to the cart [H15] [S2 56:38].

## Tax-free (excl. VAT) display
- Why: business customers in some countries must see prices without tax. The tax stays inside the price, and the theme only shows a computed "excl. VAT" price [S2 47:38] [S3 19:49].
- Products tagged `taxfree` get the campaign display while the campaign is on [H15].
- Displayed price = `price / (1 + rate/100)`, labelled "excl. VAT" next to the regular "incl. VAT" price. With no compare-at price, the regular price is struck through (`with_vat_strike`). PR #42 changed the formula from `price × (1 − rate)` to this one [H15].
- The "VAT Settings" block, step by step [H15]:
  1. `render 'tax-free-settings', setting: 'campaign'` gives `settings.tax_free_campaign`, or the `smb_` twin for B2B customers.
  2. `render 'lob-tax-free-setting'` gives the per-LOB rate.
  3. If LOB tax-free is enabled and a rate exists, that rate is used and the campaign is forced on. Otherwise `tax_free_value` is used.
- The block is copy-pasted in about 25 files, some with several copies. `git grep "render 'tax-free-settings', setting: 'campaign'"` lists them. Gate `gate-check.py` G8 lists the copies you didn't touch [H15].
- `layout/theme.liquid` exposes `window.vat_free_day` plus `vat_discount_amount`, `vat_free_quantity` and `vat_free_message` to JS (these are plain consts, declared only when the setting is set) [H15].
- Modal: `tax_modal_*` settings, bound by `.tax-campaign__modal-trigger`, re-bound after cart refreshes [H15].
- `tax_free_quantity` caps the number of tax-free units. JS counts them into a `total_quantity` cookie (`cart-minicart.liquid`, `product-form.js`) and shows `vat_free_message`. This is client-side only [H15] [H13].
- Checkout never applies the tax-free price. Nothing server-side enforces the cap, and the checkout app has no tax-free logic [H15].
- The tax-free price display was required for B2B but works for retail too [H24] [S3 19:49].

## Tax by LOB (#51)
- LOB = line of business = product type (iPhone, Mac, iPad, AirPods, Watch, Display, Accessories, AppleCare, bundle) [H24].
- `settings.lob_tax_free_campaign` is a textarea with one `Type-Rate` line per LOB (e.g. `iPhone-20`). Each line is split on `-` and matched against `product.type | handleize` [H15].
- `lob_tax_free_customer_type` (`b2b`, `d2c`, `all`) limits who gets it [H15].
- A matching LOB turns the campaign on for that product even when the global campaign is off [H15].
- History: before EPAM the feature had one fixed percent. Mykhailo added the per-LOB split (for example 20% for devices and 10% for software) [S2 50:06] [Plan S9].
- In the cart and drawer, nested offer rows use the gift product's own LOB rate [H15].

## Tax at checkout (Shopify admin)
- Settings › Taxes and duties: Shopify Tax collects in the US, the EU and Norway, with duties off [H24].
- Tax overrides set the tax per LOB so that checkout collects what the storefront display shows [H15] [H24].
- On our stores the overrides exist only for Norway, because our one B2B test company is there. The rates are test values and partners set their own [H24] [Plan S11] [S3 19:49].
- The test values as read out on the call: 25% for everything, 20% for software and 0% for one other group (transcript unclear which) [S3 19:49].
- We don't tell partners how to configure tax. We only explain that the setting shows prices without tax and that the overrides make checkout collect the right amount [S3 19:49].

## NMP (net monthly pricing), in short
- `snippets/net-monthly-pricing.liquid` has four placements (product card, PDP, cart line item, cart payment block) and three providers: first-party (price / `nmp_price_calculation`), third-party merchant JS (it receives the price in cents) and test mode [H15].
- B2B uses the `b2b_nmp_*` keys. On the AOP branch, retail renders AOP monthly pricing instead and B2B keeps NMP [H15].
- Details: see `aop.md` (covered by another note).

## B2B / SMB
- SMB means small and medium business. In code, a business customer is a Shopify B2B customer: `customer.b2b?` is true when they are logged in for a company location [H16].
- `customer.b2b?` is re-derived locally in dozens of files (`is_b2b_customer`, `is_b2b`, `customer_is_b2b`, inline). JS has no global B2B flag: it must get the flag from Liquid (a data attribute or a separate snippet) [H16].
- Twins [H16]:
  - metafields `apl_smb_*`: AppleCare+, warranty and T&L modals, GWP, bundle info modal, related products, accessories, you-might-also-like, `apl_smb_AccessibleOnly`;
  - tax settings `smb_tax_free_campaign`, `smb_tax_free_value`, `smb_tax_free_quantity` and an SMB tax error message setting (spelled "meesage" in the key);
  - other settings with the `b2b_` prefix: all NMP keys, trade-in (`b2b_trade_in_*`, `b2b_enable_trade_in_test_mode(_cto)`), `b2b_expedited_checkout`;
  - snippets `b2b-*`: `b2b-cto-financing`, `b2b-cto-trade-in`, `b2b-nmp-test-mode*`, `b2b-financing-vendor-plugin`, `b2b-redirects`, `b2b-form-style`.
- There is no fallback between B2B and retail values. A B2B-only value never shows to retail customers, and an empty `apl_smb_*` value shows nothing to B2B customers (for example no GWP). This is intended, but it confuses content teams [H16] [S2 1:51:17] [Plan S9].
- `apl_smb_AccessibleOnly` makes a page or collection B2B-only. `b2b-redirects.liquid` prints a 1000 px spacer and a JS redirect (to login when signed out, to home when signed in), and search and facets skip those items. It is client-side, not access control: the HTML is still served [H16].
- What differs for B2B [H16]:
  - catalog prices and volume pricing (`cto-volume-pricing.liquid`);
  - quantity rules (min, max, increment), with 422 errors shown via `setB2BErrors` in `product-form.js`;
  - dynamic checkout is off in `cart.context.smb-market.json`;
  - business content: `business-hero-billboard` with the company name, and the SMB ribbon banner.
- Quantity rules stack with `apl_MaxQuantityLimit` (the lower one wins on the storefront), but only the quantity rule is enforced by Shopify's cart [H16].
- BOPIS (pickup) for SMB was hidden for a while, because Shopify did not support pickup for B2B at first, and was restored in August 2025. Pickup now works the same for B2B [H16] [S2 51:15].
- Registration: a Shopify Forms block writes the company metafields `custom.cif`, `custom.number_of_employees`, `custom.industry` and `custom.products_of_interest`. The theme only styles it and blocks invalid keys. Staff then create the company by hand (see `shopify-admin-and-apps.md`) [H16] [H24].
- Guest "Business user?" form at checkout (`smb-guest-user-form`, hidden when there is a purchasingCompany): if ticked, it requires company name and VAT id and writes `__isBusinessCustomer`, `__companyName` and `__vatId`. The orders/create webhook copies the values to `apple.smb_CompanyName` / `apple.smb_VatId`. The theme reads none of these [H16].
- AOP is retail-only: B2B customers keep NMP and the release trade-in, and the AOP settings have no B2B copies [H15] [ND Copy, Translation, Markets and B2B].
- Rule: test both customer types on every change, because the B2B branch often sits three lines from the retail one. The `market-validator` gate (H3) exists for this [H16].

## Markets and contextual templates
- On our stores the markets are test markets only: B2B, Europe (for Spanish and EUR) and Germany. Partners set up their own [S2 1:49:15] [S1 1:20:22] [H24].
- Markets in the admin [H24]:
  - United States: the default;
  - Europe: 4 regions;
  - Germany: its own currency, domain and languages;
  - SMB Market: 4 company locations;
  - SMB Market - 2: one company.
- Catalogs can now be tied to markets, not only to B2B. For example, the "Remove Product for D2C" catalog hides products from D2C buyers in two region markets. A product missing in one market may be a catalog effect, so check catalogs before debugging the theme [S1 1:21:01] [H24].
- No Liquid branches on `localization.market`. Markets differ only through contextual templates (`*.context.us.json`, `.europe`, `.smb-market`, `.b2b`) and context files for the header and footer groups [H17].
- Only `smb-market` has real content: the homepage, SMB header with ribbon, footer, cart without dynamic checkout, and the PDP 2.0 stripes. The `us` and `europe` contexts and `product.pdp-2.0.context.b2b.json` are empty. `smb-market-2` and `nav-test-smb-market` hold test header overrides [H17].
- An empty context file still matters: theme-editor edits for that market land there [H17].
- Contexts follow the market, not the customer. A guest in smb-market gets SMB content with retail pricing logic (the guest checkout form exists for exactly this visitor). A B2B customer in a retail market gets retail content. Only PDP 2.0 has a `b2b` context [H17] [H16].
- Context overrides are keyed by the parent's section ids. Re-adding a section in the parent breaks the override silently [H17].
- Contexts are merchant content. They arrive as `chore: sync JSON` commits, deploys overwrite them, and the release workflows skip only `page.smb.json` [H17].
- Testing: use the context selector in the theme editor, the country selector or market domain on the preview, and a B2B customer logged in to a company location [H17].
- VAT, LOB and NMP settings are store-wide, not per market [H15].

## Tricky parts
- Change every copy of the VAT block or none. The copies are not identical: some read `collection.products[0]`, others the cart's first matching line [H15].
- On a collection page, the global JS VAT rate is the first product's LOB rate [H15].
- LOB parsing is naive: a product type containing `-` can't match [H15].
- Product types are translatable. Translated types break LOB tax, breadcrumbs, AOP lookups and analytics, so keep them equal to English [H15] [H22] [S2 1:50:25] [Plan S9].
- A new tax or financing setting needs its own decision about a B2B twin [H15].
- JS that parses money strings depends on the store's money format [H15].

## Where sources disagree
- Tax example: the KT plan (from S2) gives 20% for devices and 10% for software. The Norway overrides on the store were read out as 25% for everything and 20% for software. The first is an illustration and the second our test data [Plan S9] [S3 19:49].
- How overrides are set: S2 describes choosing a collection of products per tax rate. The handbook says "tax overrides per LOB". These are probably the same thing (LOB collections), not confirmed [S2 49:01] [H24].
- Which file wins when a B2B customer is in a market with its own context is untested [H17].

## Open questions
- Exact key of the "enable LOB tax-free" setting (garbled in the PDF text).
- Third Norway override group with 0% (transcript unclear).
- Do any partners use `lob_tax_free_customer_type = all` (retail tax-free)?
- Ask Hy whether a server-side cap for tax-free quantity was ever requested.
