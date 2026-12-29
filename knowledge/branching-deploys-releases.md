# Branching, deploys and releases

What this covers: the branching model and its history, the Git workflow document (and its unused hotfix part), commit and PR conventions, the deploy workflows, release prep, QA and regression, the release package and how partners get it.
Sources: [H1] [H3] [H4] [H5] [H6] [H7] [H8] handbook; [Git workflow]; [README]; [Plan S1] [Plan S2] [Plan S3] [Plan 9] KT plan; [S2 mm:ss / h:mm:ss] 21 Dec, [S3 h:mm:ss] 22 Dec.
Sorted from the KT files on 2026-12-29.

## The model in practice
- `main` is the baseline / production line, now 2.8 (`release-2.8` merged 4 Nov 2026, #392) [H4] [S2 1:09:05].
- After a release, `release-X.Y` is cut from main for the next version. It plays the role of a develop branch; there is no develop branch [H4] [Plan S2] [S2 1:09:05].
- Feature and bugfix branches come off the release branch and go back by squash-merged PR; the release branch goes into main with a merge commit [H4] [Git workflow] [S2 1:11:23].
- No hotfixes: a fix after a release ships as `patch-X.Y.Z`, cut from main, fixed (bugfix branches can come off it), merged back with a merge commit, because every partner must receive it as a patch. A patch is treated exactly like a release (same steps, same files) [H4] [S2 1:11:23] [Plan S2].
- In practice the next release is developed in parallel with production: 2.8 was cut from release-2.7 while 2.7 was in QA, then rebased onto main [H4].
- main only receives finished lines. Exceptions: marketing-pages-v2 (#207, #220) and the AASP page (#327, squash). Its other commits are `chore: sync JSON with Live theme`, usually right before a patch merge [H4].

## Rebasing the release branch
- After every production merge (release or patch) the release branch is rebased onto main, with a backup branch first: `backup/release-X.Y-before-<patch>-rebase`. That is how production fixes reach the next release [H4].
- After a rebase, reset your local copy to `origin/release-X.Y` instead of pulling, and rebase your feature branches [H4].
- A rebase can drop changes quietly: diff backup vs rebased and re-test. It happened twice (after 2.7.1 split main-product / main-cart-items into snippets; after 2.7.2 energy-rating guards were lost) [H4].
- Force-pushing the rebased release branch redeploys the demo theme: tell QA [H4] [H5].
- Backward fixes (to an older line): a small hand-made patch branch or a cherry-pick; 2.8 and 2.7.4 differ in hundreds of files [H4].
- AOP is one theme patch that must strict-apply to 2.7.4 and 2.8 (gate G11). release-2.7 was dropped as a target (2026-11-01) [H4].
- Fetch before comparing lines: remote refs are only as fresh as the last fetch [H4].

## Other branches worth knowing
- Unmerged one-line/partner patches by Hy: `jan-field-update` (on 2.6), `jan-patch-2.7.2.1` (JAN display setting `enable_jan_display`, reads `apple.apl_JAN`) [H4].
- `patch-aasp` became squash commit #327; `patch-2.7.3-accessibility-update` shipped via patch-2.7.4 [H4].
- Reverted from 2.8 (PR #268, 2026-04-24, by client decision): Recommendations API slider, FBT with optional hero product and cart drawer (#225 + fixes), location-level "unavailable" pickup message (#224), price/NMP card appearance settings (#222). None of the files exist on main or the AOP branch; to bring one back, revert the revert on the current release branch and expect conflicts. They should return in Horizon [H4].

## Release history (short)
- 2.2 (2025-06-26): first EPAM baseline after SDG. 2.3, 2.4, 2.4.2, 2.4.3 in 2025 [H4].
- 2.7 merged 2026-02-17 (#219); patches 2.7.1 (#249), 2.7.2 (#261), 2.7.3 (#288), AASP (#327), 2.7.4 (2026-10-02, #384) [H4].
- 2.8 cut 2026-01-14, merged 2026-11-04 (#392). Planned for Q2, shipped end of October / early November [H4] [S2 1:19:18].
- AOP: `feature/aop-integration` from 2026-10-20, not merged, delivered 2026-12-16 as patch + zips for 2.7.4 and 2.8. CCD II: `feature/ccd2`, not shipped [H4].
- 1.1.8 / 1.1.9: an older SDG snapshot; which partners run it is unknown [H4].

## The Git workflow document ("TOPAZ Git Workflow and Conventions")
- Made by Mykhailo and Volodymyr early in the project; has a diagram, shared separately [H4] [S2 1:09:05] [Plan S2].
- Names: `release-<number>` (e.g. release-2.4); `feature/<ticket ID>-short-description`; `bugfix/<ticket ID>-...`; `hotfix/<ticket ID>-...` [Git workflow].
- Bugfix branches only from the release branch, merged only into it: for known fixes planned for the release and for developer bugs found after features merged [Git workflow].
- Feature branches for any new development [Git workflow].
- Commits: Conventional Commits. In hotfix/bugfix branches: `bugfix:` for a developer's own bug, `fix:` for a known bug planned for the release [Git workflow].
- Merges: into main always a merge commit; into release branches always squash [Git workflow].
- Unused part: hotfix branches (only from main, after a release merge, merged into both main and the release branch). Patch branches take that role; the doc doesn't describe patches because it is the initial version [README] [H4] [S2 1:11:23] [S3 1:41:15].
- Mykhailo isn't sure every rule is still followed; compare with recent PRs [S2 1:13:21].

## Commit and PR conventions (as practised)
- Prefixes: `fix:`, `feat:`, `chore:`, `refactor:` (also seen `style:`, `perf:`, `ci:`, `revert:`) [H7].
- One short sentence, no body, no ticket id, no Co-Authored-By. A batch owner may set a format (the 2.7.4 a11y batch used plain sentences) [H7].
- JSON pulls: `chore: sync JSON ...` and nothing else in that commit (main: "with Live theme"; release branches: "with Shopify") [H4] [H7].
- Branch names: `feature/<wrikeId>-<slug>`, `bugfix/<wrikeId>-<slug>`; Wrike ids are 10 digits (2025 start with 1, 2026 with 4); typos exist (`bufix/`, `bugifx/`). Batch rounds: `bugfix/regression-...-round-N`; patches `patch-X.Y.Z`; releases `release-X.Y` [H4] [H7].
- PRs from feature/bugfix into the next release branch (until it exists, ask Hy which to target), squash-merged. Give the PR a prefixed one-sentence title: the squash subject is the title + `(#NNN)`; left at default it becomes "Bugfix/<branch name>" [H7] [H4].
- Stage explicit paths only (never `git add -A`): the working tree carries local JSON [H7] [H8].
- Reviews: a PR into a release branch is reviewed and merged by the other developer; a release or patch into main is merged by the developer who prepared it [H7].

## Deploy workflows (GitHub Actions, since Dec 2025)
- Each runs `shopify theme push --path ./theme --json`; store, theme and password come from repo secrets [H5].
- `main` → main.yml "Deploy Production Theme to the APP-Staging": APPStaging, theme from `SHOPIFY_THEME_ID`, `--allow-live`, nothing ignored (uploads settings_data.json) [H5].
- `release-2.8` → release-2.8.yml: APPStaging Demo, theme `SHOPIFY_DEMO_2_8_THEME_ID` (the QA copy "APP-2.8"); ignores `config/settings_data.json` and `templates/page.smb.json`. `release-2.7` likewise. Other branches deploy nothing [H5].
- A new release branch needs its own `release-X.Y.yml` (copy release-2.8.yml) and theme secret: GitHub runs the workflow file of the pushed branch [H5] [S2 1:13:21].
- Before every release merge: copy the live theme on APPStaging (so the previous version stays on Shopify) and set `SHOPIFY_THEME_ID` to the new copy [H5] [S2 1:13:21].
- Why the main workflow adds little: the next version's copy already holds the release, so the merge pushes the same code again. Mykhailo calls it near-useless, a leftover of a plan for one never-changing live theme; QA needs the previous version for smoke-test comparisons. Open to improvement or removal; the handbook says agree changes with Hy [H5] [S2 1:13:21] [S2 1:18:52] [Plan S2].
- Release workflows are useful: every merged PR lands on the QA copy automatically [S2 1:19:18].
- No `--nodelete`: a push deletes remote files not in git (e.g. editor-created templates). Pull them into git first [H5].
- Release workflows still overwrite every template and section group on the demo theme [H5].
- Anyone with repo access can edit the secrets [H5].

## Manual deploys and JSON
- Manual CLI push to a QA theme (e.g. to give QA a fix before review): rebase or pull the release branch first so you don't overwrite someone else's merged changes [H5] [S2 1:19:18].
- Hand-pushed themes: AOP QA theme 186564772025 (`--ignore` settings_data, `templates/*.json`, `sections/*-group*.json`); 2.7.4 test theme 189628416185 uploaded as a zip [H5].
- Templates, section groups and settings_data are merchant content: agents never commit them; developers only as a deliberate `chore: sync JSON`. Pull the target theme's JSON before merging into a deploying branch [H5].
- Pulling from the live theme brings in a "Shoplift" script change in Liquid files each time; nobody added it knowingly; ask Hy before committing it [H5].
- Feature branches are safe to push: they deploy nothing [H5].

## Release prep: scope and dates
- Scope = the Wrike tickets for the release, in a Wrike folder per release (e.g. "2.8 features for release"), decided by Hy, Shivali and Joanna; mainly needed by QA to plan regression [H6] [Plan S3] [S2 1:19:18].
- Dates agreed in meetings and chats; no due field [H6] [S2 1:19:18].
- Anything descoped late is reverted, with a backup branch first (the 2.8 episode) [H6].

## QA and regression
- QA is a separate team; Wrike tickets have a fixed shape (title, description, precondition, steps with APP-2.8 preview URLs, actual, expected). Statuses include triage, ready for development, in progress, In Verify, Completed, Testing Completed, Bug Identified (QA reopened) [H6].
- Bugs while testing a feature: child tickets of its task; bugs from regression: separate tickets. Fix regression bugs the same or next day [H6] [S2 1:19:18].
- Regression usually runs once. A bug fix doesn't restart it; it restarts when the client adds or removes features mid-regression (many files change) [Plan S3] [S2 1:27:39].
- Fixes per round: one branch and PR per round, one commit per ticket. QA round numbers repeat; tell rounds apart by PR numbers and dates [H6].
- For cross-cutting changes write an "affected surfaces" doc for QA (every page/section/snippet, with theme-editor labels) [H6].
- Known non-defects: values in templates/*.json; pre-sale products excluded from purchase paths; the cto-chevron icon in checkout-button.liquid [H6].
- Open code-analysis items (Medium/Low, some real): API tokens in settings_data.json, the synchronous /cart.js XHR in cart gates (on purpose), unescaped metafield output [H6].

## Release gates
- `.claude/gates/RELEASE-GATES.md`, run by `python3 .claude/scripts/gate-check.py` (diff-scoped to merge-base with `--base`, ~20 s) and the `/release-gate` skill. No CI gate, no pre-commit hook: running them is your job [H6].
- G0 merchant JSON / deleted file (needs a human); G1 strict Liquid; G2 theme check on added lines; G3 JSON validity; G4 locale coverage (31 locales); G5 base.css + base.min.css together; G6 new `_property` through cart.js / product-form.js; G7 cart renderer siblings; G8 VAT copies; G9 security/hygiene; G10 `--backport`; G11 `--aop-patch`; H0-H9 hand gates [H6].

## Release checklist (H6, short)
1. Scope: confirm tickets; revert descoped work with a backup branch [H6].
2. Rebase after each production patch (backup, rebase, diff, re-apply, force-push, tell QA) [H6].
3. Code health: strict checker 0 findings; `gate-check.py --base main`; locale coverage [H6].
4. Store prerequisites: new metafields, theme settings and defaults, templates, app dependencies [H6].
5. QA: affected-surfaces doc; regression rounds [H6].
6. Docs: answer Nemanja's questions; update the metafields document (partners complained when a new metafield wasn't in it); create new metafields on APPStaging too [H6] [Plan S3] [S2 1:28:33].
7. JSON: pull live JSON into main (`chore: sync JSON with Live theme`) right before the merge; demo theme JSON into the release branch [H6].
8. Partners: build the package, share with Hy, support the writer and office hours [H6].
9. Merge release → main (merge commit): deploys to APPStaging live, with settings [H6].
10. After: cut the next release branch, retarget PRs, add its workflow and secret [H6].

## The release package and how partners get it
- Three files per part (theme, checkout app): a `.patch` against the previous version; a zip of the changed files in the theme's folder structure (`theme/assets/...`, `theme/sections/...`); a zip of the whole theme, only `theme/` (for the app, the whole project) [H5] [Plan S3] [S2 1:30:04].
- Existing partners apply the patch or copy changed files; new partners take the whole theme. Add the custom pixel if it changed [H5] [S2 1:30:04].
- Instructions tell partners to push with `--ignore "config/settings_data.json"` to keep their settings [H5].
- The package must work on each partner's base version (AOP: one patch for 2.7.4 and 2.8) [H5].
- Claude builds all three on request; Mykhailo just asks for them [Plan S3] [S2 1:30:04] [S2 1:33:36].
- Developer → Hy → (with Shivali) Bloomfire → partners. One-partner releases (AOP) went via a Box folder [H5] [Plan S1].

## Where sources disagree
- Hotfixes: the Git workflow doc defines hotfix branches [Git workflow]; in practice none were ever made, patch branches are used [H4] [S2 1:11:23] [README].
- Commit prefixes: the Git doc asks for `bugfix:` vs `fix:` in bugfix branches [Git workflow]; the handbook's list has no `bugfix:` and says one short sentence with fix/feat/chore/refactor [H7].
- Ignored files: the plan says "the workflows ignore only settings_data.json and the SMB page template" [Plan S2]; the handbook says only the release workflows ignore them and main ignores nothing [H5].
- Bugfix branch origin: the Git doc says only from the release branch [Git workflow]; Mykhailo says fixes also branch off patch branches [S2 1:11:23].
- Merge into main "always a merge commit" [Git workflow], but the AASP patch went in as a squash (#327) [H4].
- 2.8 ship date: "end of October" [Plan S3] [S2 1:19:18] vs merged 4 Nov 2026 [H4].

## Open questions
- Keep, change or remove the main deploy workflow? (Hy)
- Which branch to target for new PRs until release-2.9 / the Horizon release line exists? (Hy)
- Who makes the next release-X.Y.yml and theme secret?
- Should the Git workflow doc be updated with patch branches and the real commit style? (Volodymyr)
- Will the Shoplift script change ever be committed? (Hy)
