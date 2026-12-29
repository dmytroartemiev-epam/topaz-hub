# CCD II: EU consumer credit disclosures

Confidential: LiftForward material, team only.

What this covers: what the EU Consumer Credit Directive II asks of the storefront, the disclosure fields LiftForward provides, the design history (Silas Gomez), the toggle and settings, the move from AOP-only to global, the removal from the AOP patch, the state of `feature/ccd2`, and what waits for the client's decision in January.
Sources: [H32], [H33], [LF CCD II fields], [Plan S19], [Plan §5], [Plan §7], [Plan §8], [S2], [S3], [S4].
Sorted from the KT files on 2026-12-29.

## What the rule demands
- The directive is (EU) 2023/2225. A monthly price advertised with an interest rate or any cost figure must show the standard information next to it, visible without a click [H33] [LF CCD II fields p1].
- The standard information: the borrowing rate, the APR, the total credit, the total payable, and the warning "Caution! Borrowing money costs money." [H33] [LF CCD II fields p2].
- Mykhailo's summary: CCD II is just extra messages, in the places the client names [S4 1:32:35].
- It is for EU partners only, behind a theme-setting toggle [H33].
- Mykhailo thought the law might apply only where the decision is made (more likely the cart than the PDP). The client was still unsure about the PDP (transcript unclear) [S4 1:32:35].
- The legal review is still running on the client side [H33] [Plan §8].

## The fields LiftForward provides (POST /promotions)
- All fields are on `promotions[].available_subscription_plans[]` [LF CCD II fields p2]:
  1. Monthly payment and term: `installment_payment`, `installment_count`.
  2. Fixed borrowing rate: `nominal_interest_rate` × 100. All LiftForward rates are fixed, so show "Fixed".
  3. APR: `apr` × 100, two decimals (0.1036 shows as 10.36%).
  4. Total credit: the sum of `items[].unit_amount_financed` × `items[].quantity`. There is no plan-level total yet, and shipping is not in items, so add `shipping_fee` if one was sent.
  5. Total payable: `total_payment_to_buy_out`, for every plan type.
  6. The risk warning: not in the API. Fixed text, localised per country.
- Total payable is the buy-out total, not `total_over_term`. The rule asks for the full cost of the credit, and the final payment is part of it. Upgrade and trade-in are not covered by the rule [LF CCD II fields p3].
- Show the disclosure for the plan the monthly comes from, usually the lowest monthly. Each plan has its own rate, APR and totals [LF CCD II fields p3].
- Format amounts in the shopper's locale, for example 5.272,20 € in Germany [LF CCD II fields p3].
- Open on LiftForward's side [LF CCD II fields p3]:
  - a plan-level `total_amount_financed`, so we don't have to sum the items;
  - checking that items 4 and 5 use the same basis when a 0% add-on (AppleCare+) is bundled.
- Products API gap: the Products API lacks `totalPaymentToBuyOut` and the amount financed. So with CCD II on, every SKU is priced through the Bridge (`getPromotions`), which means more calls. Watch rate limits and latency on large pages [H33].

## Design history (Silas Gomez, client designer)
- The first design (Silas) put the text right under the PDP monthly price, plus more lines (the caution and the figures) in the financing modal [S4 1:32:35] [Plan S19].
- Silas also took monthlies off homepage and PLP cards, because the block everywhere would be too noisy [S4 1:32:35] [Plan S19].
- Mykhailo asked (through Hy) why integrate AOP monthlies on cards only to remove them. He suggested a setting, so a non-EU partner could keep dynamic monthlies everywhere. The client side agreed to a setting first [S4 1:32:35].
- He implemented it. The texts are set in the admin and carry variables that are replaced with API values [S4 1:32:35].
- Then the client reconsidered how it should look and whether it belongs on the PDP at all [S4 1:32:35].
- Since the branch was cut, Silas has added accordion rows and a new section. These designs are not final; the client side returns to them in January [S4 1:41:39] [H33] [Plan S19].

## The toggle and settings (group "EU consumer credit (CCD II)", outside the AOP group)
- `ccd2_disclosures` is the master checkbox, off by default. It is store-wide (every market), and B2B is never affected [H33].
- Text settings (empty = the default):
  - `ccd2_borrowing_rate`, `ccd2_apr`, `ccd2_total_credit`, `ccd2_total_payable`;
  - `ccd2_caution`, `ccd2_instalments`, `ccd2_separator`.
  - The settings carry tokens such as `{{ rate }}`, `{{ amount }}` and `{{ count }}` [H33].
- The help text says: no monthly price tokens in the cart payment block texts while CCD II is on [H33].
- With the toggle on, the monthly shows only on product pages [H33]:
  - blocks on the PDP 1.0 callout and financing tile, the PDP 2.0 header lines, the payment tile and summary, the financing modal and the AOP financing hero;
  - cash price only on sticky bars, option tiles, protection options and the CTO cart sheet;
  - no monthly on cards, browse modules, PLP, search, cart rows or checkout. The /cart payment block stays.
- AOP mode fails closed: a plan missing a figure is dropped, so no monthly appears without its block. `_aop_monthly` isn't written to checkout [H33].
- NMP (First-Party) has no credit data, so its monthly shows as 0% financing: rate and APR 0.00%, total credit = total payable = the price. A partner can reword it, for example "Interest-free" [H33].
- NMP (Third-Party) JavaScript isn't changed [H33].

