# Working on GamerQuest

My own working notes: file locations, habits, workflow. Read this at the
start of a session. For what the game is and every design decision, see
`design/DESIGNER_NOTES.md`, the one designer document. Keep that a clean
decision record; my habits go here.

## Where things are

- `design/DESIGNER_NOTES.md`: every decision, most important first, dated.
- `design/CLASS_UNLOCKS.md`: when each of the 24 classes opens, what it asks for, and why.
- `design/CLASS_IDEAS.md`: classes that aren't built yet, thirteen drafts and which old ideas to keep.
- `design/todo/OPEN_QUESTIONS.md`: what's still undecided.
- `design/todo/IDEAS_BACKLOG.md`: loose ideas, plus "Reviewed and
  declined" for things we turned down.
- `index.html` + `js/*.js` (ES modules, no build step) + `data/*.json`.
  Serve it (`python3 -m http.server`) to play; `fetch` won't work from
  `file://`.
  - `js/game.js`: all the rules, no DOM, so a bot can drive it.
  - `js/ui.js`: town, HUD, ability bar, input. `js/render.js`: canvas.
  - `js/map.js`: floor generation (rooms and corridors, or open forest) and field of view.
  - `js/gear.js`: random item rolls, names and stat lines.
  - `js/quests.js`: the quest board, accepting and rewards. The dungeon
    hooks (shrines, characters, quest drops, trials) are in `game.js`.
  - `js/town.js`: the walkable town map (layout and places in `data/town.json`).
    `js/smith.js`: the smith's slot gambling.
  - `js/scale.js`: the power curve (monster, weapon and gear growth by
    level), dungeon floor levels, gear stat specs and the armor share.
  - `js/talents.js`: talent points, tier rules and adding up effects. Where
    each effect acts is in `game.js` (`G.stats.tal`).
