# Content features and navigation
What this covers: dynamic content sections and the "Dynamic Data" setting, product prioritization, badges, family stripe, breadcrumbs, menus, listing and filters, marketing pages, the HTML & Image Processor tool, the zero-width-space workaround and the marketing metafields.
Sources: [H13], [H18], [H19], [Plan S5], [Metafields xlsx], [S1], [S2], [S5].
Sorted from the KT files on 2026-12-29.

## How content works
- Content comes from section/block settings (theme editor), `apple.*` metafields on the base collection and products (Matrixify, Metafields Guru), pages and menus [H18].
- Rule in most custom sections: a block setting wins; when empty, take the value from the data [H18].

## Dynamic content sections and "Dynamic Data" (#141, 2.7)
- Four sections have a "Dynamic Data" settings group: Bento box block (`product-collage`), Partner Stripe 1.0 column (`partner-stripe-homepage`, the "What's new" stripe on the homepage), Dynamic banner (`Image-with-rich-text2`, LOB banner), LOB module (`image-with-text-3`) [H18] [S1 17:23].
- Before this, tiles were hand-authored (image, title, price, link); only the price could be a variable [S1 7:12] [S1 17:23].
- Settings: `card_collection_data` (source collection), `card_product_data` (narrow by Primary Display Title, e.g. Pro vs Pro Max), `redirect_to_pdp` [H18].
- Resolution: first available product of the source → its base collection → cheapest available product (paginate by 250 if >50) → if all OOS, cheapest regardless (shows OOS label). It fills badge, title, PLP description, "From" price, energy label and CTA [H18].
- Set the PLP ("MacBook Pro"), not a base collection: partners keep the newest model first, so the tile follows each release and its button leads to the PLP [H18] [Plan S5] [S1 19:41].
- Partners (and our former content team) often set a base collection; then the tile is stuck on that model and the link must be overwritten by hand [H18] [S1 19:41] [S1 22:36].
- A base collection on purpose is right when two tiles would take the same PLP's first product (e.g. M6 and M5 Pro launched together) [H18] [S1 22:36].
- Most tiles overwrite the heading, because the data heading ("14-inch ...") reads badly; match apple.com at NPI [H18] [S1 22:36] [S5 1:47:58].
- At NPI: put the new product at the top of its PLP, or the tiles show an older model [H13].
- Family stripe, LOB stripe, PLP card and PLP-new grid got the same "cheapest available" logic without the settings [H18].

## Dynamic Product Prioritization (#264, 2.8)
- Base collection `apl_DynamicProductPrioritization` (product list): the first entry (or the first matching the Sub-LOB model) replaces the cheapest product if it is available or pre-order. Pick 2 MPNs to split Pro/Pro Max [H18] [Metafields xlsx].
- It changes which product a card shows, not the card order [H19].

## Badges (#98, #106, 2.7)
- Automatic since Oct 2025: NEW (`published_at` within `new_label_days_number`, default 60), SALE (compare-at > price), PRE-ORDER (pre-order date metafields), OUT OF STOCK (every product of the family unavailable) [H18] [S1 7:12].
- Text and colour per badge in theme settings "Badges Settings" [H18] [S1 7:12].
- Manual badges still exist: `apl_PDPTagsText`/`apl_PDPTagsColor` (product, falling back to the base collection), `apl_LOBFamilyStripeTags` ("TEXT-#color"); they show after the automatic ones [H18] [S1 1:09:56].
- A manual tag whose text contains an automatic badge's text is skipped; changing "NEW" changes which manual tags disappear [H18].
- `lob_badging_limit` and `pdp_plp_badging_limit` cap the count; Mykhailo recalled up to 4 [H18] [S1 7:12].
- The logic is copied inline in ~15 files; grep the comment markers (`NEW label logic - start`) [H18].

## Family stripe and LOB stripe
- Family stripe (`navigation_stripe`, in the header group): menu handle from `apl_FamilyStripeMenu` (base collection on PDPs, else the collection or page) [H18].
- Per linked collection: `apl_FamilyStripeImage`, `apl_FamilyStripeDefaultProduct`, `apl_LOBFamilyStripeTags`; otherwise the cheapest available product [H18] [S5 1:10:10].
- Default product is kept so merchandising can pick e.g. the red iPhone when two are equally cheap [S5 1:10:10].
- Family stripes have Spanish (` - ES`) twin menus: update both [H13] [H19].
- A stray `apl_FamilyStripeMenu` on a collection or page makes a stripe appear there [H18].
- LOB stripe (`lob-stripe-homepage`): page metafields `apl_LOBStripePrice`, `apl_FamilyStripeImage` [H18].

## Breadcrumbs (#236, #290, 2.8)
- At the top of the footer (rendered twice, mobile and desktop), with BreadcrumbList JSON-LD once; `snippets/breadcrumbs.liquid` [H18].
- Configured in the footer section: `breadcrumbs_home_title`, `breadcrumbs_page_mapping` (menu `lob-pages-type-mapping`: product type → LOB page), `breadcrumbs_page_navigation` (menu `multi-level-pages`: page → parent), `breadcrumbs_excluded_collections` [H18] [S1 1:16:13].
- Pages have no parent relation in Shopify; the multi-level menu supplies it (e.g. Apple Services → Music) [S1 1:16:13].
- Product trail: APP › LOB page › PLP › Buy <Primary Display Title>. `apl-ps-` collections and the excluded list are skipped [H18].
- Matching is fuzzy "contains" on the product type ("Mac" also matches "iMac"); collections must be excluded by hand [H18].
- Translated product types break breadcrumbs (and LOB tax, AOP) [H18] [Plan S5] [S2 1:50:25].

