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
| Herb Garden | any | Warren | 5 Timber | a Health Potion every 4 trips |
| Well | any | Warren | 6 Scrap | +25% to each neighbouring garden and Herbalist |
| Lantern | any | Warren | 3 Scrap | +10% to every neighbour |
| Herbalist | 1 | Briarwood | 12 Timber, 6 Ore | a Mana Potion every 5 trips; +25% to neighbouring gardens |
| Watchtower | 1 | Briarwood | 14 Timber, 10 Scrap | a Repeat chain carries on past one fall |
| Training Yard | 1 | Greyvein | 20 Ore, 10 Timber | benched classes get 15% of the XP you earn; +25% next to the Training hall |
| Salvager | 1 | Greyvein | 20 Ore, 12 Scrap | on Idle, breaks gear up to a rarity you pick into supplies; noisy: -25% to gardens, -15% to the Yard |
| Counting House | 1 | Thornwick Grove | 20 Heartwood, 15 Ore | 2% interest a trip, up to 200 gold; +25% next to the Market |

A building's percentage scales its effect: a garden at 150% makes a potion
every 2.7 trips, the Yard at 125% shares 19%.

## Classes: one per dungeon, the rest from town

Designer: "Each dungeon should open up a new class, and other classes can
come from town upgrades. Permanent expenditures of resources at a training
building to unlock, once you meet some criteria, or just requiring enough
materials from a later dungeon."

**Dungeon classes.** Ten of the twelve dungeons already give one. The last
two would come from the class ideas in design/DUNGEON_DRAFTS.md:

| dungeon | class | why it fits |
|---|---|---|
| The Deepvault | Mimic (engine) | Its floors are built from every earlier dungeon's monsters, so there's every trick in the game to copy. |
| The Hollow Gate | Warlock (damage) | The Patron's pact, turned on the Patron. Doom is a fitting thing to learn at the end of the story. |

Neither is built yet.

**Town classes.** The other ideas are learned from teachers in town. Each
teacher lives in a building, wants something done first, and wants a
payment that's gone for good (taking the building down later doesn't undo
it). The payment leans on a dungeon past the one the building needs, so a
town class pulls you forward as well as back.

Built: the **Guild Hall** (needs Thornwick Grove; 30 Heartwood, 20 Ore,
10 Scrap) and its first teacher, Old Wenna, who teaches the **Apothecary**
once a Herbalist stands in town and you've drunk 30 potions, for 4,000 gold
and 25 Contraband (the Underways).

**Costs (designer direction).** Buildings cost supplies only, never gold.
Gold goes on potions, the smith's gambles and the town teachers, whose
fee is big on purpose: about ten clearing runs of the dungeon their
supplies come from. That makes gold something you farm now and then.
The Underways (piles x2.5) and the Deepvault (x2) are the rich dungeons,
and Gilded gear finds more. A clearing run paid, in the bot: Warren 65,
Briarwood 128, Greyvein 223, Grove 353, Underways 405, Cinderdeep 533,
Bastion 592, Fen 737, Spire 868, Frostfang 996, Deepvault 1137, Gate 1239
(before the gold rates).

