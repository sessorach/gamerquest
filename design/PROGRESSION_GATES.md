# Progression gates (2026-12-13)

What stops a player from doing the next thing, where each gate sits, and where
they don't line up. Pulled from the data files on this date. A proposal to align
them is at the end.

## The kinds of gate

| Gate | What it is | Where it lives |
|---|---|---|
| **Power** | Character level, gear and build. The only thing that really stops you entering the next dungeon; the game only asks that you've cleared the one before. Back-farming is limited by kill XP falling off for monsters well below you. | `dungeons.json` (`levels`, `requires`), `tuning.json` (`xpGrowth`) |
| **Dungeon clear** | Opens the next dungeon, that dungeon's supply, field buildings that `require` it, and the townsfolk who `appear` after it. | `dungeons.json`, `buildings.json`, `town.json` folk |
| **Dungeon supply** | Each dungeon drops one supply (Scrap, Timber, Ore … Void Shards). Almost every unlock costs one or two. | `buildings.json` supplies, every `cost` |
| **Farm goods** | Planks, Ingots, Tools (and Flour, Bread, Preserves, Pies). Made in the fields. | `buildings.json` converts |
| **Quest** | Ten of the classes, and every capstone. Most class teachers only arrive once you've built their landmark. The other fourteen classes are bought at the Guild Hall: see [CLASS_UNLOCKS.md](CLASS_UNLOCKS.md). | `quests.json`, `town.json` folk `needs` |
| **Gold** | A side cost on most of Tobin's work, and the big late gadget prices. | every `cost` |
| **Space** | Field land. One parcel to start, three deeds to open the rest. | `town.json` deed1–3 |

## The spine as it is now

What each dungeon's supply pays for (the dearest supply in a cost decides its row).

| # | Dungeon | Class there | Auto and Idle | Cottage and gadgets | Town | Landmarks | New field buildings |
|---|---|---|---|---|---|---|---|
| 0 | Warren | Warrior | | | | | 10 |
| 1 | Briarwood | Mage | Auto, ability list, potion rules | clockwork rod | rod, tavern, hoe, **deed1** | barracks, library, library 2, forge | 15 |
| 2 | Greyvein | Priest | Idle, journal | order bell | reel, museum | chapel, chapel 2, grove | 12 (incl. Sawmill, Smelter) |
| 3 | Grove | Druid | Repeat, Auto conditions | stash chest, shelves, **gadget cabinet** | ledger, tackle, kitchen, **deed2** | grove 2, den, Guild Hall | 2 |
| 4 | Underways | Rogue | | rack, lens, pigeon post, valet, valet tags | lure, **deed3** | den 2 | 0 |
| 5 | Cinderdeep | Pyromancer | | stash 2, valet ledger, sorting hatch | enchanter | forge 2, chapterhouse | 0 |
| 6 | Bastion | Paladin | | rack 2, valet eye, finer hatch | keepnet | chapterhouse 2, graveyard | 0 |
| 7 | Fen | Necromancer | | stash 3, old gear hatch | | observatory, graveyard 2 | 1 (Compost) |
| 8 | Spire | Esotericist | | rack 3, dumbwaiter | gold hook | observatory 2, kennel | 1 (Greenhouse) |
| 9 | Frostfang | Ranger | | curio cart | | kennel 2 | 0 |
| 10 | Deepvault | | | route board | | Guild Hall 2 | 0 |
| 11 | Hollow Gate | (capstones) | | wager box | | **all 11 level-3 landmarks** | 0 |

The class pattern is already consistent from Grove on: you build a landmark with
the last dungeon's supply, a teacher turns up, and their quest sends you into the
next dungeon. Warrior, Mage and Priest come from quests alone.

## Where it doesn't line up

1. **The farm feeds nothing outside the farm.** Planks, Ingots and Tools are only
   spent on more farm buildings and two deeds. Flour, Bread, Preserves and Pies
   are only for meals and the bin. No class, gadget or landmark ever needs
   anything the farm makes, so the whole factory is optional. The Mill's own
   description says Tobin wants Flour for his bigger jobs; nothing does.
2. **The Grove is overloaded and everything after the Cinderdeep is thin.** The
   Grove pays for 12 things. The Underways to the Deepvault pay for 2–5 each,
   almost all cottage gadgets and landmark upgrades.
3. **The fields stop growing early.** No new field building from the Underways to
   the Hollow Gate except Compost and the Greenhouse. The factory is complete by
   Greyvein (plus the Toolworks).
4. **All the land is open by the Underways.** The deeds need Heartwood, Planks,
   Ingots, Tools and Contraband, so space stops being a gate for the last eight
   dungeons.
