# Dungeon drafts (penciled in 2026-12-09)

Drafts of the nine dungeons after Greyvein Mine, for the designer to pick
over. Since 2026-12-09 each one has a rough playable version in the data
(map, monsters, boss, bounties, elites) using only the monster tricks we
already have. The new tech listed for each is not built yet. Names, monsters and bosses are first ideas;
the level ranges and the class per dungeon follow what's already decided
in DESIGNER_NOTES ("Max level 40", "Unlock order and early pacing").

## The shape of it

- **Twelve dungeons, max level 40.** The three built ones cover levels
  1-11. The other nine split levels 11-40, each overlapping the next by a
  level or so.
- **They get longer as you go:** 6 floors at first, up to 10 at the end.
  The last two are long enough that you're not expected to clear them in
  one go (see "New tech" below).
- **A class in most dungeons.** Seven classes are left to unlock (the
  Druid, Rogue, Ranger, Necromancer, Esotericist and Paladin, plus a
  proper home for the Pyromancer). Dungeons 4 to 10 take one each.
  Dungeons 11 and 12 give quest abilities and uniques instead, and the
  arena stays free for a class later if we want one.
- **One new thing per dungeon:** a map style, a hazard or a monster trick,
  so each one plays a bit differently, not just with bigger numbers.

| # | Dungeon | Levels | Floors | Map | Unlocks |
|---|---|---|---|---|---|
| 1 | Goblin Warren (built) | 1-3 | 3 | rooms | Warrior |
| 2 | Briarwood (built) | 3-7 | 4 | forest | Mage |
| 3 | Greyvein Mine (built) | 7-11 | 5 | rooms, then crypt | Priest (Pyromancer for now) |
| 4 | Thornwick Grove | 11-15 | 6 | forest, overgrown | Druid |
| 5 | The Underways | 14-18 | 6 | rooms with water channels | Rogue |
| 6 | Cinderdeep | 17-22 | 7 | rooms with fire vents | Pyromancer (moved here) |
| 7 | The Ashen Bastion | 21-25 | 7 | fortress halls and courtyards | Paladin |
| 8 | Sallow Fen | 24-29 | 8 | swamp (forest with deep water) | Necromancer |
| 9 | Galecrown Spire | 28-32 | 8 | a tower, climbing up | Esotericist (third engine) |
| 10 | Frostfang Pass | 31-35 | 9 | open caves, ice | Ranger |
| 11 | The Deepvault | 34-38 | 10 | vaults, every floor different | quest abilities, uniques |
| 12 | The Hollow Gate | 37-40 | 10 | the other side | the story's big moment, a unique per class |

## Classes in the plan

What each class is for, as it stands (2026-12-09):
- **Engines** (they generate their own mana): the Warrior is the first,
  from being hit. The Rogue is the second, from kills, but a narrow kind
  of kill (see below). Class #9, after the Necromancer, is the third: the
  Esotericist, who gets mana from not repeating itself (picked 2026-12-09).
  The Mage is not an engine (it lost its mana-back passive 2026-12-09).
- **The Rogue, as an engine (designer, 2026-12-09):** the one you pair
  with a Mage, so a Mage/Rogue build keeps its mana up by killing things.
  No survivability tools at all. Not "mana per kill" stapled to a class:
  the kill has to be a particular kind, for example an enemy next to you.
  To be worked out after the Druid.
- **Unlocks (designer, 2026-12-09):** about half the classes unlock by
  clearing a new dungeon, and the other half by beating an elite pack
  there: a named elite and its escort that's always on a set floor while
  the quest is active.
  - Full clear: the Warrior (the Warren), Druid (Thornwick Grove),
    Pyromancer (Cinderdeep), Paladin (the Ashen Bastion), Esotericist
    (Galecrown Spire).
  - Elite pack: the Rogue (Magpie's crew, the Underways), Necromancer
    (the Lantern-keeper's coven, Sallow Fen), Ranger (the Pale Pack,
    Frostfang Pass).
  - The first ones are easier, and you always have a class for every
    slot you open until you have all three. Slots open on your first,
    second and third different dungeon cleared (the Warren, the
    Briarwood, Greyvein), so the Mage and Priest are guaranteed by those
    clears: the Bandit Captain always drops the Scholar's notebook if you
    don't have it, met him or not, and killing the Hollow Abbot finishes
    the Pilgrim's quest even if you never found the shrine (or took her
    quest). The thug drop and the shrine are still the early way in.
- **Order of work (designer, 2026-12-09):** iron out the Druid and turn
  it on first, then the Rogue.
- **With one more engine in, the rest are damage and healing/sustain**
  classes to mix in (the designer, 2026-12-09).
- **Healer and sustain:** the Priest, and the Paladin, whose healing
  turns into Guard.
- **Specialist / summoner:** the Necromancer is the fourth.
- **Utility:** the Druid (built 2026-12-09). You bring it for one or two
  tools, not the whole kit.
