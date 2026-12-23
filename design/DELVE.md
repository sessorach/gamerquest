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
- **The ladder:** Tobin takes it down to a landing you've reached, for supplies and gold. Then you can start from the floor under it, or any landing
  above. The first stretch goes down to floor 30 in one, because nobody wanted to pay to skip floors 1 to 10, and it's ten at a time after that. It costs
  a bit of each dungeon's supply in turn, and past the end of the list it's Voidshards and more gold each time.
- **A prize for getting there:** the first time you reach a landing, from floor 30 on, there's a rare by the stairs. From floor 100 it's a unique, and
  bosses that deep always drop a rare. Nothing else in the game drops above level 100.
- **How deep:** there's a list at the well with the deepest floor each set of classes has got to, the level you were, where you started, and what got you, and the floor
  they usually get to. The same build swings by about five floors from one trip to the next, depending on what it draws.
- **Idle and Repeat work.** Repeat carries on after a fall, because that's how a trip ends. "Save for the boss" counts every boss floor.
- **Nothing in town's business happens down there:** no jobs, found quests, class quests or challenges, even against the same boss.

## What it pays

Designer, 2026-12-23: "about 2/3 xp/gold/loot compared to a dungeon of the same level, including what you'd get from quests, but with no materials."

- `node tools/delve.mjs pay` plays the same levels in a dungeon and in the Delve and compares a thousand turns of each, with the dungeon's found
  job, hunt and clear handed in. `pay` in the data file is set from that, by depth.
- Everything stops going up five levels past your own ('over'), until you're level 100. Without that, a level 40 build that got lucky down to floor 60
  was the best XP in the game. Gear matters more: with pieces 15 levels over what they should have, builds the Ashen Bastion stops half the time or more
  mostly walked through it (tools/walls.mjs).
- XP stops at floor 100 for good, where there's no dungeon to compare to. Gold and gear carry on.
- No supplies or ingredients, so it's never how you pay for the next road. It's a place to spend them.

## How hard it is

- From floor 30 the monsters get more Health and damage than their level gives them: 20% by floor 50, about a third by 72. That's a bit over a real dungeon,
  because some of the floors you draw are easy ones. A build in decent gear falls about five to ten floors past its own level.
- Armor plate stops 60% of what it does in the dungeon it's from ('plate'). In the Bastion you know it's coming and bring spells. Down here you can't, and Fallen
  Knights were 11 of Biscuit's 13 falls on one save.
- Past 100, Health goes up 1.2% and damage 1.6% a floor on top of the level, compounding, so everything stops somewhere.
- `node tools/delve.mjs` has the ten builds from `tools/walls.mjs` go down on Idle and says where they fell. The results are in BALANCE_BASELINE.md.

## Not built

- Anything that changes the rules as you go down (a floor with a twist, a choice of two stairs). The mix of dungeons does that job for now.
- Something for your name: a title, or museum pieces for floors 50, 100 and 150. Biscuit asked for a title.
- Something for bringing a new set of classes down.
- Your best floor against anybody else's. There's no server.