- Town and side systems, one module each (rules only, no DOM; the screens are in `ui.js`):
  - `js/buildings.js` placing and town bonuses, `js/factory.js` the farm factory (moving goods), `js/away.js` what a stretch of Repeat added up to,
    `js/farm.js` crops, crab pots and Tobin's gadgets, `js/blueprints.js` field plans and the Output tab.
  - `js/mayor.js` business, opinions and the deputy; `js/board.js` the notice board; `js/settlers.js` dossiers and residents.
  - `js/cooking.js` meals and Hilde's orders; `js/fishing.js`; `js/museum.js` wings and bundles; `js/pets.js`; `js/ridge.js` the tower defense.
  - The Showground (design/ARENA.md), short boss fights played by hand: `js/arena.js` the rules and each act's script (hooks called from `game.js`: actMarks, actTurn, actHurt...), words and
    numbers in `data/arena.json`, `js/ringview.js` how the ring is drawn, `js/arenaui.js` its pages, `tools/arena.mjs` bots that check whether the trick matters.
    `js/short.js` is the short versions (a dungeon as one packed floor, with three ringleaders), and `tools/short.mjs` has the ten builds play them.
  - The Practical (design/PRACTICAL.md), three one-room puzzles per class that earn its last ability: `js/practical.js` the rules, looking ahead and undo, `js/practicalui.js` its pages and arrows, rooms in `data/practical.json`.
    A lesson runs on a lent save (`s.lent`, never written) with no luck (`fairDice` in `js/rng.js`; anything random in a fight has to go through rng.js). After changing a class, run `node tools/practical.mjs <class>`.
  - The Delve (design/DELVE.md), the endless one down the old well: `js/delve.js` its floors, toughness, pay, ladder and list, `js/delveui.js` its pages, numbers in `data/delve.json`. `r.dungeonId` is 'delve' there and isn't in
    `D.dungeons`; `r.dungeon` is rebuilt each floor from the dungeon it copies (`r.delve.src`), and `depthOf(r)` is the floor and `levelAt(n)` its level (two floors to one). `tools/delve.mjs` says how deep the ten builds get, and with `pay`, how it compares to a dungeon.
  - `js/kits.js` is the three classes that needed more than an ability or two: the Cartographer's map (`r.charted`, and 2 in `r.seen` for ground that's drawn in but not looked at), the Publican's tab (`r.tab`) and the Goose Herder's goose (`r.goose`, and `goosed` on a monster).
    How you get the Guild Hall classes is `townClasses` in `data/buildings.json`.
  - `js/kits2.js` and `js/kits3.js` are the ones after that (kits2 the Angler, Gambler, Hexbow, Mason and Fieldhand, kits3 the Paymaster, Beekeeper, Bard, Beastmaster and Clockmaker). An ability with `"kit": true` in `data/classes.json` is run by its entry
    in `KIT` or `KIT3`: `use` does it (false if it can't), `auto` says whether Auto should. The rest of each file is what game.js calls when a turn, a hit, a kill or a floor needs it. Test a class with `tests/lib/kit.mjs`, which gives it a clear floor and enemies where you want them.
  - Every class has a `kind` in `data/classes.json`: engine, damage, resilient or utility. Six of each.
  - `js/tally.js` reads out what did the work on a run (`r.did`, counted by `did()` in game.js), for the end card and the Training hall.
  - `js/rooms.js` walk-in rooms; `js/auto.js` Auto and Idle decisions (`bossIsYours`: Idle stops at a dungeon's boss until you've cleared it once); `js/smith.js` gambling; `js/gold.js` + `data/gold.json` big gold purchases (Trader's cart and crates, commissions, feast, statue, upstairs).
- `tools/uniques.mjs`: how much deeper a unique gets the ten builds than a good rare does.
- `tools/classes.mjs`: every set of three classes down the Delve, for what each class is worth (`run <file> <level> <part/parts>`, then `report <file>`; `again <file> <level> <ability>` plays the best builds with that ability over, for trying one number with SET=). A quarter of an hour in four parts.
- `tools/walls.mjs`: which of ten kinds of build get through each late dungeon on Idle, and what a clear pays. Run it after touching late monsters or classes, and again with `FIRST=priest`. `tools/idlerun.mjs` is the run itself, shared with replay.
- `tools/arena.mjs`: sends the same ten builds into the Showground's acts, standing there, dodging, knowing the trick or thinking ahead (`HOW=look`). `SHOW=1` prints a fight turn by turn.
- `tools/replay.mjs`: replays a dungeon from any save, many times (Biscuit's saves are in `tools/petgamer/playthroughs/*/saves`).
- `tests/`: `tests/run.sh` runs everything (unit tests in `tests/unit/*.mjs`, then browser tests in
  `tests/browser/*.cjs` on a local server at port 8123, two at a time, failures retried once alone).
  `tests/run.sh unit` for unit tests only, `tests/run.sh <name>` for one. Add a test there for each new system.
- Effects (`emit`, and projectiles, lunges, rings and beams in `game.js`)
  carry a beat number; `render.js` plays beats in order and sets
  `anim.until`, and `ui.js` holds the next command until then.
- `js/render.js` draws with sprites from `assets/kenney-1bit/` (CC0), tinted
  per thing; `data/sprites.json` picks the sprite cell for each thing.
- All content and numbers live in `data/*.json`: classes, monsters,
  dungeons, quests, items, talents, sprites, and `tuning.json` for game-wide numbers.
- `tools/petgamer/`: Biscuit, our pet gamer: a cheap agent that plays the real page as text on its
  own save and files remarks. See its README.md. Run it only when the user asks; it uses their allowance.
  `BISCUIT.md` (everything he knows; he looks things up in it with `recall`), `notebook/` (the short page he starts from), `DIARY.md`, `FEEDBACK.md` and `scrapbook/` cover every game and stay put (add the newest at the top); `playthroughs/N` has the rest of each finished game. `trial.sh` sets up a one-off from an older save.
- `tools/bot.mjs`: plays the dungeon with a simple bot from a fresh save
  until the first clear, and reports deaths by floor, runs to clear, HP and
  mana on arrival at each floor, and how often an ability was wanted but
  mana was short. With no `BUILD` it plays Adventurer only (the tutorial). `BUILD=warrior,pyromancer` picks classes, `DUNGEON=briarwood` plays a later dungeon (after clearing the Warren as an Adventurer first), `NOGEAR=1`
  skips wearing found gear. The bot spends talent points top to bottom;
  `TESTTALENTS=1` gives it the full pool, `NOTALENTS=1` spends none. `SET="monsters.goblin.hp=12"` tries
  numbers without editing data. Re-run it after changing any numbers and
  say what moved.
- Playable copy: a claude.ai artifact (link in the chat history; republish
  with publish_files from the repo files after each round). Publish a copy
  stamped with `node tools/stamp.mjs <copy> <commit>`, never the bare files:
  the stamp puts ?v= on every import and fetch, so a browser can't mix a
  cached old module with new ones (one missing export left a black screen).

## Standing habits

- **Writing voice repo:** `sessorach/spark-of-divinity` (private). As we
  work, add what's learned about how the user writes, following its
  CLAUDE.md. This session is a contributor: write only in
  `contrib/gamerquest/` (corrections, observations, conventions,
  proposals) and `samples/`, pull before committing, commit as
  `gamerquest: what was added`. Don't copy anything from it into this public repo.

- **Save decisions as they're made.** The container is temporary and my
  context gets compacted. After each decision, update DESIGNER_NOTES and
  OPEN_QUESTIONS and commit. Before a long stretch of work or whenever
  the conversation is getting long, make sure everything important from
  the chat is in these notes; the chat itself won't survive.
- **One question at a time** when working out design. Give a
  recommendation and why; don't hand over a table of options to answer
  at once.
- **Check numbers before stating them.** Anything with odds, damage
  curves or drop rates gets computed or simulated, not eyeballed. Say
  which side and sign an adjustment goes on.
- **Data over prose.** Classes, abilities, talents, monsters, items live
  in data files the code reads. Never derive a game fact by scraping text.
- **Keep code as simple as it can be.** Shortest clear version. Comments
  explain why, not what.
- **No class named `item`:** `.ab.item` is the potion buttons on the bar.
  Gear cards use `.it`. A clash stretched the bar once.
- **Draw the map after the HUD in `draw()`.** The HUD wraps on narrow
  screens; measuring the canvas before that squashed the tiles on phones.
- **Watch the save size.** Every dungeon turn rewrites the whole save slot
  (measured 2026-12-07: about 13 KB, 0.12 ms, with 40 stash items).
  When something makes saves grow (stash hoarding, bigger maps, more run
  state), measure again. If a slot passes about 100 KB, or a save takes
  more than a couple of milliseconds, tell the user it's time for the
  split-save tidy-up in the ideas backlog. Browsers allow about 5 MB for
  all three slots together.
- **Check syntax as modules.** `node --check js/x.js` passes files that
  break in the browser (it doesn't parse them as ES modules). Use
  `node --input-type=module --check < js/x.js` for every file. Text edits
  are the usual cause: an apostrophe added inside a single-quoted string.
- **Look before committing UI.** Serve it locally, drive it with
  Playwright, screenshot desktop and phone sizes, and look at the
  screenshots.
- **Draft in chat, then commit.** Commit messages say why.
- **Voice:** plain, short, a little dry. Skip "genuinely", "real" as an
  intensifier, "notably", and stacked "X, not Y" clauses.
- **In-game text** (asked for 2026-12-07): less stilted, a little fun
  and casual. Class roles, place and dungeon blurbs, folk and quest
  lines get a dry turn from a specific detail (goblins after the
  flour, bandits collecting tolls). No puns, no exclamation points.
  Ability and help text stays plain instructions, with a wink once in
  a while ("It's a rock."). Draft from the voice repo's process.md.
- **Dialogue: pitch drafts.** The user likes reviewing a few very
  different drafts of lines to find where to settle, rather than one
  style everywhere. Offer new dialogue ideas freely. Quest offers run
  longer; townsfolk lines are a setup and a short punchline; repeated
  barks stay one short line. Name what a joke refers to.
- **Let rewards land.** The user wants payoffs to feel earned: rewards
  are handed in, one click each. Don't add shortcuts that batch them up
  or skip the moment (no "hand in everything", no auto-complete).
- **Time estimates are guesses;** give rough scope, not a confident
  number.
