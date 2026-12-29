# Shopify admin and store apps

What this covers: the two stores, each admin area and the settings that matter (locations and their metafields, taxes, shipping, checkout, sales channels, languages and more), and each store app and Flow workflow with what it does.
Sources: [H24] [H20] [H13] [H16] [Plan S6] [Plan S11] [S1] [S2] [S3] [Metafields xlsx]
Sorted from the KT files on 2026-12-29.

## The two stores
- APPStaging Demo (development store, test payments only): QA's 2.8 demo theme, developer themes, AOP QA and 2.7.4 test themes, and Horizon. The live theme is "APP-2.7.4 + AOP" [H24].
- APPStaging (the production reference): `main` deploys to its live theme through GitHub Actions. NPI content goes live here after a rehearsal on the demo store [H24].
- The demo store is a copy of APPStaging plus features in development. Settings, metafield and metaobject definitions, and checkout blocks match [H24].
- Orders, customers and companies on both stores are test data. Test orders are fine on both [H24].

## Orders
- All orders are test orders (Bogus gateway, LiftForward sandbox, B2B) [H24].
- Additional details on an order show the order attributes (`tradein`, `VerificationId*`, `PersonalPickup*`, `__isBusinessCustomer` / `__companyName` / `__vatId`, `_selected_location`). Line properties, including `_`-prefixed ones, are under "View details" [H24].
- Orders are archived automatically once paid and fulfilled [H24].

## Products, collections, inventory
- One Shopify product per sellable configuration. A family is a smart collection `apl_ps_<Base Product Name>` [H24].
- Product type = LOB. Tags drive logic: `taxfree`, `NPI`, and accessory tags [H24].
- Details belong to the product data notes. Here, only what touches settings and apps: metafield definitions are store data, not in git. Create them on every store before a release that reads them [H24].
- Matrixify imports can change hundreds of products at once. Check its result files when data looks wrong [H24].
- Stock is per location. "Apple Fulfillment" (Cupertino) is the default online location. The others are demo copies of Apple Stores (Pasadena, Covent Garden, Opéra and others) with POS Pro [H24].
- Purchase orders and transfers are not used [H24].
- Gift cards: a few test cards for the redeemable payment type, plus a `gift_card_test` collection [H24].

## Locations and their metafields
- Seven location metafield definitions, all filled by the partner [Metafields xlsx] [H24]:
  - `apple.apl_StoreImage`: image, 340×150;
  - `apl_ServicesContent`: rich text;
  - `apl_Email`, `apl_Hours`, `apl_PhoneOverride`: contact details (the override fixes phone formatting);
  - `apl_EnableToggles` (JSON): switches for the store locator, checkout pickup, pre-order and CTO pickup;
  - `apl_PickupMessages` (JSON): per-language in-stock, pre-order and CTO pickup messages.
- Messages are keyed by language code because Shopify could not translate location metafields. That was last checked about 8 months ago [S3 19:49] [Plan S11].
- Pickup: a location with pickup on appears in the PDP store picker and on the Stores page. Both lists come from the Storefront API, and the map provider token is a theme setting [S3 19:49] [Plan S11].
- Setting a toggle in `apl_EnableToggles` to false hides the location from the store locator or from checkout pickup. Mykhailo showed the locator case live. He was not sure of every key [S3 28:13].
- The checkout function `bopis-rules` and the theme's store locator both read these metafields [H24].
- A product's CTO delivery metafield (true) switches the PDP to the longer CTO shipping and pickup messages, which come from these location messages [S3 1:10] [S3 6:48].
- Trap: the location name is a key. The store locator writes it to the cart attribute `_selected_location`, and the checkout functions match pickup options by name. Renaming a location silently breaks the "your store first" order [H24].
- The Stores page map looked broken on the call, probably an expired token (transcript unclear) [S3 19:49].

## Customers, companies (B2B)
- The store uses new customer accounts (Shopify-hosted), so the theme's legacy `customers/*` templates are never served. Segments: Shopify defaults only [H24].
- A company has locations. A company location is assigned to a B2B market (SMB Market, SMB Market - 2) and to a catalog with B2B prices [H24].
- New companies come from the B2B Registration Form (Shopify Forms) on `page.smb`. A submission creates a company account request, and a Flow emails staff. Staff create the company by hand, assign it to a B2B market and approve it [H24] [S1 1:33:33].
- Mykhailo inherited this form and Flow and never changed them [S1 1:29:36].
- To test B2B you need a contact of an approved company whose location is in an SMB market. The owner logs in by hand; agents never type credentials [H24].

