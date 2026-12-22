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
| `milestones.json` | When he first did each thing: dungeons, upgrades, classes, every tenth level. |
| `prompts/` | What he was told at the start of each session. |
| `saves/` | A copy of his save at each first clear and each new class, to go back to. |
| `scrapbook/` | Files Biscuit made himself: drawings, a review, advice for next time. Ask him for these when a playthrough ends. |
| `archive.sh [keep-notes]` | Files a finished playthrough in `playthroughs/` and starts a new game, with his notebook if you say so. |
| `compare.py` | Puts two playthroughs' milestones side by side. |
| `harness.cjs` | The game as text. |

## Running a session

1. `tools/petgamer/start.sh 12 90`
2. Start the `pet-gamer` agent. If a session doesn't list that type, use a
   general-purpose agent on Haiku and paste in the body of `pet-gamer.md`.
   That costs more, because it carries every other tool's description too.
3. `tools/petgamer/stop.sh`, then sort `remarks/` into `FEEDBACK.md`, add to
   `DIARY.md`, and commit the save.

## Playthroughs

The first one was played while the game was still changing, and sessions 1 to
9 used a smaller model than 10 on. So when a second one goes faster, part of
that is a better game and a better player, not only what he learned. Its
`milestones.json` was rebuilt afterwards from the logs and saves. Runs are
exact, and hours are good to about a tenth.

The second starts with everything he wrote down (`NOTEBOOK.md`, with his own
advice from `scrapbook/start-over.md` on top). Two things about the game changed
in between: the Handcart exists from the start, which helps him, and Idle no
longer gets the 15% supply bonus for playing by hand, which costs him.

He finished that one in 24.6 hours, against 28.2, with 12 falls against 29.
`compare.py playthroughs/1/milestones.json playthroughs/2/milestones.json` has the rest. In session 5 his Fish and rare
fish were cut to a quarter, to undo a bug that had been paying out too much.

His clock counted Idle at a quarter of its real speed until session 13. Hours
in earlier diary entries are too high. `milestones.json` has the right ones.

## Which Biscuit to use

Use the one who's finished the game before. The designer's call: he plays like someone who's played games like this, tries another
build when he's stuck, and backs into a hallway when a fight's going badly. Give him his "Dear Biscuit, starting over" notes.
A Biscuit with no notes is for one question only: does the game explain this well enough the first time?

## Going back to a point in a game

`playthroughs/1/saves` has one save for the end of each session, and so does `playthroughs/2/saves`. They're named
for the last dungeon he'd cleared. From the third game on there's one at every first clear and every new class.
`milestones.json` says when each of those was, in hours, runs and level.

- **Try a fight many times:** `node tools/replay.mjs tools/petgamer/playthroughs/2/saves/04-spire.json frostfang 87 40`
  plays Frostfang Pass 40 times on Idle with that character at level 87, and says how often he clears it. It can
  also try different numbers, abilities or classes. Run it with nothing after it for the options.
- **Have him play on from there:** copy the file over `biscuit.save.json`, then start a session as usual. File the
  game he's in the middle of first, or that save is gone.
- **Ordinary builds:** `DUMP=path/name` with `tools/bot.mjs` in CAREER and PACE mode saves its characters as they reach each dungeon.

A save has everything in town, the bags and the settings. It doesn't have the dungeon's layout, which is random every run, so a
replay is the same character and not the same run. Every one of these is opened in `tests/browser/oldsaves.cjs`,
so a change that breaks old saves shows up.

## What's real and what isn't

- He plays the real page in a real browser: the same buttons, prices, saves
  and text a player gets.
- By hand, one `fight` plays one floor with Auto's rules, plus the
  abilities on the bar and Health Potions under 40% Health. So he can't say
  how combat feels turn by turn.
- `idle` is the game's own Idle with Biscuit's own settings (so it stops at the last boss the first time), and refuses
  until it's unlocked. Playing by hand really is more work for him, so he has
  a reason to want Idle.
- `wear`, `build`, `move` and `takedown` are shortcuts past the drag-and-drop screens.
- He sees no pictures, so he can't comment on looks or layout.
