# Project and people

What this covers: the three repos, the two stores, how partners get code, the people and the contact rules, accesses, recurring duties, Dmytro's next tasks, in-flight work, risks, open hand-over items, key glossary terms.
Sources: [H1] [H2] [H4] [H5] [H6] [H8] [H40] handbook; [Plan S1]..[Plan S20] KT plan session summaries, [Plan 3]..[Plan 11] KT plan numbered sections; [README]; [S2 mm:ss] 21 Dec, [S3 h:mm:ss] 22 Dec.
Sorted from the KT files on 2026-12-29.

## What we build
- A Shopify Plus theme and a custom checkout app for the APP stores: the stores of Apple's partner resellers. Each partner runs its own store and its own copy of the theme; EPAM develops the shared code [H1].
- We never deploy to partner stores; partners apply each release themselves [H1] [S2 40:41].
- Code was taken over from the previous vendor SDG in June 2025 (commit "code from SDG"). SDG names remain: `sdg:` metafield namespaces, `SDG.Data`, package.json names, "Parul Code" comments [H1].

## The three repos (all on EPAM's GitHub, org `epam`)
- `epam/topa-app`: the theme. Online Store 2.0, forked from Dawn 11, heavily customised; everything deployable is in `theme/`. Branches: `main` (production line, 2.8) and `feature/aop-integration` (AOP) [H1].
- `epam/topa-app-checkout`: the custom app "APP-Stage" / "APP-Demo": checkout UI extensions, Shopify Functions and a small Remix admin app on Fly.io. Branches: `main` (2.8 merged, #24) and `feat/aop-integration` [H1].
- `epam/topa-app-horizon`: the migration of topa-app's customisations onto Shopify's Horizon theme, with PDP 3.0. Branch: `main` [H1].
- Rumour that the repos may move to another GitHub where Claude and other apps can be installed; on EPAM's account we can't add GitHub apps (transcript partly unclear) [S2 46:38].

## The two stores
- APPStaging Demo (`appstaging-demo.myshopify.com`, domain `appstaging-demo.dev`, organisation "APPStaging EPAM3"): development. A copy of APPStaging plus features in development: dev themes, QA and test themes, the AOP QA theme, the Horizon themes [H1]. Some content and products are out of sync with production; functionally (metafields etc.) they must stay copies [Plan S1] [S2 43:06].
- APPStaging (`appstaging-epam.myshopify.com`, domain `appstaging.dev`, organisation "APPStaging EPAM"): production, the reference store partners see. `main` deploys to its live theme; NPI content goes live here [H1].
- Other stores in those organisations are not used [H1].
- Rules:
  - A metafield/metaobject definition made on the demo store must also be made on APPStaging [H1].
  - Test orders are fine on both: nothing syncs to an ERP, partners have no admin access, only the website [H1] [S2 43:06].
  - On APPStaging avoid anything partners would see change (don't delete metafields a feature uses, don't swap product images) [H1] [S2 46:11].
  - Never edit the live theme by hand. Mykhailo once debugged on live and rolled a file back to the wrong (future) version, so the live site no longer matched what partners had; it ended in a talk with James [H1] [S2 43:06].

## How partners get our code
- Release files (patch, changed-files zip, whole-theme zip, per part) go to Hy; Hy with Shivali publishes them in Bloomfire; partners download from there [H5] [S2 40:41].
- The AOP patch, made for one partner, went through a Box folder instead, not Bloomfire [H5] [S2 40:41].
- Partner questions come back through the office hours; Nemanja writes partner docs before the release [H5]. Details in branching-deploys-releases.md.

## People and contact rules
EPAM team:
- Hy Serure, Team Lead / Architect: main contact for accesses, details, information. Receives release files and publishes them in Bloomfire. Owns the Fly.io account and the two base44 tools (NPI Launch Master, Marketing Pages Content Tool). Talks to LiftForward [H1] [Plan 4].
- Volodymyr Honcharuk, Senior Software Engineer, stays: Theft & Loss, bundles, code-analysis defect rounds, checkout functions, Preact migration, Horizon (cart, search, FBT, accessibility, protection), NPI steps. He and Dmytro review and merge each other's PRs [H1] [Plan 4].
- Dmytro Artemiev, Software Engineer, takes over Mykhailo's areas [H1].
- Mykhailo Dohnal, Senior Software Engineer, leaving end of December 2026: theme features and releases, AOP, CCD II, the checkout app's AOP work, Horizon foundation and PDPs, the AI tooling [H1].
- Yuliya Belausava, QA: Wrike tickets, regression rounds, NPI checks. After your PR is merged and deployed, move the ticket to QA; she may message you directly or send tickets back [H1] [Plan 4] [S2 18:58].
- Pavel Salkevich, analytics (Adobe Analytics side): verify every pixel / data-layer change with him directly; we have no Adobe access. He says which events and objects he needs [H1] [S2 20:31] [S2 10:59].
- Oksana Pyvovarova, Project Delivery Manager: also works with partners, may ask for project details for internal EPAM purposes, joins about half the office hours [H1] [Plan 4] [S2 24:08]. Not a decision maker on the project (transcript) [S2 21:46].
- Yuliya Harelik-Mialeshka, partner liaison on the EPAM side: runs the office hours (1-hour Webex every two weeks; partners' theme and app set-up questions, issues, limitations) [H1] [S2 24:55].
- Nemanja Rankovic, documentation writer: works with everyone on a release or feature; his texts end up in Bloomfire. Good practice: give him your own technical doc (e.g. one Claude made with admin screenshots) and he converts it to the client format [H1] [Plan 4] [S2 24:55].
- Valera (team member, leaving the project) and a newcomer, possibly Anton, replacing him; not in the people table (role and names transcript unclear) [S2 18:11] [S2 18:58].

Client side:
- James Kim, client, decision maker for the project's future. Never contact him directly, only on request; an emailed report to James always copies Hy. AI and NPI calls may include him [H1] [Plan 4] [S2 24:55].
- Joanna Widjaja, client PM, decision maker for tasks and planning; first contact for NPI irregularities (with Whitney from Apple's NPI team) [H1] [S2 24:55].
- Shivali Gupta, client PM supporting James and Joanna; not a decision maker; publishes in Bloomfire with Hy [H1] [Plan 4].
- Silas Gomez, client designer: contact him only when James or Joanna say so; he may come to you with design updates. He approves Figma access (Figma links are in Wrike tasks); if it takes over a day, tell Hy [H1] [Plan 4] [S2 24:55] [S2 33:07].

Rules:
- Vacations and absences go to Hy (then Oksana), never to the client. Mykhailo once told James about a vacation and was corrected by a sales-side manager (Ruslan, transcript) whom we don't contact directly [Plan 4] [S2 21:46] [S2 22:28].
- LiftForward: we have no account and no direct contact; Hy talks to them, developers are sometimes invited to calls [H1] [Plan 4] [S2 33:40].

## Accesses and their state (as of 28 Dec)
- Done: GitHub (`epam`, three repos); Shopify staff accounts on both stores; Claude Code (company licence); Bloomfire; Webex (team dailies are in Teams); Matrixify, Metafields Guru, Flow (store apps, no own account) [Plan 3] [H8].
- To request from Hy: Wrike (from January: the granting team is on holiday); Fly.io (Hy's account: he shares the login and each sign-in needs a one-time code from him); Shopify Partners, EPAM account (APP-Stage and APP-Demo apps); the Claude project quota token (each developer has their own) [Plan 3] [S2 3:24] [S2 4:56] [S3 1:46:26] [S3 1:23:48].
- Check: the Relay link Mykhailo sent (ask Hy if it doesn't open); Box (Dmytro has his own; the folder shared with all partners) [Plan 3] [S3 1:44:08] [S2 7:39].
- No account needed (open links): NPI Launch Master, Marketing Pages Content Tool [Plan 3] [S3 1:45:58].
- Not needed: Trigger.dev (never used on our stores), LiftForward (via Hy), Adobe Analytics (via Pavel) [Plan 3] [S2 10:59].

## Recurring duties from January
- Daily standup: 16:45 Kyiv time, weekdays (weekdays is a guess). A standup note with explanations is prepared in the thread "Daily · Standup prep" at about 16:35 (scheduled job in the project coordinator, renew every 30 days) [Dmytro, 2026-12-29].
- Partner office hours: most likely Dmytro (Volodymyr's and Hy's time zones don't fit); Hy decides; with Yuliya Harelik-Mialeshka [Plan 5] [S2 24:55].
- Release hand-off (build the package, share with Hy for Bloomfire): probably Dmytro, or whoever led most of the release [Plan 5] [S2 33:40].
- Documentation before releases: everyone involved, with Nemanja [Plan 5].
- Pixel changes: whoever works on the pixel, with Pavel [Plan 5].
- NPI launches, Mykhailo's checklist steps (3, 9-16): Dmytro, with Yuliya Belausava, Volodymyr, Hy. Mykhailo: NPI steps are "100% yours" [Plan 5] [S2 33:40].
- QA tickets and regression rounds: both developers, with Yuliya Belausava [Plan 5].
- AI and NPI calls: the whole team, with Hy and the client [Plan 5].

## Dmytro's next tasks (who takes what is Hy's call)
- CCD II, once the client side decides [Plan 5].
- The AOP port to Horizon; can start after the AOP session [Plan 5] [S2 33:40].
- Horizon bugs in Mykhailo's migrated features: header, content sections, PDPs. "Dozens" of small visual bugs (spacing, colours), because they were migrated before browser verification existed [Plan 5] [S2 33:40] [S3 1:16:21].
- The four features reverted from 2.8 that return in Horizon: Recommendations API slider, FBT with optional hero product and cart drawer, location-level "unavailable" pickup message, price/NMP appearance settings for product cards [Plan 5] [H4].
- Not urgent: horizon of a couple of months; decisions come in January [S2 33:40].

## In-flight work (plan table was garbled in the text; read as below)
- release-2.8: merged into main (#392, 4 Nov 2026) [Plan 8] [H4].
- AOP (owner Dmytro): delivered 16 Dec 2026 as patches and zips for 2.7.4 and 2.8, plus the checkout app and the pixel. Patch-only until the Horizon release, not merged into topa-app main, not on APPStaging because LiftForward hasn't configured their app, payment and sync there. Partners expected to install in January. On 23 Dec LiftForward's promotions API returned 500 on the demo cart; if still failing, raise with Hy [Plan 8].
- AOP documentation: handed to Nemanja (Nemanja, Hy) [Plan 8].
- CCD II (Dmytro): out of the AOP patch, client discussing with legal; branch `feature/ccd2` on GitHub [Plan 8] [Plan 7].
- Checkout app (Volodymyr, Dmytro): 2.8 merged into main (#24); `feat/aop-integration` rebased onto main, runs on APP-Demo [Plan 8].
- Horizon (Volodymyr, Dmytro): Volodymyr active; the AOP port waits for the migration [Plan 8].

## Risks to know
- A push to main deploys to APPStaging's live theme with its settings and deletes files not in git: sync JSON and update the theme id before every release merge [Plan 9] [H5].
- Marketing page files pass Shopify's new HTML check only thanks to the tool's zero-width-space trick; Shopify may close it one day [Plan 9] [S3 1:41:15].
- `apl_ProductMarketingContent` is raw HTML rendered on PDP 1.0 [Plan 9].
- Translated product types break LOB tax, breadcrumbs and AOP [Plan 9] [S3 1:44:08].
- Metafield definitions aren't in git: a release reading a new key needs the definition on every store [Plan 9] [H6].
- Mykhailo: neither he nor Claude found anything critical beyond these [S3 1:44:08].

## Hand-over status and open items
- Checklist done: `feature/ccd2` pushed; CLAUDE.md, .claude/ and strict-liquid-check.py merged into main; checkout app CLAUDE.md pushed on `feat/aop-integration`; checkout local Fly config files shared; all documents shared as one zip on 28 Dec [Plan 7] [README].
- Still open: Dmytro's accesses (Hy); who takes the office hours (Hy) [Plan 10].
- Done when accesses are in place, S1-S20 covered (done 24 Dec), and every row in plan sections 5, 7, 8 has an owner [Plan 10].
- Next actions for Dmytro: verify accesses, finish local set-up, read H1-H8 then H32-H39, read the shared docs (AOP guide first), review Wrike, start Horizon bugs and the AOP port, practise NPI and AOP on the demo store, try the AI tooling. Contact Mykhailo every 1-2 days; one more call in the last week of December if needed; after New Year (from about 4 Jan) Mykhailo has little time for calls [Plan 11] [Plan 1] [S3 1:49:46].
- Shared documents: KT plan and handbook; AOP feature guide; Nemanja's AOP Word docs; LiftForward PDFs (confidential); metafields/metaobjects workbook; NPI Numbers file; Horizon sprint plan (outdated: plans a mega menu topa-app never had; RTL moved to the next Horizon version); Git workflow doc [README] [Plan 7] [S3 1:36:18].

## Glossary (short)
- APP: the partner reseller stores; "APPStaging", "APP-2.8", "APP-Demo" name stores, themes and app configs [H40].
- AOP: Apple's financing and trade-in programme with LiftForward (financing) and Dipli (trade-in) [H40].
- CCD II: EU Consumer Credit Directive II disclosures; branch `feature/ccd2` [H40].
- CTO: means three things (PDP 2.0 template, `apl_cto_Product` flag, `_cto_product` line property); say which [H40].
- LOB: line of business = product type; NMP: the theme's own net monthly pricing; NPI: an Apple product launch, T0 = launch day [H40].
- B2B / SMB: business customers; D2C: retail; BOPIS: pickup in store; GWP, FBT, T&L, AASP, JAN, MPN: see [H40].
- Bloomfire: documentation and release-file service; Relay: Apple's asset portal; SDG: previous vendor; Office hours: the biweekly partner Webex [H40].

## Where sources disagree
- Claude files on main: the handbook (state 19 Dec) says they are on main [H8]; on 21 Dec Mykhailo said main had none yet and he was merging his tooling branch that day [S2 11:59]; the plan marks it done [Plan 7].
- Oksana: the handbook lists her as Project Delivery Manager [H1]; Mykhailo says she holds the title but doesn't make project decisions [S2 21:46].

## Open questions
- Who exactly are Valera and his replacement, and what is their role? [S2 18:11]
- Is the move to another GitHub real, and when? [S2 46:38]
- Who takes the office hours and the release hand-off from January (Hy)?
- When will Wrike, Fly.io, Shopify Partners and the project quota token be granted?
- Does the Relay link open for Dmytro? Which Box folder is the shared partner one?
- Is LiftForward's promotions API on the demo cart fixed?
