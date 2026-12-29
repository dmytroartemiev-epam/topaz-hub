# Board · Decision cards

Goal: "Decide:" items under Waiting for me on the boards page become cards with option buttons (★ = recommended), or Yes/No when no options are listed; one click writes "→ choice (date)" on the item line in the .md.
Task file (what, why, proposed format, good result): ~/hub/tasks/board-decision-cards.md.
Repo: ~/hub. Code: .claude/board-page.mjs (render, now with the card renderer merged in 335f72e) and .claude/board-server.mjs (the live page, writes ticks). Branch board/decision-cards, worktree ~/hub/.claude/worktrees/board-decision-cards.

What we know:
- The board server runs as the login item com.hub.boards (KeepAlive); after merge D restarts it with launchctl kickstart.
- Ticks and × skip write one line by line number + text check; keep that safety: only that line changes, nothing else in the file.
- Indented "- " lines are flat list items in the renderer today; check they don't break ticks or the Running cards.
- Dark by default, links open in new tabs, details hidden until clicked (Dmytro's preferences, sop/preferences.md).

Good result:
- Both boards draw decision cards; one click records the choice; plain items and × still work; a decided card shows its choice greyed.
- Before/after screenshot in the result. Keep it small: Medium, about $2-4; if it grows past that, stop and tell D.
- Commit only on your branch; D merges after Dmytro's yes.
