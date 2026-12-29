# NPI steps: the checklist and Mykhailo's steps in detail

What this covers: the whole NPI checklist (steps 1-26) with owners and time estimates as far as known, the Relay folders and asset sizes, and Mykhailo's steps (3, 9-16, now Dmytro's) in detail with their QA checks: Matrixify import, PLPs, LOB stripe, "See what's new", bento box, Featured accessories, LOB pages, family stripes, Relay and Box. The day itself and the rules are in npi.md.
Sources: [H13] [Plan S5] [Plan S20] [NPI Numbers] [S5]
Sorted from the KT files on 2026-12-29.

Note on [NPI Numbers]: the strings were recovered from the file's table data with the cell order lost. Instructions and QA checks come through as whole paragraphs; owners, estimates and notes are loose fragments, paired here by the order they appear in. Treat those pairings as likely, not certain.

## The checklist
| # | Step | Owner | Estimate (Numbers task sheet, fragment) |
|---|---|---|---|
| 1 | New Box folder for the NPI | Volodymyr (Numbers fragment) | ~5 min |
| 2 | Audit the Relay folders, report what's missing | not stated | ~15-30 min |
| 3 | New products: status, channel, taxfree tag, template, price, inventory; publish base collections, PLP description | **Dmytro** (was Mykhailo) | ~10 min set-up of the bulk edit |
| 4 | Badging: NEW is automatic; remove legacy manual badges | Yulia (Numbers fragment) | 3 min per badge |
| 5 | Homepage carousel banners (PSDs, one button) | Volodymyr (S5) | 15-20 min per slide |
| 6 | Marketing pages (Marketing Page Content Tool) | Hy (H13, S5) | ~20-35 min per page |
| 7 | Compare pages | not stated | |
| 8 | 2D viewer page, PLP contextual-compare banner (template based on plp-neo) | Hy (S5) | |
| 9 | PLPs | **Dmytro** | 3 min per collection |
| 10 | Homepage LOB stripe image | **Dmytro** | 15-20 min |
| 11 | "See what's new" stripe | **Dmytro** | |
| 12 | Bento box | **Dmytro** | ~10 min per product |
| 13 | Featured Apple Accessories stripe | **Dmytro** | |
| 14 | LOB pages: Dynamic banner, LOB module | **Dmytro** | |
| 15 | Accessories LOB page (never updated so far) | **Dmytro** | 5 min per LOB product |
| 16 | Family stripes | **Dmytro** | 15 min each |
| 17 | Global navigation (Main menu) | Nemanja (Numbers fragment) | |
| 18-19 | "Quick Checkout" and "All Things iPad" manual collections | not stated | 7 min per product |
| 20 | PDP tooltips (CTO Product Tooltip Modal metaobjects) | not stated | 30 min per LOB tooltip |
| 21 | Search banners (PSDs from Box) | not stated | |
| 22 | Frequently bought together (bulk editor) | not stated | 15-20 min per 50 products |
| 23-24 | AppleCare+: products by hand, PDP modals, videos, landing pages, homepage carousel | Volodymyr (S5) | 30 min per AC+ entry |
| 25-26 | Deck with images and PDF to Box; family stripe, swatches, LOB stripe images to Box | Yuliya/Volodymyr (Numbers fragment) | ~15 min |
Sources: steps and Dmytro's column [H13] [Plan S5]; Volodymyr's banner and AC+ steps, Hy's [S5 17:53] [S5 27:18] [S5 1:33:46]; other owners and estimates [NPI Numbers].
- QA checks every step once it is In QA [H13]. Step 2 has no QA check: its assets are checked where they are used (steps 5, 10, 16, 21) [NPI Numbers].

## Relay folders (step 2) and asset sizes
| Relay folder | Asset | Used for |
|---|---|---|
| Web Banners | "1400x700" desktop, "600x500" mobile ("ONLY USE") | homepage hero carousel (step 5) |
| Product Page HTML | `HTML_en-US.zip`, never the alt versions | marketing pages (step 6) |
| Digital Comparison Page HTML | one zip | compare pages (step 7) |
| PDP Images | "position_1" | bento box and "See what's new" (steps 11-12) |
| Amazon > Family Stripes (Marketplace view) | zip of family stripe images, 240x240 | family stripes (step 16) |
| Family Product Images - Screen | "Consumer" in the name | search banner and predictive search (step 21) |
Sources: [H13] [NPI Numbers].
- Relay is a confusing file dump with several views; the default view is Market US, PCM Managed, Reseller [S5 1:10:10]. Missing or renamed folder or asset: report to Joanna/Whitney at once, ask whether it comes later; if later (common), go on and add it when it arrives [NPI Numbers] [H13].