- **Damage:** the Pyromancer, and the Ranger (drafted under "Class kit
  drafts").

## Class kit drafts (2026-12-09)

First drafts of the classes still to build, in the same shape as the
built ones: a passive, five abilities at class levels 1, 3, 5, 8 and 12,
a quest ability from a trial, and a talent tree of two 3-rank talents per
tier with a free milestone in tiers 2-6 and the capstone alone in tier 7.
Numbers are first guesses. The Esotericist's kit is under Galecrown Spire;
its talents are here.

### Rogue: the second engine (the Underways)

Mana from kills up close, and nothing to keep you alive. The class you
pair with a Mage: the Mage softens things at range, the Rogue steps in
and finishes them.
- **Passive: Cutthroat.** Killing an enemy that's next to you gives 4
  mana. Kills at range give nothing.
- **Backstab (L1, 2 mana).** A weapon hit for 150% on an enemy next to
  you. Double that if it isn't fighting you: asleep, Rooted, dazed, or
  busy with one of your allies.
- **Shadowstep (L3, 3 mana, 8-turn cooldown).** Step to a free tile next
  to an enemy up to 5 tiles away. How a Mage/Rogue gets the kill up close.
- **Mark for Death (L5, 3 mana, 10-turn cooldown).** Mark an enemy in
  sight for 8 turns. It takes 25% more from you, and if it dies while
  marked, it counts as an up-close kill wherever you are. The one way to
  bank Cutthroat from range: one target at a time.
- **Fan of Knives (L8, 5 mana, 6-turn cooldown).** A weapon hit at 80% on
  every enemy next to you. Several up-close kills at once.
- **Killing Spree (L12, 6 mana, 20-turn cooldown).** For 8 turns, each
  up-close kill gives 2 more mana and resets Shadowstep.
- **Quest ability: Execute.** A weapon hit at 300% on an enemy next to you
  under 30% Health; if it dies, Execute is free.
- **Trial idea:** clear a later dungeon (the Spire, to pin with the bot)
  as a Rogue, with the boss killed by a hit from next to it.
- **Milestones:** T2 Quick Hands (Shadowstep cooldown -3). T3 Bloodletting
  (Backstab makes the target bleed 2 a turn for 3 turns; a bleed kill
  counts as up close). T4 Twin Fangs (Fan of Knives hits twice). T5 Open
  Season (when a marked enemy dies, the mark jumps to the nearest enemy).
  T6 Ghost Step (Shadowstep takes no turn if it lands next to an enemy
  under half Health).
- **Capstone: Assassin.** Up-close kills give double mana, and your first
  hit after Shadowstep always counts as a Backstab on an enemy not
  fighting you.
- **Ranked ideas:** weapon damage, mana per up-close kill (+1 a rank),
  Backstab bonus, Mark duration and bonus, Fan of Knives cost. No dodge,
  no Health: it stays fragile on purpose.
- **Works with:** the Druid's wolf and the Necromancer's dead (Backstab
  enemies busy with them), Druid roots (Rooted counts as not fighting
  you), Mage (Mark plus Magic Missile).
- **Tech it needs:** knowing who landed a kill and from how far, whether a
  monster's target is you, a step-next-to teleport (Blink has most of it),
  a bleed status, a mark.

### Paladin: healer and sustain (the Ashen Bastion)

Healing that doesn't go to waste. The Priest keeps you topped up; the
Paladin turns topping up into a shield, and the shield into damage. For
builds that stand in the fight: Warrior, Rogue.
- **Passive: Overflow.** Healing past your max Health becomes Guard, up
  to 25% of your max Health. Any heal counts: Bandage, the Priest, potions.
- **Holy Strike (L1, 3 mana).** A weapon hit for 120% that heals you for
  half the damage it does.
- **Lay on Hands (L3, 6 mana, 15-turn cooldown).** Heal 40% of your max
  Health. At full, it's mostly Guard.
- **Aura of Devotion (L5, 5 mana, 20-turn cooldown).** For 15 turns, heal
  2 each time you hit or get hit.
- **Shield Slam (L8, 4 mana, 6-turn cooldown).** Hit an enemy next to you
  for your weapon hit plus your Guard, daze it for a turn, and spend half
  your Guard. Heal, Guard, Slam is the loop.
- **Judgment (L12, 7 mana, 12-turn cooldown).** Every enemy within 2
  tiles takes your weapon hit plus spell damage, and you heal 2 for each
  one hit.
- **Quest ability: Divine Shield.** For 3 turns you take no damage.
  40-turn cooldown.
- **Milestones:** T2 Deep Well (Overflow's cap goes to 40% of max Health).
  T3 Retribution (when your Guard breaks, enemies next to you take what
  it had left). T4 Shared Light (allies next to you heal when you do).
  T5 Bulwark (while you have Guard, you take 1 less from every hit).
  T6 Zealot (Shield Slam doesn't spend Guard if it kills).
- **Capstone: Unbreakable.** Guard from Overflow has no cap, and each turn
  you hold Guard you heal 1.
- **Ranked ideas:** heal power, Holy Strike's heal share, Aura length,
  armor, max Health, Shield Slam damage.
- **Tech it needs:** Guard that adds up instead of keeping the larger of
  two numbers (today Guard is max(old, new)), and an overflow hook in the
  one place healing happens.

### Necromancer: specialist, summoner (Sallow Fen)

The dead fight for you. The second class on the ally system the Druid
built, and the one that leans on it: many allies, short-lived, fuelled by
the bodies on the floor.
- **Passive: Gravecaller.** Enemies that die within 4 tiles of you leave a
  corpse for 15 turns. Your abilities use corpses.
- **Raise Dead (L1, 4 mana).** A corpse within 5 tiles gets up as a
  Skeleton ally for 20 turns, as strong as the floor's monsters. Up to 2
  at once.
- **Bone Spear (L3, 3 mana).** A spell that goes through every enemy in a
  line, 5 tiles.
- **Corpse Explosion (L5, 4 mana, 5-turn cooldown).** A corpse in sight
  bursts, hitting everything within 1 tile of it. Your allies are safe.
- **Bone Armor (L8, 5 mana, 15-turn cooldown).** Guard: 3 for each ally
  you have out, plus spell damage.
- **Army of the Dead (L12, 10 mana, 30-turn cooldown).** Every corpse in
  sight gets up for 10 turns, over the cap.
- **Quest ability: Bone Golem.** One big ally that lasts the whole floor
  and gets stronger each time it eats a corpse.
- **Milestones:** T2 Grave Robber (Raise Dead cap 3). T3 Final Gift (a
  Skeleton bursts like Corpse Explosion when it falls). T4 Bone Archers
  (one in two Skeletons shoots instead). T5 Chain Reaction (a Corpse
  Explosion kill leaves a corpse that bursts next turn). T6 Soul Siphon
  (when an ally of yours dies, you heal 3).
- **Capstone: Lord of the Dead.** Your Skeletons last until they fall,
  and get your spell damage on every hit.
- **Ranked ideas:** Skeleton Health and damage, corpse duration, Bone
  Spear damage, Corpse Explosion radius, max mana.
- **Tech it needs:** corpses (a tile mark with a timer), several allies at
  once with a cap per ability (the ally system has one per ability
  today), ranged allies.

### Ranger: damage at range (Frostfang Pass)

A damage class for the late game, built on bows. The Mage hits hardest
from far away; the Ranger is steadier and has tools for keeping its
distance.
- **Passive: Steady Aim.** Your shots and ranged abilities do 15% more to
  enemies 3 or more tiles away.
- **Aimed Shot (L1, 3 mana).** A weapon hit at range for 160%. With a bow,
  your bow's reach; without one, 4 tiles.
- **Snare Trap (L3, 3 mana).** Set a trap on a tile next to you. The first
  enemy that steps on it is Rooted for 3 turns and takes a weapon hit. Up
  to 3 traps.
- **Volley (L5, 5 mana, 8-turn cooldown).** Arrows on a 3x3 area up to 6
  tiles away, a weapon hit at 70% to each.
- **Disengage (L8, 3 mana, 10-turn cooldown).** Jump up to 3 tiles away
  from the enemies next to you, and they're slowed for a turn. The
  Ranger's one survival tool.
- **Piercing Shot (L12, 6 mana, 8-turn cooldown).** A shot that goes
  through every enemy in a line, as far as your reach.
- **Quest ability: Call the Hounds.** Brenna's three hounds fight beside
  you for 15 turns. Ties to the unlock, and reuses the ally system.
- **Milestones:** T2 Long Shot (+1 reach on every shot). T3 Hair Trigger
  (traps re-arm once). T4 Pin Down (Aimed Shot Roots for a turn). T5
  Rain of Arrows (Volley covers 5x5). T6 Wind Runner (Disengage takes no
  turn).
- **Capstone: Deadeye.** Every third shot at an enemy 3 or more tiles
  away hits for double.
- **Ranked ideas:** bow damage, reach, trap damage, Volley damage, crit
  chance at range.
- **Tech it needs:** traps (a tile with a trigger), a jump away from
  enemies (Blink in reverse), a per-shot counter.
- **Open:** whether the Ranger has a pet of its own. The Druid's wolf is
  the pet today, so I've kept the hounds to the quest ability.

### Esotericist talents (the third engine; kit under Galecrown Spire)

- **Milestones:** T2 Long Memory (abilities count as fresh once they're 2
  back, not 3). T3 Overflowing Mind (a fresh ability's mana back goes to
  4). T4 Palimpsest (Clean Slate also refunds Echo's cooldown). T5 Perfect
  Recall (Echo casts the ability from two uses ago as well). T6 Ritualist
  (Forgotten Rite costs no mana if you've used 5 different abilities on
  this floor).
- **Capstone: The Unrepeated.** Every fifth fresh ability in a row is free
  and hits twice.
- **Ranked ideas:** mana per fresh ability, Recollection's build-up,
  spell damage, max mana, Echo cooldown.

## The story thread

Greyvein left a question open: who paid the bandits to dig out the abbey,
and why. A first pass at the answer: the ledgers call the buyer **the
Patron**. The abbey was built on top of something sealed, and the Patron
is collecting the old seals that keep it shut, one per dungeon from here
on. Each dungeon's boss either guards a seal or has been paid to fetch
one, and the townsfolk's after-lines track how close the Patron is. The
Hollow Gate is what the seals were holding shut. Plenty of room to make
it sillier; the Patron could easily turn out to be someone in Millbrook.

## The dungeons

Each dungeon below is designed out in full (2026-12-09). For each one:
- the premise and where it sits in the story;
- the map, floor by floor;
- the monsters, each with one trick;
- the boss, with its phases;
- its new mechanic, written as rules with numbers;
- the class unlock quest, step by step;
- its uniques and its job-board work;
- what's already in the game data and what's still to build.

Numbers are first guesses. Monster numbers are at monster level 5, like
`data/monsters.json`. Every dungeon has elites from `data/elites.json`
on floors past the first. Monster levels spread evenly across the
dungeon's level range, as they do now.

### 4. Thornwick Grove (levels 11-15, 6 floors) - Druid

**Premise.** An old grove north of the Briarwood, where the Millbrook
folk used to cut wood. Something sick took root at its heart a few
years ago. The trees have started to move, and the deer don't run any
more. The first seal is in the Heartrot's roots: it's what the rot is
feeding on.

**Map.** The forest generator, denser than the Briarwood (36 clusters,
22 bushes). From floor 3, bramble patches cover part of each floor.
- Floors 1-2: grove edge. Open paths, small packs.
- Floors 3-4: the thicket. Brambles, narrow paths, and the Grove Warden
  on floor 3.
- Floor 5: the rotting heart. Treants and few open lines.
- Floor 6: the Heartrot's clearing. A round open space with brambles
  around it.

**Mechanic: brambles and rooting.**
- A bramble tile can be walked through, but stepping onto it roots you
  for 1 turn (you can act, but not move).
- Cutting brambles: attacking a bramble tile next to you clears it. It
  grows back 8 turns later unless something is standing on it.
- Fire (Burning, Firebolt, Fireball) clears brambles for good.
- Rooted is a new status, for you and for monsters: no moving, and
  attacks and abilities work as normal. Blink and Scramble break it.

**Monsters**
| Monster | Role | Trick |
|---|---|---|
| Bramble Crawler | small pack (2) | Its hit roots you for 1 turn (once per 3 turns, so it can't chain). |
| Antlered Stag | charger | When it's 2-4 tiles away in a straight line, it charges: moves next to you and hits for 150%. |
| Sap Sprite | healer, ranged | Heals the most hurt monster within 4 tiles for 20% of that monster's Health every 3 turns instead of attacking. Erratic, dodges. |
| Rotwood Treant | slow tank | Moves every other turn. Hits hard, has armor 2, and takes double damage from fire. |

**Boss: the Heartrot.** Doesn't move. 34 Health, armor 2, ranged magic
attack (4 tiles).
- Phase 1 (full to 50%): grows a Bramble Crawler on a random bramble
  tile next to it every 4 turns, at most 4 at a time.
- Phase 2 (below 50%): its roots spread. Every bramble tile within 3
  tiles of it roots you on each turn you stand on it, not just on entry,
  and it grows Crawlers every 3 turns.
- Burning it pauses the growing for as long as it Burns, which gives
  the Pyromancer a reason to come back here.

**Unlock: the Druid** (reworked 2026-12-09: a class unlock means
clearing a new dungeon).
1. Once Greyvein is done, the Grove Warden turns up in Millbrook, an old
   woman who moved into town when the trees started following her home.
   She asks you to kill the Heartrot at the bottom of Thornwick Grove.
2. Kill the Heartrot.
3. Tell her. She teaches you the Druid (and 300 XP), the same shape as
   the Pyromancer's Cinderdeep quest.
- The first version had you meet her on floor 3 and carry the Heartrot's
  seed back. Gone: the unlock is the clear.
- The Druid's kit is below, under "The Druid's kit". Call Wolf, its
  summon, needs allies with their own turn (see "New tech" below).

**The Druid's kit (built 2026-12-09; this is the draft it was built
from, with what changed in the notes after it).** A utility class: you bring
it for one or two specific tools, not the whole kit. Each ability is the
answer to a different problem, so different builds want different parts
of it. No engine: mid-range mana costs.
- **Passive: Rootbound.** Enemies that are Rooted take 15% more damage
  from you.
- **Entangle (level 1, 3 mana, no cooldown).** Roots the first enemy in a
  line up to 5 tiles away for 3 turns. It can't move, but it still hits
  you if you're next to it. For kiting: casters and bow users.
- **Call Wolf (level 3, 6 mana, 20-turn cooldown).** A wolf appears next
  to you and fights for 12 turns or until it dies. Enemies next to it
  turn on it, so it pulls a pack off you. Its Health and bite grow with
  Druid level. The tactical "I'm swarmed" button for a Mage build.
- **Thornskin (level 5, 5 mana, 12-turn cooldown).** For 6 turns, anything
  that hits you in melee takes 3 damage plus your spell damage. For
  builds that stand in melee anyway: Warrior, Paladin.
- **Overgrowth (level 8, 6 mana, 15-turn cooldown).** Thick brush grows
  over the open ground in a 5x5 area around you for 10 turns. It blocks
  sight for everyone, archers and casters included, but anyone can walk
  through it. Breaks line of sight on purpose: to get away from ranged
  enemies, or to read an Escape Scroll in peace.
- **Wild Growth (level 12, 7 mana, 10-turn cooldown).** Roots every enemy
  within 2 tiles of you for 2 turns. The area version of Entangle, for
  when you need a step of distance from a crowd.
- **Quest ability: Grove Guardian.** A slow treant that every enemy
  within 4 tiles turns on, for 8 turns. The big version of the wolf.

There's no direct heal: Bandage already covers that, and the Priest is
the healer. The Druid's healing comes from talents instead, through
control (Strangling Roots, below).

**Talent ideas** (two 3-rank talents per tier, a free milestone from tier
2 on, the capstone alone in tier 7, as in the other trees):
- Ranked: wolf Health and bite, Entangle reach and cost, Thornskin
  damage, Overgrowth size, max Health, spell damage.
- Tier 2 milestone, **Deep Roots:** Entangle lasts a turn longer.
- Tier 3 milestone, **Pack Bond:** the wolf lasts until it dies.
- Tier 4 milestone, **Strangling Roots:** Rooted enemies lose 2 Health a
  turn, and you heal that much. Your heal comes from rooting things.
- Tier 5 milestone, **Alpha:** Call Wolf brings two wolves.
- Tier 6 milestone, **Hidden Paths:** while you stand in Overgrowth,
  enemies that can't see you lose track of you.
- Capstone, **Heart of the Grove:** your summons get your spell damage on
  every hit, and Call Wolf recharges twice as fast.

**As built (2026-12-09), where it differs from the draft:**
- Allies, Rooted on monsters, sight-blocking brush and the bot's Druid
  play are all in. Rooted on you (for the brambles) isn't yet.
- The wolf has Health 5 and bite 1.4 at its level, and its level is the
  floor's monster level or your Druid level, whichever is higher. Tied
  to Druid level alone it was paper in the late dungeons, since the
  Druid unlocks at dungeon 4.
- Talents as built: Barkhide (Health), Wild Heart (spell damage), Thick
  Fur (wolf Health), Long Vines (Entangle reach), Sharp Fangs (wolf
  bite), Briars (Thornskin damage), Thicket (Overgrowth lasts longer),
  Rootwise (more Rootbound damage), Calloused (armor), Quick Call (wolf
  cooldown), Creeping Roots (Wild Growth lasts longer), Verdant (Health
  and mana). Milestones and capstone as in the draft.
- Auto and the bot only Entangle a second enemy coming in, never the
  nearest. Rooting the nearest one forever was a loop.
- The trial, Roots and Teeth: clear Sallow Fen as a Druid with the Mire
  Mother Rooted when she falls. It gives Grove Guardian.
- Bot results (BALANCE_BASELINE ninth pass): as a third class the Druid
  is far behind the Pyromancer or Priest from Galecrown Spire on.

**Uniques**
- **Heartwood Bark** (chest, from the Heartrot, 30%): +Health, and
  being rooted gives you Guard equal to 10% of your max Health.
- **Antler Crown** (helm, from Antlered Stag elites, 10%): Charge
  reaches 2 tiles farther and stuns 1 turn longer.

**Jobs.** Hunts: Bramble Crawlers (10-15), Antlered Stags (6-10). Clear:
Weed the Grove. Objectives: the shared list.

**Built so far:** map, monsters, boss, jobs and elites, with plain
stats. Not built: brambles, rooting, the Stag's charge, the Sprite's
healing, the Treant's slowness and fire weakness, the boss phases, the
Warden and her quest.

### 5. The Underways (levels 14-18, 6 floors) - Rogue

**Premise.** Smugglers' tunnels and old drains under the river road.
The Patron's money changes hands down here, through a dealer everyone
calls the Fence. He's been paid to carry the second seal out of the
city drains, and he's in no hurry to hand it over.

**Map.** Rooms and corridors (the rooms generator) with water channels
running across each floor.
- Floors 1-2: the drains. Long channels, rats.
- Floors 3-4: the smugglers' market. Bigger rooms joined by bridges over
  deep water, cutpurses, crossbowmen.
- Floor 5: the cisterns. Mostly water, and leeches.
- Floor 6: the Fence's vault. A big room with pillars and four hiding
  spots.

**Mechanic: water.**
- Shallow water: walkable, but moving into it costs your next turn too
  (two turns per step). Burning goes out on anything in water.
- Deep water: can't be crossed on foot, but shots and spells go over
  it. Channels always leave a bridge or a shallow ford.
- Monsters follow the same rules, except leeches, which swim.

**Mechanic: stealing.**
- A Cutpurse that hits you also takes 10% of the gold you've found this
  run (at least 5), then runs for 4 turns.
- Killing it drops what it took. If it gets out of sight for 10 turns,
  it's gone, with the gold.

**Monsters**
| Monster | Role | Trick |
|---|---|---|
| Sewer Rat | big pack (3) | Weak alone. Gets +1 damage for each other rat next to you. |
| Cutpurse | thief | Steals and runs, as above. Dodges 25%. |
| Crossbowman | ranged | Hits hard at 6 tiles, then spends a turn reloading. |
| Bog Leech | swimmer | Hides in water (invisible until you're next to it). Drains 3 mana a hit. |

**Boss: the Fence.** 30 Health, dodges 25%, throws rocks (5 tiles). Two
Bodyguards (14 Health, armor 1) stand with him.
- Every 5 turns he throws smoke (nothing can see in or out of a 3x3
  cloud for 3 turns) and moves to one of the four hiding spots.
- At 50% he calls three Cutpurses, who go straight for your gold.
- Killing him returns everything stolen on the floor.

**Unlock: the Rogue** (an elite pack, 2026-12-09).
1. In Millbrook, a pickpocket called Magpie lifts your coin purse (you
   lose 20 gold) and dares you to follow her into the Underways.
2. She runs with a crew. On floor 3 or 4 there's always an elite
   Cutpurse pack led by Magpie herself: a named elite with two powers and
   her cutpurses, who steal and scatter like any others.
3. Beat Magpie. Back in town she gives your gold back with interest and
   teaches you the Rogue: the second engine, with mana from kills up
   close.

**Uniques**
- **Fence's Ledger** (offhand, from the Fence, 30%): +gold found, and
  the first Cutpurse that robs you each run drops twice what it took.
- **Leechfang Dagger** (dagger, from Bog Leech elites, 10%): your hits
  drain 1 mana from enemies to you.

**Jobs.** Hunts: Cutpurses (8-12), Sewer Rats (16-24). Clear: Shut the
Market.

**Built so far:** map (rooms, no water), monsters, boss, jobs and
elites, with plain stats. Not built: water, stealing, the rat
swarm bonus, reloading, hiding in water, smoke, Magpie and her quest.

### 6. Cinderdeep (levels 17-22, 7 floors) - Pyromancer

**Premise.** A working mine that hit something hot and kept digging.
The miners left, and the Ash Cult moved in to worship whatever's down
there. Their leader, the Forgemaster, has been melting the third seal
down a little at a time. The Hooded Pyromancer used to be one of them.

**Map.** The cave generator in the ember style (red rock), then rooms
for the forges.
- Floors 1-2: the old mine. Caves, beetles, bats.
- Floors 3-5: the deep cut. Caves with fire vents, cultists.
- Floor 6: the forges. Rooms with vents in rows.
- Floor 7: the Forgemaster's hall. A big room ringed with vents.

**Mechanic: fire vents and Burning on you.**
- A vent tile flares every 4 turns. One turn before it flares it glows,
  as a warning. Anything standing on it when it flares starts Burning
  for 3 a turn over 3 turns, you included.
- Burning on you: the same rules as on monsters. Water, a Health
  Potion or Mend puts it out.
- Fire immunity: Slag Golems, the Forgemaster and fire elites can't be
  set Burning. The Pyromancer has a reason to bring a second damage
  type.

**Monsters**
| Monster | Role | Trick |
|---|---|---|
| Fire Beetle | pack (2), armored | Bursts when it dies: everything next to it starts Burning for 2 a turn. |
| Ash Cultist | ranged | Throws fire (5 tiles) that sets you Burning. |
| Slag Golem | tank | Armor 3, immune to Burning, slow (moves every other turn). |
| Ember Bat | erratic flyer | Like the Warren's bats, but its bite sets you Burning for 1 a turn. |

**Boss: the Forgemaster.** 34 Health, armor 2, throws fire (5 tiles),
immune to Burning. Two Ash Cultists stand with him.
- Every 3 turns he lights a new ring of vents (they flare on the next
  turn), so the safe tiles move around the room.
- At 50% he calls three Fire Beetles, and his vents flare every 2 turns.

**Unlock: the Pyromancer** (built 2026-12-09). The Hooded Pyromancer
comes to Millbrook once Greyvein is done, takes the Emberwood Staff
job, then asks you to put out the Forgemaster.

**Uniques**
- **Forgemaster's Apron** (chest, 30%): immune to vents, and your hits
  do 10% more to Burning enemies.
- **Cinder Heart** (amulet, from fire elites, 10%): Burning you start
  lasts 1 turn longer.

**Jobs.** Hunts: Fire Beetles (10-15), Ash Cultists (8-12). Clear:
Bank the Fires.

**Built so far:** map (ember caves, then rooms), monsters, boss, the
Pyromancer quest, jobs and elites. Not built: vents, Burning on you, fire
immunity, the beetle burst, the golem's slowness, the boss's rings.

### 7. The Ashen Bastion (levels 21-25, 7 floors) - Paladin

**Premise.** A border fortress that fell in one night, forty years ago.
Its knights didn't stop holding the walls when they died. The Guard
Captain's old commander, Marshal Aldric Venn, is still in charge. The
fourth seal is in his chapel, and he's sworn to keep it from anyone,
the Patron included.

**Map.** Rooms in the ash style (grey stone): halls, with courtyards
(bigger rooms with no inner walls).
- Floors 1-2: the outer wall. Courtyards, hounds, archers on the walls.
- Floors 3-5: the keep. Halls and gatehouses.
- Floor 6: the barracks. Lots of knights.
- Floor 7: the chapel. The Marshal and his honor guard.

**Mechanic: shields and gatehouses.**
- Shields: a Fallen Knight blocks 75% of the damage of any hit from the
  front (the three tiles it's facing). It turns to face you after it
  acts. Hits from the side or back, or anything that stuns it, get past
  the shield. Spells that hit an area aren't blocked.
- Gatehouses: some rooms shut their doors when you walk in, and open
  again when every monster in the room is dead.
- Banners: a Banner Bearer makes every monster within 3 tiles hit 20%
  harder. Kill it first.

**Monsters**
| Monster | Role | Trick |
|---|---|---|
| Fallen Knight | tank | Shield from the front. Armor 3, undead. |
| Banner Bearer | support | +20% damage to monsters within 3 tiles. |
| Siege Archer | ranged | Long range (6 tiles). Stands still and shoots. |
| War Hound | pack (3) | Fast: two moves a turn when it isn't next to you. |

**Boss: Marshal Aldric Venn.** 40 Health, armor 3, two Fallen Knights
as an honor guard.
- While any of his guard is alive, he takes half damage.
- At 50% he plants a banner (buffing everything as a Banner Bearer
  does) and calls two more knights.
- When he dies, he thanks you. The Guard Captain gets after-lines about
  it.

**Unlock: the Paladin** (healer/sustain; healing turns into Guard).
1. The Guard Captain asks you to find her old commander in the Bastion
   and put him to rest.
2. Kill the Marshal. In the chapel, kneel at his oath-stone (Enter, as
   at the Pilgrim's shrine).
3. Back in town, the Guard Captain gives you his oath, which teaches
   the Paladin. First draft of the passive: healing past your max
   Health becomes Guard.

**Uniques**
- **Venn's Oath** (offhand shield, 30%): +armor, and 25% of the healing
  you get past full becomes Guard (a taste of the Paladin).
- **Banner of the Watch** (amulet, from Banner Bearer elites, 10%):
  +10% damage while an enemy is within 3 tiles.

**Jobs.** Hunts: Fallen Knights (6-10), War Hounds (12-18). Clear: Hold
the Wall.

**Built so far:** map (rooms in ash grey), monsters, boss, jobs and
elites. Not built: facing and shields, gatehouses, banners, the hounds'
speed, the honor guard's protection, the quest.

### 8. Sallow Fen (levels 24-29, 8 floors) - Necromancer

**Premise.** A drowned village in a marsh west of the hills. The dead
here don't stay down, because the Mire Mother keeps raising them. She's
holding the fifth seal at the bottom of the village well and has made
a deal with the Patron for it.

**Map.** The forest generator with deep water in place of most trees,
so paths wind between pools (needs the Underways' water first).
- Floors 1-3: the marsh. Pools, crows, drowned.
- Floors 4-6: the drowned village. House ruins as small rooms in the
  water.
- Floor 7: the church. Bog witches.
- Floor 8: the well. The Mire Mother's pool, with corpses around it.

**Mechanic: the dead get back up, and healing gets cursed.**
- Corpses: a dead monster leaves a corpse for 10 turns (drawn as a
  small marker).
- The Drowned get back up once: 5 turns after dying, at half Health,
  unless the killing hit was fire or holy, or you stood on the corpse.
- Cursed: the Bog Witch's bolt curses you for 6 turns. Your healing
  (abilities, potions and regen) does half while it lasts.

**Monsters**
| Monster | Role | Trick |
|---|---|---|
| Drowned | slow brawler | Gets back up once, as above. Undead. |
| Bog Witch | ranged | Her bolt curses your healing. |
| Marsh Lurker | ambusher | Hides in water until you're next to it, then gets a free first hit. |
| Crow | pack (3), erratic | Fast and fragile, pecks for little. |

**Boss: the Mire Mother.** 38 Health, a magic bolt (4 tiles), three
Drowned with her.
- Each time she drops below 75%, 50% and 25% she raises every corpse in
  the room as a Drowned.
- Her bolt curses, like the Bog Witch's.
- Fire and holy damage keep corpses from rising, which is the Priest's
  moment.

**Unlock: the Necromancer** (specialist, summoner; an elite pack,
2026-12-09).
1. Once the Bastion is done, a necromancer called Orrin Gale moves into
   the abandoned house at the edge of Millbrook. He thinks the Mire
   Mother is doing it all wrong: wasteful, messy. Her coven has his
   Grave Lantern.
2. On floor 4 or 5 of Sallow Fen there's always an elite Bog Witch pack,
   the Lantern-keeper and her coven. Kill her; she drops the Lantern.
3. Bring it to Orrin. He teaches you the Necromancer, whose dead come
   back as your allies.

**Uniques**
- **Grave Lantern** (offhand, quest drop, then from the Mire Mother,
  30%): fire and holy damage +10%.
- **Mudwalkers** (boots, from Marsh Lurker elites, 10%): shallow water
  costs you no extra turn.

**Jobs.** Hunts: Drowned (8-12), Crows (15-20). Clear: Drain the Fen.

**Built so far:** map (forest, no water yet), monsters, boss, jobs and
elites. Not built: corpses, getting back up, the curse, hiding in
water, the raise phases, Orrin and his quest.

### 9. Galecrown Spire (levels 28-32, 8 floors) - the Esotericist

**Premise.** A tower on a sea cliff, home to an order that studies
everything exactly once. Lightning hits it so often it's started to
like it. The sixth seal is the tower's lightning rod. The Wandering
Scholar's old teacher, Magister Ilse Quill, lives at the top.

**Map.** Rooms, small and round, in the crypt style. **You climb**: the
stairs go up, the floor counter counts up, and the windows look out at
the sea.
- Floors 1-3: the lower halls. Armor, gargoyles.
- Floors 4-6: the library. Initiates, storm elementals.
- Floor 7: the observatory. Open roof, lightning.
- Floor 8: the crown. The Storm Warden guards the stair to Ilse's room.

**Mechanic: lightning and wind.**
- Marked tiles: on floors 5-8, lightning marks two to four tiles near
  you each turn and strikes them the next turn (2x a monster's hit at
  this level). Monsters standing there get hit too.
- Wind: window tiles push anything standing next to them 1 tile away
  from the window at the end of each turn.
- Statues: Gargoyles start as stone (can't be hurt, don't act) and wake
  when you come within 2 tiles.

**Monsters**
| Monster | Role | Trick |
|---|---|---|
| Storm Elemental | ranged, erratic | Its bolt also hits anything next to you (chain lightning). |
| Animated Armor | tank | Armor 3. Stays where it is until you're in sight, then walks straight at you. |
| Gargoyle | ambusher | Stone until you're close, then wakes up. Armor 2. |
| Initiate | caster | Blinks 3 tiles away when you get next to it. Never uses the same trick twice in a row: it alternates bolt, blink and a shield. |

**Boss: the Storm Warden.** 40 Health, armor 2, magic bolt (5 tiles),
two Animated Armors.
- Every turn it marks two tiles for lightning (the floor's lightning,
  aimed).
- At 50% it calls three Storm Elementals, and marks four tiles a turn.

**Unlock: the Esotericist** (the third engine).
1. The Wandering Scholar mentions his old teacher, who lives at the top
   of the Spire and only takes students worth teaching.
2. The trial: clear the Spire without using the same ability twice in
   a row (the game tracks it; breaking it fails the trial for that run,
   not the quest).
3. Ilse waits above the Storm Warden. She teaches you the Esotericist.
   Its kit draft is below.

**Uniques**
- **Quill's Spectacles** (helm, from the Storm Warden, 30%): +spell
  damage, and the first ability you use on each floor costs no mana.
- **Lodestone** (ring, from Storm Elemental elites, 10%): lightning
  strikes on marked tiles miss you.

**Jobs.** Hunts: Storm Elementals (8-12), Gargoyles (6-10). Clear:
Climb Again.

**Built so far:** map (rooms, going down), monsters, boss, jobs and
elites. Not built: climbing, marked tiles, wind, statues, the
Initiate's pattern, chain lightning, the trial and Ilse.

**The Esotericist (designer, 2026-12-09): the third engine.** Its mana
comes from variety. A first draft of the kit, numbers to tune:
- **Passive:** using an ability that isn't one of the last 3 you used
  gives you mana back (about 3). Repeating a recent one gives nothing.
  Any ability counts, from any class, so it wants a full, varied bar.
- **Recollection (L1):** a cheap hit at range that does more the longer
  it's been since you last used it.
- **Clean Slate (L3):** forget your last 3 abilities, so the next ones
  all count as fresh.
- **Echo (L6):** use the ability from three uses ago again, for free.
- **Forgotten Rite (L10):** a big hit on everything in sight, stronger
  for each different ability you've used on this floor.
- **Quest ability idea:** a trial to clear a dungeon without using any
  ability twice in a row.
- **Tech it needs:** a list of your last few abilities, and the ability
  bar marking the ones that won't give mana right now.
- The Stormcaller from the first draft is out of this slot. It can come
  back later as a damage class.

### 10. Frostfang Pass (levels 31-35, 9 floors) - Ranger

**Premise.** The high pass over the hills, snowed in. Something has
been hunting the caravans that try it. The White Stag carries the
seventh seal in its antlers, and the Patron has hired hunters to bring
it down. Most of them are frozen in the snow.

**Map.** The cave generator in the ice style: wide tunnels and open
snowfields with long sight lines, so ranged monsters matter.
- Floors 1-3: the lower pass. Wolves, harpies.
- Floors 4-6: the ice caves. Ice patches, archers.
- Floors 7-8: the trolls' den. Snow trolls.
- Floor 9: the summit. A wide snowfield, the White Stag.

**Mechanic: ice and flyers.**
- Ice: stepping onto ice slides you 1 more tile the same way, if it's
  open. Monsters slide too, except the wolves.
- Flyers: Harpies fly over walls (they ignore walls when moving, and
  can't be hit while over one).
- Regeneration: Snow Trolls heal 10% of their Health every turn unless
  they're Burning.

**Monsters**
| Monster | Role | Trick |
|---|---|---|
| Frost Wolf | pack (3) | Doesn't slide on ice. Hits slow you (every other move costs a turn) for 2 turns. |
| Harpy | flyer, erratic | Flies over walls, dives in, flies off. |
| Snow Troll | tank | Regenerates 10% a turn unless Burning. Armor 1. |
| Ice Archer | ranged | 6 tiles. Its arrows slow you like the wolves' bite. |

**Boss: the White Stag.** 40 Health, dodges 30%, three Frost Wolves.
- Hit and run: after each hit it lands, it bounds 3 tiles away.
- At 50% it calls three more wolves and freezes the snowfield (patches
  of ice all over the floor).

**Unlock: the Ranger** (an elite pack, 2026-12-09).
1. In Millbrook, a trapper called Brenna (the Lost Trapper's sister)
   asks you to find what scattered her hounds on the pass.
2. It's the Pale Pack: on floor 4, 5 or 6 there's always an elite Frost
   Wolf pack, a named white wolf and its pack.
3. Kill the leader. Brenna's hounds find their way home, and she
   teaches you the Ranger. Her three hounds come back as the Ranger's
   quest ability.

**Uniques**
- **Stagheart Bow** (bow, from the White Stag, 30%): +range, and your
  shots slow what they hit for 1 turn.
- **Trollblood Flask** (amulet, from Snow Troll elites, 10%): regenerate
  1% of your max Health a turn.

**Jobs.** Hunts: Frost Wolves (12-18), Snow Trolls (4-7). Clear: Clear
the Pass.

**Built so far:** map (ice caves), monsters, boss, jobs and elites. Not
built: ice, flying over walls, the trolls' regeneration, slowing, hit and
run, Brenna and the hounds.

### 11. The Deepvault (levels 34-38, 10 floors) - quest abilities

**Premise.** The Patron's own vault, under everything, where the seals
taken so far are kept. Each floor is built like one of the places
you've been, from memory, and filled with copies of what lived there.

**Map.** One floor per earlier style, in order: grove (forest),
drains (rooms), cinders (ember caves, twice), bastion (ash halls,
twice), spire (crypt rooms, twice), pass (ice caves), and the vault
itself (gold stone, rooms).
- Each floor uses its dungeon's mechanic once that's built: brambles on
  floor 1, water on 2, vents on 3-4, and so on. It's the test of
  everything.

**Mechanic: waypoints.**
- Floors 4 and 7 have a waypoint by the stairs. Touching one saves it.
- Next time you set out for the Deepvault you can start from the
  deepest waypoint you've reached. The floors before it don't count
  for clearing.
- Every floor's monsters are that dungeon's at their strongest.

**Monsters.** The earlier dungeons' monsters, plus:
| Monster | Role | Trick |
|---|---|---|
| Vault Guardian | tank | Armor 3. Takes half damage from anything it took the last turn: vary your attacks. |

**Boss: the Patron's Keeper.** 48 Health, armor 4, magic bolt (5
tiles), two Vault Guardians.
- It copies the powers of the last elite you killed (up to three), and
  announces them.
- At 50% it calls two Animated Armors and swaps to a second set of
  copied powers, from the elite before that.

**Rewards: quest abilities.** A second quest ability for each class,
each from a trial on the Deepvault's board (for example "clear the
Deepvault without drinking a potion" for the Warrior's second). The
best uniques so far drop here, one per floor style.

**Uniques**
- **Keeper's Key** (ring, from the Keeper, 30%): +1 to every talent tier
  you've reached (a free point per tier, capped by the tier's ranks).

**Jobs.** Hunts: Vault Guardians (8-12). Clear: Empty the Vault.

**Built so far:** map (mixed styles), monsters, boss, jobs and elites.
Not built: waypoints, copying elite powers, the Guardians' resistance,
the other dungeons' mechanics, the second quest abilities.

### 12. The Hollow Gate (levels 37-40, 10 floors) - the story's big moment

**Premise.** Whatever the seals held shut, on the far side of the
abbey. The Patron gets there first, with the last seal, and opens it.
Everything that comes through is hollow: shapes of things that were,
like the Hollow Abbot was.

**Map.** Rooms in the hollow style (dim violet), a palette we haven't
used yet.
- **Shifting:** when you take the stairs, the next floor is made fresh,
  as now. But if you die and come back, every floor is different from
  your last run, monsters included (it's already that way; the point is
  to say so in the story).
- Floors 1-3: the antechamber. Voidlings and wraiths.
- Floors 4-6: the hollow halls. Knights and seers.
- Floors 7-9: the threshold. All of them, and elites with three powers.
- Floor 10: the Gate. The Patron.

**Mechanic: the hollow.**
- Hollowing: some floors have hollow tiles that blink in and out (walls
  that become floor and back, every 6 turns). A wall that comes back
  pushes you to the nearest open tile.
- Voidlings come in packs and split in two when hit for less than half
  their Health (once each).

**Monsters**
| Monster | Role | Trick |
|---|---|---|
| Voidling | swarm (3) | Splits once when hit lightly. |
| Gate Wraith | erratic | Dodges 35%, moves through walls. |
| Hollow Knight | tank | Shield from the front, like the Bastion's knights. |
| Hollow Seer | caster | Its bolt swaps places with you. |

**Boss: the Patron, then what the Patron let in.** Two phases (two-phase
bosses are new tech).
- Phase 1: the Patron. 56 Health, armor 3, magic bolt (5 tiles), two
  Hollow Knights. At 50% calls four Voidlings. The reveal: who the
  Patron is. Draft: the Trader from Millbrook, who's been framing the
  bandits' receipts all along (that's why she kept one).
- Phase 2: the Hollow, a big shape that fills the back of the room. It
  marks tiles like the Storm Warden, splits Voidlings off itself, and
  copies one power from each dungeon's boss in turn.

**Rewards.** A unique per class, from the Hollow (one roll per class you
own). Afterwards the town changes: the abbey is open, the Pilgrim's
shrine becomes a chapel, and the arena and the endless delve open (see
below).

**Jobs.** Hunts: Voidlings (16-24). Clear: Close the Gate.

**Built so far:** map (hollow rooms), monsters, the Patron (one phase),
jobs and elites. Not built: hollow tiles, splitting, walking through
walls, swapping places, the second phase, the reveal, the town
afterwards.

## No ending: the arena and the endless delve

The designer, 2026-12-09: no set ending, the game should be playable
indefinitely. The story's last dungeon is a high point, and after it:
- **A battle arena** (the path south from the market, already penciled
  in): waves or set fights, with its own rewards. It may still unlock a
  class.
- **An infinitely scaling delve:** floors that keep going down, each a
  little harder than the last, with no bottom. Your deepest floor is the
  score.
- Open: how characters keep growing past max level 40 (gear alone, a
  points system that keeps going, or raising the cap), and what the delve
  pays that's worth chasing.

## The third engine: ideas (picked: the Esotericist, from "Never repeat yourself")

Mana engines so far: the Warrior gets it from being hit, and the Rogue
will from a narrow kind of kill. (The Mage got mana from landing spells
until 2026-12-09.) Stranger ideas
for the third, collected 2026-12-09 for the designer to choose from:
- **Never repeat yourself:** mana each time you use an ability different
  from the last one; repeating one gives nothing. A bard-like virtuoso
  that rewards a full, varied ability bar.
- **Spend gold:** abilities cost gold, not mana, or gold you pick up turns
  into mana. A coin-mage, and a gold sink for the economy.
- **Go into debt:** cast with mana you don't have, go below zero, and pay
  it back in Health over the next turns.
- **Stand still:** Wait gives mana while an enemy is in sight (today it
  gives nothing). A monk who bides its time.
- **Explore:** mana for each tile you step on for the first time. Pushes
  you onward and punishes sitting in a corridor.
- **Eat your loot:** destroy gear you found this run for mana, more for
  rarer items. A scrapper.
- **Steal spells:** mana whenever an enemy near you uses an ability or
  shoots. A spellthief that wants the dangerous ones close.
- **Roll dice:** each turn a die is rolled. Abilities do more or less
  with the roll, and doubles refill mana. A gambler.

## New tech, all together

So we can see what each dungeon costs to build, roughly in order:
- Rooted, and monsters that heal others (Grove).
- Allies: a summon with its own turn (Druid's Call Wolf).
- Quest elite packs: a named elite with its escort, always placed on a
  set floor while its quest is active; killing the leader finishes the
  quest (Rogue, Necromancer, Ranger unlocks).
- Water tiles, stealing, hiding monsters (Underways).
- Burning on the player, timed floor hazards, immunities (Cinderdeep).
- Facing and shields, monster auras, rooms that lock until clear
  (Bastion).
- Corpses, monsters that come back, healing reduction (Fen).
- Telegraphed tiles, pushing, sleeping statues; a tower that goes up
  (Spire).
- Ice sliding, flying over walls, hit-and-run (Frostfang).
- Leaving partway and starting from there next time (Deepvault).
- Two-phase bosses, the town changing after the Gate (Hollow Gate).

## Open, for the designer

- The Patron as the main thread, or something else entirely.
- Moving the Pyromancer's unlock to Cinderdeep (the Emberwood Staff
  stays as a unique).
- Floors per dungeon: 6 rising to 10 is a guess. Longer dungeons with a
  way out partway are the other option for the middle of the game too.
- Whether the arena takes a class.
- Growth past level 40, and what the endless delve pays.