5. **The level-3 landmarks arrive in one lump.** All eleven cost Relics and Void
   Shards, so they all wait for the last dungeon.
6. **The power gate is invisible.** Nothing tells you a dungeon is beyond you
   except dying in it; the dungeon list shows its level band but nothing compares
   it to you.

## Proposal: one of each, every dungeon (built 2026-12-13)

Each dungeon opens one beat of each kind, so every clear changes something in
the dungeon, the cottage, the town and the fields:

| # | Dungeon | Class | Automation | Farm tier (new workshop and good) | Land |
|---|---|---|---|---|---|
| 0 | Warren | Warrior | | Dummies, Lanterns, Wells | start parcel |
| 1 | Briarwood | Mage | Auto | Plots, Mill (Flour) | |
| 2 | Greyvein | Priest | Idle | Sawmill, Smelter (Planks, Ingots) | |
| 3 | Grove | Druid | Repeat | Thresher, Hopper, Chutes, crates | deed 1 |
| 4 | Underways | Rogue | gadget cabinet | Toolworks (Tools) | |
| 5 | Cinderdeep | Pyromancer | valet, sorting hatch | Bakery, Preserver, Pie Oven (Bread, Pies) | deed 2 |
| 6 | Bastion | Paladin | finer hatch | **Fitter**: Steel + Ingots into Fittings | |
| 7 | Fen | Necromancer | old gear hatch | **Kiln**: Peat + Timber into Bricks | deed 3 |
| 8 | Spire | Esotericist | dumbwaiter | **Glassblower**: Stormglass + Herbs into Lenses | |
| 9 | Frostfang | Ranger | curio cart | **Icehouse**: Rime + Fish into Cold Stores | |
| 10 | Deepvault | | route board | **Restorer**: Relics + Tools into Restored Relics | |
| 11 | Hollow Gate | capstones | wager box | **Void Crucible**: Void Shards + Ingots into Void Ingots | |

And the farm becomes part of the spine: from the Grove on, Tobin's work asks for
one farm good next to the dungeon supply, the newest one the player can make.

- Grove-tier work wants Planks; Underways and Cinderdeep work wants Tools.
- Each late landmark (level 2) wants that dungeon's component: the Chapterhouse
  wants Fittings, the Graveyard Bricks, the Observatory Lenses, the Kennel Cold
  Stores.
- The level-3 landmarks stop sharing one cost. Each wants its own dungeon's supply
  plus a late component (Restored Relics or Void Ingots), so they spread over the
  last three dungeons instead of all waiting for the Gate.
- Meals stay optional: Flour, Bread, Preserves and Pies remain tavern and bin
  goods, so the food side of the farm is a reward, not a gate.

Smaller fixes alongside:
- Move a few Grove unlocks (ledger, shelves, tackle) to Greyvein or the Underways.
- Deeds at the Grove, Cinderdeep and Fen.
- The dungeon list says when a dungeon is above you ("You're 8 levels under
  this one").
- Re-run `tools/career.py` and the early simulator against the new costs.

## Built (2026-12-13)

The proposal above is in the game, with two changes from the draft:

- Meals do more than stay optional: six new meals use old dungeon supplies
  (Stone Soup takes Ore, Tinker's Breakfast Scrap, Charcoal Roast Timber,
  Heartwood-Smoked Trout Heartwood, Bog Bake Peat, Ember Pie Cinderstone), so early supplies keep a
  use once Tobin stops asking for them.
- The Toolworks moved to the Underways, and Threshers, Hoppers, Chutes and Big
  Chests to the Grove, so each farm tier lines up with the dungeon that opens it.

Simulated career (`tools/career.py`, median of 30 players) after the change:

| Beat | Hour | Level |
|---|---|---|
| Grove cleared | 2.0 | 31 |
| Deed 1 | 2.8 | 41 |
| Deed 2 | 4.9 | 51 |
| Bastion cleared | 6.3 | 57 |
| Deed 3 | 8.3 | 69 |
| Chapterhouse (Fittings) | 9.5 | 74 |
| Kennel (Cold Stores) | 12.9 | 82 |
| Deepvault cleared | 16.6 | 87 |
| Hollow Gate cleared | 19.1 | 95 |
| Level 100 | 20.9 | 100 |

The whole career went from 19.0 to about 21 hours, inside the 20–30 hour target.
The wager box first needed Void Ingots and only a quarter of players got it
before level 100. It now needs Restored Relics (designer decision), and lands
at about 17.8 hours, just after the Deepvault. Void Ingots are kept for the
level-3 class buildings.

## Roads to the late dungeons (2026-12-13)

From the Ashen Bastion on, a dungeon opens only when the one before is cleared
**and** Tobin has built the way in. Each road is a big job meant to take a stretch
of idling and a busy farm:

| Dungeon | Road | Cost |
|---|---|---|
| Ashen Bastion | Siege ladders | 300 Cinderstone, 36 Tools, 90 Planks, 16,000 gold |
| Sallow Fen | Causeway | 300 Steel, 36 Fittings, 120 Planks, 24,000 gold |
| Galecrown Spire | Stair irons | 400 Peat, 60 Bricks, 30 Fittings, 36,000 gold |
| Frostfang Pass | Sledge and furs | 400 Stormglass, 45 Lenses, 45 Bricks, 50,000 gold |
| The Deepvault | Vault lift | 450 Rime, 45 Cold Stores, 45 Fittings, 70,000 gold |
| The Hollow Gate | Gate wards | 400 Relics, 40 Restored Relics, 40 Lenses, 65,000 gold |

Career sim, a player who goes for each road first: Cinderdeep cleared at 3.7 h,
Bastion 5.2, Fen 8.3, Spire 11.6, Frostfang 14.7, Deepvault 19.7, Hollow Gate
25.5 h, level 100 at 25.5 h (was 20.7). A player who builds everything else
first lands the Gate at about 34 h. The catch: idling for the roads also earns
XP, so players arrive near the top of each late dungeon's level range.

### Hard switch (the war drum)

Tobin's war drum (120 Steel, 20 Fittings, 40 Planks, 15,000 gold; after the siege
ladders) puts a Hard switch on each dungeon past the Bastion in the dungeon list.
On Hard, monsters keep their level, XP and loot level, but get the Health, damage
and armor of monsters further up: every floor is at least as tough as a monster a
level above you (capped at 105). They carry 1.5x supplies
and 1.25x gold. (Designer decision: stats only, no higher levels or gear.) It's saved per dungeon, so
Repeat keeps it. Numbers are in `data/tuning.json` under `hard`.