## Menus and header
- `main-menu`, `b2b-main-menu` (SMB context), `right-menu`, `quick-links` (search modal), family stripe menus, the two breadcrumb menus, `footer-1..4` [H19].
- B2B navigation comes from the `smb-market` contextual header group [H19].
- Menus are config: renaming a handle in admin silently breaks breadcrumbs, stripes or header [H19].
- The header renders twice (lazy sections re-fetched); JS must re-bind [H19].

## Listing, cards and filters
- PLP-new grid: one card per family product, OOS families last (`sort_oos_to_end`), no user sort; for iPhones OOS is counted per Primary Display Title [H19].
- Card titles come from `apl_PrimaryDisplayTitle`, not the product title (except slider cards, default grid, search) [H19].
- PLP cards read `apl_ProductPlpDescription` (text before `{SMB:}` for retail, after it for B2B), `apl_cto_BuyNowOverridePLP`, `apl_ProductRiverContentLink` [H19].
- Filters: Dawn facets, configured in Search & Discovery per store; only on `collection.json` (grid) and search [H19] [S1 57:18].
- Custom pickup filter on variant metafield `apl_VariantLocationAvailability` (location ids, kept by a Flow); labels filled by JS from the store locator [H19] [S1 55:24] [S1 57:18].
- "Smart Products Filter Index - Do not delete" collection is a Globo leftover; leave it [H19].

## Marketing pages
- Apple supplies channel HTML/CSS/JS (overviews, compare charts, 2D viewers), shown as full pages and as modals from PDPs, PLP cards and banners [H18].
- Gen 1 (river content): HTML pasted into the page body; `page.river_content_*` templates rewrite image paths with page metafields `river_content.*` [H18].
- Gen 2 (used by all partners today): the HTML as a `.txt` file in page metafield `custom.marketing_page_file`; `page.marketing-landing-page` puts it in an iframe; modals prefer the file URL [H18] [S1 36:09].
- Why a file: a page body is limited (about 512 KB) and Apple's pages (~1 MB) didn't fit; file metafields don't accept HTML but accept text, with no such limit. Hy's solution [H18] [S1 31:40] [S1 33:52].
- Links must open in the parent (`target="_parent"` forced); the storefront refuses to be framed [H18].

## The HTML & Image Processor tool (Marketing Pages Content Tool)
- A base44 web app built by Hy (vibe-coded), outside our repos; Hy owns the account, fixes and outages [H18] [S1 36:51].
- Inputs: the Relay `index.html`, all images, the JSON files from `/scripts`, a product prefix `MC_<Product_Name>` and the store's Files CDN prefix (copy any image link up to the file name) [H18] [S1 36:51].
- Output ZIP: renamed images and one `.txt` with full CDN image URLs and the JSON inlined [H18] [S1 43:55].
- The prefix keeps image names unique (Apple names them `image1.png`...); the CDN prefix is needed because images differ per language and country [H18] [S1 36:51].
- Buy/compare links in the JSON point at store handles, which differ per store; Claude helps match them [H18] [S1 36:51].
- Steps: run the tool, fix `href="#"` links, upload images (max 200 per batch), create the page (template `marketing-landing-page`, file in "Marketing Page File"), link it, check every entry point and mobile [H18].

## The zero-width-space workaround
- In autumn 2026 Shopify started rejecting HTML in file metafield uploads, even as `.txt` [H18] [S1 45:07].
- Shopify only inspects the first line; the tool now puts a zero-width space (U+200B) there. A dot also worked, a comment didn't. Mykhailo found it [H18] [S1 46:19] [S1 46:52].
- If uploads fail again, Shopify probably reads more lines: try two non-HTML lines first [H18] [S1 46:52].

## Marketing metafields
- `apl_ProductMarketingContent` (base collection): raw HTML with ac-modal trigger links, the PDP 1.0 marketing block. A weak spot: whatever HTML is in it renders. At each launch copy it from the previous family and change the texts and page links [H18] [Plan S5] [S1 29:02] [S1 30:10].
- `apl_ProductRiverContentLink` (page reference): "Learn more" on PLP cards, PDP 2.0, and the LOB Dynamic banner button (LOB modules have no button). The name is PLP-era [H18] [Plan S5] [S1 49:17] [S1 51:22].
- `apl_TooltipVariantOptions`: PDP 1.0 tooltip pages (`<Family>-Model-Tooltip`) [H18].

## Where sources disagree
- The handbook says PDP 2.0's sticky header (`cto-header`) also reads `apl_ProductMarketingContent`; Mykhailo and Plan S5 call it PDP 1.0 only, with PDP 2.0 using the River Content Link [H18] [S1 46:52] [Plan S5].
- Mykhailo said the tool appeared in 2.7; the handbook dates marketing pages v1/v2 to Dec 2025 - Feb 2026 on the 2.7 line. No conflict, but no exact date [S1 43:55] [H18].

## Open questions
- Which partners still use Gen 1 river pages?
- Is the base44 tool backed up anywhere if Hy is away?
- Who maintains the breadcrumb excluded-collections list? The handbook says nobody does it regularly [H18].
