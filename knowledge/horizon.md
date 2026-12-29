# Horizon theme (topa-app-horizon)

What this covers: the migration of the topa-app storefront onto Shopify's Horizon theme: approach, migration status, PDP 3.0, accessories, the plan, how to work in the repo (/migration-gate, /migration-batch), the features reverted from 2.8, and what in the old sprint plan is outdated.
Sources: [H4] [H34] [H35] [H36] [H37] [H38] [H39] [Plan S14] [Plan sec 5] [README] [Horizon plan] [S2] [S3]
Sorted from the KT files on 2026-12-29.

## What it is and the approach
- Repo `epam/topa-app-horizon`: topa-app (a Dawn 11 fork) rebuilt on Horizon 3.5.1. Plain theme repo: no package.json, no build; agent tooling in `.claude/` [H34].
- Entry point: the repo's CLAUDE.md (Core Rules, gate rule, doc index, dated "Known Incomplete Items"); deep docs in `.claude/docs/` [H34].
- Moving to Horizon was the client's decision. Brief: same storefront, same look; custom sections ported as they are, not rebuilt as Horizon blocks [H34] [S3 57:53].
- Mykhailo (and Hy, he says) find the approach weak: Horizon's own styles leak into ported sections and need overrides, and the base is already behind (Horizon is on 4.x) [S3 57:53] [H34].
- jQuery removed (jQuery-free since 2026-08-21, Slick retired 2026-11-11); Volodymyr rewrote the add-ons on Shopify nested cart lines [H34] [Plan S14] [S3 1:02:37].
- Most sections were migrated from code before browser verification existed, so visual bugs are expected (dozens of small spacing/colour bugs) [H34] [S3 1:16:21] [S2 33:40].
- Go-live has no date. Tasks and Figma designs are in Wrike [H34] [H38].

## Key technical differences from Dawn
- Sections are thin shells rendering theme blocks from `blocks/`; `_`-prefixed blocks are private. A block can't see its parent's variables [H34].
- `1rem` = 16px in Horizon, 10px in topa: convert every ported rem to px, one declaration at a time [H34].
- CSS lives in `{% stylesheet %}` tags; win with specificity (ID prefix), never `!important`. Ported CSS goes under `apl-section-<name>` [H34].
- JS: ES modules via import map, `Component` custom elements with `ref`s, declarative `on:click`. Never load Dawn's `global.js`; a shim (constants, pubsub, dawn-compat, dawn-custom-elements, dawn-event-bridge) covers ported code [H34].
- Horizon morphs the header on every cart change: mounted nodes need `data-skip-node-update` [H34].
- New customer accounts only; no articles in production [H34].