## Before the products arrive
- The push lands about 1-1.5 hours into the War Room; PLPs and content steps need the products and collections, so start with the family stripe images (step 16, below) [S5 1:05:32] [H13].

## Step 3: new products through Matrixify
- The products arrive as drafts, unpublished in every channel, with no inventory and no taxfree tag [H13] [S5 50:57].
- Export with Matrixify, filtered by creation date (since yesterday or today), columns: ID, Title, Type, Status, Published, Published Scope, Template Suffix, Tags, Variant Price, inventory [H13] [NPI Numbers]. Sort or filter by Type: the export is in random order [H13] [S5 50:57].
- Set [H13] [NPI Numbers]:
  - Status `Active`; Published `TRUE`; Published Scope `web`.
  - Template Suffix `pdp-2.0` for MacBook, Mac, Mac Studio, Studio Display, iMac; empty for iPhone, iPad, Watch, AirPods, accessories.
  - Variant Price `5000` for main products, `2000` for accessories, HomePod and AirPods. Mykhailo added HomePod and AirPods to that list during the call [S5 50:57].
  - Inventory 100 at "Inventory Available: Apple Fulfillment"; other locations (Apple Pasadena) only if you want pickup there [H13] [S5 1:01:26].
  - Tag `taxfree` by hand. It drives the VAT-excluded price display; the Flow meant to add it is broken and nobody fixed it [H13] [S5 50:57].
- Import the file back with Matrixify [H13].
- Never set pre-order, pre-sale or OOS: partners decide; a few products are pre-order on APPStaging as examples only [S5 50:57] [H13].
- Matrixify's export screen changed: inventory is one column per location (about 10), and there's a new "Published" field. Check the columns with a test export on the demo store; Mykhailo left this to Dmytro as practice [H13] [S5 50:57] [S5 1:02:34].
- Second export: the base collections that arrived (`apl_ps_...`, no status, unpublished in every channel), columns ID, Handle, Published, metafield `apl_ProductPlpDescription` [H13] [NPI Numbers] [S5 1:29:51]:
  - set every Published column to `TRUE`;
  - main products only: `apl_ProductPlpDescription` = apple.com hero line + `<br>From [collection_lowest_price].`, e.g. `Hello, hello.<br>From [collection_lowest_price].` [H13] [NPI Numbers].
- James wants import over hand edits even for one or two collections; Mykhailo usually did them by hand [H13] [S5 1:32:22].
- QA check: Active, Online Store channel, taxfree tag; template, price and inventory per the rules; a B2B/SMB user sees prices incl. and excl. VAT [NPI Numbers].

## Step 9: PLPs
- The guidance's LOB-page section says either "add to top of product list" (e.g. a new MacBook Pro into the MacBook Pro PLP) or a new PLP (a new line such as a new iPhone; one card per model, Pro and Pro Max) [H13] [S5 1:33:46].
- New PLP: Products > Collections > Add collection, title, all Channels, add the product(s), Theme template `plp-new`; publish. Hy may switch the template later for his 2D-viewer banner [NPI Numbers] [S5 1:33:46].
- Existing PLP: add the product and move it to the top. Dynamic content takes the PLP's first product [NPI Numbers] [H13].
- QA check: opens for D2C and B2B/SMB users, non-grid template, title per guidance, new product at the top [NPI Numbers].

## Step 10: homepage LOB stripe
- Section "View all Apple products." (LOB Stripe 1.0). Silas Gomez sent the images in all recent NPIs (usually by DM) [H13] [S5 1:33:46] [S5 1:42:04].
- If not: compare the row on apple.com's Store page with ours and download the image as is; no size requirement [S5 1:33:46] [S5 1:42:04]. Grey background: ask in the War Room, Silas removes it; don't edit it [H13] [NPI Numbers].
- The image is a page metafield, Pages > View all [LOB] > "Family Stripe Image" (named like the family stripe's, but unrelated). The stripe is a menu linking to those pages; price comes from the collection tied to the page [H13] [S5 1:42:04] [S5 1:45:46].
- Upload the images to the NPI's Box folder too [H13] [S5 2:09:55]. QA: new image shown, background matches APPStaging [NPI Numbers].

## Steps 11, 12, 14: dynamic content
- 11 "See what's new." (Partner Stripe 1.0), 12 Bento Box, 14 LOB page Dynamic Banner and LOB module (Pages > view-all-[LOB]) [NPI Numbers].
- Duplicate a block or section and clear its fields (no blocks, no image); set Dynamic Collection to the new PLP. It takes the PLP's first product, then the lowest-priced available product of its base collection [H13] [NPI Numbers].
- Follow the guidance's card order. Overwrite heading, image or badge only where the guidance says or the dynamic heading differs from apple.com (e.g. "14-inch MacBook Pro M5" vs apple.com's name) [H13] [S5 1:45:46]. On sections you overwrite by adding blocks; the image override is a section setting [NPI Numbers].
- Step 14: set the Dynamic banner to the product the guidance names; reorder the LOB module or add a section with the new collection (as done for the Apple Home card). A new LOB page has never been needed [H13] [S5 1:59:33] [S5 2:02:16].
- QA: block/section present, shows the new product, price = Variant Price from step 3, overrides per guidance [NPI Numbers].

