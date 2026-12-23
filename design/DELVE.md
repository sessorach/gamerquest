# The Delve: the old well, with no bottom

The endless one the designer has wanted since 2026-12-09 ("no set ending"), for trying builds against. Asked for on 2026-12-23: reuse the
dungeons' own floors in a random order, scale them up a level at a time, let it be idled, and let you pay for a ladder so you don't start
from the top every time. Rules in `js/delve.js`, its page in `js/delveui.js`, numbers in `data/delve.json`.

## How it works

- **Where:** the old well by the pond. Its bottom drops out once you've cleared the Underways.
- **Floors:** floor 1 is level 1, and so on down. The first is always the Goblin Warren. After that it's a random floor from any dungeon you've
  opened, never the same dungeon twice running, with that dungeon's map, monsters and habits (Frostfang's packs, the Deepvault's few big ones).
- **Every tenth floor has a boss**, one you've already beaten in its own dungeon. Past it there's a landing.
- **The bucket:** at a landing, all the gold and gear you've found goes up to town. A fall costs you what you've found since the last one, and
  the usual keepsakes come out of that: your best find and half the gold. You can also go home from a landing.
- **The ladder:** Tobin takes it down to a landing you've reached, ten floors at a time, for supplies and gold. Then you can start from the floor
  under it, or any landing above. It costs a bit of each dungeon's supply in turn, and from floor 120 it's Voidshards and more gold each time.
- **How deep:** there's a list at the well with the deepest floor each set of classes has got to, the level you were, and where you started.
- **Idle and Repeat work.** Repeat carries on after a fall, because that's how a trip ends. "Save for the boss" counts every boss floor.
- **Nothing in town's business happens down there:** no jobs, found quests, class quests or challenges, even against the same boss.

## What it pays

Designer, 2026-12-23: "about 2/3 xp/gold/loot compared to a dungeon of the same level, including what you'd get from quests, but with no materials."

- `node tools/delve.mjs pay` plays the same levels in a dungeon and in the Delve and compares a thousand turns of each, with the dungeon's found
  job, hunt and clear handed in. `pay` in the data file is set from that, by depth.
- XP stops going up five levels past your own ('over'). Without it, a level 40 build that got lucky down to floor 60 was the best XP in the game.
- XP also stops at floor 100, where there's no dungeon to compare to. Gear doesn't. It's the only place that drops anything over level 100.
- No supplies or ingredients, so it's never how you pay for the next road. It's a place to spend them.

## How hard it is

- Each floor is as tough as a late dungeon of that level: the same Health and damage as the Fen at 72, the Vault at 90 and the Gate at 100.
- Past 100, Health goes up 1.2% and damage 1.6% a floor on top of the level, compounding, so everything stops somewhere.
- `node tools/delve.mjs` has the ten builds from `tools/walls.mjs` go down on Idle and says where they fell. The results are in BALANCE_BASELINE.md.

## Not built

- Anything that changes the rules as you go down (a floor with a twist, a choice of two stairs). The mix of dungeons does that job for now.
- A prize for depth itself, apart from the gear. Museum pieces for floors 50, 100 and 150 would fit.
- Your best floor against anybody else's. There's no server.
