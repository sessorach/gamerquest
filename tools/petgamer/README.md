# Biscuit, our pet gamer

Biscuit is a small, cheap agent that plays GamerQuest the way an average
player would: lazy, wants the game to play itself, and complains. He's good at
finding confusing moments. For balance numbers, use `tools/bot.mjs` and
`tools/walls.mjs`.

He's got [his own repo](https://github.com/sessorach/biscuit) now, for using him on other projects. His drawings from every project are in its [art folder](https://github.com/sessorach/biscuit/tree/main/art), and it has every chat and log from here that isn't in this folder. After a round, put his new drawings and logs there too.

## What he's said and done

- **[Everything Biscuit knows](BISCUIT.md):** the one to read first. What he's learned, what he thinks and what he remembers from all his games, and pages he writes himself.
- **[Diary](DIARY.md):** how every session of every game went, newest first.
- **[Feedback](FEEDBACK.md):** everything he's said that mattered, and what came of it. What's still waiting on a decision is at the top.
- **[Scrapbook](scrapbook):** things he made himself.
  - Drawings from [his first game](scrapbook/game-1-moments.md), [his second](scrapbook/game-2-moments.md) and [his third](scrapbook/game-3-moments.md)
  - [His review of the game](scrapbook/game-1-review.md), [what was different the second time](scrapbook/game-2-second-time.md), and [the late game after it was reworked](scrapbook/game-3-review.md)
  - [His advice to himself](scrapbook/game-1-starting-over.md) for starting over

Those cover every game and stay put. `playthroughs/` is what's left of each finished game: its saves, his notebook, what he was
told, and every remark word for word.

## How it works

| File | What it is |
|---|---|
| `../../.claude/agents/pet-gamer.md` | Who Biscuit is and how he plays. Change his habits here. |
| `../../.claude/agents/biscuit-player.md` | A Biscuit with one tool and no instructions of his own. He reads a page from `prompts/` and nothing else, so it's the one for newcomers, trials and rounds. |
| `notebook/` | The short page he knows when he sits down, at [three levels](notebook/README.md). |
| `start.sh [runs] [calls]` | Starts a session. Defaults to 12 dungeon runs and 90 calls. |
| `play "action; action"` | One call. Biscuit uses this, and so can you. |
| `stop.sh` | Ends the session. |
| `ring.cjs` | How he sees the Showground's ring, and the turns he can take in it. It does the same for an ordinary floor once he asks for the `map`. |
| `archive.sh [no-memories]` | Files a finished game in `playthroughs/` and starts a new one. He starts it with the usual notebook, unless you say `no-memories`. |
| `trial.sh <name> <save>` | A one-off from an older save, off to the side of the game he's playing. It keeps its own save, remarks and notebook in `trials/<name>`, and several can run at once. |
| `whatif.mjs <save> <classes> <dungeon> <out>` | Makes a save where he'd trained other classes: same town, those classes at the level he'd have them, the rest back at 1, points unspent, ordinary gear. For seeing a dungeon through a build he'd never pick. |
| `compare.py` | Puts two games' milestones side by side. |
| `paths.py <folders>` | Any number of games side by side: when each thing came, the longest waits, what bunched up and what piled up unspent. |
| `HUDDLE=<file> WHO=<name> trial.sh ...` | Lets several of him talk to each other while they play, with `huddle`, and enter things in a competition, with `broken`. The file keeps everything, but each of them only skims what's new: three short lines every ten calls, or up to eight if they ask. |
| `harness.cjs` | The game as text. It plays a copy made when the session starts, so you can go on changing the game. |

The game he's in the middle of keeps these beside them, until it's filed:

| File | What it is |
|---|---|
| `biscuit.save.json` | His save, written after every call. The next session carries on from it. |
| `NOTEBOOK.md` | What he wrote down for his next session of this game. |
| `FRESH` | Only there if he started this game with no memories. |
| `remarks/` | Everything he said, one raw file per session. |
| `prompts/` | What he was told at the start of each session. |
| `saves/` | A copy of his save at each first clear and each new class, to go back to. |
| `playtime.json` | Roughly how long a person would have taken, by the rules in `tools/career.py`. |
| `milestones.json` | When he first did each thing: dungeons, upgrades, classes, every tenth level. |

## Running a session

1. `tools/petgamer/start.sh 12 90`
2. Start the `pet-gamer` agent, or a `biscuit-player` with a filled-in page from
   `prompts/`. A chat only lists them if it started on a branch that has them. If
   it doesn't, a general-purpose agent can read `pet-gamer.md` first, but that costs
   several times more, because it carries every other tool's description and this repo's notes too. A bigger model
   costs more again, but plays a lot more like a person.