## Discounts, content, menus
- One Shopify discount per promotion: automatic "Buy X get Y" discounts implement GWP and accessory promos. The GWP display (metaobject/metafield) and the discount are separate, so a promo needs both with the same products [H24] [S1 1:09:56] [Plan S6].
- Code discounts are test codes. Selleasy brings a product discount function ("PILOT – Max", code PILOTMAX10) [H24].
- Rollouts exist but are not used [H24] [S1 1:21:38].
- Metaobjects: GWP, AppleCare+ components and modals, bundle modals, CTO tooltips, energy rating, collapsible rows, and the Checkout Blocks "… Translations" set. Many definitions show "Added by BackupMaster", because they were copied from APPStaging [H24].
- Files: images and the checkout font files [H24].
- Menus [H24] [S1 1:16:13]:
  - Main menu, Right Menu and Quick links;
  - one "<Line> Family Stripe" menu per line, with separate "- ES" Spanish twins (change both);
  - "Multi-level pages" for breadcrumbs;
  - menus also drive breadcrumbs (parent and child pages, LOB page mapping).
- Blog posts: none [H24].
- Pages: family marketing pages (raw HTML/CSS from Apple), PDP 1.0 tooltip pages, compare pages, 2D viewer, Site Map, Accessibility, and the AOP Financing landing page [H24] [S1 1:22:43].

## Markets, catalogs
- See `pricing-tax-b2b-markets.md`. The markets are United States (default), Europe, Germany, SMB Market and SMB Market - 2 [H24].
- Catalogs: two B2B test catalogs, "Remove Product for D2C", and a draft "Test - Selleasy pricing" [H24].

## Online Store, sales channels, domains
- Themes and pages are covered in the deployment notes. Theme-editor edits on a CI-deployed theme are overwritten by the next push unless synced into git [H24].
- Sales channels: Online Store, Headless, Shop and Point of Sale. Only the Online Store matters for the theme. POS exists because the locations are retail stores [H24].
- New NPI products arrive unpublished. Publishing them (Online Store and the other channels) is one of Mykhailo's NPI steps [S3 32:39] [Plan S11].
- Domains: `appstaging-demo.dev` is primary, plus `www.` and the myshopify domain. Preview links redirect to the primary domain [H24].
- Growth, Finance, Reports and Live View are not used. Search analytics live in Search & Discovery [H24] [S1 1:22:43].