## Step 13: Featured Apple Accessories
- Homepage "Featured Apple Accessories" (Partner Stripe 1.0) per the guidance, e.g. new cases with a new iPhone [NPI Numbers] [S5 1:45:46].
- If it says update without naming the accessory, ask Joanna; don't reuse another stripe's image on your own guess [H13] [S5 1:53:18].

## Step 15: accessories LOB page
- `/pages/view-accessories`, per guidance. Never updated in 1.5 years; partners set their own accessories. Usually N/A [H13] [S5 27:18] [NPI Numbers].

## Step 16: family stripes
- How it works: a base collection's `apl_FamilyStripeMenu` holds the handle of a "[LOB] Family Stripe" menu; each menu link is a card linked to a base collection; the card shows `apl_FamilyStripeImage` and `apl_FamilyStripeDefaultProduct` if set, otherwise the cheapest in-stock product. Shown on every page except the homepage and (transcript unclear) the cart [H13] [S5 1:05:32] [S5 2:02:16].
- The default product predates the dynamic logic; keep it to force a variant (e.g. two same-price colours) [S5 1:10:10].
- Menus: Mac, MacBook, All Mac, iPad, accessories ..., each with an "- ES" twin [H13] [S5 1:05:32] [S5 2:02:16].
- Steps: add the link where the guidance says (e.g. "left of MacBook Pro M5") to the menu and its ES twin; link the base collection (or the PLP if the card should open it); copy the menu handle into each new base collection's (and new PLP's) Family stripe menu metafield; set the image and default product if needed [H13] [NPI Numbers] [S5 2:02:16].
- Images, 240x240: in Relay switch to Partner Type Marketplace (Amazon US), clear the library, add the new products, open Library > Brand store > Amazon > Family stripes, download the zip ("AMZ_family_stripe.zip" or similar). Pick the variant matching the linked product (with or without a stand). Images may come a day later or never [H13] [NPI Numbers] [S5 1:10:10].
- No Relay image: take the image the card shows dynamically from the product in the admin, crop to 240x240 without other changes; grey background: ask in the War Room [H13] [S5 1:28:10].
- Upload every family stripe image to the NPI's Box folder: partners on older themes can't pull it dynamically [H13] [S5 1:23:57].
- QA: each collection with the stripe shows the new card, label, image and NEW badge; link opens the right product [NPI Numbers].

## Where sources disagree
- Inventory: handbook says 100 at Apple Fulfillment, Pasadena optional [H13] [S5 1:01:26]; the Numbers instruction and QA check require 100 at Apple Fulfillment and 100 at Apple Pasadena on every variant [NPI Numbers].
- Price 2000 list: handbook: accessories, HomePod, AirPods [H13]; Numbers: "Product Accessories, airpods, home/tv", and the QA check names only accessories [NPI Numbers].
- Export filter: Numbers says products "created at" today and collections "updated at" today; handbook and transcript say since yesterday [NPI Numbers] [H13] [S5 1:02:34].
- Family stripe grey background: Mykhailo first said change it to white, then corrected himself to "ask, don't change" [S5 1:21:35] [S5 1:28:10]; handbook says ask [H13].
- The banner instruction says "the price set in step 2"; prices are set in step 3 (stale numbering) [NPI Numbers].
- Box: the first-NPI notes say "Box folder read access only, not possible to upload files" and "no access to the Box during the first NPI", while steps 16 and 25-26 require uploads [NPI Numbers] [H13].
- Badging: the old task sheet says manual tags `label-NEW-#BF4800` / `NEW-#BF4800` with "area of improvement: 180 days"; now automatic via a 180-day setting [NPI Numbers] [H13].

## Open questions
- Which "Published" column in the new Matrixify export actually publishes, and does Published Scope `web` still apply? (to test on the demo store) [S5 1:02:34]
- Is Pasadena inventory required or not? Ask Yuliya Belausava, since her QA check names it.
- What are "swatches" in step 26? Mykhailo didn't know [S5 2:09:55].
- Who fixes the taxfree Flow, and is it worth it?
- Owners of steps 2, 7, 18-22 are not stated in the sources.
