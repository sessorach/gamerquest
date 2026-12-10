# Town building and the idle loop

Designer: "I'd like to start considering the main gameplay loop as having
the game idle dungeons to get levels and supplies to update the town and do
a base building mini game of sorts, maybe to unlock some of the idling
features, splash some idle game design in there too."

Second designer note: "Let's put the idea to have it produce while closed
on the back burner for now, until we have a feel for the gameplay loop. For
base building I like the idea that you actually place buildings in town,
and maybe there's some strategy to what buffs each other when placed
adjacent. With some ability to move and deconstruct buildings so you can't
make permanent mistakes. Some buildings you can have multiples of, but you
have to update your plan over time, some unlock new features and classes,
etc"

A first slice is built (below). Numbers are first guesses.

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

## Supplies (built)

Each dungeon drops one supply of its own (`data/buildings.json`,
`supplies`): a 20% chance per kill, 3 from an elite, 4 from the boss.
Summoned monsters drop none. They go home with you like gold: a fall loses
that run's. The cottage shows what you've banked.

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

Bot check (Warrior/Mage/Priest, 20 runs each, cleared or not): about 1.9
supplies a run in the Warren, 2.3 in the Briarwood, 2.5 in Greyvein. A run
that kills the boss brings home about 5. A building costs one to four
runs' worth, so a dungeon's 6-8 runs pay for two or three buildings.

## Placing buildings (built)

Build mode opens from the Build button in town (key B) once the Warren is
cleared. Buildings stand on open grass, one tile each, anywhere in
Millbrook. The ghost shows where it would go, what it would get from its
neighbours and what it would give them; a second click (or Enter) places it.

- **Rules.** Not on the path, trees, water or fences, not on the tile you
  come home to, and never walling off the gate, a place, a townsperson or
  another building (the town checks every one can still be reached).
- **Nothing is permanent.** Moving a building is free. Taking one down
  gives back everything it cost. A moved building starts fresh on its
  counter.
- **Neighbours.** The eight tiles around a building count. Helpers add to
  what their neighbours do; some buildings get a bonus next to a fixed
  place (the Training Yard by the Training hall, the Counting House by the
  Market). A noisy building takes away instead. A building works at 100%
  plus all of that, never below zero.
- **Multiples.** Gardens, Wells and Lanterns have no limit. Everything else
  is one of a kind. The puzzle is fitting more gardens around fewer
  Wells, and the Herbalist, without the Salvager next door.
- **Unlocks.** A building's on the list once you've cleared the dungeon it
  needs.

## The town's clock (built)

The town ticks once per trip home, whatever ended the run: a clear, an
Escape Scroll or a fall. There's no real-time or offline production;
that's on the back burner until the loop has been played. A Repeat chain
ticks the town every run, so idling is what grows it.

## The first buildings (built)

| building | max | needs | cost | does |
|---|---|---|---|---|
| Herb Garden | any | Warren | 30 gold, 3 Timber | a Health Potion every 4 trips |
| Well | any | Warren | 20 gold, 4 Scrap | +25% to each neighbouring garden and Herbalist |
| Lantern | any | Warren | 15 gold, 2 Scrap | +10% to every neighbour |
| Herbalist | 1 | Briarwood | 120 gold, 6 Timber, 4 Ore | a Mana Potion every 5 trips; +25% to neighbouring gardens |
| Watchtower | 1 | Briarwood | 100 gold, 8 Timber, 6 Scrap | a Repeat chain carries on past one fall |
| Training Yard | 1 | Greyvein | 150 gold, 8 Ore, 4 Timber | benched classes get 15% of the XP you earn; +25% next to the Training hall |
| Salvager | 1 | Greyvein | 150 gold, 10 Ore, 6 Scrap | on Idle, breaks gear up to a rarity you pick into supplies; noisy: -25% to gardens, -15% to the Yard |
| Counting House | 1 | Thornwick Grove | 250 gold, 6 Heartwood, 6 Ore | 2% interest a trip, up to 60 gold; +25% next to the Market |

A building's percentage scales its effect: a garden at 150% makes a potion
every 2.7 trips, the Yard at 125% shares 19%.

## Still to come

- **Buildings that unlock classes.** The designer wants some. The first
  candidate: a building whose upkeep stands in for one of the
  "elite pack" unlocks, or a hall a trainer moves into. Not decided.
- **More of each kind:** the Shrine (a blessing per chain), Armory (stash
  and gear sets), Kennel (summons), Quartermaster (tops up potions between
  Repeat runs), Expedition board (hirelings).
- **Building levels**, capped by your furthest clear, each wanting a later
  dungeon's supply.
- **Town level** shown with the town's name.
- **Real-time and offline production.** Back burner.
- **Prestige.** Parked.
