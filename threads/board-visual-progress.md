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
- Works for both boards, light and dark, no layout jump when the page refreshes; anything not in the new format renders as before.
- Screenshot of the page before and after in the result (Playwright is shared: close the browser when done).
- No new dependencies. Commit only your files on your branch; D merges into hub.
