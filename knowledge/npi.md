# NPI launches and product availability

What this covers: how an NPI (New Product Introduction) day runs and who is in it, the inputs, the rules, dry runs, the NPI Launch Master dashboard and the Numbers backup, Apple's CX Guidance, and the theme's availability logic (NPI tag, pre-order, pre-sale, Notify Me, badges, pickup copy). The step-by-step part is in npi-steps.md.
Sources: [H12] [H13] [Plan S5] [Plan S7] [Plan S20] [NPI Numbers] [S5]
Sorted from the KT files on 2026-12-29.

## What an NPI is for us
- An Apple product launch (new iPhones, Macs ...) on a fixed day, T0. The new products must be live on APPStaging (the production store) with Apple's content, because it is the reference showcase partners copy from [H13].
- Mostly store data and theme-editor content, not code [H13]. Mykhailo considers it dull work that is only loosely tied to development, but the client cares about it a lot [S5 0:37].
- OS updates (iOS, macOS) are not NPIs for us: nothing on the site shows software versions. A new chip (e.g. MacBook Pro M6) counts as a new product [S5 17:00]. You don't need to know product specs [S5 15:31].
- Our team has run NPIs since August 2026: late August, early September, then three in October, one product per day (26-28 Oct) [S5 13:58] [S5 0:37] [H13].

