# Product pages, add-ons and the cart
What this covers: collection templates, PDP 1.0 vs PDP 2.0, the three meanings of "CTO", the add-ons (GWP, AppleCare+, Theft & Loss, the partner protection plan, bundles) and the cart renderers, line properties and quantity limits.
Sources: [H10], [H11], [H13], [H14], [H18], [H19], [Plan S7], [Plan S8], [Plan S14], [Metafields xlsx], [S1], [S2], [S3], [S5].
Sorted from the KT files on 2026-12-29.

## Collection templates
- Grid: the default `collection.json` (cards `card-product-slider`, horizontal filters and sort). Used for accessories and other tag collections [H19] [S1 56:30].
- PLP: `collection.plp-new.json` and variants (`plp-contextual-compare`, `plp-duo`, `plp-homeview`, `plp-iphonepro`, `plp-neo`, `macbook-pro-proled`), one card per family, no filters, no user sort [H19].
- PLP variants differ only by the extra sections (a top `slider_clickable` banner, often opening a compare or 2D page, and a bottom slider) [H19] [S2 1:34:20].
- At NPI, new PLPs always get `plp-new`; Hy switches a PLP to a special template later if it needs a banner [S5 1:33:46].
- LOB landing pages ("Mac", "iPad") are pages, not collections [H19].

## Which PDP a product gets
- The template suffix picks it: none = PDP 1.0 (`templates/product.json`, `sections/main-product.liquid`); `pdp-2.0` = PDP 2.0 / CTO (`sections/product-cto.liquid`) [H10].
- Only Macs use PDP 2.0; every other product uses PDP 1.0 [Plan S7] [S2 1:34:20]. Studio Display is on PDP 2.0 too [S3 10:35].
- `reuse-modules` exists but no known product uses it; layout code also checks `product.cto`, but no such template exists [H10].
- A bundle product (has `apl_bundle_ProductLearnMoreModal`) redirects to /404; a product tagged `apple_care` renders the 404 markup [H10].
- All configurations of a family must share a template. A Mac without `pdp-2.0` loses the configurator [H10] [H13].
- Template names are string-matched (`contains 'pdp-2.0'` in some places, `== 'product.pdp-2.0'` in others): a new suffix gets the CSS but not the drawer [H10].

