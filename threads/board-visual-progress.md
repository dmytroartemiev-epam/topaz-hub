# Board · Visual task progress

Goal: make the boards page (http://127.0.0.1:4717) show running tasks visually, because Dmytro is a visual learner and wants to stay in context at a glance.
Task file: this file (no ticket; asked by Dmytro 2026-12-29 in D's chat).
Repo: ~/hub. Code: .claude/board-page.mjs (renders dev-board.md and project-board.md to HTML), .claude/board-server.mjs (live page, saves ticks). Branch: board/visual-progress, worktree ~/hub/.claude/worktrees/board-visual-progress.

What we know:
- The .md boards stay the source of truth and stay readable as text; coordinators write them, the page only renders them.
- Format now used in dev-board.md Running: a paragraph that starts with **bold title**, then "- " lines that start with ✓ (done), → (now) or · (next), estimates like "~1 h (guess)", and a line starting "Risk:". A URL in the title paragraph is the preview link.
- Today the renderer supports "## " sections, "- " items, "- [ ]" checkboxes (tick and skip must keep working), **bold**, `code` and plain paragraphs.

Good result:
- Each running task as a card: title, why, a progress bar (done steps / all steps), the steps as a vertical timeline (done green with a check, now highlighted, next grey), estimates as small pills, risks marked, the preview link as a button.
- Works for both boards, dark by default (Dmytro, 2026-12-29), no layout jump when the page refreshes; anything not in the new format renders as before.
- Screenshot of the page before and after in the result (Playwright is shared: close the browser when done).
- No new dependencies. Commit only your files on your branch; D merges into hub.

## Dmytro's choices (interview, 2026-12-29)
- Shape: a card per task with a progress bar on top and the steps listed vertically: done green dot, now a highlighted ring with bold label and estimate pill, next grey hollow dot. (He picked this over a horizontal stepper and kanban.)
- Without clicking, per task: progress, current step + time left, a red "waiting on you" badge with what he must do, preview button, risk badge, and the deadline when one is known. Everything else (why text, step details after " — ") on click.
- Top of the page: a summary strip for all tasks: tasks running, how many wait on him, rough finish, threads used of 3.
- Board .md conventions for this: "Deadline: <date>" in the title paragraph; a step that waits on him starts its label with "Your" (or the task has a "- [ ]" item in Waiting for me that names the task's title).
- Short labels, readable in 3 seconds; long text is a long read for him.

## Result
Done on branch board/visual-progress, 2 commits (f235af9, 66d0071). Only .claude/board-page.mjs changed. No new dependencies, and board-server.mjs is untouched. D merges into hub and restarts the board server, which loads the module once.

**What Dmytro sees without clicking.**

- A strip at the top: tasks running, tasks waiting on you, open items to tick, rough finish (the longest time left of any task), and P threads and D threads out of 3.
- Each running task is a card: the title, then a red badge when the task waits on you, a "Due <date>" badge, an orange Risk badge and a Preview ↗ button.
- Under the title: a progress bar (green = done, striped blue = now) with "4/8 · ~2.5–3.5 h left", and a vertical timeline of the steps still to do (now highlighted with a NOW tag and estimate pill, next steps grey).
- One click opens the card. That shows the done steps, the step details after " — ", the why and meta text, and the risk text. The open state is kept across reloads, so the page doesn't jump.

**Board conventions.** All of these already match what the coordinators write:

- A card is a paragraph that starts with **title** and is followed right away by "- ✓/→/·" lines.
- The preview link comes after "Preview:", or is a bare link at the end of the paragraph.
- "Deadline: <date>" goes in the title paragraph.
- "Risk:" lines become the risk badge and risk text.
- "~1 h (guess)" shows as a dashed pill with a "?".

**"Waiting on you" works two ways.** A solid red badge means an open "- [ ]" item names the task's title (the part after the last " · "), or a step that starts with "Your" is the current step. An outlined red badge ("You next: …") means a later step starts with "Your".

**Everything else renders as before.** A bold paragraph without steps (like "D's work") stays a paragraph, and checkboxes still tick and skip. The page is dark always; add ?light to the address for the light version.

**How I checked.**

- Rendered both real boards with the old and the new module: the 14 checkbox lines carry exactly the same line numbers and text, so ticks save to the right line.
- A fresh reviewer subagent tried to break the first version. It found no injection or tick bugs, and 7 edge cases. All 7 are fixed and re-tested.
- Tested the badge, deadline and strip logic on sample boards.
- Looked at the collapsed dark page and the opened light page.

**Screenshots** are in threads/board-visual-progress-shots: before-dark.png, after-dark.png (collapsed), after-opened-light.png. The shared Playwright browser was busy in another chat the whole time, and this app blocks starting a second Chrome. I used the app's own Browser tab instead. I never opened Playwright, so there was nothing to close.

**Guesses to confirm.**

- Threads are counted as cards under Running on each board.
- Rough finish assumes the tasks run in parallel.

**What's left.** For Dmytro: nothing. For D: merge the branch and restart the board server.

**Update after D's feedback (3 commits now, last fc724b2).** A closed card now shows all the short step labels with their icons, including the done ones. On hover, each step shows its detail (the part after " — ") and the title row shows the why text, as tooltips, so nothing moves. One click still opens everything. after-dark.png has been retaken.

**Links (later ask from Dmytro).** Plain URLs anywhere in the board text are now links, including in checkbox items and code. Trailing punctuation and quotes stay outside the link. Every link on the page, the Preview button included, opens in a new tab (target="_blank" rel="noopener"). Links use the blue accent so they read on the dark page. Tick lines are still identical to the old renderer.