## Settings
- General: store address, USD display, order id format `#1001…`, archive rules. Nothing project-specific [H24] [S3 11:35].
- Payments: test payments only. Hy manages payments (some staff accounts don't see the providers). The demo store also has LiftForward, which comes from its app, for AOP financing [H24] [S3 11:35].
- Checkout [H24] [S3 11:35]:
  - one active configuration plus a draft "APPStaging Demo BOPIS error";
  - our app's blocks (apple icon) are placed across checkout, with one on the Thank-you page (the AOP trade-in message);
  - company name is optional, and the VAT number field is unused (the SMB guest form handles it);
  - partners set up their own checkout.
- Checkout rules: "Quantity Limits by APP-Demo" is inactive. "Selleasy – Checkout validation", "bundle-discount-controller by APP-Demo" and "Product bundles by Dealeasy" are active. Two cart transforms (ours and Dealeasy's) run at once [H24].
- Customer accounts: new accounts, with the order status page on the shopify.com domain [H24].
- Shipping and delivery [H24] [S3 16:23] [Plan S11]:
  - test zones and rates per market, 2 order routing rules, pickup in store on;
  - five Checkout Blocks delivery customizations (hide, rename or reorder for SMB, D2C and B2B);
  - "Reorder Delivery by Location" (`bopis-location-reorder`, written by Volodymyr): it puts the store chosen on the site first, so shoppers don't pick a wrong store.
- Taxes and duties: Shopify Tax (US, EU, Norway), duties off, per-LOB overrides for Norway only, with test rates [H24] [S3 19:49].
- Locations: see above. Customer events: the custom pixels (see `analytics-and-pixel.md`) [H24].
- Notifications are Shopify defaults. The webhooks (e.g. orders/create) are declared by the apps, not by hand [H24] [S3 40:24].
- Metafield definition snapshot, Dec 2026: products 189, variants 14, collections 123, customers 3, companies 5, locations 7, pages 17, shop 4 [H24].
- Languages: English (default), German, Hebrew and Spanish, all published, for testing only [H24] [S3 40:24].
- Policies, customer privacy and cookie banner: Shopify defaults and test policies, with no cookie app. Nobody on the team has worked on them [S3 43:36] [H24].
- When checkout misbehaves, list what is active in four places: Shopify settings, Checkout Blocks functions, our app's functions and blocks, and the LiftForward app [H24].

## Store apps
| App | What it does here |
|---|---|
| APP-Demo (custom, EPAM) | Our checkout app `topa-app-checkout`. Admin pages: Custom Checkout Styles (fonts only), Extension Translations (texts for the extensions, saved as JSON shop metafields `sdg:translations` / `apple:translations`), Tasks & Bulk Jobs ("APP-sync"; it never worked) [H24] [S1 1:59:09] [S1 2:04:54] |
| LiftForward | Offsite payment app for AOP financing, at the payment step [H24] |
| Checkout Blocks | No-code checkout functions: payment hides ("Hide Liftforward for B2B", "Hide Pay by Invoice for non-B2B customers"), delivery hide, rename and reorder. Its branding editor is deprecated (removal 31 Dec 2026) [H24] [S1 1:32:06] |
| Flow | The automations listed below [H24] |
| Matrixify | Bulk import and export (NPI rounds, collection metafields). Do a dry run first [H24] |
| Metafields Guru | Spreadsheet-like metafield editor. Installed when shop metafields could not be edited in the admin, and still the easiest view of them [H24] [S1 1:43:11] |
| BackupMaster | Backups. Copied the metaobject definitions to the demo store [H24] |
| Translate & Adapt | The translation app in use [H24] |
| langify | Installed, embed disabled, unused by us (partners may use it). Removing it is Hy's decision [H24] |
| Search & Discovery | Filters, search, recommendations, search analytics [H24] [S1 1:40:13] |
| Forms | The B2B Registration Form [H24] |
| Selleasy, Dealeasy (Logbase) | Installed outside the team. They add an add-on campaign, a checkout validation, an app pixel, a discount and a test bundle. Ask Hy [H24] [H20] |
| Subscriptions | Installed, not set up [H24] |
| Shopify GraphiQL | Admin API explorer [H24] |
| AMP Back in Stock | Provides `window.BIS` for the theme's Notify-me modal. Set up once, no custom work since [H24] [S1 1:41:18] |
| Bundles (Shopify) | Creates native bundles. Its discount splits over both products, which Apple rejected, so our `bundle-discount-controller` function (Volodymyr) keeps the main product at full price [H24] [S1 2:07:35] |
| Theme Access | Theme passwords for the CLI and GitHub Actions deploys [H24] |
| Altera Agentic | Not used by the theme or the app. Ask Hy before removing it [H24] |

- On APPStaging, two custom "APP" apps are listed. The first, from Mykhailo's own Partners account, is unused. The current one lives in EPAM's Partners organisation. Its server runs on Fly.io under Hy's account [H24] [S1 1:49:09] [S1 1:53:01].
- Our app's functions are activated per store and the app has no button for it. Volodymyr activated them [H24].
- Bundle questions go to Volodymyr [S1 1:34:39] [S1 2:08:59].

## Flow workflows
- Tag new products `taxfree` [H24] [Plan S6]. But see "Where sources disagree".
- "Auto-tag Accessories After Data Push". Accessories arrive without device tags, and the data provider can't add them [S1 1:36:17]. The workflow checks:
  1. the product type;
  2. the primary display title;
  3. the description.
- If none of these names a device, the product gets every device tag except AirTag, because a generic accessory such as a cable fits everything. AirTag is tagged only when the word appears. The workflow is a long if/else chain, started by Volodymyr and continued by Mykhailo [H24] [S1 1:36:58] [S1 1:39:11].
- "Update Product Variant Metafield Location Availability" keeps `apl_VariantLocationAvailability` up to date (the pickup filter) [H24] [Metafields xlsx].
- Bundle mapper: maps bundle items on new products. Volodymyr owns it [H24] [S1 1:34:39].
- "B2B Registration Form – get notified and set up companies…": emails staff and picks up the new company location. It was inherited [H24] [S1 1:33:33]. Its email step seems to go to Volodymyr Honcharuk. Check who should receive it now (transcript unclear) [S1 1:33:33].

## Where sources disagree
- `taxfree` Flow: H24 says a Flow tags new products. The NPI chapter says that Flow doesn't work and the tag is added by hand during NPI step 3 [H24] [H13].
- Sales channels: the handbook lists Headless, Shop and POS. On the call Mykhailo said there is no headless and no Shop, only the Online Store (he may have meant "in use") [H24] [S3 32:39].
- Location toggles: the handbook names store locator, checkout, pre-order and CTO pickup. Mykhailo was unsure what the checkout key does [H24] [S3 28:13].

## Open questions
- Does the `taxfree` Flow work? If not, who fixes it (Hy)?
- On the call Dmytro described an installed app that gives Claude GraphQL admin access. It is unclear which one, maybe Altera Agentic.
- Unknown shop metafields (e.g. SMB-related JSON) that nobody on the team created [S1 1:43:34].
- Something Hy added appears in every pre-release theme pull. Mykhailo did not know what it is (transcript unclear) [S1 2:13:52].
- Is the Stores page map token still valid on the demo store?
