# Products, collections, metafields and metaobjects
What this covers: how the catalogue is modelled (one product per configuration, base vs PLP collections, option metafields, the 50/250 limits) and a summary of the metafields and metaobjects workbook (groups, owners, what never to edit by hand, release that added each key).
Sources: [H9], [H10], [H13], [H18], [Plan S4], [Metafields xlsx], [S1], [S2].
Sorted from the KT files on 2026-12-29.

## One product per configuration
- The theme does not use Shopify variants for Apple configurations. Each configuration is its own Shopify product with normally one variant; `product.variants[0]` is "the" variant everywhere [H9].
- Options (colour, capacity, chip, memory...) are product metafields; switching an option means switching to a sibling product [H9] [S1 0:25] [S1 4:55].
- Apple data arrives per part number (MPN), so a family has no natural Shopify home; the base collection is that home [H9].

## Two kinds of collections
- Base collections (`apl_ps_<Base Product Name>`, smart; handles `apl-ps-<name>`): every configuration of one family. The theme reads options, family content and add-ons from them. Shoppers don't browse them [H9] [Plan S4].
- Membership is the smart rule "Base Product Name is equal to ..." [H9]. They arrive with the data push at each release; we don't create them [S1 0:25].
- PLP collections (manual): what the shopper sees ("MacBook Pro"). One product per base collection, newest models first, set by hand at each release (NPI) [H9] [S1 6:41].
- A PLP card stands for its whole base collection: it shows the cheapest in-stock product of that base collection (image, price, badge) and links to it; if all are out of stock it still links to the cheapest one and shows the OOS badge [H9] [S1 7:12].
- Before this, the card showed exactly the product set in the admin, so a shopper could see a blue iPhone and land on a red one [H9] [S1 7:12].
- Base collections also feed the PLP cards, dynamic content tiles, family stripe and breadcrumbs (see content-and-navigation.md) [Plan S4] [S1 7:12].

## How a product finds its base collection
- `apple.apl_BaseProductCollectionHandle`: despite the name, a collection reference (read `.value.handle`) [H9].
- `apple.apl_BaseProductCollection`: the older text handle, used as fallback. The names are inverted [H9].
- Dozens of files repeat the resolve block inline (`productSmarts`); there is no shared helper [H9].
- Some readers (`smartCollection` in `cto-configurable.liquid`, the tooltip fallback, `apl_SubLOB`) use only the text field; a product with only the reference loses those [H9].
- A product with no base collection breaks pages (paginate on nil raises a Liquid error); guard every new loop over `productSmarts.products` [H9].
- If a family shows no options at NPI, check the base product name and the `apl_ps_` collection first [H13].

## Option metafields
- Standard options (PDP 1.0): `apl_Option1..7Value` on the product; `apl_Option1..7Label` and `apl_Option1..7Values` (value order) on the base collection [H9] [Metafields xlsx].
- PDP 2.0 adds base options `apl_app_BaseOption1..6Label/Values/Value` and CTO options `apl_cto_Option1..25Label/Values/Value`, plus `apl_cto_preselected_options`, `apl_cto_OptionCallout`, `apl_cto_TooltipModals` [H9] [H10].
- A CTO option N is used when the standard label N is empty; up to 31 option groups in total [H10].
- The combination key is the `|!`-joined list of a product's non-blank values. A value whose label is missing on the collection makes every lookup miss ("Combination does not exist") [H10].
- Mykhailo described "about 25 metafields per option" and a rule that some option shows as a drop-down; the exact rule was not clear (transcript unclear) [S1 0:25].
- Lists of numbers are positional: preselected option N belongs to option group N [H9].

