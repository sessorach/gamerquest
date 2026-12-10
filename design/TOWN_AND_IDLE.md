# Town building and the idle loop (draft, 2026-12-10)

Designer: "I'd like to start considering the main gameplay loop as having
the game idle dungeons to get levels and supplies to update the town and do
a base building mini game of sorts, maybe to unlock some of the idling
features, splash some idle game design in there too."

Nothing here is built. Numbers are first guesses.

## The loop

1. **Push.** A new dungeon is played by hand, a couple of stabs. It's above
   your level, and Idle dies there most of the time.
2. **Farm.** Once it's cleared, Idle with Repeat runs it for XP, gold and
   supplies. At its own level that's a gamble: a death ends the chain and
   loses the run's finds. Five levels past its top, it's safe.
3. **Build.** Back in town, supplies and gold go into buildings. Buildings
   make runs better, make Idle smarter, or make things on their own.
4. **Tune.** Talents, gear, the bar and Auto's list get updated for the
   next push.

The level gap already does the work of an idle game's zones. Old dungeons
are safe and cheap to idle; the newest one pays the most and is the most
likely to end a chain.

## Supplies

Each dungeon drops one supply of its own, from kills, chests and the boss.
A building's levels each want a particular one, so idling an old, safe
dungeon is worth doing for what only it drops.

| dungeon | supply |
|---|---|
| Goblin Warren | Scrap |
| Briarwood | Timber |
| Greyvein Mine | Ore |
| Thornwick Grove | Heartwood |
| The Underways | Contraband |
| Cinderdeep | Cinderstone |
| Ashen Bastion | Steel |
| Sallow Fen | Peat |
| Galecrown Spire | Stormglass |
| Frostfang Pass | Rime |
| The Deepvault | Relics |
| The Hollow Gate | Void Shards |

Supplies go home with you like gold: a death loses that run's. The
Salvager (below) also breaks gear you don't want into the supply of the
dungeon it came from.

## Buildings

Millbrook gets empty lots along its path. Each building is put up once,
then levelled. Costs grow by about 1.6 times a level, in gold and in the
supplies of later and later dungeons. A building's level is capped by your
furthest clear, so the town can't outrun your adventuring.

Three kinds:

**Makers** produce over real time, into a store that fills up. Collect by
walking in. A full store stops producing, which is the reason to check in.
- **Herbalist.** Brews Health and mana potions. Levels: faster brewing, a
  bigger store, Escape Scrolls at level 5.
- **Lumber yard and quarry.** Slowly make the first three supplies
  (Scrap, Timber, Ore), so the early buildings never stall.
- **Counting house.** Interest on banked gold, a small share per hour, up
  to a cap that grows with its level. A gold sink that pays back.

**Run boosters** change every run.
- **Training yard.** Benched classes earn a share of the XP your active
  classes earn (10% a level). Makes swapping builds cheap.
- **Shrine.** A blessing for the next run or Repeat chain: more XP, more
  supplies, or one fall forgiven (you wake at the floor's start with half
  Health instead of ending the run). Picked from a short list that grows
  with its level.
- **Armory.** More slots in the cottage stash, and lets you save named
  gear sets.
- **Kennel.** Druid and Ranger summons start with more Health.

**Idle workshops** unlock idle features. Repeat and Auto's conditions stay
free; these add to them.
- **Watchtower.** Repeat chains can carry on past a death once per chain
  at level 1 (twice at 3, three times at 5), losing that run's finds.
- **Salvager.** On Idle, gear under a rarity you pick is broken into
  supplies instead of carried home.
- **Quartermaster.** Between Repeat runs, buys potions with your gold to
  keep your carry topped up.
- **Expedition board.** Send a hireling to a cleared dungeon while you're
  away, even with the game closed. They come back after a set time with
  that dungeon's supplies and some gold (no XP, no gear). One hireling at
  level 1, more with levels; longer trips pay more.

## The mini game

Lots sit along the town path, and where a building goes matters a little:
- **Neighbours.** Some pairs help each other, like the Herbalist next to a
  garden or the Kennel next to the Training yard: +10% to both.
- **Decorations.** Gardens, lamps and banners on the small lots, bought
  with gold. Each adds a little to a neighbour and makes the town look
  lived in.
- **Town level.** The sum of all building levels. It's shown with the
  town's name and unlocks more lots.

Moving a building is free, so it's a puzzle you come back to.

## Idle-game touches

- **Numbers going up:** town level, building levels, a supplies bar with
  the totals.
- **Check-in rhythm:** stores fill in about the time a Repeat chain takes,
  so coming back means collecting, building and tuning.
- **A run summary per chain:** runs, XP, gold, supplies, levels gained,
  and what ended it.
- **Later:** a prestige layer, for example re-founding the town for a
  permanent bonus. Parked until the rest exists.

## What it needs built

1. Supplies: drops, a counter in the save, totals in the run summary.
2. The town lots, building data (`data/buildings.json`), a build/upgrade
   page, and building sprites.
3. Real-time production with a capped store, worked out on load from the
   time saved (so it also runs while the game is closed).
4. Each building's effect, one at a time.
5. Bot support: idle chains that collect supplies, to tune costs so a
   building level takes a sensible number of chains.

Suggested first slice: supplies, the Herbalist, the Training yard and the
Watchtower, with a plain list of buildings before the lots and the map
come in.