## Migration status (19 Dec 2026)
- Trust git first, then CLAUDE.md "Known Incomplete Items" and the area docs, then MIGRATION-STATUS.md. Roadmap, inventory and CTO plan are partly stale [H35].
- Done: foundation, header (custom right-menu + navigation stripe), footer, ~27 sections, 119 templates, PLPs, PDP 1.0, PDP 2.0/CTO, recommendations/FBT, search, add-ons, jQuery/Slick removal [H35].
- Partly open: cart (on-store / B2B QA, ask Volodymyr), store-locator styling, analytics (GA4 add_to_cart price NaN, Adobe scm-* not ported), third-party apps, B2B request-a-quote (no source in topa) [H35] [H38].
- Not started: the AOP port (Dmytro's next task), recently viewed, checkout-extension compatibility, regression / CWV / launch checklist [H35] [H38].
- "Present is not ported": run `.claude/scripts/audit-completeness.sh` [H35].
- All merged branches were squash-merged. Keep `initial-horizon-theme` (pristine 3.5.1) for diffs; `feature/cto-migration` is the only per-batch CTO history [H35].
- Who: Mykhailo did foundation, header, content sections, PDPs, CTO and the whole gate system (last Horizon PR #23, 2026-11-16). Volodymyr did early sections, collections and the cart programme since August [H35].

## PDP 3.0
- New design that exists only in Horizon (Figma). It replaces PDP 2.0 (the CTO page), not PDP 1.0 [H36] [S3 1:09:25].
- Template keeps the name `product.pdp-2.0` during development so existing PDP 2.0 products preview it; rename to `pdp-3.0` at the release [H36] [Plan S14] [S3 1:09:25].
- Changes vs 2.0: new gallery and a carousel zoom modal (2.0 had no zoom modal), sticky header/footer logic (footer shows only on reaching the summary), new share icons, a narrower family stripe [H36] [S3 1:09:25].
- Gallery modal picked by `gallery_modal_type`: `default` (Horizon zoom-dialog) or `carousel`. Never render both [H36].
- Open items: the accessories template name is missing from several template gates; placeholder disclaimer copy; Gate V compares with Figma [H36].
- Grep for every `pdp-2.0` / `cto` template gate when you add a template [H36].

## Accessories
- "Accessories" means five things; ask which one [H37].
- In the hand-over, it means the optional accessory PDP: `product.pdp-3.0-accessories.json` on `product-cto` with `layout_variant: accessory` [H37] [Plan S14].
- Why: some partners' accessories on PDP 1.0 showed only title and price beside a long image grid, with all details far below. The template moves the overview into the options column and adds a carousel [H36] [S3 1:09:25].
- Partners decide which products use it [H36] [H37].
- Accessory carousels read base-collection metafields (B2B twin `apl_smb_AccessoriesForProduct`); Search & Discovery is never used for B2B there [H37].
- Local `theme dev` (127.0.0.1:9292) returns no recommendations; verify on the remote preview [H37].

## The plan going forward
- No single current plan in the repo. MIGRATION-ROADMAP.md (June 2026) replaced the sprint plan; its batch order, killed requirements and debt register still hold [H38].
- A "Sprints 14-22" backlog (Oct 2026) was drafted for an orchestrator never adopted in Horizon; Volodymyr's `/migration-batch` is what ran. Clarify orchestrator and Claude files with Volodymyr [H38].
- Volodymyr and Dmytro own Horizon together and review each other's PRs [H38].
- Dmytro's work: the AOP port, CCD II (when the client decides), bugs in what Mykhailo migrated (header, content sections, PDPs). Hy decides the split [H38] [Plan S14] [S3 1:16:21].
- These are months ahead; decisions come in January [S2 33:40].
- AOP port: port behaviour and business rules, not Dawn code. Start from the AOP feature guide and topa-app's `.claude/contracts/aop.json` [H38].
- Small leftovers: GA4 price, CTO adds writing `added_from_pdp`, `/search` VAT price, PDP 1.0 CLS/TBT batch, orphan code [H38].

## Features reverted from 2.8 (come back in Horizon)
- PR #268 (2026-04-24) reverted four features out of 2.8 by the client's decision; they belong in Horizon [H4] [Plan sec 5] [S3 1:06:42]:
  - Recommendations API slider (#189);
  - FBT section with an optional hero product and the cart drawer (#225, fixes #254, #256, #265);
  - location-level "unavailable" pickup message (#224);
  - settings for how price and NMP show in product cards (#222).
- None of the files exist on main or `feat/aop-integration`; revert the revert and expect conflicts [H4].
- Volodymyr's branch `feature/1803021126-fbt-section-accessories-only` (Jan 2026) holds FBT work [H37].

## How to work in the repo
- Workspace: topa-app, topa-app-horizon and dawn-release-11 side by side [H39].
- Porting reference is topa-app 2.8 (`main`; scripts still say `release-2.8`), read with `git -C ../topa-app show <ref>:theme/<path>` [H39].
- Run: `shopify theme dev --store=<store>` on APPStaging Demo, your own dev theme. It renders the store's saved settings, not local `settings_data.json` [H39].
- Push to a store only by hand, never inside a batch; give QA a checklist [H39].
- Core Rules: no `!important`, no jQuery, ES6+, rem to px, RTL-ready logical properties, `for` loops cap at 50 (use paginate by 250), no hardcoded strings, read both base-collection metafields, stage explicit paths only, no Co-Authored-By [H39].
- `/migration-gate`: 11 gates (Core Rules, Theme Check, performance, security, defect scan, Gate 4b ledger re-scan, locale, a11y, SEO, unit/QA, Gate L web vitals, Gate V visual). Run `bash .claude/scripts/check.sh --staged` plus hand gates before every commit; no CI or hook [H39].
- `/migration-batch`: scope into slices, parallel read-only researchers, lead decides and asks the owner in one round, serial build, unprimed auditors, fix, gates, hand-off. Skip the fan-out for a one-file fix [H39] [S3 1:16:21].
- Why the batch skill: one big "migrate this" prompt made Claude go wrong, so migration is split into pieces, each checked [S3 1:16:21].
- Tests: `node --test .claude/tests/*.test.mjs`; run before your change for a baseline [H39].
- PRs: branch from main, squash-merge, reviewed and merged by the other developer. Nothing deploys automatically [H39].
- Some scripts hard-code Mykhailo's or Volodymyr's home paths; use `adhoc/rescan-local.sh` and edit `.claude/agents/*.md` [H39].
- `config/settings_data.json` holds three live API-token settings (Storefront API, Apple Maps, Google Maps). Don't add more [H39].

## What the old sprint plan gets wrong
- The 4-month, 8-sprint "sections first" plan is reference only [README] [H38].
- Mega menu: the plan ports a mega menu; topa-app never had one. Horizon uses a custom right-menu + navigation stripe [README] [Horizon plan] [H35].
- RTL: the plan tests Arabic/Hebrew in sprint 6; RTL moved to the next version. Code stays RTL-ready [README] [Horizon plan] [H39].
- SVG sprite: the plan builds a sprite; 120 icon snippets were used instead [Horizon plan] [H35] [H38].
- `global.js`: the plan ports it; in Horizon it must never load [Horizon plan] [H34].
- Content scheduling, customer account work and checkout-as-theme-code were dropped [H38] [Horizon plan].
- Financing widgets (Affirm/Klarna) become the AOP port; request-a-quote has no topa source [Horizon plan] [H38].
- Recently viewed is in the plan, but topa-app never had it [Horizon plan] [H38].

## Where sources disagree
- README says RTL moved to the next version; the handbook keeps RTL-readiness as a standing rule. Likely both hold [README] [H39].
- In-repo trackers contradict each other (the inventory lists done header parts as pending) [H35].
- Mykhailo first said "3 or 4" features were reverted from 2.8; the handbook and plan list four [S3 1:06:42] [H4].

## Open questions
- Does PDP 3.0 ever replace PDP 1.0? [H36]
- Go-live date and estimates: none yet [H38].
- Bundle products on PDP 2.0 show a soft 404; the bundle selector's PDP-1.0 branch isn't ported [H35].
- Who takes the reverted 2.8 features: Hy's call [Plan sec 5].
- Orchestrator and Claude files in Horizon: what Volodymyr has locally [H38].
- Which MapKit domain the token allows [H39].
