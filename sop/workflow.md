# How a task runs
Read this when a task starts. It's how we usually work, not a law: if you see a better way, say so.

## Steps
1. Check the notes and the code first. Tell me in short what is asked, what is unclear and what you recommend. Challenge it if it's the wrong solution.
2. Small and easy to undo: just do it. Cart, checkout, prices, customer data, app access, live theme settings or many brands: show me a short plan and wait for my go.
3. One task, one code thread, one worktree. At most three code threads at once. Change only what the task asks; other ideas go on the board.
4. We build for about 100 brands in different countries. Differences go into settings, metafields or metaobjects, not into code for one brand.
5. QA (roles/thread-qa.md) tests what the change can reach, on a typical brand and the one that differs most. Languages, tax and checkout only if the change touches them. Problems go back to the code thread.
6. Then the development coordinator shows me what changed, screenshots, what wasn't tested and the pull request text. I review and merge.

## Costs
- Look in the notes first. Open raw files only when the notes don't have the answer.
- At most three subagents per job, split by file, so nothing is read twice. Reading and searching use Sonnet (the default for subagents). Plans, code and reviews use Opus: pass model opus.
- Threads run on Medium. High is for big plans, hard bugs, cart and checkout.
- Before a job that could cost more than about $5, tell me the rough cost and wait.

## Names
- With a ticket: "TICKET · Goal in plain words", for example "ABC-123 · Fix wrong cart discount". For QA: "ABC-123 · Test the discount fix".
- Without a ticket: "Topic · Goal", for example "Notes · Sort the first KT files". When a ticket is created later, put its number in the name. Never make up a number.
- Under 40 characters, because the sidebar cuts long names.
- Rename when the goal changes or gets clearer, not for every step.
- Add "· waiting for you" only while I really have to answer or do something, and take it off right after.
- When it's done, close or archive the thread. Don't write "done" in the name.
- The same ticket number goes in the task file (tasks/ABC-123-cart-discount.md), the branch and the pull request title. For branches and pull requests follow the team's rules from our notes (knowledge/branching-deploys-releases.md). If the notes don't say, ask me. Branches and files keep their first name.
- In this app (checked 2026-12-29) no tool can rename or close a thread or session, not the coordinators and not the thread itself. The coordinator sets the name in start_thread. Renames, "· waiting for you" and closing are yours: right-click > Rename…, or Archive. The coordinator tells you in one line when one is due.