3. `tools/petgamer/stop.sh`, then sort `remarks/` into `FEEDBACK.md` and add to
   `DIARY.md`, both at the top of the game he's playing. Bring `BISCUIT.md` up to date
   with what he's learned, and leave his own entries alone. Commit those and the save.
4. When a game's finished, ask him for something for the `scrapbook/`: drawings,
   a review, advice for next time. Name it `game-N-what.md`, then run `archive.sh`.

## His games so far

The first one was played while the game was still changing, and sessions 1 to
9 used a smaller model than 10 on. So when a second one goes faster, part of
that is a better game and a better player, not only what he learned. Its
`milestones.json` was rebuilt afterwards from the logs and saves. Runs are
exact, and hours are good to about a tenth.

The second starts with everything he wrote down in the first, with his own
advice from `scrapbook/game-1-starting-over.md` on top. Two things about the game changed
in between: the Handcart exists from the start, which helps him, and Idle no
longer gets the 15% supply bonus for playing by hand, which costs him.

He finished that one in 24.6 hours, against 28.2, with 12 falls against 29.
`compare.py playthroughs/1/milestones.json playthroughs/2/milestones.json` has the rest. In session 5 his Fish and rare
fish were cut to a quarter, to undo a bug that had been paying out too much.

His clock counted Idle at a quarter of its real speed until session 13. Hours
in the first game's earlier diary entries are too high. `milestones.json` has the right ones.

## Which Biscuit to use

Use the one who's finished the game before. The designer's call: he plays like someone who's played games like this, tries another
build when he's stuck, and backs into a hallway when a fight's going badly. `notes` gives him the short [notebook](notebook/README.md), and `recall <word>` looks up the rest in `BISCUIT.md`.
A Biscuit with no memories (`archive.sh no-memories`) is for one question only: does the game explain this well enough the first time?

## Going back to a point in a game

`playthroughs/1/saves` has one save for the end of each session, and so does `playthroughs/2/saves`. They're named
for the last dungeon he'd cleared. From the third game on there's one at every first clear and every new class.
`milestones.json` says when each of those was, in hours, runs and level.

- **Try a fight many times:** `node tools/replay.mjs tools/petgamer/playthroughs/2/saves/04-spire.json frostfang 87 40`
  plays Frostfang Pass 40 times on Idle with that character at level 87, and says how often he clears it. It can
  also try different numbers, abilities or classes. Run it with nothing after it for the options.
- **Have him try something from there:** `tools/petgamer/trial.sh fen tools/petgamer/playthroughs/2/saves/03-bastion.json`, then point
  him at `/tmp/biscuit/fen/play`. The game he's in the middle of isn't touched.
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
- `idle` is the game's own Idle with Biscuit's own settings (so it stops at each dungeon's boss the first time), and refuses
  until it's unlocked. Playing by hand really is more work for him, so he has
  a reason to want Idle.
- `wear`, `build`, `move` and `takedown` are shortcuts past the drag-and-drop screens.
- He sees no pictures, so he can't comment on looks or layout.

## Somebody who's never played

`prompts/newcomer.md` is for a Biscuit with no notes: an empty save, and an empty file called `FRESH` in the trial's folder so `notes` only shows what he's written himself. He marks how he's feeling with `excited 1-3` and `annoyed 1-3`, which land in `moods.jsonl` with the time, and `how <thing>` tells him the commands for something once he's met it.

He plays in evenings. Start him with `EVENING=3` and he's told it's late after three hours of game time. `bed <summary>` then swaps his notebook for what he'd still remember tomorrow, and the full one goes in `nights/`, where he can't see it.

## The usual way to run a round

A new slim agent for each sitting of about 45 calls, two at a time, each with their save, their instructions and their own notebook. They end on four notes (where I am, what's next, what I've learned, what didn't work), and the notebooks get tidied between rounds, down to about a page each. The reasons and the numbers are in the Biscuit repo's RUNNING.md, under "Keeping the cost down".

## What he rereads

Every call sends his whole chat again, so what counts is how much he starts with, how long each screen is, and how many calls he makes.

- **He starts with less.** The two agents above have one tool and skip this repo's `CLAUDE.md`, which also has facts a newcomer shouldn't know. It comes back if he uses a path inside the repo, about 9,000 tokens on every call after, so `trial.sh` gives him a folder in `/tmp/biscuit` to play from.
- **His notebook's a page.** It was the 2,500 words of "What I know". Now it's about 550, and `recall` finds the rest.
- **Screens only say what's new.** A panel he's seen before shows what changed when that's a lot shorter, and `more` shows all of it. Places and people are listed again when somebody new turns up, and otherwise it's only the ones with a mark. A stretch of Repeat counts its clears, and a fall is still told in full.
- **Sittings are shorter.** Now that starting over is cheap, two sittings of 45 calls reread less than one of 90.
