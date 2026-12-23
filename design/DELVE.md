# The Delve: the old well, with no bottom

The endless one the designer has wanted since 2026-12-09 ("no set ending"), for trying builds against. Asked for on 2026-12-23: reuse the
dungeons' own floors in a random order, scale them up as you go, let it be idled, and let you pay for a ladder so you don't start
from the top every time. Then, once it was in: make it "an epic slog", with more bosses, bigger floors and a longer way between levels, where
what you get for it is gear from as deep as you can push. Rules in `js/delve.js`, its page in `js/delveui.js`, numbers in `data/delve.json`.

## How it works

- **Where:** the old well by the pond. Its bottom drops out once you've cleared the Underways.
- **Floors:** it gets a level harder every two floors, so floor 61 is level 31. The first is always the Goblin Warren. After that it's a random floor
  from any dungeon you've opened, never the same dungeon twice running, with that dungeon's map, monsters and habits (Frostfang's packs, the Deepvault's few big ones).
- **They're big:** a quarter wider and a quarter taller than the dungeon's own, with 40% more monsters, gold and gear in them. That's about 260 turns a floor on Idle
  and 520 a level. It used to be 175 a level.
- **Every fifth floor has a boss**, one you've already beaten in its own dungeon. The stairs are behind it. It has half as much Health again as it would at that level and hits a tenth harder
  ('boss'), because Biscuit went past dozens and never noticed one. The end card names each one you beat and says how much Health you had left. About half of all trips end on a boss floor.
- **Every tenth floor there's a landing** past the boss. Halfway bosses don't have one, so a fall still costs something.
- **The bucket:** at a landing, all the gold and gear you've found goes up to town. A fall costs you what you've found since the last one, and
  the usual keepsakes come out of that: your best find and half the gold. You can also go home from a landing.
- **The ladder:** Tobin takes it down past the landings you've reached, for supplies and gold. Then you can start from the bottom of any stretch. The first one
  goes down to floor 60 in one, because nobody wanted to pay to skip levels 1 to 5, and it's twenty floors at a time after that. It costs a bit of each
  dungeon's supply in turn, and past the end of the list it's Voidshards and more gold each time.
- **A prize for getting there:** the first time you reach a landing, from floor 60 on, there's a rare by the stairs. Every fifty floors it's a unique. From
  level 100 (floor 200) bosses always drop a rare. Nothing else in the game drops above level 100.
- **Any boss can drop its own unique,** at whatever level you met it. It's the only place to get the Chief's Cleaver at level 90. It's an 8% chance, which with
  the elites comes to about as many uniques for the time as a dungeon.
- **How deep:** there's a list at the well with the deepest floor each set of classes has got to and its level, the level you were, where you started, what got you, and
  the floor they usually get to. The same build swings by about five levels from one trip to the next, depending on what it draws.
- **Idle and Repeat work.** Repeat carries on after a fall, because that's how a trip ends. "Save for the boss" counts every boss floor.
- **Idle can give it back to you:** ten floors short of the deepest you've been, or on the stairs at every landing ("Down the well" in the Menu). Biscuit played one by hand and it was a hundred floors at
  full Health, then "properly tense" at the bottom, so now Idle can do the hundred.
- **The ladder gets a mention** at the well and on the end card once you've been past where it could go next. Biscuit walked fifty floors he could have paid to skip, on two saves, because he'd never looked at that tab.
- **Nothing in town's business happens down there:** no jobs, found quests, class quests or challenges, even against the same boss.

## What it pays

Designer, 2026-12-23: "about 2/3 xp/gold/loot compared to a dungeon of the same level, including what you'd get from quests, but with no materials."

- `node tools/delve.mjs pay` plays the same levels in a dungeon and in the Delve, at the dungeon's top level, and compares a thousand turns of each, with the dungeon's found
  job, hunt and clear handed in. `pay` in the data file is set from that, by depth.
- **Gear is what you go for.** It keeps going up until it's ten levels over yours. The first version stopped at five, which made pushing on pointless just
  when it got interesting. It does still stop: with pieces 15 levels over what they should have, builds the Ashen Bastion stops half the time or more mostly
  walked through it (tools/walls.mjs). At level 100 there's nothing left to skip, so it keeps up with the floor.
- XP and gold stop going up at the level you were when you climbed down. At five levels past yours, and going by your level as you gained them, one trip at 45 was worth eleven
  levels, and the Delve paid about a third more XP than the best dungeon you could idle. Biscuit gained 27 levels in 11 trips. Now it's about three quarters of that dungeon on average, and level with it at worst.
- XP stops at level 100 for good, where there's no dungeon to compare to. Gold carries on.
- No supplies or ingredients, so it's never how you pay for the next road. It's a place to spend them.

## How hard it is

- From level 30 the monsters get more Health and damage than their level gives them: 20% by level 50, about a third by 72. That's a bit over a real dungeon,
  because some of the floors you draw are easy ones. A build in decent gear falls ten or so levels past its own at 50,
  about three past at 75, and right around level 100 when it's 100. It's further below than it sounds: a trip's about 10,000 turns, 12 minutes on Idle.
- Armor plate stops 60% of what it does in the dungeon it's from ('plate'). In the Bastion you know it's coming and bring spells. Down here you can't, and Fallen
  Knights were 11 of Biscuit's 13 falls on one save.
- Past 100, Health goes up 1.2% and damage 1.6% a level on top of what the level adds, compounding, so everything stops somewhere.
- `node tools/delve.mjs` has the ten builds from `tools/walls.mjs` go down on Idle and says where they fell. The results are in BALANCE_BASELINE.md.

## Saves from before (2026-12-23)

Every floor was a level for the first day it was out. Those saves have their depths doubled when they load (`delve.v`), so you've been to the same level you had, the ladder
goes to the same level, and a run you were in the middle of picks up at the same one.

## Not built

- Anything that changes the rules as you go down (a floor with a twist, a choice of two stairs). The mix of dungeons does that job for now.
- Something for your name: a title, or museum pieces for levels 50, 100 and 150. Biscuit asked for a title.
- Something for bringing a new set of classes down.
- Your best floor against anybody else's. There's no server.