## From AOP-only to global
- CCD II was first meant to ship with the AOP patch ("we're doing financing anyway") and to work only when AOP is on [S4 1:32:35] [H33].
- Then it turned out it must be global, whatever the provider (AOP or the old NMP). Mykhailo separated it into its own feature [S4 1:32:35] [H33].
- The branch moves the settings into their own `ccd2_` group and makes the gate provider-independent [H33].

## Removal from the AOP patch
- On 2026-12-10, near the end of the AOP release, the decision was taken that CCD II won't ship in the AOP patch. It becomes a later, global CCD patch [H33] [H32].
- Mykhailo cut it out of AOP completely and kept it on a separate branch rather than deleting it [S4 1:32:35].
- The branch starts at `feature/aop-integration`'s commit "refactor: take the EU consumer credit (CCD II) disclosures out of the AOP patch" [H33].

## State of `feature/ccd2`
- It is on GitHub (pushed, per the hand-over checklist), not shipped, and waits for the client's legal review [Plan §7] [H33].
- GitHub shows it about 270 commits ahead of `main`. That is expected, because AOP isn't merged into main [H33] [S4 1:32:35].
- Key files [H33]:
  - `snippets/ccd2.liquid`, the gate (with `cash_only: true` it answers per line);
  - `ccd2-block.liquid`, the block;
  - `ccd2-head.liquid`;
  - `assets/ccd2-nmp.js`.
- Built: the v1 behaviour, global, with the old wording. v1 was browser-verified inside the AOP branch; the global version hasn't been [H33].
- Visible but settled in v1: the block prints AOP's figures as returned. On the dev store that means USD ("Total credit $5,000.00" under a €4.696,95 price). Production EU merchants are expected to be in EUR [H33].

## Working rules (tricky parts)
- Toggle off must be byte-identical to the AOP patch alone. Keep every CCD switch inside `ccd2.liquid`'s answer, and never read the setting directly [H33].
- `ccd2-block.liquid`'s "pdp" format and `ccd2.liquid`'s `cash_only` list must stay in step. Otherwise a monthly shows without its block, which is a legal defect, not a cosmetic one [H33].
- Four release scripts re-compute NMP prices (PDP 1.0 add-ons and trade-in, bundles, PDP 2.0 configurations). `ccd2-nmp.js` follows them with a MutationObserver, and any new re-pricing path needs the same treatment [H33].
- Settings are store-wide, so CCD II can't be on for one market. Per-market needs another design (markets differ only through contextual templates) [H33].
- If AOP changes, rebase the branch and re-check that both patches still stack on 2.7.4 and 2.8 [H33].
- Mykhailo's tip: Claude Code handles the rebases well, and you can start by asking it to analyse the branch against the new designs [S4 1:32:35].

## What waits for the client's decision in January
- The v2 designs, still unanswered [H33]:
  - new wording: "Fixed APR 10.36%, Debit rate 9.90%" (APR first, which changes the fixed order in `ccd2-block.liquid`);
  - "Purchase price … · Total amount financed …", where "amount financed" now labels the total payable (needs a legal check);
  - a "representative example" section at the foot of both PDPs, one accordion row per term with 7 figures;
  - a rebuilt financing modal;
  - the PDP 2.0 "Financing options" tile removed again;
  - Upgrade+ totals that don't add up in the 7-figure grid;
  - B2B.
- Still to decide: the partners and markets, the delivery form (a second patch on top of AOP, or a whole-theme patch?), and the date [H33] [S4 1:32:35].
- CCD II is one of Dmytro's next tasks, "once the client side decides" [Plan §5] [S3 1:41:15] [S2 33:40].
- Much of the branch may need rework, depending on what the client accepts [S4 1:32:35].

## Where sources disagree
- Delivery form: H33 says the CCD patch "is meant to be `feature/aop-integration..feature/ccd2`, applied on top of the AOP patch for 2.7.4 and 2.8". It also lists the delivery form as open. Mykhailo said he doesn't know whether it will be a patch on the AOP patch or a patch on the whole theme cut from main (which now has 2.8) [H33] [S4 1:32:35].
- Who decided: H33 says "the owner decided" (toggle behaviour, the 10 Dec removal). The transcript describes Silas, Hy and the client side going back and forth (transcript unclear on names) [H33] [S4 1:32:35].
- Where it must show: H33 v1 shows the block on PDPs and the modal. Mykhailo recalled a possible rule that it applies only where the decision is made (the cart?). Not settled [H33] [S4 1:32:35].
- Total payable on Upgrade+ plans: LiftForward says to use `total_payment_to_buy_out` for every plan type, while H33 lists "Upgrade+ totals that don't add up in the 7-figure grid" as open [LF CCD II fields p2-3] [H33].
- The Bridge SDK's sample plan has a buy-out total below the over-term total, which contradicts the CCD doc's definition. Treat it as illustrative [LF Bridge SDK p18] [LF CCD II fields p3].

## Open questions
- Which partners and markets need CCD II, and from when?
- Is the PDP or the cart the legally required place? The client's legal answer is pending.
- Will LiftForward add the plan-level `total_amount_financed`, and how do they treat bundled 0% add-ons?
- Should "Caution! Borrowing money costs money." be translated per country by us or supplied by the client/legal team?
- Where do Silas's latest designs live (Figma link in Wrike?), and who confirms they're final?
- Is a per-market toggle needed (the current one is store-wide)?
