# Biscuit, our pet gamer

Biscuit is a small, cheap agent that plays GamerQuest the way an average
player would: lazy, wants the game to play itself, and complains. He finds
confusing moments. For balance numbers, use `tools/bot.mjs`.

| File | What it is |
|---|---|
| `../../.claude/agents/pet-gamer.md` | Who Biscuit is and how he plays. Change his habits here. |
| `start.sh [runs] [calls]` | Starts a session. Defaults to 12 dungeon runs and 90 calls. |
| `play "action; action"` | One call. Biscuit uses this, and so can you. |
| `stop.sh` | Ends the session. |
| `biscuit.save.json` | His save, written after every call. The next session carries on from it. |
| `remarks/` | Everything he said, one raw file per session. |
| `FEEDBACK.md` | Those remarks sorted into fix, think about and ignore. |
| `DIARY.md` | One entry per session: how far he got and what it cost. |
| `NOTEBOOK.md` | What Biscuit wrote down for his next session. |
| `playtime.json` | Roughly how long a person would have taken, by the rules in `tools/career.py`. |
| `harness.cjs` | The game as text. |

## Running a session

1. `tools/petgamer/start.sh 12 90`
2. Start the `pet-gamer` agent. If a session doesn't list that type, use a
   general-purpose agent on Haiku and paste in the body of `pet-gamer.md`.
   That costs more, because it carries every other tool's description too.
3. `tools/petgamer/stop.sh`, then sort `remarks/` into `FEEDBACK.md`, add to
   `DIARY.md`, and commit the save.

## What's real and what isn't

- He plays the real page in a real browser: the same buttons, prices, saves
  and text a player gets.
- By hand, one `fight` plays one floor with Auto's rules, plus the
  abilities on the bar and Health Potions under 40% Health. So he can't say
  how combat feels turn by turn.
- `idle` is the game's own Idle with Biscuit's own settings, and refuses
  until it's unlocked. Playing by hand really is more work for him, so he has
  a reason to want Idle.
- `wear`, `build`, `move` and `takedown` are shortcuts past the drag-and-drop screens.
- He sees no pictures, so he can't comment on looks or layout.