## The 50 and 250 limits
- `collection.products` without `paginate` returns at most 50 products. Every "cheapest product" routine has a >50 branch with `paginate ... by 250` [H9] [H18].
- `paginate` caps at 250. Mac families exceed it; one partner had about 1400 configurations in one base collection (an iMac), and options past 250 could not be selected [H10] [S2 57:51] [S2 59:28].
- Fix (PR #294, 2.8 only): page 1 server-side, pages 2..N fetched in parallel from `/collections/<base>?section_id=cto-configurations-page&page=N` and merged. PDP 1.0 got the same (`window.pdp1ConfigsTotalPages`) [H10] [S2 1:00:11].
- On a 2.7.x store a family past 250 silently loses options [H10] [H13].
- `card-product-plp.liquid` (select lowest available) still sorts without paginating, so it only sees the first 50 configurations [H9].

## Product first, base collection second
- Where both exist, the product value wins, the base collection is the default (`product.metafields... | default: productSmarts.metafields...`) [H9].
- Set a value once on the collection for the whole family; set it per product when configurations differ (e.g. a different gift per configuration) [S1 52:06].
- Some values exist on one side only: pre-sale (`apl_EnablePreSaleStatus`) is collection-only; option values are product-only and option labels collection-only [H9] [Metafields xlsx].

## SMB (B2B) twins
- "smb" means B2B. Many keys have an `apl_smb_` twin used when `customer.b2b?` is true; they date from before Shopify had per-market or B2B settings [S1 25:36] [H9].
- Add-ons (AppleCare+, warranty, T&L, GWP): the twin replaces the retail value, no fallback to retail [H9] [S2 1:51:17].
- Cross-sell (You might also like, accessories): SMB value with fallback to retail [H9].
- FBT: `apl_smb_RelatedProducts` replaces the recommendations API only when not blank [H9].

## The metafields and metaobjects workbook
Columns: owner type, name, namespace.key, type, description, UX visible, release, Updated By, Changeable by Partner, storefront access, cPIM mapping [Metafields xlsx] [H9].
- About 350 metafield rows: ~183 product, ~121 collection, 16 page, 14 variant, 7 location, 4 company, 2 customer, 2 shop. Namespaces are mostly `apple`; also `custom`, `river_content`, `mm-google-shopping`, `seo`, `shopify--discovery--*` [Metafields xlsx].
- Updated By: Partner ~240, Apple ~86, App 13, SMB Customer 6, Shopify Flow 1 [Metafields xlsx].
- Who fills what: Apple's data push (cPIM, the "PDX push") writes specs and options; partners (and we, on APPStaging) fill content and merchandising with Matrixify and Metafields Guru; Google Shopping fields come from an app; the B2B form fills company and customer fields; Flow fills `apl_VariantLocationAvailability` [H9] [Metafields xlsx].
- Mykhailo: there are hundreds of keys, many duplicated, many migrated from the previous agency's store and no longer used; read the document instead of learning each one [S1 52:06] [S1 1:08:16].

### Never edit by hand (Updated By Apple or App, Changeable by Partner = No)
- `apl_Option1..7Label/Values` (collection) and `apl_Option1..7Value` (product) [Metafields xlsx].
- `apl_MPN`, `apl_BaseProductName`, `apl_BaseProductCollection`, `apl_PrimaryDisplayTitle`, `apl_SecondaryDisplayTitle`, `apl_OfficialProductName`, `apl_ModelNumber`, `apl_JAN` [Metafields xlsx].
- Spec fields (`apl_Processor`, `apl_ScreenSize`, `apl_BatteryLife`...), `apl_InTheBox1..4`, `apl_Features`, `apl_WarrantyLabor/Parts` [Metafields xlsx].
- The next push overwrites them [H9]. NPI rule: never change product data from the push [Plan S4] [H13].
- App-owned: Google Shopping fields (`mm-google-shopping.*`) and the shop's merchant id; Flow-owned: `apl_VariantLocationAvailability` [Metafields xlsx].

### Important partner keys (by group)
- Identity / family: `apl_BaseProductCollectionHandle`, `apl_SubLOB` (collection) [Metafields xlsx].
- Add-ons: `apl_AppleCare_Component_LearnMoreModal`, `apl_SecondaryWarranty_Component_LearnMoreModal`, `apl_TheftLoss_Component_LearnMoreModal`, `apl_GiftWithPurchase`, `apl_bundle_PDPBundles`, `apl_bundle_components`, `apl_bundle_item_prices`, `apl_show_bundles_for`, `apl_EligibileForTradeIn` [Metafields xlsx] [H9].
- Availability: `apl_EligibileForPreOrder`, `apl_PreOrdersDatetime`, `apl_LaunchDatetime`, `apl_PreOrderMessage`, `apl_ShippingPreOrderMessage`, `apl_PickupMessages`, `apl_cto_Product`, `apl_EnablePreSaleStatus` [Metafields xlsx].
- Limits: `apl_MaxQuantityLimit` (theme) vs `apl_QuantityLimit` (checkout function only) [H9] [H14].
- PLP and merchandising: `apl_ProductPlpDescription`, `apl_cto_BuyNowOverridePLP`, `apl_DynamicProductPrioritization`, `apl_LOBFamilyStripeTags`, `apl_PDPTagsText/Color`, `apl_*FilterFacet` [Metafields xlsx].
- Marketing: `apl_ProductMarketingContent`, `apl_ProductRiverContentLink`, `apl_TooltipVariantOptions`, page `custom.marketing_page_file` [Metafields xlsx] [H18].
- Cross-sell: `apl_YouMightAlsoLike`, `apl_cto_AccessoriesForProduct`, `apl_FBT_Cart`, `apl_smb_RelatedProducts`, `apl_fbt_max_products_count` [Metafields xlsx].
- Drawer switch: `apl_EnableSidesheet` (collection) [Metafields xlsx].

### Deprecated but still supported
- `apl_BaseProductCollection` (1.1), `apl_PDPTags` (2.0), `apl_ProductPlpFromPricing` (2.0), `apl_FinancingOption` (replaced by NMP), the swatch image URL fields (replaced by file fields) [Metafields xlsx] [H9].
- When a ticket says "the field doesn't work", check its release and status in the workbook first [H9].

### Release that added keys
- 2.8: `apl_EnablePreSaleStatus`, `apl_DynamicProductPrioritization`, `apl_TheftLoss_Component_LearnMoreModal` and its `apl_smb_` twin (product and collection) [Metafields xlsx] [H9].
- 2.7: `apl_EnableSidesheet`, `custom.marketing_page_file`, `apl_PreOrdersDatetime`, `apl_LaunchDatetime`, `apl_EnergyRatingSpecImage`, `apl_fbt_max_products_count`, `apl_show_bundles_for` [Metafields xlsx].
- 2.6: the `apl_smb_*` twins, the bundle keys, the `*FilterFacet` keys, B2B company and customer fields; 2.6.3: `apl_JAN` [Metafields xlsx].
- 2.2: energy rating; 2.1: `apl_app_BaseOption*`, charger keys; 2.0: the `apl_cto_*` keys, GWP, PDP tag text and colour, pickup messages; 1.1: `apl_BaseProductCollectionHandle` [Metafields xlsx].
- Definitions are not in git: a release must list its new keys and they must exist on every store [H9] [Plan S4].

### Metaobjects (11 types in the workbook)
- AppleCare+ PDP Component & Learn More Modal: one shape for AppleCare+, secondary warranty and T&L; the add-on product is its product selector [Metafields xlsx] [H9] [S1 58:46].
- AppleCare+ Active Acceptance Modal (T&L pop-up); Gift with Purchase; Multiple gifts with purchase; Bundle Product & Learn More Modal; Bundle Info Modal (SMB); Energy Rating [Metafields xlsx].
- CTO Product Tooltip Modal and CTO Tooltip Types: PDP 2.0 tooltips. Types is a list of strings (processor, memory...) so code doesn't hard-code which option a tooltip belongs to. PDP 1.0 tooltips are pages [H9] [S1 58:46].
- Collapsible Row Content (PDP collapsible rows and the shared SEO row) [H9].
- Marketing Page content: one entry, read by no theme code; a leftover, ignore it [H18].
- Definitions are the same on APPStaging and APPStaging Demo (copied with BackupMaster) [H9].
- Volodymyr worked with metaobjects more than Mykhailo [S1 58:46].

## Where sources disagree
- The handbook says the data push writes "option values and the collection option labels"; the workbook marks only the standard `apl_Option1..7*` as Apple. `apl_app_BaseOption*` and `apl_cto_Option*` are marked Partner [H9] [Metafields xlsx].
- The handbook lists "base product collection" as pushed data; the workbook marks `apl_BaseProductCollectionHandle` as Partner (only the old text field is Apple) [H9] [Metafields xlsx].
- When the dynamic PLP card started: Mykhailo first said 2.8, then corrected himself to 2.7; the handbook says 2.7 [S1 7:12] [H9].
- `apl_bundle_components` is described as filled by Shopify Flow, but Updated By says Partner [Metafields xlsx].
- `apl_smb_GiftWithPurchase` is a single metaobject reference on the product but a list on the collection [Metafields xlsx].

## Open questions
- Which partner uses "Multiple gifts with purchase"? The handbook doesn't mention it.
- What is the drop-down rule for options on PDP 1.0/2.0 that Mykhailo mentioned?
- Who keeps the workbook current after 2.8: Nemanja, or the developers?
- Which unused keys (`apl_ContentstackEntryTitle`, `apl_JAN`, old AppleCare product references) are still filled by content teams? The handbook says ask before deleting or reusing them [H9].
