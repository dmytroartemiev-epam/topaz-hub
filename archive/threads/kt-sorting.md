# kt-sorting
Started: 2026-12-29, by me in its own chat.

## Goal
Read everything in ~/hub/knowledge/raw and sort it into notes by topic. Then list what is unclear and what I should ask the team.

## My words
"It reads all of knowledge/raw and sorts it into notes by topic, without changing the originals. Then it lists what is unclear and what I should ask the team."

## What we know
- raw/ has one folder of the initial knowledge transfer: 34 files. 16 docx, 11 pdf, 3 toml, 1 xlsx, 1 numbers, 1 md, 1 env.
- Five docx are KT session notes (sessions 1 to 5). One subfolder holds the KT documents.
- Never open the env file in knowledge/raw, not even to peek. Only note that it exists.
- The toml files are config and can hold secrets. Write down what each setting is for, never the values of keys, passwords or tokens.
- raw/ is never changed: no edits, moves or renames. The guard blocks it anyway.
- Don't install anything to read the files. Use what this Mac already has, and if a file can't be read, list it.

## A good result
- Notes in ~/hub/knowledge, one file per topic, short and plain. Each fact says which raw file it comes from.
- Where sources disagree, say so in the note.
- Under Result: the list of notes, the files you couldn't read, what is unclear, and my questions for the team, most important first.
- I will add the notes to knowledge/index.md myself (the coordinator does), so just list them.

## Result
Done 2026-12-29. 18 topic notes in ~/hub/knowledge (about 2,000 lines in total). Every fact carries a source tag, and each note ends with "Where sources disagree" and "Open questions". raw/ was not changed, and the env file was not opened.

### Notes (for knowledge/index.md)
- project-and-people.md: the 3 repos, the 2 stores and their rules, how partners get code, people and contact rules, accesses, duties from January, next tasks, in-flight work, risks, a short glossary.
- dev-setup-and-ai-tooling.md: local set-up for the theme and the checkout app, Claude Code, CLAUDE.md files, the orchestrator, quotas, the Playwright MCP and its rules, the checker scripts.
- branching-deploys-releases.md: branching (the Git workflow doc versus practice), commit and PR style, deploy workflows, release prep, QA and regression, the release package for partners.
- products-collections-metafields.md: one product per configuration, base versus PLP collections, option metafields, the 250 limit, a summary of the metafields workbook.
- product-pages-and-cart.md: collection templates, PDP 1.0 versus 2.0, the three meanings of "CTO", add-ons (GWP, AppleCare+, protection plan), the cart.
- content-and-navigation.md: Dynamic Data sections, badges, stripes, breadcrumbs, menus, filters, marketing pages, the HTML & Image Processor tool, the zero-width-space trick.
- pricing-tax-b2b-markets.md: tax-free display per LOB, Norway tax overrides, the B2B/SMB twins, markets and contextual templates.
- shopify-admin-and-apps.md: each admin area (locations and their metafields, checkout, shipping, taxes, channels, languages), the 17 store apps, the 5 Flow workflows.
- theme-code-and-translations.md: locales, Translate & Adapt versus langify, Hebrew, custom-style.css, jQuery and the window globals, performance, third-party scripts.
- analytics-and-pixel.md: tracking channels, the checkout custom pixel, the AOP additions, how pixel changes reach partners, Pavel as the verifier.
- checkout-app.md: extensions and functions, admin pages, APP-sync, Fly.io and Trigger.dev, the two kinds of deploy, dev rules, partner installs, history, common tasks, and the three Fly config files from the KT folder (settings only).
- horizon.md: approach, migration status, PDP 3.0, accessories, the plan, /migration-gate and /migration-batch, the features reverted from 2.8, what the old sprint plan gets wrong.
- aop.md and aop-settings.md: AOP financing (LiftForward) and trade-in (Dipli), the two APIs, prices and bundles, the trade-in flow, checkout extensions, the sandbox checkout, delivery state, troubleshooting, the partner documents, NMP and the old trade-in. The settings reference is in aop-settings.md.
- liftforward.md (confidential, team only): the Bridge SDK, Products and Promotions APIs, Upgrade+, messaging rules, the plan card test report.
- ccd2.md: the EU rule, the disclosure fields, design history, the toggle, the feature/ccd2 branch, what waits for January.
- npi.md and npi-steps.md: how an NPI day runs, the rules, the dashboard, CX guidance, availability logic; steps 1-26 with owners where known, and Mykhailo's steps 3 and 9-16 in detail.

### How it was done and checked
- Text came from tools already on the Mac, written to /tmp: textutil for the docx files, a PDFKit script for the PDFs, a small script for the xlsx, and a decompressed copy of the Numbers file plus its preview image.
- Seven helpers each owned their own notes. I then checked the notes for secret values (none found) and for missing source tags (only sub-bullets under a tagged line lack one).
- I spot-checked three facts against the handbook text: Studio Display on PDP 2.0, the Products API limit of 50 SKUs, and the broken taxfree Flow. All three match.
- The converted texts in /tmp/kt-text include the confidential LiftForward material. They can be deleted, and /tmp is cleared on restart anyway.