Bot check on Idle (8 careers, Warrior/Mage/Priest with the default Auto list; deaths
per Idle run, normal vs Hard, and supplies per run):

| Dungeon | Just cleared | One dungeon later | Two later | Supplies, normal → Hard |
|---|---|---|---|---|
| Bastion | 12% → 79% | 0% → 62% | 0% → 4% | 21 → 28 |
| Fen | 4% → 37% | 0% → 4% | 4% → 0% | 22 → 32 |
| Spire | 4% → 34% | 0% → 8% | 0% → 4% | 18 → 22 |
| Frostfang | 30% → 50% | 0% → 25% | 0% → 34% | 24 → 32 |
| Deepvault | 25% → 33% | 0% → 42% | | 17 → 22 |
| Hollow Gate | 16% → 34% | | | 29 → 40 |

A first try at Hard shifted every floor up by the gap and climbed with depth; the
bot died on nearly every Hard run, so it was flattened to "a level above you".

Career sim with Hard (`tools/career.py hard=1`, Hard used on Idle whenever the bot's
death rates make it pay): 26.0 hours to the Hollow Gate and level 100, against 26.4
without. Hard was used on about 2 of 254 Idle runs: the dungeon you farm for the next
road is nearly always the newest one, where Hard on Idle is too deadly to pay. Hard
is a challenge mode, not a farming accelerator.

### Challenge modes and the Feats wing

Four switches per late dungeon, in the dungeon list (they stack):

| Mode | Unlocked by | What it does | Each trophy gives |
|---|---|---|---|
| Hard | war drum | Monsters as tough as one a level above you | +1% Health |
| Dry run | challenge board | No potions (scrolls are fine) | +0.5% crit |
| Lights out | challenge board | You see 3 tiles around you | +0.5% dodge |
| Swarm | challenge board | Twice the monster groups on every floor | +1% XP |

The challenge board costs 150 Steel, 30 Fittings and 20,000 gold, after the war
drum. Clearing a late dungeon with a mode on wins that boss's trophy for the mode
(for example the Ashen Marshal's dry medal): 4 modes x 6 dungeons = 24 trophies.
They go in the museum's Feats wing, which also pays +3% gold at half full and +3%
magic find and XP when full. Feats doesn't count toward the Curator's Monocle.
Everything is in `data/museum.json` under `challenges`.

**Road gold cut by a third (designer decision, 2026-12-14).** 16,000 / 24,000 /
36,000 / 50,000 / 70,000 / 65,000. Gold pressure stays on purpose. Career sim: a
player who builds each road first clears the Hollow Gate at 24.3 h (level 100 at
27.6 h); one who builds everything else first, at 31.5 h. A road-first player
still puts off most gadgets and level-2/3 class buildings until after the Gate.
