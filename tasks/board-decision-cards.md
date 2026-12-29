# Board · Decision cards with options

## What and why (project coordinator)
**The ask, in Dmytro's words (2026-12-29):** "on decide things like that you can add yes/no buttons if you like, or even cards with recommended and other options" (pointing at the "Decide: ..." lines under Waiting for me on the boards page).

**Why it matters:** decisions sit on the board as plain checkboxes, so a tick says nothing about *what* he chose, and he has to come to a chat to answer. With options on the page he decides in one click, and the coordinators read the choice straight from the .md.

**Proposed board format (P writes it, the page draws it; change it if a better one fits the parser):**
```
- [ ] Decide: more scheduled jobs?
  - ★ Board check weekdays ~9:00 only: one short "what waits for you" line, cheap.
  - Both: the 9:00 check and one reminder to ask Mykhailo before he leaves.
  - None for now.
```
- A "Decide:" item with indented "- " option lines becomes a card: the question, one button per option, the ★ one marked Recommended with its reason shown. A "Decide:" item without options gets Yes / No buttons.
- A click writes the choice into the .md, on the item line, e.g. `- [x] Decide: more scheduled jobs? → Both (2026-12-30)`, and keeps the option lines. Free text is not needed now ("Other" = answer in chat).
- × (skip) keeps working as today.
- Same safety as the tick today: only the page itself may write, only that one line changes, nothing else in the file.

**What's unclear:** whether option lines under an item break the current tick parser or the card parser for Running. For D to check.

**Good result:** both boards draw decision cards; one click records the choice in the .md; old plain items still work; P and D can read "→ <choice>" and act on it.

## Plan, status, result (development coordinator)
- 2026-12-29: thread "Board · Decision cards" started (Medium, ~$2-4), thread file threads/board-decision-cards.md. Merge after Dmytro's yes.