Draft for the rest, each with the building that houses its teacher (some of
these have been dropped since, and a newer order is in
[CLASS_IDEAS.md](CLASS_IDEAS.md#where-they-might-unlock)):

| class | role | taught at | first | payment |
|---|---|---|---|---|
| Apothecary (built) | resilient | Guild Hall | a Herbalist; drink 30 potions | 4,000 gold, 65 Contraband |
| Publican (built) | resilient | Guild Hall | clear the Ashen Bastion; eat 12 meals | 15,000 gold, 120 Steel, 30 Honey |
| Cartographer (built) | engine | Guild Hall | clear Galecrown Spire; see nine tenths of 100 floors | 35,000 gold, 100 Stormglass, 12 Lenses |
| Goose Herder (built) | utility | Guild Hall | clear Frostfang Pass; be found by a goose | 45,000 gold, 100 Rime, 60 Bread |
| Mason (built) | resilient | Guild Hall | clear the Ashen Bastion; a Kiln | 20,000 gold, 80 Steel, 30 Bricks |
| Angler (built) | engine | Guild Hall | clear the Sallow Fen; catch 45 fish | 25,000 gold, 100 Peat, 60 Fish |
| Beekeeper (built) | resilient | Guild Hall | clear the Sallow Fen; a Beehive | 25,000 gold, 80 Peat, 40 Honey |
| Fieldhand (built) | utility | Guild Hall | clear Galecrown Spire; 150 harvests | 35,000 gold, 90 Stormglass, 60 Wheat |
| Clockmaker (built) | utility | Guild Hall | clear Galecrown Spire; own 5 of Tobin's gadgets | 40,000 gold, 110 Stormglass, 15 Fittings |
| Beastmaster (built) | utility | Guild Hall | clear Frostfang Pass; have 3 pets | 50,000 gold, 110 Rime, 60 Vegetables |
| Hexbow (built) | damage | Guild Hall | clear the Deepvault; be an Esotericist and a Ranger | 60,000 gold, 80 Relics, 15 Lenses |
| Bard (built) | utility | Guild Hall | clear the Deepvault; eat 35 meals | 66,000 gold, 70 Relics, 12 Pies |
| Gambler (built) | engine | Guild Hall | clear the Deepvault; buy 80 things off the smith | 77,777 gold, 60 Relics |
| Paymaster (built) | damage | Guild Hall | clear the Deepvault; a Mint | 120,000 gold, 90 Relics |
| Alchemist | engine | Alchemy Lab | salvage 40 items | 6,000 gold, 30 Cinderstone |
| Monk | engine | Dojo | win 25 fights without a potion on the floor | 6,000 gold, 30 Steel |
| Blademaster | damage | Dojo | a Monk in a slot at level 20 | 8,000 gold, 40 Steel |
| Lancer | damage | Dojo | clear the Ashen Bastion | 8,000 gold, 30 Steel, 20 Rime |
| Dancer | engine | Tavern | a Bard at level 20 | 6,000 gold, 30 Peat |
| Stormcaller | damage | Observatory | clear Galecrown Spire | 8,000 gold, 40 Stormglass |
| Oracle | healer | Observatory | read 20 Escape Scrolls | 8,000 gold, 25 Stormglass, 20 Relics |
| Hemomancer | healer | Shrine | 1,000 kills | 8,000 gold, 40 Peat |
| Spiritbinder | healer | Shrine | a summoner (Druid or Necromancer) at level 30 | 8,000 gold, 30 Peat, 20 Relics |
| Geomancer | utility | Quarry | 10 buildings standing | 9,000 gold, 50 Ore, 25 Cinderstone |

The "first" column mixes three kinds of condition on purpose: a deed
counted over your career (potions, kills, scrolls), something in town (a
building, a number of them), and another class's level, which chains
classes together. Numbers are guesses.

## Tobin and the unlock tree (built)

The town starts with the market (potions only), the Guard Captain and your
cottage. After the Warren, Tobin the carpenter moves in. His first two jobs
are supply runs (10 Scrap from the Warren for his workshop, 20 Timber from
the Briarwood for the job board), so the first dungeons get played a few
times over. His workshop then sells every convenience as a one-off upgrade
for supplies: Auto and each of its pieces, Idle, Repeat, the smith's forge,
saved builds, and the cottage's storage, sorting and gear sets. The full
table is in `DESIGNER_NOTES.md`.

## Town proper and the fields (built)

The map is in two parts.

- **The town proper** (the old Millbrook, west of the east road) has fixed
  lots, one for each class building. Lots start as faint outlines and
  can't be used for anything else, so you can never crowd out a class.
- **The fields** (east of the road) are where your own buildings go. Trees
  and a pond break the space up, so you plan around them. About 140 tiles.
- Buildings can be moved for free but never taken down. Anything left on
  a town-proper tile by an older save is moved out to the fields.

### Lots: build it, and the teacher moves in

Tobin builds these under "In town". Each one brings its class's
quest-giver to town and gives a small passive for as long as it stands.

| lot | cost | brings | passive |
|---|---|---|---|
| Forge | 10 Timber, 6 Scrap | Hooded Pyromancer (and lights the smith's gambling) | +10% Burning damage |
| Old oak | 15 Ore, 10 Timber | Grove Warden (Druid) | +2% dodge |
| Card den | 20 Heartwood | Wren (Rogue) | +10% gold found |
| Guild Hall | 30 Heartwood, 20 Ore, 10 Scrap | the guild's teachers (Apothecary) | +5% magic find |
| Chapterhouse | 25 Cinderstone | Brother Aldric (Paladin) | +2 armor |
| Observatory | 25 Steel | Orrin Gale (Esotericist) | +5% spell damage |
| Graveyard | 25 Peat | Ilse (Necromancer) | +5% XP |
| Kennel | 25 Stormglass | Brenna (Ranger) | +2% crit |

The Mage and Priest are untouched: they fill the first slots and come
from the early story. Older saves get any lot whose quest they'd already
started.

### Lot levels and capstone trials (built)

Every lot has two more levels, bought at Tobin's like the first.

| level | cost | effect |
|---|---|---|
| 2 | 80 of the class's own dungeon supply, 1,500 gold | the bonus doubles |
| 3 | 150 of it, 30 Relics, 30 Void Shards, 6,000 gold | the bonus triples; the teacher offers the capstone trial |

The capstone trial is a clear of the Hollow Gate as that class, with its
condition (no potions, a spell for the killing blow, above half Health, and so
on). Finishing it opens the class's tier 7, which still needs class level 100.
The Warrior, Mage and Priest got lots of their own: Barracks (+5 max Health),
Library (+5 max mana) and Chapel (+5% healing). The Apothecary's teacher, Old
Wenna, comes to the Guild Hall at its third level.

## Building ideas for review

Not built. Grouped by what they're for; each has a neighbour hook, since
that's where the puzzle is.

**Teachers' buildings** (one each, from the table above)
- **Tavern.** Bard and Dancer teachers. Its neighbours work 10% better (the
  workers drink there). Also where hirelings for the Expedition Board come
  from.
- **Dojo.** Monk, Blademaster and Lancer. Wants quiet: every neighbour
  that isn't a garden or a Well costs it 10%, and its teachers won't take
  you on below 100%.
- **Observatory.** Stormcaller, Oracle, Chronomancer. Lanterns next to it
  cost it 25% (light pollution). Shows the stairs on the first floor of
  every run once it's at 100%.
- **Kennel.** Beastmaster. Your summons start with 20% more Health. Loud:
  -15% to the Shrine and Dojo.
- **Alchemy Lab.** Alchemist. Next to the Herbalist, each makes things 25%
  faster. Next to anything else, a 1-in-20 chance each trip that it blows
  and stops for 3 trips.

**Makers**
- **Beehive** (any number). A Health Potion every 6 trips; +15% to
  neighbouring gardens. Two hives next to each other fight and both drop
  to 50%.
- **Mushroom Cellar** (any number). A Mana Potion every 6 trips. Likes the
  dark: +20% for each side with no Lantern, -50% next to one.
- **Scriptorium.** An Escape Scroll every 8 trips; +25% next to a Lantern.
- **Smokehouse.** Turns 2 Peat into rations: start runs with +10% max
  Health on the first floor.
- **Kiln.** Turns Cinderstone into Fire Pots, a new throwable that sets a
  3x3 Burning.
- **Windmill.** Doesn't make anything. Every maker in its row and column
  (not just touching) works 15% better. The first building with a reach
  longer than its neighbours.

**Run boosters**
- **Shrine.** Pick a blessing for the next run or Repeat chain: more XP,
  more supplies, or one fall forgiven. Hemomancer and Spiritbinder
  teachers.
- **Bathhouse.** Start every floor with Guard worth 5% of your max Health;
  +50% next to a Well.
- **Map Room.** The first floor of each dungeon starts mapped. At 150%+,
  every floor's stairs are marked.
- **Practice Dummies** (any number). Each gives benched classes 3% of your
  XP; +100% next to the Training Yard. Stacks with it.
- **Bounty Office.** One more job on the board at a time; +25% next to the
  Job board.
- **Trophy Hall.** Each boss you've killed leaves a trophy here for a small,
  permanent bonus of its own (the Hollow Abbot's: +2% healing). Full means
  more lots in town.

**Idle workshops**
- **Quartermaster.** Between Repeat runs, buys potions with your gold to
  top up your carry. Its neighbour the Market makes them 10% cheaper.
- **Expedition Board.** Sends hirelings to a cleared dungeon; they bring
  its supplies back a few trips later. Needs a Tavern somewhere in town.
- **Bell Tower.** Stops a Repeat chain on its own when something you care
  about happens: a legendary drops, the bag's full, a level's gained. You
  pick which.
- **Ledger Office.** Sells plain gear at the end of each Idle run, and
  keeps a per-chain summary.
- **Armory.** Named gear sets, swapped between Repeat runs by dungeon.

**Town shape**
- **Clearing land.** The forest round Millbrook can be cut back a tile at
  a time, for a little Timber and more room. The town grows outward as you
  do.
- **Houses and workers.** Each house brings two workers; every building
  past the first few needs one. Houses next to a Well or Bathhouse bring
  three. This is the "update your plan over time" pressure: more
  buildings means more houses means less room.
- **Roads.** Pavement you lay between buildings. Buildings joined by a
  road count as neighbours however far apart they are, so the town can
  spread out without losing its bonuses.
- **Statue** (one, gets bigger). Everything within 2 tiles works 5% better,
  10% at its second size. The first area bonus.
- **Graveyard.** The Necromancer starts each floor with a Skeleton. -10%
  to everything next to it except the Shrine, which gets +25%.

## Still to come

- **The other teachers and their buildings** (table above).
- **More of each kind:** the Shrine (a blessing per chain), Armory (stash
  and gear sets), Kennel (summons), Quartermaster (tops up potions between
  Repeat runs), Expedition board (hirelings).
- **Building levels**, capped by your furthest clear, each wanting a later
  dungeon's supply.
- **Town level** shown with the town's name.
- **Real-time and offline production.** Back burner.
- **Prestige.** Parked.
