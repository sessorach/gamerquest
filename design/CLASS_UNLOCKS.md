# When each class opens

*Penciled in on 24 December 2026, and live in the game. The numbers in data/buildings.json
(`townClasses`) and data/quests.json are the ones that count; this is the reasoning.*

Designer: "Ensure a steady unlock of our first 8 classes, 2 in each role, then they can
just be thrown around as you see fit; try to mix up the types of classes, but otherwise
once it hits "mid game" I'm assuming they'll just unlock ones that seem fun to the
player in question."

## The first eight

Two of each kind, before you're through the Ashen Bastion. Hours are from the career
simulator (`tools/career.py`), for somebody who chases automation first.

| | Class | Kind | Where it comes from | About when |
|---|---|---|---|---|
| 1 | Warrior | engine | Clear the Goblin Warren | 0.1 h |
| 2 | Mage | damage | The Scholar's notebook, in the Briarwood | 0.6 h |
| 3 | Priest | resilient | The Pilgrim's shrine, in Greyvein | 0.9 h |
| 4 | Druid | utility | Beat the Heartrot, in Thornwick Grove | 1.7 h |
| 5 | Rogue | engine | Beat Wren's crew, in the Underways | 2.6 h |
| 6 | Apothecary | resilient | Guild Hall: a Herbalist, and 30 potions drunk. Contraband and 4,000 gold | 3 to 4 h |
| 7 | Pyromancer | damage | Beat the Forgemaster, in Cinderdeep | 3.7 h |
| 8 | Fieldhand | utility | Guild Hall: 25 harvests. Cinderstone, Wheat and 7,000 gold | 4 h |

## The middle and the end

One dungeon class at a time, with the Guild Hall filling the gaps. Every stretch
between two dungeons has a mix of kinds in it, so there's something to pick between.

| After | Class | Kind | What the teacher wants to see | Payment |
|---|---|---|---|---|
| Ashen Bastion | Paladin | resilient | the Ashen Marshal beaten | |
| | Angler | engine | 30 fish caught (**fishing**) | 10,000 gold, 70 Steel, 40 Fish |
| | Beastmaster | utility | 2 pets (**the pet house**) | 12,000 gold, 80 Steel, 30 Vegetables |
| Sallow Fen | Necromancer | damage | the Lantern-keeper's pack beaten | |
| | Mason | resilient | a Kiln (**the workshops**) | 14,000 gold, 90 Peat, 30 Bricks |
| Galecrown Spire | Esotericist | engine | a clear without repeating yourself | |
| | Publican | resilient | 12 meals eaten (**the tavern**) | 16,000 gold, 70 Stormglass, 30 Honey |
| | Clockmaker | utility | 4 of Tobin's gadgets (**the Switchboard**) | 18,000 gold, 80 Stormglass, 15 Fittings |
| Frostfang Pass | Ranger | damage | Palefang's pack beaten | |
| | Cartographer | engine | 100 floors nearly all seen (counts on Idle) | 22,000 gold, 80 Rime, 12 Lenses |
| | Goose Herder | utility | be found by a goose (**the notice board**) | 24,000 gold, 90 Rime, 40 Bread |
| The Deepvault | Beekeeper | resilient | a Beehive (**the fields**) | 28,000 gold, 50 Relics, 50 Honey |
| | Bard | utility | 5 different fights won at **the Showground** | 30,000 gold, 60 Relics, 12 Pies |
| | Hexbow | damage | an Esotericist and a Ranger | 36,000 gold, 70 Relics, 15 Lenses |
| | Gambler | engine | 80 things bought off **the smith** | 77,777 gold, 50 Relics |
| | Paymaster | damage | a Mint | 120,000 gold, 80 Relics |

## Why it's laid out like this

- **A town class is the prize for trying a part of town.** In Biscuit's long games he
  went the whole way to the Hollow Gate without a Guild Hall, with 30 harvests, one pet and no
  gadgets. So each teacher points at one system, and the deed is small: enough to try
  the thing, not enough to be a chore. 150 harvests would've been five of his games.
- **The deeds count on Idle,** apart from the Bard's. The Showground's played by hand, and
  one class for people who like that seemed fair.
- **A fee's worth of gold is about six clears** of the dungeon you've just beaten, against
  fourteen or so for the next road. Biscuit had 38,000 to 70,000 sitting there late on.
  The Gambler and the Paymaster are priced for a laugh, and for people still playing
  after the Gate.
- **The supplies are the ones you've just started finding,** so a class is two to four clears'
  worth of its dungeon's supply and some of the farm's.
- **The Deepvault stretch gets five.** Saving for the Gate wards is the longest wait in the
  game. "That is exactly where I want a new toy."

## What it does to the pace

From `tools/career.py classes=N`, 40 simulated players:

| | Bastion | Fen | Spire | Frostfang | Deepvault | Gate |
|---|---|---|---|---|---|---|
| No Guild Hall classes | 5.2 h | 9.4 h | 12.4 h | 15.6 h | 19.4 h | 24.5 h |
| Each road first, classes when there's change | 5.1 h | 9.7 h | 13.8 h | 17.3 h | 22.1 h | 27.2 h |
| Every class before the next road | 5.7 h | 10.8 h | 14.5 h | 18.5 h | 23.0 h | 40.9 h |

Buying all fourteen before the Gate is fifteen hours more, and the last two are most of
that. Nobody has to. A new class turns up every hour and a half or so from the Bastion on
if you buy them as they come.

The next dozen ([CLASS_IDEAS.md](CLASS_IDEAS.md)) would go after the Gate and down the Delve,
where there's nothing new to unlock yet.
