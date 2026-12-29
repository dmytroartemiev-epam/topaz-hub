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