## Who is in it
- Our team: Mykhailo (steps 3, 9-16, now Dmytro's), Volodymyr, Hy Serure (the marketing-page steps), Nemanja Rankovic [H13] [S5 9:24] [Plan S5].
- QA: Yuliya Belausava checks every step once it is In QA [H13]. Valery also messages missed items (a description, a tag) directly [S5 2:09:55].
- Client side: Whitney (Apple NPI team) writes the NPI Guidance; Joanna Widjaja is the first contact for problems; Shivali Gupta passes the guidance on; James Kim sets dry runs; Silas Gomez (designer) supplies images [H13] [S5 0:37] [S5 17:53].
- The first NPI had only Mykhailo and Volodymyr, data arrived in a different format and the marketing-page structure had changed with no instructions; that work later moved to Hy, who wrote his own instructions [S5 9:24].

## How the day runs
- The date: the September iPhone event is public. Other NPIs are usually confirmed one day ahead, when a "Hold" meeting appears in the calendar [H13] [S5 0:37]. The next one is expected around March 2027 [H13] [S5 13:34].
- Dry runs: when an NPI is rumoured, James sets "NPI dry run" calls about a week before. They run on the demo store with a product APPStaging has and the demo store doesn't (the data push goes only to APPStaging; the demo store's products aren't synced) [H13] [S5 11:51].
- Hold meeting: about 20 minutes, set up by Whitney for all partners and teams: what launches, which partners may miss assets. Most of it doesn't concern us [H13] [S5 0:37].
- NPI War Room: our team's call right after; everyone works at the same time ("as if everyone is in one office") [S5 0:37].
- Whitney's NPI Guidance arrives in the first minutes, through Joanna or Shivali in the Slack chat [H13] [S5 17:53].
- Relay is locked 2-3 days before an NPI and opens on the day [H13] [S5 27:18].
- The products arrive through the data push about 1-1.5 hours after the War Room starts. Until then steps that need them are blocked: spend the time on family stripe images (step 16) [H13] [S5 1:02:34] [S5 1:05:32].
- Duration: one or two products take about 2 hours. The September iPhone NPI starts in the evening Ukrainian time and ran late (twice past midnight); most NPIs start around lunchtime Ukrainian time [H13] [S5 9:24].
- The work is expected to be finished within about 12 hours, because partners then compare their stores with APPStaging [H13] [S5 23:57].
- After setup, the QA team adds screenshots of the finished APPStaging sections to the guidance (transcript unclear who exactly) [S5 17:53].

## War Room rules
- Raise a problem right away, to Joanna first (then James) [H13] [S5 0:37].
- Say when you start and finish a section on a shared page: two people editing the homepage in the theme editor overwrite each other. Ask "is anyone editing the homepage?" before you start [H13] [S5 0:37].
- The call is for NPI questions only. If off-topic talk (even by the bosses) stops you from working, say so; it has worked before [S5 0:37] [S5 8:41].

## Inputs
- NPI Guidance (Whitney, at T0): which products, banner order and buttons, hero colours, stripes, PLPs, navigation, FBT and AppleCare+ lists. The checklist follows it [H13]. Most of its partner-facing parts (staging access, partner data) don't concern us; we read the section list per page [S5 17:53].
- CX Guidance (Apple's CX team): standing rules, below [H13] [NPI Numbers].
- Relay (Apple's partner asset portal), view Market: US, Manager Group: PCM Managed, Partner Type: Reseller; family-stripe images need the Marketplace view (Amazon) [H13] [S5 1:10:10]. The Numbers file also names the Business: CDW Logistics Inc for the reseller view and Amazon US for the marketplace view [NPI Numbers].
- Box: one folder per NPI (created by James or Shivali), AppleCare+ images, search-banner PSDs, family-stripe images. Opens with the Apple email / AppleConnect [H13] [S5 46:17] [S5 2:02:16].
- PDX push (also called "PIM" in the call): creates the new products and base collections before T0; does not send AppleCare+ products [H13] [S5 44:43] [NPI Numbers].
- apple.com: hero texts, LOB images, tooltip texts, sub-LOB order; any text the push doesn't send [H13] [S5 44:43].
- Earlier guidances: in Bloomfire (NPI section), back to 2024 [H13] [S5 1:55:58].

## The rules
- Never change product data from the push in the admin, images included. Wrong data (a name that differs from apple.com) is raised in the War Room; Apple fixes it and re-pushes [H13] [S5 44:43].
- A better image (white instead of grey background) may be used in a content section only: take it from Relay, convert TIF to PNG, upload it in that section [H13] [S5 27:18].
- Missing text comes from apple.com. Example: the guidance named a card "Apple Home ..." while the push sent a shorter product title; Joanna said follow apple.com; the content used the apple.com name, the product title was fixed by a re-push [S5 44:43] (product name transcript unclear).
- Never set pre-order or pre-sale on new products: partners decide that for their stores [H13] [S5 50:57].
- Ask, don't assume: we aren't decision makers and the guidance contains mistakes (e.g. "AirPods 5" on the LOB page, where it was always "AirPods"; Whitney confirmed "AirPods") [H13] [S5 1:56:54] [S5 1:59:04]. Asking also covers you [S5 1:53:18].
- Do NPI content in APPStaging's theme editor and admin, not in git; then pull the live theme JSON into main before the next push (`chore: sync JSON with Live theme`) [H13].

## The dashboard and the Numbers backup
- NPI Launch Master dashboard (https://npi-checklist.base44.app/): one checklist per event ("Duplicate for New Event"); per step quantity, time estimate, time spent, people, progress (Not started, In progress, In QA, Blocked, Done, N/A), platform, area, notes [H13] [S5 23:57].
- Hy or QA fills in the products. For your step set the quantity (number of products) and the progress: the timer starts [H13] [S5 23:57].
- Work per product: one product through all your steps, then the next. James feared five products might not all get done, so the client tracks progress per product on a second view; global steps (menus) are done once [H13] [S5 23:57] [S5 27:18]. Mykhailo did step 3 for all products in one Matrixify file anyway [S5 23:57].
- Steps with no instruction or no assets: N/A or Blocked (e.g. "update checkout"; Volodymyr's AC+ step when AC+ assets came a day later; step 15 has never been updated) [H13] [S5 27:18].
- The dashboard broke in two of three NPIs (statuses and timers not saved). The backup is the "APP NPI Dashboard" Numbers file, which has a task sheet too; in October the dashboard worked [H13] [S5 23:57].
- The Numbers file (backup and instructions): sheets "CX Guidance", "Step by Step Instructions" (per step: instructions, QA checklist, irregularity), and the task sheet "Day 1 Activities" (platform, responsible, progress, estimates, Relay folder callouts, notes from the first NPI) [H13] [Plan S7] [NPI Numbers]. Mykhailo says one sheet is the first version of the steps from the previous team and can be ignored (which one is unclear) [S5 27:18].
- Task-sheet notes from the first NPI (fragments): "every 15 min tracking, counter starts from T0"; "QA team to BOLD and UNDERLINE P1, P2 etc. once QA completed"; priorities P1-P3 [NPI Numbers].

## CX Guidance (first sheet of the Numbers file)
| Scenario | Rule |
|---|---|
| High Visibility Assets | Homepage banners, marketing page, compare page must be live on NPI day; any missing asset, handoff delay or blocker goes to the APP team and partners [NPI Numbers] |
| New Assets | Tell CX about any new asset (HTML page or other); give partners updated guidance and steps [NPI Numbers] |
| T0 Missing Assets | Inventory of missing assets by end of day 1; keep the previous CX on APPStaging; inform APP team; call out non-updated steps in the updated NPI CX Guidance [NPI Numbers] |
| Grey Image Background | Clear background preferred: check both Relay and the PDP and use the clear one; otherwise use what you have [NPI Numbers] |
| Selecting Variant | No hard requirement on the variant colour on any merchandising stripe [NPI Numbers] |
| Banner | 5 slots, 4 used by Apple at NPI, order from Whitney at T0. Partners may pick another hero for slot 4 if there are more than 4 hero products, and use slot 5 for an Apple hero if no promotion runs [NPI Numbers] |
| Navigation Menu | Follow apple.com's priority order of sub-LOBs [NPI Numbers] |
| General CX guidance | As provided by Whitney at T0 [NPI Numbers] |
| "NEW" badge | Keep it on products released in the last 6 months [NPI Numbers] |
| tif files | Convert TIF to PNG where CX places them [NPI Numbers] |
- In practice: dynamic stripes pull whatever variant colour comes first, and that's fine [S5 27:18]. The NEW badge is automatic (theme setting 180 days), so nothing to do per NPI [H13] [S5 27:18].

## Availability logic in the theme (H12)
- NPI (announced, not sellable): product tag `NPI` plus an unavailable variant. Card badge `settings.npi_title` (colours `npi_badge_*`), PDP label `section.settings.npi_pdp_text` instead of "Sold out", Notify Me if enabled [H12]. The tag is only a display switch (card-product, cto-configurable, product-sticky-atc-bar); it doesn't block purchase [H12].
- Pre-sale: base collection `apl_EnablePreSaleStatus = true`. Not purchasable anywhere (no add to cart, checkout, sticky bar, FBT, some prices); shipping message `settings.cto_shipping_message_unavailable`; OOS badge hidden; Notify Me only if `settings.notify_pre_sale_enabled` [H12]. Markup-only: nothing stops a direct /cart/add.js. Needs a base collection; sliders get it from `?sections=product-pre-sale-check` [H12].
- Pre-order: `apl_PreOrdersDatetime <= now < apl_LaunchDatetime`, or `apl_EligibileForPreOrder` when the dates are blank; the variant must be available. Since #96 (Oct 2025) the window overrides the boolean. Helper `snippets/is-preorder-check.liquid`, but the window is inlined in about a dozen files (`git grep apl_PreOrdersDatetime`) [H12].
- Pre-order message chain: `apl_ShippingPreOrderMessage[lang]` then `['en']`; `apl_PreOrderMessage`; shop `apl_ShippingMessages[lang].preOrder` then `['en']`. Lines carry `_preOrder: true` [H12].
- In stock / CTO: `apl_cto_Product = true` gives CTO copy; store pickup only at locations with CTOEnabled [H12].
- Out of stock: OOS badge (`settings.oos_label_text`), "Sold out"; on PDP 1.0, tag `Notify Only` with policy deny hides the OOS button [H12].
- Typical launch: NPI tag (maybe pre-sale), then pre-order dates open, then launch time passes (pre-order ends by itself), then the NPI tag is removed [H12]. On APPStaging we just set stock to 100 and leave all this to partners [S5 50:57].
- Notify Me: `notify.liquid` + `notify.js` call the AMP Back in Stock app (`window.BIS.create`); separate settings for PDP 1.0 (`notify_*`) and 2.0 (`notify_*_cto`) [H12].
- Badges (`product-badge-tags.liquid`): NEW (published within `new_label_days`), SALE, PRE-ORDER, OOS, custom `apl_PDPTags*` and `pricetag-`/`label-` tags; capped by `pdp_plp_badging_limit` [H12].
- Shipping/pickup: message type `cto`, `preorder`, `in stock` (with a space; bundle = cto) maps to JSON keys inStock/cto/preOrder in `apl_ShippingMessages` and `apl_PickupMessages`. Decided in three places (PDP Liquid, my-store-locator.js, the checkout app's bopis-rules); past bugs were drift between them [H12].
- Tricky: "now" is evaluated at render time and pages are cached, so the window flips on the next uncached render (test with dates minutes out); cart and PDP can disagree; pre-sale and pre-order are independent, check cards, sliders, FBT, family stripes and the cart drawer; the Storefront API version is hard-coded in my-store-locator.js [H12].

## Where sources disagree
- Which Numbers sheet is obsolete: Mykhailo calls one sheet the previous team's first version [S5 27:18]; the plan lists step instructions, CX guidance and task sheet as the useful parts [Plan S7]. The recovered task sheet carries "First NPI" notes, so it may be that older sheet [NPI Numbers].
- The 12-hour window: handbook says about 12 hours [H13]; the transcript also seems to say "after 20 hours partners compare" (transcript unclear) [S5 23:57].

## Open questions
- Does Dmytro have access to Relay, the NPI Box folder and the Numbers file in iCloud? In the call he had no Relay and no Box file access [S5 46:17] [S5 50:52].
- Who creates the per-NPI Box folder now: James, Shivali or Volodymyr (step 1)? [S5 2:02:16] [NPI Numbers]
- Is the dashboard reliable now, or should the Numbers task sheet be kept in parallel?
- Who on the client side posts the guidance if Joanna and Shivali are both absent?