### Files not read, or only partly
- env: not opened, by rule. It is 1.2 KB and probably holds the checkout app's secrets (a guess).
- APP NPI Dashboard.numbers: only partly. Export through Numbers was blocked (privilege error), so the notes use the recovered text fragments and the preview image of the CX Guidance sheet. Lost: which cell sits in which row, per-step status and priorities, dates and numbers, and part of the text for steps 7-8.
- Pictures inside the docx and PDF files (admin screenshots, the Git branching diagram) were not read; only their text was.
- PDF tables came out scrambled and snake_case names broke apart. The helpers rebuilt them from context and checked them against other sources where they could.
- The five KT call transcripts are noisy automatic Ukrainian transcriptions. Unclear passages are marked "(transcript unclear)". The 18 Dec call has an audio gap at about 1:02-1:07.

### Secrets seen in the sources (no values written anywhere)
- All three Fly configs hold the Trigger secret and public keys in plain text. The same staging-type keys are in the stage and demo files, and fly.toml is the demo config, so a bare fly deploy goes to APP-Demo.
- The handbook says Horizon's settings_data.json holds three live API tokens (Storefront API, Apple Maps, Google Maps).
- The Numbers file holds Box shared links with access keys and a Bloomfire login link.
- The LiftForward sandbox checkout code is printed in the handbook, the KT plan and the 23 Dec call. It is a test code, but it was left out of the notes anyway.

### What is unclear: the main conflicts between sources (details in each note)
- AOP: the AOP feature guide is older than Nemanja's v1.2 partner docs and differs on 5 points (the thank-you block, the checkout message, the trade-in "No" choice, bundle pricing, the busy state). Nobody says which one the code follows.
- AOP and LiftForward: the handbook says 50 SKUs per Products API request, while LiftForward says there is no limit. The handbook says LiftForward must whitelist the store domain, while LiftForward says any origin works. The theme sends discounted prices, but the Bridge has no price field.
- CCD II: where it must show (PDP and modal, or only the cart) and how it ships (a patch on top of AOP, or a whole-theme patch) are both open.
- Taxfree Flow: the admin chapter says it tags new products, but the NPI chapter says it is broken and the tag is added by hand.
- NPI: one source requires inventory at Fulfillment only, another at Fulfillment and Pasadena. The export filter is "since today" in one and "since yesterday" in another. The Numbers file's step references are out of date.
- Branching: the Git workflow doc's hotfix branches and "bugfix:" prefix are not what the team does. Deploy-ignore rules are described differently in the KT plan and the handbook.
- Checkout app: the handbook lists 4 functions, but Mykhailo saw only 2 in the dashboard. Nobody has checked whether the SQLite data on /data survives a Fly deploy.
- Pixel: the events the theme publishes have no listener, and the bundle events the pixel maps are published by nothing in our repos.

### Questions for the team, most important first
1. Hy: when will Wrike, Fly.io, EPAM Shopify Partners and my Claude project quota token come? Also Relay, the per-NPI Box folder and the Numbers file in iCloud (Mykhailo sends the Box invite).
2. Hy, to ask LiftForward: is the Promotions API error (500) on the demo store's cart fixed? When will LiftForward set up APPStaging? Which partner installs AOP in January, and through Bloomfire or Box?
3. Hy: which branch does new theme work target now (a release-2.9, or the Horizon line), and who adds its workflow and theme secret? How are the AOP port, the 4 features reverted from 2.8 and Mykhailo's Horizon bugs split?
4. Hy: who takes the partner office hours and the release hand-off from January?
5. Hy, for the client in January: the CCD II decision (markets, PDP or cart, the v2 wording, how it ships, the date), and where Silas's latest designs are.
6. Volodymyr: who upgrades the checkout app's Admin API (2024-10 is out of support, and buyerJourney.intercept is deprecated)? Does the app's database survive a Fly deploy?
7. Hy and Volodymyr: should the plain-text Trigger keys in the Fly configs and the live tokens in Horizon's settings_data.json be moved or rotated? Should APP-sync and the trigger-dev-epam app be retired?
8. Mykhailo and Nemanja: does the AOP feature guide or the v1.2 docs match the code? Mykhailo: how does the discounted price reach LiftForward through the Bridge? Hy: what are the production SDK URL and merchant slugs per partner?
9. NPI. Yuliya Belausava: is Pasadena inventory required? Hy: who owns steps 2, 7 and 18-22, and who creates the Box folder? Is the Launch Master dashboard reliable, or should the Numbers sheet run alongside it? Should the broken taxfree Flow be fixed, and by whom?
10. Pavel Salkevich: should the pixel listen to the theme's events or drop them, and who publishes the bundle events? Does anything per partner need to change?
11. Volodymyr: which CLAUDE.md is the shared one for the checkout app, and should the two orchestrators be merged? What product type do Theft & Loss products have, and should secondary warranty lines get the orphan check? Mykhailo: what is the exact name of the cto_product property before anyone renames it?
12. Hy, for clean-up: which unknown apps and shop metafields can go? Should dead scripts (Universal Analytics on PDP 1.0, Spurit) be removed? What is the stray change in every live-theme pull, and should the Shoplift change be committed? Who keeps the metafields workbook current after 2.8? Who are Valera and his replacement?

### What you still have to do
- Add the 18 notes to knowledge/index.md (the coordinator does this).
- Take questions 1-5 to Hy first; they block the January work.