## PDP 1.0 vs PDP 2.0
- PDP 1.0: options as buttons, sticky footer only, notification popup after add to cart [S2 1:34:20] [S2 51:15].
- PDP 2.0: options in drop-downs/accordions, sticky header, summary, the cart side sheet always; AppleCare+ is a separate card [Plan S7] [S1 46:52].
- PDP 1.0 gets the side sheet only when the base collection has `apl_EnableSidesheet` (#107) [H14] [H18] [S2 51:15].
- `main-product.liquid` is ~187 KB; its first ~250 lines compute base collection, add-ons, pre-order, messages, bundles, pre-sale, VAT. Grep for the block, don't read it end to end [H10].
- PDP 1.0 option switching: a JS array `prod_option` of siblings; a click builds the `|!` key, fetches the sibling with `?sections=` and swaps DOM [H10].
- PDP 2.0: thin shell rendering `cto-*` snippets; `CTOConfigurable` custom element; switching fetches the sibling with `?view=pdp-2.0` [H10].
- The preamble is duplicated between the two main sections and has drifted (bundle messages, Notify Only tag only on PDP 1.0); change both [H10].
- After any AJAX swap, re-init widgets by hand (lists in `collection-cto-app.js` and `onCartUpdate`) [H10].
- PDP 2.0 is CLS-sensitive; see the CSS/JS chapter before touching `<head>`, jQuery or CSS loading [H10].

## The three meanings of "CTO"
Say which one in tickets [H10].
1. The configurator: PDP 2.0, and especially the "Customize" button on a PLP, which opens PDP 2.0 inside the collection page (`?cto=<x>`). Options unlock step by step; add to cart only after all are chosen [Plan S7] [S2 1:40:03] [S3 1:10].
   - Turned on per card by a link with the `?cto=` parameter in `apl_cto_BuyNowOverridePLP` [S2 1:40:03] [H19].
   - `collection-cto-app.js` fetches every page of `/collections/apl-ps-<x>`, picks the product, injects `/products/<handle>?view=pdp-2.0` [H10].
2. The line property `cto_product` (exact underscores garbled in the PDF; check the code): set on anything added from PDP 2.0, even a Studio Display, whether or not it was configured [Plan S7] [S3 8:40] [S3 10:35].
   - Used by the CTO drawer; Mykhailo's theory is that it exists for the side sheet. It predates the team. Renaming it needs a careful search [S3 1:10] [S3 9:30].
3. The product metafield "Apply CTO Delivery" (`apl_cto_Product`): for products with extra customisation (other keyboard, other screen) that can't ship from stock. It switches shipping and pickup copy to the longer CTO messages (e.g. weeks instead of days) and gates pickup on locations with CTOEnabled [H10] [S3 1:10] [S3 6:48].

## Add-ons: the common model
- Every add-on except bundles is a separate cart line linked to its parent by line-item properties: they share `_uuid`; the add-on names the parent SKU, the parent names add-on SKUs [H11] [S2 1:44:01].
- `_uuid` is a string built in `addToCart()`: `<handle>[-<rand>-<care handle>][-<rand>-<warranty handle>][-<gwpKey>][-tradein]`; every flow that changes add-ons rebuilds it [H11].
- Removing or changing the parent must clean up the children's properties [Plan S8] [S2 1:46:28]. Decrementing a parent reduces its add-ons too; incrementing adds a new line without add-ons [H11].
- PDP 1.0 (`product-*` snippets) and PDP 2.0 (`cto-*`) markup is separate but must print the same element ids for `addToCart()` [H10] [H11].

## AppleCare+, Theft & Loss and the partner protection plan
- One metaobject type serves all three; the product to add is its product selector; modal copy and image from the same metaobject [H11] [S1 58:46].
- Keys: `apl_AppleCare_Component_LearnMoreModal`, `apl_TheftLoss_Component_LearnMoreModal` (2.8), `apl_SecondaryWarranty_Component_LearnMoreModal`; product first, then collection; SMB twins with no retail fallback [H11] [Metafields xlsx].
- The partner protection plan is the "secondary warranty": the partner's own extra plan on top of AppleCare+, linked the same way [Plan S8] [S2 1:46:28].
- T&L is an AppleCare variant: a parent has AppleCare or T&L, never both; the cart treats T&L as AppleCare [H11].
- T&L "active acceptance": if set, a pop-up opens first and the add-on line gets `_customerAcceptTerms: Y` [H11].
- Checkout `applecare-parent-validation` deletes `applecare`-type lines with no parent sharing `_uuid`; secondary warranty lines are not covered. Ask Volodymyr (built T&L) for the T&L product type [H11].
- AppleCare+ is manual at NPI: the data push doesn't create it; the metaobject on the family decides the plan [H13].

## Gift with purchase (GWP)
- A list of GWP metaobjects on the product or base collection; the gift is added as a child line of the main product [H11] [Plan S8] [S2 1:44:01].
- The price comes from a Shopify discount, one per promotion (Buy X get Y, or % off with purchase), not a function or app [H11] [S1 1:09:56].
- Gift quantity = `gift_quantity` x parent quantity, capped by `maximum_discounted`; parents with quantity >1 are split into single lines [H11].
- `discounted` = an offer rather than a free gift: not auto-added; the shopper adds it from the promo card [H11] [Metafields xlsx].
- SMB GWP (`apl_smb_GiftWithPurchase`) has no retail fallback on purpose: retail-only gifts never reach B2B and vice versa [H11] [S2 1:51:17].

## Bundles (pointer)
- Separate mechanism, built before the team; ask Volodymyr [Plan S8] [S2 1:46:00].
- CTO bundles: `apl_bundle_PDPBundles` on the hero, one cart line with `bundle_*` properties, expanded by the checkout app's `bundle-discount-controller` cart transform. Native Shopify bundles: Shopify supplies the components [H11].
- Every rebuild must re-send the `bundle_*` data or the discount disappears. Details in [H11].

## The cart
- Renderers: notification popup (`cart-notification` → `cart-minicart*`, the live UI; `settings.cart_type = notification` on both stores), cart page (`main-cart-items` + `cart-item-*`), Dawn drawer (kept for partners who switch), CTO drawer [H14].
- CTO drawer (`cto-cart-drawer*`, refreshed from `cart?view=cto-cart-drawer-items`): always on PDP 2.0, on PDP 1.0 with `apl_EnableSidesheet`, on the collection injection. Offers add-ons, accessories and you-might-also-like from the base collection [H10] [H14].
- The `?view=` templates (`minicart`, `cart-items`, `cto-cart-drawer-items`, `minquant`) are an HTTP contract; change every parser if you change the output [H10] [H14].
- Rebuild paths: read parent state from `data-*`, rebuild all properties and `_uuid`, `cart/change.js`, re-key add-ons, `onCartUpdate()`. `cart/change.js` with properties replaces them all; a property missing at one of ~22 sites is silently dropped (gate G6) [H11] [H14].
- When changing cart rows, check every file in `gate-check.py`'s CART_RENDERERS list [H14].
- Don't shorten the fixed `setTimeout`s; buttons are disabled during mutations because line indexes go stale [H14].
- Quantity limits: `apl_MaxQuantityLimit` + Shopify quantity rules in the storefront (`cart?view=minquant`, `window.CartQuantity`, 2.8); `apl_QuantityLimit` only in the checkout function, which is disabled on our stores [H14].
- In Horizon, Volodymyr rewrote the add-ons on Shopify nested cart lines [Plan S14] [S3 1:02:37].

## Where sources disagree
- Plan S7 lists the first "CTO" as the configurator ("Customize" on a PLP); the handbook lists it as the PDP 2.0 template. Same feature, different framing [Plan S7] [H10].
- Mykhailo thought `cto_product` exists for the side sheet ("my theory"); the handbook says it marks lines added from a CTO-style button and the drawer groups by it [S3 1:10] [H14].

## Open questions
- What is the exact property name (`cto_product` with how many underscores) and is it visible in orders? Partners may see it [S3 9:25].
- What product type do T&L products have, and does checkout validation catch orphan T&L lines? (Volodymyr) [H11]
- Should secondary warranty lines get the same orphan check at checkout?
- Which bundle features are documented outside the handbook? (Volodymyr)
