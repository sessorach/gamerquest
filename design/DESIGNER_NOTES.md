# GamerQuest: Designer Notes

Every design decision, and everything the designer has said matters, in
one place, most important first. New decisions go in their section with
the date. Open questions live in `todo/OPEN_QUESTIONS.md`; loose ideas in
`todo/IDEAS_BACKLOG.md`.

---

## The front page: what matters most

- **A turn-based dungeon crawler in the browser, built around mixing
  classes.** You start as an Adventurer, unlock classes by playing, and
  run up to three at once on top of Adventurer. The fun is finding
  synergies between them (inspired by ArcheAge's three-class builds).
- **Runs, but with real character building.** Dungeons are generated
  fresh each run (Pokémon Mystery Dungeon). Dying loses the run's loot,
  not your levels. Not a roguelike: the character carries on.
- **Synergies are interactions, not role coverage.** Tank + healer +
  damage shouldn't be the obviously best build. The interesting combos
  come from how mechanics feed each other.
- **Mana is the tension.** You're always fighting to not spend all your
  mana as a run goes on.
- **Keep it simple.** Pixel art, a short ability bar on number keys,
  rules a new player can pick up in a floor or two.

---

## Structure

- **Town plus several dungeons.** Town has the bank, shops, quest givers,
  and is the only place you swap classes. (2026-12-06)
- **Several fixed-length dungeons, Mystery Dungeon style,** each 5-10
  floors with its own theme, monsters and a boss at the bottom. Clearing
  one unlocks the next; quests and progress open more. Dungeons can
  favour certain class unlocks (a druid grove, a burning mine with the
  Pyromancer shrine). Chosen over one deep Diablo-style dungeon because
  runs get a clear length and goal, and content can be added one dungeon
  at a time. (2026-12-06)
- **The first run is a tutorial: Adventurer only.** A short 3-floor
  dungeon (the Goblin Warren, cut from 5) ending with the Goblin Chief.
  Clearing it unlocks the Warrior and your first class slot. Then a
  proper dungeon, which opens a couple of quests, and from there it's
  more open-ended: **a main quest line plus side quests** unlock the other
  classes. (2026-12-06)
- **The second dungeon is a classic forest:** wolves, bandits and the
  like. It's the first "proper" dungeon, after the tutorial. (2026-12-06)
  - **New threats: wolf packs and bandit archers.** Packs wake together
    and try to surround you (makes War Cry and area hits pay); archers
    keep their distance and shoot, so corridor fighting stops working.
    Bandit thugs fill out the floors. (2026-12-06)
  - **Map: open ground with clumps of trees as cover** that block sight
    and shots, inside an outer wall (a cliff or thick wood). Not rooms
    and corridors. (2026-12-06)
  - **Wider open, broken up** (2026-12-07): the first version's big
    clumps merged into walls and read as rooms joined up. Now it's mostly
    open ground with small tree clusters and lone trees, patches of
    **bushes** (walk through them, but you can't see or shoot past them;
    whoever's in one is still visible), and one or two **lines of trees**
    running top to bottom with two gaps each, splitting the way to the
    end into stretches. Tuning in data/dungeons.json (forest: clusters,
    lone, bushes, lines). Bot (Warrior): first-run deaths 74% to 69%,
    runs to clear 2.74 to 2.41, so a little easier; still about one fall
    before the first clear.
  - **Boss: the Bandit Captain,** an archer who fights with a wolf pack
    and howls for more wolves when hurt. She's the obvious target of the
    zone's quest, to flesh out later. (2026-12-06)
  - **Built as "The Briarwood"** (first draft, 2026-12-06): 5 floors, opened
    by clearing the Warren. Wolf (10 Health, packs of 3 that wake
    together), Bandit Thug (16, armor 1), Bandit Archer (10, shoots up to
    5 tiles when it can see you; trees block it), Bandit Captain (70,
    range 6, starts with 3 wolves, howls for 3 more at half Health).
    Stats and item scaling to be worked out later.
  - **Slots count different dungeons cleared,** so replaying the Warren
    doesn't open more. Clearing the Briarwood opens slot 2. Classes now
    come from quests, not from clears. (2026-12-06)
- **Quests come from both a board in town and finds in the dungeon.**
  The board lists short goals tied to a dungeon (kill a boss, bring
  something back from a floor, find a shrine), what they need (e.g.
  Warrior level 8) and their reward (a class, a quest ability, gold or
  an item); main-line quests are marked apart from side quests and open
  new dungeons. In dungeons, Mystery Dungeon style, you can also stumble
  on quests: a hurt traveller, a shrine offering a trial. (2026-12-06)
- **First quest set, built (2026-12-06):** The Warren (main: clear it,
  get the Warrior); The Bandit Captain (main, board: kill her, 100 gold,
  will open the next dungeon); The Lost Pilgrim (board: pray at her
  shrine on Briarwood floors 1-4, get the Priest); The Scorched Hermit
  (met in the Briarwood on floors 2-4: bring back the Fire Opal a Bandit
  Archer drops, get the Pyromancer); and one trial per class at class
  level 8 for its quest ability: Iron Will (clear the Briarwood with no
  potions: Bloodlust), Trial by Fire (the Captain dies Burning:
  Firestorm), The Vigil (never below half Health: Consecrate).
  - Quest abilities are now locked until earned (no longer open for
    testing).
  - Quest characters block a tile; meeting them is free, and bumping into
    them again swaps places so they can't seal off a gap.
  - Quest items are lost if you die, like other finds; quests completed
    mid-run (shrine, hermit) stay done.
- **The town is a small walkable map, Millbrook** (2026-12-07), on the
  same grid and sprites as the dungeons, hand-laid in `data/town.json`.
  Walking into a place opens it: your cottage (equipment and stash,
  selling), the general store (potions and scrolls), the training hall
  (classes, talents, ability bar), the smithy, the quest board, a signpost
  (how to play), and a gate per dungeon (locked ones say what opens
  them). Townsfolk say a line. **No quick menu:** everything is reached by
  walking there. Coming home, you arrive just inside the gate you left by.
  A bank and more buildings can come later.
- **Gold sinks (2026-12-07), all at the smithy** (numbers in
  `data/town.json`, placeholders):
  - **Rotating stock:** 5 items, magic or better (30% rare), **new stock
    after every run.** Item level is the deepest drop of the furthest
    dungeon you've cleared (2 before any clear). Price is 4.5x the sell
    price (a rare is about 100-130 gold, against 20-40 gold per run now).
  - **Gambling:** pick a slot, pay a flat price (25 + 6 per item level)
    for an unknown item for it: always magic or better, with the usual odds
    of rare and unique.
  - **Reforging:** pay to reroll a magic or rare item's bonuses, keeping
    its base, rarity and item level (15 + 4 per item level, double for
    rares). The new roll replaces the old one. Uniques and plain items
    can't be reforged.
- **Floors are generated fresh every run.** Hand-made set pieces
  (shrines, quest rooms, vaults) get dropped into generated floors.
  (2026-12-06)
- **Losing a run:** you lose the loot found on that run, maybe some gold.
  Making it back to town puts everything in your bank. Exact penalty still
  open. (2026-12-06)
- **You keep XP and levels when a run fails** (my assumption, not
  objected to). A bad run still moves the character forward; this is the
  main line between this and a roguelike. (2026-12-06)

## The loop and progression (2026-12-07)

- **The intended loop:** as you unlock things, or get stuck, you re-run
  an earlier dungeon once or twice to level up, try new builds and earn
  gold for gear, then take on the next dungeon. Re-running is meant to
  be worthwhile, not a chore.
- **Difficulty steps up at each new dungeon,** not along a smooth curve.
  The power curve sets the baseline; each dungeon's monsters are set on
  top of it, so a new dungeon is a wall you prepare for. The slight
  overlap in level ranges helps: the top of one dungeon gets you ready
  for the bottom of the next. This also answers the low-level question
  from Scaling: tune each dungeon against the bot rather than trusting
  the raw curve.
- **Levels are double-edged.** Character level (the same thing as
  Adventurer level) gives talent points. Each class's own level gives
  its ability unlocks and, once built, how deep into its talent tree you
  can go. So a new class has to be levelled even when your character is
  high, which is part of what re-runs are for.
- **Every class adds its full stats; adding a class never lowers them**
  (decided 2026-12-07, replacing `splitClassStats`). Adventurer gives
  most of the Health growth; the Warrior adds some of its own so it's a
  bit bulkier. Each class has its own mix of stats, which can get wacky,
  so you can stack classes for what you want (a blaster picks every
  class that gives spell damage). Spell damage from any class powers
  every spell and heal. Each class card in the training hall shows what
  it gives now and per level.
  - Adventurer (by character level): 0.6 Health, 0.1 mana, 0.1% crit.
  - Warrior: 0.25 Health, 0.1 armor, 0.15 weapon damage.
  - Pyromancer: 0.1 spell damage, 0.1% crit.
  - Priest: 0.12 mana, 0.06 spell damage.
- **Power share (2026-12-07):** gear is half to two-thirds of your
  stats; levels are kept restrained. A class's stat growth is a small
  ribbon on top. The real reasons to add a class are its **passive**
  (right away), its abilities, and new ways to spend talent points
  (points come from character level, so a class adds options, not
  points). Because gear carries so much, going back to level a new class
  still leaves you with a decent chunk of stats, and the smithy's stock at
  your highest cleared dungeon's level is the way to bootstrap back if
  your gear is poor or sold.
- **Class passives are the signature, and they're flat:** they don't
  grow with level, which keeps them easy to balance and lets them be
  varied. A big part of a build is which three passives you bring
  (Warrior + Priest + something feels very durable).
  - Warrior: 1 mana each time an attack hits you.
  - Pyromancer: your hits do 10% more damage to Burning enemies (was a
    flat +2).
  - Priest: abilities heal 20% more (not potions or the stairs). The
    old overheal-to-Guard is gone (2026-12-07).
- **The first three classes are the simplest versions of their
  archetypes: Warrior, Mage, Priest** (2026-12-07). Warrior is the first
  and most useful to a new character: durability and mana to use the
  Adventurer's tricks. Priest is straightforward healing support.
  - **Mage (new): the glass cannon.** Big upfront damage at range, some
    area damage, fragile and very mana hungry. Unlocked in the Briarwood
    the way the Hermit works now: a wandering scholar ("the bandits stole
    my book"), a bandit somewhere on the level drops the book, bring it
    back and he teaches you magic. Learning to pair it with a mana
    engine like the Warrior is the lesson.
  - **Mage built (first draft, 2026-12-07).** Passive: spells (abilities
    with their own damage) do 15% more. Stat growth: 0.12 spell damage and
    0.08 mana a level, no Health. Magic Missile (1: 3 mana, first enemy in
    a line up to 7), Arcane Blast (3: 7 mana, 3x3 explosion at range),
    Blink (6: 4 mana, teleport up to 4 tiles over enemies), Arcane Lance
    (10: 10 mana, hits every enemy in a line), Starfall (quest, Mage 8:
    14 mana, every enemy in sight). Unlock: "The Stolen Notebook", a
    Wandering Scholar on Briarwood floors 2-4; a Bandit Thug drops the
    notebook. Its quest ability comes from "The Scholar's Test" (clear
    the Briarwood with the Mage out and finish the Captain with a
    spell). Bot: Mage alone is hard (80% first-run deaths, 4.5 runs to
    clear the Briarwood), Warrior + Mage is strong (1.35 runs).
  - **Pyromancer moves to a later unlock,** kit as drafted. For now it
    has no way to unlock (the Scorched Hermit quest became the scholar);
    saves that already have it keep it. It's AoE and
    damage over time, less simple than a pure blaster.
  - **Roughly one class per dungeon,** plus odd side quests later that
    unlock others over time.
- **Class cards in the training hall** show: level and XP, a line on the
  class's role, its passive, its stat growth with your total ("+0.25
  Health per level (+2 for you)"), and its abilities, with ones still to
  come greyed out (hover or tap for details).
- **Mana grows the least of anything.** If Health roughly quadruples
  from level 5 to 40, max mana should only double or triple, and mana
  regained even less. Higher-level characters use more abilities more
  often and get some pricier ones, but keeping mana topped up should
  take a deliberate choice: gear built for mana return, or an engine
  class. Today's numbers fit this (max mana about 18 at level 5 to about
  35-40 at 40; mana per kill and per hit on gear only go from 1 to 2 and
  0.5 to 1).
- **Iron Strike gives Guard equal to half the damage (was all of it).**
  In play, chaining it made you nearly unkillable. Exact ability numbers
  can be tuned later; the direction matters more now. (2026-12-07)
- **XP is split across the active classes only.** Adventurer (your
  character level) gets the whole amount on top, so the fastest way to
  level a class is to bring it along. (2026-12-07)
- **Briarwood is now a step up from the Warren** (bot, 60 campaigns as a
  Warrior: 67% first-run deaths, 2.6 runs to clear; Pyromancer about 74%
  and 4.7). Two-class builds are much stronger now that stats stack
  (Warrior + Pyromancer clears it first time 90% of the time), but the
  second slot only opens after the Briarwood, so later dungeons should be
  tuned against two classes.
- **Rewards lean towards completion.** Quests are where the big chunks of
  XP and gold come from; kills and gold piles give less, so finishing
  things is what pays.
- **Town has one road out, "Dungeons",** at the top of the map instead
  of a gate per dungeon (built 2026-12-07). It lists every dungeon with
  its level range, floors and clears; ones not open yet say what opens
  them. You come home at the road. **The south edge is kept for an
  arena** or some other mode later: a different way to grind and to test
  builds, which some classes might unlock.
- **The quest board has two kinds of quest:** main and unlock quests (the
  story, new classes, new dungeons), and random ones for each unlocked
  dungeon, refreshed so there's always a reason to re-run it.
- **Once per run, a random objective on a middle floor:** either someone
  in the dungeon wants a thing found and brought back to them, or you find
  something there and bring it home to town. Completing it pays out like
  a small quest.
- **Built 2026-12-07 (defaults, open to change):**
  - **Bounties** (`data/bounties.json`): two at a time for each open
    dungeon, always on with nothing to accept. Hunts ("kill 7 Goblins in
    the Warren") keep their count between runs; or clear the dungeon. A
    finished one is replaced next time you're in town.
  - **Run objective:** one per run on the middle floor. Either a lost
    character (trapper, cartographer) wants something found on that
    floor, or something (a locket, a letter) is to be carried home and
    is lost if you die.
  - **Rewards:** kills give 60% of their XP (`tuning.killXp`), gold
    piles are smaller, story quests give XP too (Warren 40, Captain 150).
    Quest and bounty gold goes straight to your purse. Bot, per run:
    Warren 94 XP and 36 gold (was 85 and 20), Briarwood 237 XP and 75
    gold (was 241 and 59). About 40% of XP and 60% of gold now comes from
    finishing things. Difficulty about the same.
- **Gold sinks to come:** a few generic Adventurer abilities bought with
  gold, and per-class things that are mainly gold sinks.

## Time and turns

- **Turn-based on a grid.** Nothing moves until you do; each step or
  ability use is one turn (Dungeons of Dredmor, Mystery Dungeon).
  (2026-12-06)

## Combat

- **Attacks always hit, with a little damage variation.** No miss rolls.
  Crits are the main source of luck, so crit chance is a build stat,
  along with other random-chance effects ("20% chance to...").
  Deterministic play rewards planning; misses feel bad when every action
  costs a turn and mana. (2026-12-06)
- **Dodge is the exception:** a player stat, and occasionally an enemy's
  thing (a slippery or ghostly monster). Otherwise, avoiding hits comes
  from specific abilities and statuses (block, blind), not a roll on every
  swing. (2026-12-06)

## Classes

- **Adventurer is an always-on base layer.** Much simpler than the other
  classes, and it holds the most generic talents (Health, bag space, crit,
  gold find, that sort of thing). Takes a share of XP like any active
  class, so it ends up your highest level. (2026-12-06)
  - **Its abilities are bad versions of many mechanics:** a weak ranged
    hit, a weak heal, a weak stun and so on. You'd rather have a class
    that specializes in it, but it beats having nothing. (2026-12-06)
  - **Its five abilities, one per level 1-5** (numbers to tune):
    Throw Rock (1-3 ranged, free, cooldown), Bandage (L2, heals 10% for 3
    mana), Power Strike (L3, 3 mana for a harder weapon attack; replaced
    Kick, since a pushed enemy just walks back), Wild Swing (all adjacent at
    half weapon damage), Catch Breath (+3 mana, **recharges after 3
    kills**, not on turns). (2026-12-06)
  - **Its talents are about run rewards:** more gold, better magic
    items, more XP and the like, plus some very generic utility.
    (2026-12-06)
- **Up to 3 class slots on top of Adventurer, opened by progress.** You
  start as only an Adventurer; the first slot opens early (after the first
  dungeon), the next two later, so a full build lands mid-game. Exact
  triggers still open. (2026-12-06)
- **Each class levels separately.** A kill's XP is split between your
  active classes (Adventurer included). A class swapped out keeps its
  level. Class level unlocks that class's abilities and gates how deep you
  can go in its tree (see Talents). (2026-12-06)
- **Character level comes from all XP earned** and is where talent points
  come from. (2026-12-06, revised the same day from "talent points per
  class level")
- **Classes are swapped only in town,** so a build is a commitment for a
  run. (2026-12-06)
- **Classes unlock through play:** quests, random shrines, dungeon finds.
  Every class has at least one reliable route (a quest from town, say) as
  well as any random ones, so nobody misses a class to bad luck.
  (2026-12-06)
- **Starting roster of 9, open to more later.** Simple concepts, WoW
  talent-tree scope. The model should take lots of other ideas over time.
  Each has a role in the mana economy (2026-12-06):
  - **Warrior** (was Fighter, renamed 2026-12-06): **the defensive engine.**
    Durability and controlling enemies more than damage. **The first class
    you unlock**, and it pairs naturally with fuelling your Adventurer
    abilities. **Passive: gain 1 mana each time an attack hits you.** No
    mana for hitting or killing: it's about enduring a fight. (2026-12-06,
    after playtest; replaces "momentum + defense".)
    - **Mana-back-on-crit belongs to the Rogue,** not the Warrior: there's
      no reliable way to get crits early, so it's an optional bonus at
      best. (2026-12-06)
    - **Settled (2026-12-06): passive = +1 mana each time an attack hits
      you; abilities = Iron Strike, War Cry, Brace, Charge, and Bloodlust
      (quest).** Iron Strike 1, War Cry 3, Brace 6, Charge 10; Bloodlust's
      quest needs Warrior 8.
    - **Five abilities.** Numbers to tune. (Cleave dropped: enemies rarely
      crowd you.) **Iron Strike** (L1, ~1.3x weapon, and you gain Guard
      equal to the damage dealt; replaced Heavy Strike, which was the
      same move as the Adventurer's Power Strike, and feeds durability
      instead. Not shield-themed, by request), War Cry
      (L2, enemies within 3 tiles deal ~30% less damage for 5 turns),
      Brace (L4, half damage for 3 turns, +1 mana per hit taken),
      Charge (L6, rush up to 5 tiles, stun), Bloodlust (quest, 6 turns:
      each hit lands heals 2 and gives +1 mana). (2026-12-06)
  - **Rogue:** crits, poison, stealth, backstabs. Engine: mana from crits
    and kills.
  - **Ranger:** bows, traps, a pet. Thrifty: cheap abilities, some free on
    cooldowns.
  - **Pyromancer:** fire, burning ground, explosions. The big spender.
    **Settled (2026-12-06):** mechanics are area damage and Burning.
    Passive: your hits do +2 flat damage to Burning enemies (no mana
    recovery; that's for talents). Firebolt 1 (ranged hit + short Burn),
    Fireball 3 (3x3 blast + Burn), Immolate 6 (no hit, long heavy Burn),
    Wildfire 10 (every Burning enemy in sight takes its remaining Burn at
    once, and the fire spreads to its neighbours), Firestorm (quest, 5x5
    blast, long cooldown). Fire Nova dropped: area hits only next to you
    rarely pay.
  - **Stormcaller:** chain lightning, slows, knockback. Spender that gets
    more efficient against crowds.
  - **Priest:** heals, Guard and holy damage. Spender; healing is pricey
    on purpose. **Settled (2026-12-06):** mechanics are healing and holy
    damage. Passive, Overflow: healing past full Health becomes Guard,
    only when you have no Guard. Smite 1 (ranged holy hit), Mend 3 (flat
    heal), Blessing 6 (flat Guard; was Holy Shield), Renew 10 (heal over
    time), Consecrate (quest: the 3x3 ground around you hurts enemies on
    it for 5 turns). Heals and Guard grow with Priest level.
  - **Druid:** hybrid. Bear form melee, roots, heals over time. Engine in
    bear form, spender out of it.
  - **Necromancer:** summons from corpses, life drain, curses. Corpses are
    its resource, a second kind of engine.
  - **Paladin:** hybrid. Melee plus holy, auras, smites that heal. Half
    engine, half spender.
- **Example synergies the roster should allow:** Warrior + Pyromancer
  (build mana trading blows, spend it on fire at melee range); Rogue +
  Necromancer (crit kills leave corpses and refund mana); Stormcaller +
  Ranger (traps bunch enemies, chain lightning hits the pack).
  (2026-12-06)
- **First playable version: Warrior, Pyromancer, Priest** (one engine, one
  spender, a healer), enough to test the mana loop and whether healing
  costs enough. Rogue is the first one added after. (2026-12-06)
- **Each class has basic abilities that unlock with its level, plus a
  talent tree.** (2026-12-06)
- **Talent trees are classic WoW style:** talents with ranks, deeper rows
  unlocking as you spend points in the tree, a signature talent at the
  bottom. Smaller than WoW's: a capstone around 31 points at most,
  probably lower, since there are so many class combinations to design
  for. (2026-12-06)

## Talents

Trying this to start and seeing where it ends up (2026-12-06):

- **One tree per class, classic WoW style.** Talents appeal to the class
  at large (no strict branches). **Each even tier holds exactly one
  one-point talent that changes an ability,** so the build question is
  how deep you go in each class to reach the ones you want. Reaching the
  capstone takes about half the tree. (2026-12-06)
- **Layout (checked):** 7 tiers. Tiers 1-6 each hold **two ranked
  talents of 3 ranks.** Tiers 2, 4 and 6 also hold the **one-point
  highlight.** Tier 7 is the capstone alone. A tier opens once you've
  spent enough in that tree overall: **every 3 points** (0/3/6/.../18).
  The tree holds 40 points (6+7+6+7+6+7+1).
  - The big talents are your **4th, 10th and 16th point** in a tree at
    the earliest, and the capstone your **19th** (47% of the tree).
  - Those are the breakpoints a build plans around: dip 4 for the first
    big change, 10 for two, 16 for three, 19 for everything.

- **One pool of talent points from character level,** spent across your
  active classes' trees and Adventurer's as you like, the way classic WoW
  split points across three trees. Go deep in one class or spread out.
- **Class level gates tree depth.** A row needs a minimum level in that
  class (say row 4 of Pyromancer needs Pyromancer 12), so a new class
  can't jump to its capstone on spare points. This also covers most of the
  catch-up worry for newly unlocked classes.
- **Points refund when a class is swapped out in town, and respec in town
  is free.** Points never get stranded in a benched tree.
- **No talents that only matter in town** (sell prices, shop discounts).
  Respec is free in town, so you'd swap them in to shop and back out.
  Talents act during runs. (2026-12-06)
- **35 talent points at max level,** for now. That's a capstone plus a
  second class's third highlight (19 + 16), and never two capstones.
  Going deep means giving something up. (2026-12-06)
- **Adventurer tree, built (2026-12-07)** for testing the talent system
  while the other classes' kits settle. Numbers are placeholders, in
  `data/talents.json`. Theme: run rewards plus generic utility.
  - T1: Prospector (+10% gold/rank), Quick Study (+4% XP/rank).
  - T2: Keen Eye (magic-or-better gear 20% more likely/rank), Deep
    Pockets (+1 Health Potion per run/rank; used first, don't come home).
    Highlight **Scout**: stairs shown on arrival.
  - T3: Hardy (+3 max Health/rank, flat), Lucky (+1% crit and dodge/rank).
  - T4: Forager (+10%/rank chance of an extra potion per floor), Field
    Medic (potions restore +10%/rank). Highlight **Sling**: Throw Rock +2
    range and dazes for 1 turn (a weak stun, per the Adventurer theme).
  - T5: Treasure Hunter (+1 item level/rank), Second Breath (Catch
    Breath +1 mana/rank).
  - T6: Trailwise (stairs restore +5% Health and mana/rank), Old Hand
    (Bandage +2 heal and Power Strike +10%/rank). Highlight **Magpie**:
    pick up gold and potions within 2 tiles.
  - Capstone **Fortune's Favor**: bosses drop an extra item, rare or
    better.
  - Changed from the first draft: Tumble (changed Kick, now gone) became
    Sling; Hardy is flat Health, not %; a cooldown-cutting Old Hand became
    a Bandage/Power Strike boost, since a near-free Throw Rock every turn
    would be too strong; Scavenger became Trailwise (it overlapped
    Prospector).
  - Adventurer highlights can be utility rather than ability changes.
- **Testing switch (temporary, 2026-12-07):** a checkbox in town's
  Talents panel grants the full 35 points, since normal play only reaches
  a few points so far. Remove it once the other trees exist.
- **Saved builds (design goal, build later).** (2026-12-07) Part of
  the replay value is coming up with builds and switching between them.
  In town, wherever you swap classes and spend talents, you can save the
  current build under a name and load it later. Loading shows a preview
  first: the classes (and their levels), how the talent points are spread
  across the trees, and the abilities on the bar. Still open: whether a
  build also remembers gear.
- **Max character level 40.** Levels 1-5 each give a basic Adventurer
  ability (5 in all, the class maximum). From level 6 on, every level
  gives one talent point: levels 6-40 are exactly the 35 points.
  (2026-12-06)

## Abilities and mana

- **One shared mana pool, plus cooldowns on the big abilities.**
  Potions top it up. As a run goes on you're struggling not to run dry;
  that's the point. (2026-12-06)
- **Nothing that restores a resource for free can recharge on turns
  alone,** or you'd pace back and forth and spam it. Cooldowns are fine
  on everything else. (2026-12-06)
- **Mana comes back from doing things, not from waiting or walking.**
  Kills, the stairs and class abilities and passives restore mana.
  Walking around gives nothing: **exploring new tiles no longer gives
  mana** (changed 2026-12-06 after playtest; it read as passive regen and
  invites running in circles). Mana is a reward for pushing forward, and "how do I
  make mana" is a build question from the start. Picked over hunger
  (a second resource competing with mana) and a pure floor timer.
  (2026-12-06)
- **No passive Health regen.** Health comes back from heals (mana),
  potions and food (loot), and a partial refill when you take the stairs.
  Every point of Health is a resource decision, which gives Priest and
  Druid a clear job that still costs something. (2026-12-06)
- **Passive regen of Health or mana is the exception,** found on items,
  talents or other effects, never the baseline. (2026-12-06)
- **Healing is a trade of resources, not the obvious best pick.** Every
  heal costs mana that could have gone to killing things, so a healer
  class isn't automatically worth a slot. (2026-12-06)
- **Warrior and Rogue are "engine" classes:** they get more ways to
  regenerate mana than the casters, and that's part of their appeal. A
  Warrior/Pyromancer build is a Warrior feeding the Pyromancer's mana, not
  just a tank next to a damage dealer. (2026-12-06)
- **Talents are parked for now** (2026-12-06). First settle each class's
  five abilities and its passive, and the class-level schedule for
  unlocking them.
- **Every class unlocks abilities on one schedule: class levels 1, 3, 6
  and 10, and a fifth from a quest** that needs about class level 8 to
  take. Front-loaded so a late class is useful within a few runs; every
  build has its full kit by about character level 15-20, and the levels
  after that are for talents. (Adventurer is the exception: character
  levels 1-5.) (2026-12-06)
- **No damage bonuses by monster type** (no "double vs undead").
  (2026-12-06) Tags like undead can stay on monsters for other uses.
- **Healing is mostly flat, not a % of max Health.** Ability heals and
  Guard are fixed numbers that grow with class level. **Potions and the
  stairs' refill stay %** (they don't grow with any level, and the stairs
  are a pacing tool). Some effects make sense as %, but most should be
  flat. (2026-12-06)
- **Every class has a small passive** of its own, like the Warrior's
  mana when hit. (2026-12-06)
- **Good mana recovery belongs to the engine classes, not every class.**
  Finding mana is part of the tension of your build. A caster gets by on
  the basics everyone has (kills, the stairs, potions, Adventurer's Catch
  Breath) and leans on an engine class or talents for more. Mana-back
  effects for other classes go in talents (e.g. a Pyromancer talent:
  Burning enemies that die give mana). (2026-12-06, revises the earlier
  "every class has some way to recover mana".)
- **Each class has at most 5 abilities,** one of them possibly gated
  behind a quest. (2026-12-06)
- **Your loadout is a mix of talents and the abilities you choose to
  bring.** The ability bar is that choice. (2026-12-06)
- **Each class has a couple of mechanics, and you choose what to flex
  into.** Pyromancer, for example, is a mix of area damage and damage over
  time; your talents and picks lean one way or the other. (2026-12-06)
- **A short ability bar,** about 6-8 slots on number keys, filled from all
  your active classes. With three classes you'll have more abilities than
  slots, so choosing the bar is part of the build. (2026-12-06)

## Synergy

- **Don't make the trinity the answer.** Tank + healer + damage shouldn't
  be the obviously good combination. Synergies come from mechanics that
  feed each other: one class makes a resource or a status another cashes
  in, one sets up positions another exploits. The engine classes feeding
  mana is the first example. (2026-12-06)

## Gear

- **You can swap gear mid-run** from the bag. It's free (2026-12-07; it used to take a turn), and the dungeon waits while the bag is open.
  (2026-12-06) What a death costs you for gear worn mid-run is still
  open; for now a death undoes every swap and loses the bag.
- **Absorb-damage effects are called Guard** (not "shield"), whatever
  grants them. (2026-12-06)
- **Mostly random loot, with some hand-made uniques** (Diablo 2 style).
  Everyday drops roll a rarity and bonuses from a small pool of dedicated
  stats (crit, dodge, mana from kills, fire damage...), named simply
  ("Boots of the Fox"), so loot can nudge you toward a class combo. A few
  specific uniques with build-defining effects get thrown in for fun, as
  rare drops and boss rewards. (2026-12-06)
- **A short slot list:** weapon, offhand, helmet, chest, gloves, boots,
  ring, amulet. (2026-12-06; gloves added the same day as a home for
  attack stats like crit and weapon damage, so offense builds have more
  than the weapon and jewelry to chase.)
- **Stats are spelled out; no attributes.** (2026-12-06) Gear, levels
  and talents give the stat directly ("+5 Health", "+2 spell damage",
  "+4% crit"), with no Strength/Intellect layer that converts into them.
  The numbers are small, so a conversion layer would mean fractions and
  mental math; dedicated stats keep loot pointing at specific class
  combos; and with up to three classes there'd be awkward rules for what
  an attribute powers. Build choices come from talents and gear instead.
- **Dual wielding: anyone can put a one-handed weapon in the offhand
  slot.** (2026-12-06) Your weapon hits (basic attacks and weapon
  abilities like Power Strike) add 40% of the offhand weapon's rolled
  damage, in the same hit: no second attack, no extra turn. It does
  nothing for spells. The offhand weapon's own bonuses count as normal.
  The trade is giving up the buckler (armor) or tome (mana). Later, a
  Rogue passive or talent can make it better (a bigger share, offhand
  crits), so it becomes the Rogue's thing without locking anyone else out.
  Two-handed weapons are the natural counterpart, left for later.

## Scaling

**Target scale (2026-12-07).** Measured first:
with today's straight-line formulas, gear at item level 40 would give
60%+ crit and dodge, +24 mana per kill, and armor that zeroes most hits,
and levels alone already grow Health about 5.5x. The target instead:

- **About 4x growth in power from level 5 to level 40** (halved from a
  first proposal of 8x), with monsters growing to match, so fights take
  about as many hits at 40 as at 5. Rough figures: Health ~40 to ~160,
  weapon and spell hits ~5 to ~20.
- **Levels give a quarter of the growth at most; gear gives the rest.**
  Levelling is about what you can do (abilities, talent points, class
  unlocks), not raw numbers: under 1 Health per level across all
  classes, tiny damage gains. A level-40 item is about 4x a level-5 one,
  so loot, the smithy and the death penalty matter most. Talents stay
  mostly effects and utility, not stat piles.
- **Mana grows only about 2x** (16 to ~32), with ability costs mostly
  flat, so the mana tension holds at every level.
- **Percentages and mana trickles don't grow with item level:** crit and
  dodge keep fixed small ranges (20-30% totals at most, capped); mana per
  kill or hit tops out around +2-3.
- **To get there:** each dungeon gets a level range that sets monster
  stats and item level; armor becomes a percentage reduction weighed
  against the monster's level, not flat subtraction; flat heals grow
  about 4x to keep pace with Health.

**The formulas (built 2026-12-07; code in `js/scale.js`).**

- **One power curve, P(L) = (L + 7) / 12:** 0.67 at level 1, 1.0 at 5,
  2.25 at 20, 3.9 at 40 (the two numbers are `power` in `tuning.json`).
  A gentler curve for mana, H = (1 + P) / 2, about 2.5x by level 40.
  Data files write monster stats and weapon damage **as at level 5**; the
  curve does the rest.
- **Max level 40.** (Early ranges changed 2026-12-08: see "Unlock order and
  early pacing" at the end.) Each dungeon has a level range that overlaps the
  next one slightly: Warren 1-4, Briarwood 4-9, then planned 8-13,
  12-17, 16-21, 20-25, 24-29, 28-33, 32-37, 36-40. Floors spread evenly
  across the range (Warren floors are 1, 2, 4; Briarwood 4, 5, 6, 8, 9).
  - **Penciled in (2026-12-08): about 12 dungeons** on that plan, Warren
    and Briarwood plus ten more. Ten unlockable classes (three out now)
    leaves seven for ten dungeons, so roughly one class per dungeon still
    works, with some dungeons giving a quest ability or unique instead
    and the arena possibly taking a class or two. The designer may want
    longer dungeons and/or narrower level ranges per dungeon, especially
    later in the game, so treat the ranges above as a starting point.
- **Monsters:** Health, damage, armor and XP are their level-5 numbers
  times P of the floor's level. XP grows with it, so levelling keeps
  pace with the steeper XP curve.
- **Loot:** an item's level is the level of the monster or floor it came
  from; bosses drop one level higher. The smithy sells at the top of the
  furthest cleared dungeon's range (level 2 before any clear).
- **Player levels:** base 30 Health, 12 mana, 5% crit, 3% dodge, plus
  each class's per-level stats in full (see "The loop and progression").
- **Gear:** weapon damage is its level-5 range times P (Short Sword 4-6,
  Hand Axe 3-8, Mace 5-6 at level 5). Bonuses: Health 6P, mana 3H, armor
  1.5P, weapon damage 0.8P, spell damage 1.25P, crit and dodge 2.5% +
  0.05% per item level, mana per kill 1 (2 from item level 30, weapon,
  ring and amulet only), mana per hit 0.5 + 0.0125 per item level. Bases:
  Buckler 1.5P armor, Tome 3H mana, Cap 3P Health, Jerkin 5P Health,
  Chain Shirt 2P armor; Gloves and Boots a fixed 2% crit or dodge.
  Uniques' Health and Guard grow with P; their percentages stay fixed.
- **Caps:** crit 35%, dodge 30%.
- **Armor is a share now:** a hit loses armor / (armor + 10 x P(monster
  level)) of its damage, at most 60%, and always does at least 1. 5 armor
  turns away 33% from a level-5 monster but only 11% from a level-40 one,
  so armor has to keep up with the dungeon.
- **Abilities:** Throw Rock hits for half your weapon damage instead of a
  fixed 1-3. Bandage heals 4 x P(character level). Burn ticks add a third
  of your spell bonus. Other spells, heals and Guard stay base + spell
  bonus.
- **Tuning against the bot (2026-12-07).** Same sample sizes, old vs new:
  Warren first-run deaths 59% vs 57%, runs to clear 2.5 vs 2.8;
  Briarwood as a Warrior 70% vs 55%, 2.6 vs 2.3; as a Pyromancer about
  the same (70%, ~3.5). To get there the Briarwood monsters' level-5
  numbers ended up about 40% below a straight conversion (a wolf is 5.5
  Health, 1-2 damage at level 5), because at those levels a player
  grows much less than P: most Health is still the flat base, and the
  Warrior no longer gains +0.5 damage and +5 Health a level. Expect each
  new dungeon's monsters to be set against what a player actually has
  there, checked with the bot, rather than trusting the raw curve.
- **Old saves** keep the stats their items rolled with; new drops use
  the new curves.

## Art and presentation

- **Pixel art / sprites, kept simple.** Plan: small pixel grids drawn in
  code and kept as data, so the art is ours. A free CC0 tileset is an
  option if the designer wants it; record the source if so. (2026-12-06)
- **Sprites: Kenney's 1-Bit Pack** (CC0, kenney.nl; licence kept in
  `assets/kenney-1bit/License.txt`). (2026-12-07) The sheet is one colour,
  so each sprite is tinted in code with the colour the data already gives
  that monster, item rarity or potion. The hero is teal, a colour nothing
  else uses. The sprite for each thing is picked in `data/sprites.json`;
  anything without one falls back to the old lettered disc. Credit to
  Kenney isn't required, but we give it in the README.

- **Turns play back in order** (built 2026-12-07). Your action plays
  first, then each enemy that attacks, one after another. Ranged attacks
  and abilities fire a small projectile from the attacker to the target
  (arrows turn to face where they fly; rocks, fire, magic and holy light
  for abilities), and the damage number and flash land when it arrives.
  Melee attacks lean into the target. Explosions and shouts spread a
  ring; Arcane Lance draws a beam. Enemies killed this turn stay on
  screen until the hit lands. While a turn plays back, your next command
  waits and runs as soon as it's done. No sprite frames: the Kenney sheet
  has none, and sliding and flashing suit the 1-bit look.

## How we're building it

- **First playable (2026-12-06):** town with a shop and character screen,
  The Goblin Warren (5 floors, Goblin Chief at the bottom), Adventurer +
  Warrior, mana from action, no Health regen, potions and escape scrolls,
  death loses the run's finds. Warrior is unlocked from the start for now,
  rather than after the first dungeon, so there's something to test.
  Placeholder art: coloured tiles and lettered discs.
- **First difficulty pass, by bot (2026-12-06):** a simple bot with a
  fresh character clears the Warren on its first run about 11% of the
  time and dies mostly to the Chief; by the second run it clears about
  80%. A human should do better. Numbers in `data/`; `tools/bot.mjs`
  re-measures.
- **Pyromancer and Priest drafted (2026-12-06, for review; Pyromancer
  since settled, see Classes).** Priest: Smite (double on undead; Skeletons are undead), Mend, Holy
  Shield (soaks damage), Renew (heal over time). Numbers in
  `data/classes.json`, marked `"draft": true`. All three classes are
  unlocked from the start for testing; class slots open with clears (2nd
  after the first Warren clear, 3rd after the second), swapped in town.
  The ability bar can be reordered in town.
- **Bot findings, second pass (2026-12-06).** Runs to first clear of the
  Warren from a fresh save, after the changes below:
  Warrior 2.2, Priest 3.1, Pyromancer 5.2, Pyromancer+Priest 5.3,
  Warrior+Pyromancer 1.4, Warrior+Priest 1.5, all three 1.9.
  - **The engine idea works.** Pyromancer alone is short of mana on ~10%
    of turns; with Warrior alongside, ~3%. Warrior + Pyromancer is the
    strongest pair, ahead of Warrior + Priest.
  - **Builds with no engine struggle.** Pyromancer alone and Pyromancer +
    Priest take 5+ runs. That may be right (they need an engine), or
    casters may need some self-sufficiency, probably through talents.
    Designer's call.
  - **Mana made leaner** so spenders feel it: 1 mana a kill (was 2), 15%
    on the stairs (was 25%), 0.08 a new tile (was 0.15).
- **Superseded 2026-12-07 (every class now adds its full stats; see
  "The loop and progression"). Was: class Health and mana growth is
  shared between active classes** (`tuning.splitClassStats`). Before
  this, each class added its full Health and mana per level, so two
  classes were simply bulkier than one and Warrior + Priest won its first
  run 99% of the time, the tank + healer answer we wanted to avoid. Now a
  second class adds abilities, not bulk. Adventurer's growth stays its
  own. Needs the designer's OK; set it to false to compare.
- **Gear drafted (2026-12-06, for review).** `data/gear.json`: 11 base
  items over the 7 slots; rarities normal 55% / magic 33% (1 bonus) /
  rare 11% (2-3 bonuses) / unique 1%; 9 bonuses ("of Vigor", "of the
  Mind", "of Precision", "of the Fox", "Sturdy", "Sharp", "of Embers",
  "of Hunger", "of Fury") that scale with item level (= floor). Three
  uniques: Kindling Band (Warrior hits on Burning enemies give mana, the
  Warrior-feeds-Pyromancer piece), Chief's Cleaver (sometimes from the
  boss), Martyr's Shroud (shield when hit). One gear item per floor, 12%
  from a monster, two magic-or-better from the boss. Found gear is lost on
  death like other run loot. Equip, compare and sell in town only for now.
  - **Superseded 2026-12-08:** "of Hunger" and "of Fury" are gone (see
    "Gear raises max mana; it doesn't regenerate it"), and Kindling Band
    and Chief's Cleaver got new stats.
- **Bot: gear barely moves runs-to-first-clear** (Warrior 2.3 to 2.3,
  Warrior+Pyromancer 1.4 to 1.3), since a death loses the run's finds and
  the first clear comes within a couple of runs. It should matter more
  over a longer game with more dungeons.
- **Bot, Briarwood (2026-12-06, 40 campaigns, Adventurer + Warrior fresh
  from the tutorial).** About 35-40% of first tries clear it, 2.1 runs on
  average; deaths are spread over the floors, with the Captain the
  biggest share. Crowding rose: 2+ enemies adjacent on ~22% of melee
  turns, up from ~8% (that figure includes the tutorial runs, so the
  forest alone is higher).
- **Bot, tutorial Warren (2026-12-06, 150 campaigns, Adventurer only).**
  Cut to 3 floors with a softer Chief (30 Health, hits 2-4, no armor,
  calls 2 rats): about 43% of first runs clear it, 2.2 runs on average,
  and nearly every death is at the Chief. The bot is greedy, so a person
  should do better: "you might fall to the Chief once". At the old
  numbers (75 Health Chief on floor 3) an Adventurer almost never won.
  A Warrior now clears it in about 1.1 runs.
- **Bot, after building the new Adventurer and Warrior sets (2026-12-06,
  60 campaigns each).** Runs to first clear, before → after: Warrior
  2.2 → 2.4, Warrior+Pyromancer 1.4 → 2.2, Warrior+Priest 1.5 → 2.0,
  Pyromancer 5.2 → 4.6.
  - The Warrior now spends its own mana: it reaches each floor at about
    60% mana instead of 90-100%. That fixes "an engine with nothing to
    spend on".
  - But Warrior+Pyromancer lost its lead: the bot's Warrior spends what
    it used to hand to the Pyromancer. A player can choose to feed the
    caster; the bot spends greedily. Worth watching when talents land
    (momentum talents should make feeding pay).
- **Finding: enemies rarely crowd you (2026-12-06).** Bot, 60 campaigns:
  you're in melee about 6-9% of turns, and in ~90% of those only one
  enemy is adjacent (2 adjacent ~10%, 3+ about 1%). Monsters trickle in
  through corridors. Adjacent AoE like Cleave is rarely worth a slot at
  this density; ranged blasts (Fireball) catch more. Packs or rooms that
  wake all at once would change this.
- **Finding: with only Warrior, mana is never short.** The bot arrives on
  each floor at 90-100% mana. Warrior is an engine with nothing to spend
  on; the mana squeeze should show up once Pyromancer (a spender) is in.
  Check this again then.

- **Settle the design before building.** (2026-12-06)
- **Build the whole loop small first:** Adventurer plus 3 classes (one
  melee, one caster, one healer-ish), one or two dungeons, then play it
  and grow. Classes, abilities, talents, monsters and items live in data
  files from day one, so adding content is mostly a design job.
  (2026-12-06, my recommendation)

## Town UI: full-screen pages (decided 2026-12-07)

The big town places get a full-screen page instead of a scrolling popup;
small ones (general store, quest board, signpost, the road out) stay as
popups. Training hall first, the cottage next.

- **Training hall:** your build across the top (Adventurer, always there,
  plus the three slots with level and XP). Down the left, every class you
  have or can get from a quest; arrow keys flip through them. A class that
  isn't yours yet says which quest gives it. The middle shows the picked
  class (role, passive, stat growth, abilities) with a button to put it in
  a slot, swap it for one that's in, or take it out, and the ability bar
  under it. The right shows the picked class's talent tree, or the
  Adventurer's while that class has none.
- **Cottage:** what you're wearing, one tile per slot, and your stats at
  your character level on the left. The stash is a grid of item icons in
  the middle, bordered in their rarity colour with the item level in the
  corner, and filters by slot. Pick anything and it shows on the right
  with Equip, Sell or Take off, what wearing it would change, and the
  item it would replace. On a phone: stash, then the picked item, then
  what you're wearing.
- **Builds:** save the current classes, talent points and ability bar
  under a name; load or delete from the left column. Gear isn't part of a
  build. Loading skips classes you no longer have, and refunds talents if
  it spends more points than you have.

## Millbrook's layout (2026-12-07)

The town is laid out as the errand you run after a dungeon, along one
winding path. You arrive in front of your cottage (stash, sell), pass the
signpost, then the training hall, then climb to the market square: the
Market (the general store and the smithy rolled into one place to spend
gold) with the quest board beside it. The road out to the dungeons is
past that, in the north-east corner. A side path runs south from the
market for the arena later, and another to the pond. The map is lopsided
on purpose: tree clumps, a fenced garden, a pond.

- **Folk** have a few lines each and say them in turn. Their lines can
  change once a quest is done (the miller after the Warren, the trader
  once the Bandit Captain is gone). Story characters move into town when
  their quest is done: the Wandering Scholar stands by the training hall
  after you return his notebook.
- **Speech bubbles:** whatever a person says shows in a box over their
  head until you move. In dungeons it also goes in the log; things that
  just happen (loot, damage) stay in the log only.

## Who you are, and save slots (2026-12-07)

- **A title screen with three save slots.** Each shows your look, name,
  character level, classes and when you last played, with Play (or New
  game) and a Delete that needs a second click. The old single save
  became slot 1. A Save slots link in the town HUD goes back to it; the
  signpost's "start over" went, since Delete covers it.
- **Your name and look are picked at your cottage,** which has a ! until
  you've named yourself; a new game's welcome line points you there.
  Sixteen sprites to pick from (sprites.looks), always tinted the
  player's teal so you stand out from everyone else. The name shows in
  the town HUD and on your slot.
- **The job board, market and cottage are full-screen pages** laid out in
  columns so nothing needs scrolling on a laptop screen.

## The first few minutes (2026-12-07)

A new game starts in front of your cottage with no gold, four Health
Potions and a Mana Potion. You can walk around and look in the buildings,
but there's not much to do in them yet. The signpost next to the cottage
has a ! until you've read it (controls and how things work).

- **The gate:** the road out is shut by a gate with fences either side
  until you talk to the **Guard Captain**, who stands by the job board
  with a ! over his head. He wants to know you can handle yourself and
  sends you to clear the goblins under the mill; deal with their Chief and
  he'll teach you to fight (the Warrior class). Talking to him gives the
  Warren quest and the gate is gone for good.
- **Handing in:** nothing pays out on the spot. Handing finished work in
  is its own little moment of achievement, so every reward waits until
  you're back in town:
  - **To whoever gave it:** the Warren goes back to the Guard Captain. The
    Wandering Scholar takes his notebook in the Briarwood but says to find
    him in Millbrook, and teaches you the Mage there. They get a ? until
    you talk to them. In data, a folk entry with `gives` or `takes`.
  - **At the job board:** board quests (the Bandit Captain, the pilgrim's
    shrine, the class trials), finished bounties, and the run's objective
    (helping a traveller, bringing something home). They sit under "Ready
    to hand in", each with its own Hand in button, and the board has a ?
    while anything's waiting.
  - **One click each, on purpose.** There's no "hand in everything": each
    job is a separate reward, with a little pop on the note and your gold.
  - The amounts haven't changed, only when you get them.
  - In the dungeon, the objectives list ticks off what you've finished
    ("✓ The Lost Pilgrim. Get it home to the job board.").
- **Story characters move to town when you take their quest** (2026-12-07).
  Meet the Wandering Scholar in the Briarwood, take his job, and he heads
  back to Millbrook to wait for you. There's no dropping a story quest, so
  he's there whatever happens on the run. Town fills up with people as
  the story moves, which is a visible sense of progress.
  - Markers: a grey ? over him while the quest is underway, a yellow ? once
    you've got what he wanted, nothing once it's done.
  - He has 'waiting' lines while it's underway ("No notebook yet? One of
    the thugs has it. The big one. They're all big.").
  - The notebook has to get home. Bring it back alive (clear the forest or
    read an Escape Scroll) and the quest is finished; hand it to him in
    town for the Mage. Die with it and it's gone; a thug drops another.
- **What a death keeps** (2026-12-07, revised the same day). You keep
  your XP and your quest progress: quests and bounties you finished on the
  run, and hunt kills counted. You lose what you were carrying (gold and
  gear found, quest items like the Scholar's Notebook) and the run's
  objective, which needs you to get home. The end screen lists what was
  lost. The reason: pushing into new content shouldn't wash you out
  entirely when a run goes wrong, so the simple jobs act as a
  consolation prize.
  - Briefly before this, a death lost everything finished on the run.
    Bot: that took runs to clear from 2.56 to 3.15 (Warren) and 2.52 to
    3.56 (Briarwood). Keeping quest progress brought it back to 2.75 and
    2.60.
- **Jobs come in kinds, one of each per dungeon** (2026-12-07). Pushing
  into a new dungeon shouldn't wash you out if a run goes wrong, so every
  dungeon offers a mix:
  - **Quick job:** a hunt ("kill 11 Rats"), smaller reward. Kills count
    across runs and survive a death, so it's the consolation prize.
  - **Big job:** clear the whole dungeon, bigger reward.
  - **Found inside:** the lost traveller or the thing to bring home, on
    the middle floor. Once you've met them or picked it up it's yours
    until it's done; you won't find another in that dungeon. It pays only
    if you get out alive. Die and you lose what you were carrying for it,
    not the job: the traveller is still waiting next run and the item is
    somewhere new on that floor.
  - Story and unlock quests (the Bandit Captain, the pilgrim, the class
    trials) are separate, under "Special".
  - **The job board** has a tab for Special and one per open dungeon, so
    it can grow as dungeons open. "Ready to hand in" stays on top.
  - **You take every job yourself** (2026-12-07). Jobs go up untaken
    with a Take it button, like the special quests; only taken ones count
    kills and clears and show in your objectives. The board, and the tab,
    gets a ! when there's one to take. A dungeon's big job ("clear it
    again") only goes up once you've cleared it.
  - Bot check: Warren 61% first-run deaths, 2.73 runs to clear, 73 XP and
    31 gold banked per run; Briarwood Warrior 74%, 2.74 runs, 208 XP and
    64 gold. A touch slower than with two random bounties (sometimes two
    hunts), since a lost run now has only one hunt to pay out.
- **Escape Scrolls only work with no enemies in sight** (2026-12-07). A
  way to leave while you're ahead, not a panic button mid-fight; you have
  to break line of sight first. The button greys out while enemies are
  in view.
  - Bot check: XP and gold per run are unchanged (Warren 77 XP, 35 gold
    without the Warren quest's 40 XP, now paid by the Captain; Briarwood
    Warrior about 230 XP, 75 gold). The Briarwood got a bit harder,
    first-run deaths 67% to 72% and runs to clear 2.23 to 2.52, because
    hunt-bounty and objective XP no longer levels you up mid-run. Left as
    is for now.
- **The Captain warms up.** Before you've proved yourself he's gruff
  ("Mill's up the north road. Goblins are the short ones. Off you go."),
  and after the Warren he's friendlier. A little arc like that is fun now
  and then, not for everyone.
- **The job board** (was the quest board) is empty until then, bounties
  included.
- **Quest markers:** a yellow ! over anyone or anything with something for
  you (the Captain, the unread signpost, the board when there's a quest you
  can take, the Wandering Scholar and lost travellers in dungeons before
  you've talked to them). A ? when they're waiting on something you've
  found.
- **Objectives** in dungeons, top left: active story quests for that
  dungeon, its bounties with progress, and the run's objective (vague until
  you meet whoever needs help). J or a tap hides it.

## Playing on a phone, and the bag (2026-12-07)

From the designer playing on a phone:
- **Tap-to-walk takes the straightest route.** On a grid with diagonals
  there are many equally short routes, and the search used to take
  whichever it found first, so long walks wandered diagonally. Now, of
  the shortest routes, it takes the one nearest the straight line to where
  you tapped. Same in town.
- **Tooltips on the ability bar: hover with a mouse, press and hold on a
  phone.** A tap used to pop the tooltip too, which covered the map just
  as you were aiming (Throw Rock was the example). Now a tap only uses the
  button.
- **Less clutter on small screens.** The objectives list starts folded on
  narrow screens (a tap or J opens it; your choice is remembered), and the
  minimap is smaller everywhere.
- **The bag is a full page,** like the cottage: a paper doll of what
  you're wearing (head at the top, hands at the sides, you in the middle),
  what you've found this run, your potions, your numbers, and the picked
  item next to what it would replace. You can also take things off into
  the bag. The cottage uses the same paper doll.
- **Changing gear in the dungeon is free** and the dungeon waits while the
  bag is open. The designer: the turn cost rarely mattered, and it won't
  move the balance in any meaningful way. Health and mana keep the same
  share of the new maximum (rounded down), so swapping back and forth can
  never refill either.

## Picking a run back up (2026-12-07)

The designer: if the game crashes, or you have to leave mid-dungeon, you
shouldn't lose the whole run. Not a way to reload after a death.
- **A run in progress is saved after every action** (moves, attacks,
  abilities, potions, gear swaps, the stairs): the whole run as it
  stands, not a seed. The map, what you've explored, every monster with
  its health, items on the floor, your bag, Health, mana, cooldowns and
  effects, and the last 30 log lines. About 5 KB.
- **Loading the slot puts you back on that turn,** in the dungeon. The
  title screen says where you are ("in The Goblin Warren, floor 2").
- **No save-scumming:** there's only ever the latest turn, and a death is
  written the moment it happens, so a reload after dying loads into town
  with the death's losses applied.
- If an update ever changes the game so an old run can't be read, the
  slot loads into town with an apology and your gear as you wore it in;
  that run's finds are lost.

## Whole numbers (2026-12-08)

The designer: avoid fractions on basically everything except crit and
dodge chance.
- **XP is always whole.** Kill XP is rounded (at least 1), Quick Study's
  bonus is rounded, and when XP splits between your classes and doesn't
  divide evenly, the leftover points go to the classes in the first
  slots. Old saves round their XP on load.
- **Damage shows as ranges, never averages.** The stat sheet says
  "6-12, plus 1-2 from your off hand", and comparing a weapon shows the
  range it would become ("damage 3-5 -> 4-6"). The off hand's 40% share
  is rounded on every hit, so it never adds half a point.
- **Class stat growth** shows what a class gives you now and the level of
  the next point ("+2 Health, next point at level 10"), not "+0.25 per
  level". Crit and dodge keep their decimals.
- Mana gains are rounded, and Health and mana after a gear swap round
  down (since 2026-12-07).

## Gear raises max mana; it doesn't regenerate it (2026-12-08)

From the designer's playthrough: mana per kill on gear was too strong
(up to 6 a kill, so abilities were always ready). "I'd rather leave it as
maximum mana, and let players manage it on their own. Worst case, the
engine classes can have it buffed on them."
- **Removed:** "of Hunger" (mana per kill) and "of Fury" (mana per basic
  hit). Gear's only mana bonus is "of the Mind" (max mana).
- **Kindling Band** (unique ring) no longer gives mana on hits against
  Burning enemies. It's now +10% damage to Burning enemies and +3% crit:
  still a Pyromancer piece, no longer a mana engine.
- **Chief's Cleaver** gives max mana (about +5) instead of 2 mana a kill.
- Old saves: each removed bonus turns into an "of the Mind" roll at the
  item's level, and the two uniques get their new stats.
- Every kill still gives the base 1 mana. Mana regeneration now comes
  only from classes (the Warrior's passive, Brace, Catch Breath,
  Bloodlust) and the stairs, which is where the engine classes earn
  their keep.

## Class archetypes, and the Druid (2026-12-08)

The designer's framing for the roster: four kinds of class.
- **Engine:** reliable, good at making mana (Warrior).
- **Damage:** the damage dealers (Mage, Pyromancer).
- **Healer:** a mixed bag, focused on survivability (Priest).
- **Utility:** an even more mixed bag, abilities that don't fit the
  other three. You pick one because your other two already set your
  plan and you want a specific bit of spice to round it out.
- The definitions get firmed up later; each new class will probably mean
  reviewing the existing ones, and that's fine.
- **The fourth class will be the Druid, as the first utility class and
  the first with a summon.** Kit drafted for review in OPEN_QUESTIONS.
  (The roster above had the Druid as a bear-form hybrid; this replaces
  that.)

## Unlock order and early pacing (2026-12-08)

The designer noticed the Briarwood had two unlocks crammed into it: the
Lost Pilgrim (a town quest that sends you to a Briarwood shrine) gives the
Priest, and the Wandering Scholar there gives the Mage.
- **One class per dungeon, in this order:** the Warren unlocks the
  Warrior, the Briarwood the Mage, the third dungeon the Priest, and the
  fourth the Druid. The Pyromancer comes later.
- (The Lost Pilgrim moved to the third dungeon, Greyvein Mine, the same day.)
- **Shorter early dungeons, about a level per floor**, so your builds come
  online sooner:
  - Warren: 3 floors, levels 1-3 (was 1-4). A first clear takes you to
    about level 3.
  - Briarwood: 4 floors (was 5), levels 3-7 (was 4-9; floors are 3, 4, 6,
    7). One clear should usually do it and take you to about level 6 or 7.
    The floor that went was the second-to-last.
  - Third dungeon: 5 floors, about levels 7-11.
- **Later dungeons can be long:** something like 10 floors spread over
  levels 15-18, stepping the enemies up gently, where you're not expected
  to clear every floor every time. The 12-dungeon pencil-in above needs
  redoing with this in mind; not urgent.
- Bot check after the change (150 characters each): Warren 2.37 runs to
  first clear (was 2.85), most at level 3 when they clear. Briarwood as a
  Warrior 1.49 runs (was 2.47), 109 of 150 on the first try, level 6-7 at
  clear; as a Mage 2.46 runs (was 5.11). Mana short 2.4% (Warrior), 8.9%
  (Mage).

## The job board's ! (2026-12-08)

The board shows a ! only for a special quest (story or unlock) you can
take, not for bounties, which are always up. Otherwise it would show a !
all the time unless you took every bounty. A ? still shows when there's
something to hand in, bounties included.

## Greyvein Mine, the third dungeon (2026-12-08)

The designer picked "a mine that breaks into catacombs" over the
fire-themed mine.
- **Greyvein Mine:** 5 floors, levels 7-11, opens once the Briarwood is
  cleared. Floors 1-2 are mine (brown earth): Kobold Diggers, Kobold
  Slingers (throw stones from 4 tiles), Tunnel Spiders in pairs, a few
  bats. Floor 3 is where the kobolds broke through, the first catacomb
  floor (cold grey stone), with kobolds and the first Skeletons. Floors
  4-5 are catacombs: Skeletons (armored), Ghouls (tough), Restless
  Spirits (dodgy and erratic, like bats).
- **Boss: the Hollow Abbot.** He casts bolts from range, brings two
  Skeletons, and raises two more at half Health. 30% chance to drop the
  new unique, Abbot's Censer (amulet: spell damage and max mana).
- **Story:** a new main quest, The Greyvein Dig, goes up on the board
  after the Bandit Captain: her ledger says half the tolls paid for the
  dig. Kill the Abbot. The Trader in town now wonders aloud about the
  toll money after the Captain is gone. Who was paying, and why they
  wanted the abbey dug out, is left open for the next part of the story.
- **The Lost Pilgrim moves here,** so the Priest is the mine's unlock:
  her shrine is in the catacombs, on floor 3 or 4. The quest goes up
  after the Bandit Captain, like the Dig.
- **Bounties:** Kobold Trouble, Spider Season, Lay Them to Rest
  (skeletons), and Close the Dig.
- **New tech:** a floor can have a style ('crypt' is grey stone, in the
  map and the minimap), and a ranged monster can throw something other
  than arrows (stones, magic bolts), with its own words in the log.
- The old level-5 Skeleton (never used) was rewritten for this dungeon.
- Bot check (80 characters each, Briarwood cleared first): Warrior and
  Mage 1.26 runs to first clear, 64 of 80 on the first try, at about
  level 10-12; Warrior alone 1.41 runs. Nearly every first-run death is
  on the Abbot's floor. About as hard as the Briarwood.

## Bare hands instead of the Rusty Sword (2026-12-08)

The designer: rather than getting your rusty sword back when your weapon
slot is empty, fight unarmed with the same damage (3-5 at level 5). It
makes more sense in the story. The weapon slot shows "Bare hands", and
there's no item to look after.

## Auto (2026-12-08)

The designer asked for a key that plays on its own while held:
- An enemy in sight: walk toward the nearest one, and attack once next to
  it (basic attacks only, no abilities or potions).
- No enemy in sight: walk toward the nearest tile you haven't seen. When
  the floor's all seen, it says so and stops.
- F on a keyboard; on a phone, an Auto button you press and hold. One turn
  at a time, at the pace turns play back; letting go stops it straight away.
- With no enemy in sight it heads for whichever is nearer: loot you've
  seen, or unexplored ground. It stops when there's neither.
- It only stops when you let go, so it will walk into a fight at low
  Health.

## A steady ability bar (2026-12-08)

The designer: unlocking abilities mid-run shuffled the bar. Now the bar's
order is kept in the save from the first time it's shown, and never
re-sorted. An ability you gain only goes into an empty slot at the end;
one you took off the bar yourself doesn't come back (save.barSeen). A
locked ability already on the bar unlocks in place. Abilities that are
gone (a class swapped out) just leave the bar.

## Throw Rock costs mana; ability text pass (2026-12-08)

- **Throw Rock** is the Adventurer's introduction to spending mana: 2 mana,
  full weapon damage (was half), recharges in 2 turns (was 4, when it was
  free). The bot's Warren numbers didn't move (2.36 runs to first clear).
- **Ability descriptions** got a pass to read less stiffly, in the rules
  voice with the odd dry line. The designer called Throw Rock's "It's a
  rock." the funniest thing in the project, so it stays exactly as it was.
- Descriptions now fill their numbers from the ability ({range}, {heal},
  {manaGain}, and {more} for how much harder than a normal hit), so talents
  and level scaling change the number without rewriting the sentence.
- The quest abilities' "Until then it's free to try" lines are gone: those
  quests exist now, and the tooltip already says where the ability comes from.

## Locking stash items, and selling the rest (2026-12-08)

Asked by the designer: lock what you want to keep, then sell everything
else at once.
- Lock or Unlock is a button on the picked stash item; a locked item shows
  a small padlock in the grid and can't be sold until it's unlocked. Saved
  on the item (item.locked), so it survives equipping and taking off.
- "Sell all unlocked" names the count and the gold, then asks once. The
  confirmation says if magic, rare or unique items are in the pile.
- "Sell unlocked plain (white) items" is still there, without a
  confirmation since it's only plain items.
- Locking only exists in the cottage for now, not in the bag mid-run.

## The Pyromancer, for now: the Emberwood Staff (2026-12-08)

A stopgap until the Pyromancer gets its own dungeon and a proper quest
giver. Asked by the designer: find an old two-handed staff that deals fire
damage, kill the mine's boss with it, and a mysterious pyromancer in town
agrees to teach you.
- **The Emberwood Staff** (unique, two-handed, never drops at random) lies
  on floor 3 or 4 of Greyvein Mine. Picking it up starts the quest, The
  Emberwood Staff. If you lose it (a death), it turns up again on a later
  run until the quest is done; if it's in your stash, it doesn't.
- Stats: 6-9 damage at level 5 (a one-hander is 4-6), +1 spell damage,
  and its weapon hits set enemies Burning for 2 a turn for 3 turns (both
  grow with item level). Basic attacks and weapon abilities count, spells
  don't.
- **Goal:** kill the Hollow Abbot while wielding it. Then the Hooded
  Pyromancer appears in Millbrook with a ? and teaches the class when you
  talk to her. She stays in town afterwards.
- **Two-handed weapons** are new: a two-hander only fits the weapon slot,
  wearing one takes off the offhand, and putting on an offhand takes the
  two-hander off. Only the staff is two-handed for now; the base is kept
  out of random drops.
- New gear stat fireHit ("Your weapon hits set enemies Burning for N
  damage a turn"), and town folk can appear only at some states of their
  quest (onlyAt).

## Staves (2026-12-08)

Asked by the designer: a two-hander that hits no harder than your bare
hands (you can still melee with it, it's just bad at it), with a bonus to
spell damage in exchange, so going pure caster is a choice. Then: give
them flat spell damage too, so they scale at higher levels.
- **Staff** (weapon base, two-handed, drops like any weapon): damage is
  always the unarmed 3-5, never scaled and never rolls "Sharp". Every
  staff has +2 spell damage at level 5 (grows with the power curve, like
  "of Embers") and spells hit 20% harder (spellPct, the Mage passive's
  stat). Bonuses roll on top as usual.
- The Emberwood Staff is a staff now: unarmed damage, the staff bonuses,
  plus its fire on hit.
- Comparing gear accounts for two-handers: the offhand that would come
  off is shown and counted.
- **Bot check (Briarwood, Mage alone, 150 characters):** a Mage made to
  use a staff took 3.9 runs to first clear, against about 2.9-3.4 when it
  picks freely. Trying spellPct at 40% and 60%, and adding max mana,
  barely moved that (3.9-4.7, within noise). The limit is mana: a caster
  is out of mana about 11% of the turns it wants a spell, and then it's
  hitting with 3-5 damage. So at these levels a staff is a sidegrade at
  best for a bot; how it feels to a person is for the designer's playtest.
  Levers if it feels weak: a bigger spellPct, a staff-only "spells cost 1
  less mana", or more flat spell damage.
- Dual wielding vs two-handers: settled the same day (next section).

## Dual wielding vs two-handed weapons (2026-12-08)

The designer took the proposal (two-handers hit harder and ignore armor;
dual wielding rolls each hand separately) and asked for dual wielding to be
two separate attacks, so on-hit effects apply twice.
- **Dual wielding:** a basic attack is two hits, the main hand and then the
  off hand for half its damage (offhandWeaponShare, was 40% added into one
  hit). Each hit rolls its own crit and the monster's dodge, loses armor
  separately, and counts for on-hit effects. On-hit effects today:
  Bloodlust's heal and mana, crits, the Pyromancer's +10% against Burning,
  and fire on hit (only the Emberwood Staff has it, so far). Weapon
  abilities stay one hit, with the off hand's half added in.
- **Two-handed melee:** Greataxe (4-11 at level 5) and Maul (7-8), about
  1.4x a one-hander, and their weapon hits ignore armor. No offhand.
- How they fall out, at item level 8 against a level 9 Skeleton (3 armor),
  damage per turn: one sword 3.5, sword and axe 5.4, maul 10.6, greataxe
  8.7. Against unarmored enemies dual wielding comes out ahead. So:
  dual wielding for soft targets and on-hit builds, a two-hander for
  armored ones, a shield or tome for defence or mana.
- A first try at 1.6x made two-handers about as good as dual wielding even
  against unarmored enemies, so they came down to 1.4x.
- Bot check (Warrior): Briarwood 1.18 runs to first clear (was 1.49), 131
  of 150 on the first try; Greyvein 1.44 (was 1.41). The Briarwood is a
  bit easier now, which fits "one clear should usually do it".

## Armor for everyone, two hits for abilities, Tome and staff mana (2026-12-08)

The designer's call: two-handers stay subject to armor, they just hit
harder; dual wielding is the one that triggers on-hit effects more.
- **Weapon abilities hit twice when dual wielding** (Power Strike, Iron
  Strike, Wild Swing, Charge, Throw Rock), main hand then off hand at half,
  same as a basic attack. Spells stay one hit. Iron Strike's Guard takes
  the bigger of the two hits.
- **Two-handers no longer ignore armor.** Damage up from 1.4x to 1.6x
  (Greataxe 4-12, Maul 7-9). The 1.6x that was too strong before was too
  strong because of armor-ignore. Item level 8, damage per turn, 20 swings:

  | | Skeleton (3 armor) | Ghoul (no armor) |
  |---|---|---|
  | Sword | 3.3 | 6.4 |
  | Sword and axe | 5.1 | 9.6 |
  | Maul | 6.8 | 10.1 |
  | Greataxe | 6.3 | 10.1 |

  Power Strike with sword and axe: 13.8 against a Ghoul, sword alone 8.8.
- **Tome:** offhand, spell {p:1} and spellPct 0.1, half a staff. It used to
  give max mana; old Tomes keep what they rolled.
- **Staff mana on kill:** manaOnKill {h:2} (2 at level 5, about 5 at 40),
  staves only (never an affix). fixOldGear adds it to staves made before.
- Bot, Briarwood: Warrior 1.05 runs to first clear (77 of 80 first try).
  Mage forced into a staff 1.95 (was about 3.9). Mana on kill is the big
  difference; short-of-mana turns fell from about 11% to 7.6%.

## Hall hotbar with drag and drop (2026-12-08)

The designer asked for the 1-8 hotbar in the training hall, with drag and
drop between slots and a slight tint by class.
- The hall shows eight slots full width under the class slots. Drag a tile
  onto another to swap them, off the bar to take it off. Abilities not on
  the bar are chips underneath: drag onto a slot (the one there goes off the
  bar) or click to add at the end. A small x on each tile also takes it off.
- The bar still has no gaps (s.bar stays a plain list), so dropping on an
  empty slot puts the ability at the end. Gaps would let you leave key 4
  empty on purpose; worth it only if asked, since the bar, the keys, builds
  and the bot all read the list as packed.
- Pointer events rather than HTML drag and drop, so it works by touch too.
  A press that doesn't move is still a click.
- Tint: the class colour mixed 14% into the button background, a 40% border
  and a thin top line. Same on the dungeon bar.

## Briarwood back to 2-3 runs (2026-12-08)

The designer wants the Briarwood to take the bot 2-3 runs. Dual wielding
and two-hit abilities had made it 1.12 for the Warrior. The first clear is
always Adventurer + Warrior (the Mage is earned inside the Briarwood, the
Pyromancer and Priest in Greyvein), so the Warrior is the build to tune.
- offhandWeaponShare 0.5 -> 0.4.
- Damage: Bandit Thug [1.9, 3.1] -> [2.6, 4.2]; Wolf and Bandit Archer
  [1.2, 2.4] -> [1.7, 3.3]; Bandit Captain [1.2, 2.5] -> [1.4, 2.8].
  The Captain gets less than the rest because deaths were already piling
  up on floor 4; this spreads them to floor 3 as well.
- Health changes barely moved it (thug 11, captain 30: 1.03 runs), so
  Health is unchanged.
- Bot (80 campaigns, twice): 2.24 and 2.38 runs to first clear; about 45%
  win the first try, and deaths are on floor 4 (about 75%) and floor 3.
  Greyvein (Warrior) 1.55, Warren (Adventurer) 2.52, both about as before.
  Single 60-campaign runs wander by +/-0.4, so read any one number loosely.

## Tidy pass (2026-12-08)

Profiled six seconds of Auto in the Briarwood: about 70% of the time the
page is idle, and the map render is about 2% (it only draws tiles on screen,
and tinted sprites are cached). Nothing needed speeding up. Cleanups:
- rollWeapon only rolls one hand now (nothing used the both-hands-in-one
  roll after abilities became two hits); avgWeapon stays for the bot.
- Dropped an unused import (ui.js) and an unused export (questState).
- The dungeon bar and the hall share one "mana or level" label (abSub).
- A tooltip no longer hangs around after the hall redraws under it.

## No mana from kills; Warrior passive 2 (2026-12-08)

The designer wants the baseline (what every character gets) kept small, so
mana comes from the classes you pick. Kills gave everyone 1 mana; that's
gone (tuning.manaPerKill 0), and mana on kill is saved for a coming "engine"
class. What everyone still gets: 15% of max mana on the stairs down (more
with Trailwise), the max-mana increase when you level up mid-run, and Mana
Potions. The designer suggested trying the Warrior's passive at 2 mana per
hit if mana felt short; it did, so it's in.

Bot, 60 campaigns each, runs to first clear (and turns short of mana):

| | Before | No kill mana | + Warrior 2 per hit |
|---|---|---|---|
| Warren, Adventurer | 2.72 (2.9%) | 3.00 (4.9%) | (no Warrior) |
| Briarwood, Warrior | 2.48 (3.1%) | 3.37 and 3.02 (5%) | 2.33 and 2.15 (3.1%) |
| Greyvein, Warrior | 1.55 | | 1.42 (2.9%) |
| Greyvein, Mage | 2.17 (10.7%) | 3.37 (14.2%) | (no Warrior) |

- The Warren is a touch harder for the Adventurer (3.0 runs), which still
  fits "you'll probably fall to the Goblin Chief once or twice".
- A lone caster feels it most: a Mage in Greyvein went from 2.17 to 3.37
  runs. That's the point of the change (pair casters with a class that
  makes mana), but if solo casting feels too starved, the levers are staff
  mana on kill, the stairs share, or the engine class.

## Adventurer: three basics by level 3, six by level 10 (2026-12-08)

The designer's ask: the tutorial class gets Throw Rock, Bandage and Catch
Breath in its first three levels, so a new character has a ranged hit, a
heal and a way to make mana from the start; the rest spread out to level 10
for six Adventurer abilities as the foundation. Catch Breath stays an active
ability (spikier, and room to hang more on it) rather than an equipped
passive. Passive abilities that sit in a bar slot are an idea for later.
- Levels: Throw Rock 1, Bandage 2, Catch Breath 3, Power Strike 5 (was 3),
  Wild Swing 7 (was 4), Scramble 10 (new). Levels 1-3 take 56 XP, all in
  the first Warren run.
- Scramble: blink shape, range 2, 3 mana, 8-turn cooldown. The Adventurer
  had nothing for getting out of trouble; this is the plain version of the
  Mage's Blink (4 tiles). Blink's messages now use the ability's name.
- The designer floated a quest ability for the Adventurer too; not done yet.
- Bot, 60-80 campaigns: Warren (Adventurer) 2.90 and 2.35 runs, short of
  mana 1.6% (was 4.9%). Briarwood (Warrior) dropped to 1.8-2.0, so Bandit
  Thug damage went [2.6, 4.2] -> [2.8, 4.5] and Wolf and Bandit Archer
  [1.7, 3.3] -> [1.8, 3.5]: 2.24 runs. Greyvein (Warrior) 1.40.
- A lone Mage in Greyvein barely moved (3.37 -> 3.22, still 14% of turns
  short of mana): by then it already had Catch Breath, which used to come at
  level 5. Getting it earlier helps the early game, not the solo caster.
- The bot never uses blink-shaped abilities, so Scramble isn't in these
  numbers.

## Difficulty assumes every class slot is filled (2026-12-08)

The designer's rule: the difficulty curve always assumes the player uses
every class slot they have. Leaving one empty is a choice to make it harder.
- The bot now fills its slots itself, in BUILD's order (default warrior,
  mage, priest, the order they're earned), so every dungeon is played with
  as many classes as a player would have there: Adventurer alone in the
  Warren, one class in the Briarwood, two in Greyvein.
- Found while doing this: runs given BUILD=adventurer,<class> had the
  Adventurer counted twice (about 14% more Health and its abilities twice),
  since the Adventurer is always added on top of s.active. Every BUILD bot
  number earlier today was too kind. classList now never counts the
  Adventurer twice, and the bot drops it from BUILD.
- Rechecked, 80 campaigns each, runs to first clear:
  - Warren (Adventurer): 3.19; 43% win the first try; deaths all at the Chief.
  - Briarwood (Adventurer + Warrior): 1.99 and 2.26. Still in the 2-3
    target, so no change to the bandits.
  - Greyvein (Adventurer + Warrior + Mage): 1.10, 73 of 80 on the first try.
    The earlier one-class Greyvein numbers (1.40-1.55) weren't the real
    case. Greyvein is easy with two classes out.

## Greyvein to 2-3 runs (2026-12-08)

The designer confirmed the same target as the Briarwood. With two classes
out (bot: Warrior + Mage) it was 1.10 runs.
- Damage x1.6 for everything that lives only in Greyvein (Kobold Digger,
  Kobold Slinger, Tunnel Spider, Skeleton, Ghoul, Restless Spirit), x1.3
  for the Hollow Abbot. Bats also live in the Warren, so they're unchanged.
- Tried, 60-70 campaigns each: x1.3/1.15 -> 1.50 runs; x1.5/1.25 -> 2.03;
  x1.6/1.3 -> 2.57 and 2.79; x1.7/1.35 -> 3.22.
- Deaths on the first try are mostly on floor 5 (the Abbot's), about 85%,
  with the rest on floor 4.
- The Emberwood Staff quest (kill the Abbot holding the staff) gets harder
  with it. Worth a look in play: a staff-wielding character is weaker in
  melee by design.

## UI pass: dungeon layout, hall tabs, plainer ability text (2026-12-08)

The designer's list, all done:
- Training hall hides classes you haven't earned (a line says there are more
  to earn). Three tabs under the slot strip: Classes, Ability bar, Talents
  and builds (with points to spend in the tab name).
- Ability descriptions: no flavor line at the end, except Throw Rock's "It's
  a rock." (Sling's extra line now goes in before it, so the joke stays
  last). Weapon hits read "for {pct}% weapon damage". Bandage's "about what
  you'd expect from a strip of old shirt" and the hall's "about as impressive
  as it sounds" were the repeated pattern; both gone.
- Dungeon: Health, mana and the run facts moved above the ability bar. The
  minimap has its own small canvas in a top-left panel with the objectives
  under it; the log is a panel top right. Map (N), Objectives (J) and Log (L)
  each fold to a one-line header. Only in dungeons (#game.run); town keeps
  its header and its message bottom left.
- Shaded tiles: sight is a circle of about 8.5 tiles, cut off by walls and
  trees along straight lines from you. Shaded tiles are ones you've seen but
  can't see now: room corners past the circle, and walls round a doorway
  edge. Explained to the designer; no change yet.

## Wall lighting, bag order, learned abilities only (2026-12-08)

- Sight: after the rays, any wall next to a floor tile you can see is lit
  too (map.js fov). The rays could pass by a wall at a slant and leave it
  dark between lit ones, which the designer found odd. Floor is unchanged,
  so room corners past the circle still go dark with the floor beside them.
- Bag screen: stats, then the paper doll, then found items, then potions.
- The bar and the hall's class rows only hold learned abilities. A locked
  one (level or quest) is offered when it unlocks and drops into the first
  free slot after your last ability. Old saves with locked abilities on the
  bar lose them from the bar; they come back when learned.

## Auto to the stairs, equip wording, town fade-in (2026-12-08)

- Auto: with nothing left to explore or pick up (or nothing reachable),
  it heads for the stairs, or the portal on the last floor, if seen. On
  arrival it logs that the floor's explored and stops; taking the stairs
  stays a deliberate Enter, so Auto never moves you to a new floor.
- Gear terms: equip, unequip, equipped. "Wearing", "worn", "put on" and
  "take off" are gone from gear text and log lines.
- Town fade-in: a dark field drawn over the town recedes from the player's
  tile as a diamond (Manhattan distance), with a soft 4-tile edge made of
  shrinking diamonds per tile. 900 ms, ease-out. Runs whenever the town is
  shown (start, return from a run, load). Skipped under reduced motion.

## XP bars (2026-12-08)

- HUD: a 22px-tall stack of thin bars beside the mana bar, one per class
  in classList order (Adventurer first), tinted with the class colour, no
  labels. Each shows progress into the current level. Hover gives the
  levels. 64px wide on phones so the row still fits.
- Bag and cottage: under the stats, a row per class with name and level,
  a bar, and "X of Y XP" counted from the start of the level.

## Two rings, item details above the list (2026-12-08)

- A second ring slot, `ring2`. Items still have slot "ring"; slotsFor gives
  both ring slots, like a one-hander gets both hands. equipSlots() is the
  full list (D.gear.slots stays the list of item kinds, for gambling and
  filters). Labels: Left ring / Right ring; buttons "Equip on left hand".
- Doll grid, mirrored: amulet helmet gloves / weapon you offhand / ring
  chest ring2 / . boots .
- Bot check with two rings: Briarwood 2.23 runs to first clear (Warrior),
  Greyvein 2.47 (Warrior and Mage). No retune.
- Bag and cottage: two columns now. The picked item's box sits at the top
  of the item column, with what it would replace beside it from 1000px up.
  Nothing picked, no box.

## Settings, click-to-talk in dungeons (2026-12-08)

- Settings live in their own localStorage key (gamerquest-settings), not
  in a save: they're the player's, not the character's. Opened from a link
  in the town header and the dungeon facts line, or O.
- Auto: 'on' (hold to play, as before), 'careful' (after any Auto turn
  that leaves an enemy in sight, Auto stops; another press is one more
  turn), 'off' (button hidden, F ignored). Default on.
- Clicking a quest character or objective character in a dungeon paths to
  any seen, walkable tile beside them and then bumps into them. Same rules
  as click-to-walk: stops if an enemy comes into sight.
- Other settings to consider: the minimap and log folding (now per save),
  animation speed, reduced motion on or off regardless of the system
  setting, confirming before taking the stairs.
- Objectives panel (same day): an objective not yet met or found reads
  "Undiscovered" in italics. Finished rows (quests, bounties, the run
  objective) are the name in bold green with a tick as the bullet, then
  "Ready for turn-in". Who to hand it to is left to the board and the town
  markers. A bring quest's item in hand reads "Get the X home."

## Aimed shots, Guard and Warrior mana, dungeon hand-ins on death (2026-12-08)

- 'line' and 'ball' abilities target an enemy: anything visible within
  range (Chebyshev, like monster archers) with no WALL or BUSH tile on the
  Bresenham line between (enemies in between don't block). A direction key
  picks the nearest target within 45 degrees of it. UI: the ability key
  marks the nearest target; click/tap one, press the key again or Enter to
  fire, Tab cycles. 'charge', 'pierce' and 'blink' stay eight-way.
- Warrior passive: a hit fully soaked by Guard also gives manaOnHurt.
  Bot: Briarwood (Warrior) 1.95 before, 2.16 after; Greyvein (Warrior and
  Mage) 2.44 before, 2.23 after. All noise-level, inside 2-3.
- Run objectives of kind 'return' are claimed as normal quests once handed
  over to the NPC, so a death keeps them. 'home' objectives (carry it out)
  still pay only on getting home.
- Found while testing: a Briarwood run with only the Mage out (Adventurer
  plus Mage) takes about 12.7 runs to first clear in the bot, before and
  after the aiming change. Raised with the designer.

## Publishing, Sling text (2026-12-08)

- The designer plays from the GitHub repo, so the claude.ai artifact is
  no longer republished after each change. Pushing to the branch is the
  release.
- Sling: Throw Rock's description keeps Sling's sentence and ends "It's
  still a rock." Range in the text follows the talent (5, or 7 with it).
- Next up, once bows are settled: talent trees for the Warrior, Mage and
  Priest. The designer suggested tiers that open by class level, with the
  locked tier saying which level opens it (now tiers open by points spent
  in the tree).

## Bows (2026-12-08)

- Base "bow": two-handed, damage [3, 6] at item level 5 (a Short Sword is
  [4, 6]), range 5. Stats get `range` from the equipped weapon's base.
- Basic attack with a bow: clicking an enemy within range with a clear
  shot (same rule as aimed abilities: visible, Chebyshev range, no WALL or
  BUSH on the line) shoots it with a normal weapon strike, so crits and
  on-hit effects apply. Clicking an enemy out of range or blocked pops
  "out of range" / "no clear shot" over the player and does nothing else.
  Bumping still melees at full damage. No keyboard shot yet; Auto and
  clicking cover it.
- Auto (and the bot) shoot the nearest target in reach before stepping.
- Bot, starting with a plain bow vs a plain Short Sword (BOW=1 keeps
  bows): Briarwood (Warrior) 1.77 vs 2.26 runs to first clear; Greyvein
  (Warrior and Mage) 2.59 vs 2.00. Even overall, so no retune.
  tools/bot.mjs: START=<weapon base> starts with that weapon equipped;
  BOW=1 always prefers a bow.
- Sprite: Kenney cell [37, 6].

## Mage mana, bot fix, Greyvein retune (2026-12-08)

- Diagnosis: with kills giving no mana, the Mage had no income at all.
  Mage alone in Briarwood: 13 runs to first clear, 18% of turns wanting a
  spell it couldn't afford. Free spells: 1.0 runs.
- Bot fix: when its best attack couldn't be afforded the bot gave up and
  walked into melee, instead of casting the best affordable one. Now it
  does the latter (and still counts the starved turn). This alone took the
  Mage to 4.15 and made the Warrior and Greyvein a little easier.
- Mage passive gains manaOnSpellHit 1: each enemy a spell hits refunds 1
  mana, paid after the spell's cost so it isn't lost at full mana. Tried:
  1 per spell kill (3: 6.2 runs, 5: 3.4) but that's the mana-on-kill
  saved for an engine class; 4 per spell crit (9.4); cheaper Magic Missile
  (no real change). Result: Mage alone in Briarwood 2.26.
- Greyvein monster damage x1.15 (kobold, slinger, spider, skeleton, ghoul,
  spirit, abbot). Warrior and Mage 1.66 -> 2.32; Warrior and Priest 2.71.
- Open: the Priest has no mana income either. Priest alone in Briarwood
  6.1 runs (3.95 with the same 1-per-spell-hit), Mage and Priest in
  Greyvein about 7. Raised with the designer.

## Target arrow, job badge, job wording (2026-12-08)

- Setting `arrow` ('off' default): a small amber arrow over the enemy
  Auto would go for: with a bow, bowTargets()[0]; else an adjacent enemy;
  else the enemy at the end of Auto's path. Hidden while aiming.
- Job board dungeon tabs: a round amber badge instead of " !".
- Wording: "Bring the X back to town" (was "Get the X home alive"); the
  pick-up log is just "New job: ..." with no "It pays once..." tail, and
  the board card drops the same sentence. The designer flagged that "It
  pays once you're out of the dungeon" construction as LLM-ish.
- HUD (same day): Guard sits in a fixed slot left of the Health bar, empty
  when there's none, so the bars don't jump. Renew, Brace and Bloodlust
  stay after the XP bars. Removed gold, items found and class levels from
  the info line; the XP bars carry a tooltip (hover, or tap on touch
  screens) with "Warrior 6 · 40 of 100 XP to level 7" per class.
- Speech bubbles (same day): a "\n" in a line starts a new paragraph with
  a small gap. The Scholar's hand-in line is the designer's own: "My book!
  Stupendous, ..." The designer's note: a scholar reaches for bigger, less
  common words; silly but grounded; a line break for readability.
- Job board layout (2026-12-08): hand-ins go front and center in a strip
  across the top, shown only when there's something to hand in; Special
  and Dungeon jobs sit in two columns below, the page capped at 1100px.
  The designer's notes: three columns looked spread out on a wide PC
  screen, and they like jobs to hand in being front and center.
- Class talent trees (2026-12-08): one shared pool from character level
  (unchanged), spent in the Adventurer's tree and each active class's
  tree. The designer, on the shared pool: "that's the main tension I want
  with character builds - what classes do you pick for certain talents,
  and what for certain abilities? Some talents should improve abilities
  for the classes, but some can be more broadly applicable passives."
  So each tree has five tiers mixing ability talents (Heavy Blows, Wider
  Blast, Greater Mend) with broad passives that pay off in other builds
  (Battle Rhythm, Bulwark, Arcane Mind, Arcane Feedback, Devotion, Zeal,
  Heat Shield). Tiers open at class level 1/4/7/11/15 (Adventurer's at
  character level 6/8/10/13/16/20/25), not by points spent in the tree,
  so a build can cherry-pick across trees. Shut tiers show "Opens at
  <Class> level N" with a tooltip. Data format: a 'per' key like
  'iron.power' adds to that ability's field; ability descriptions fill
  their numbers from the ability ({range}, {burn.dmg}, {size}).
  Bot check with talents on (Warrior+Mage): Briarwood 2.08 runs to first
  clear, Greyvein 2.42.
- Bandage (2026-12-08): the designer asked whether it heals 10% of max
  Health. It doesn't: it's 4 Health scaled by character level, like the
  monsters. The tooltip now says so; switching it to a share of max
  Health is open.
- Lost Pilgrim rework (2026-12-08), from the designer: "the lost pilgrim
  quest could use a little more fanfare", the Pilgrim should be in town
  after the Briarwood with a quest to check in on the shrine, and the
  shrine should have "a few skeletons around it, so it's a bit of a fight
  to get to." Done: a townsfolk 'appears' field (present once a quest is
  done); the quest's source is 'folk' and it's handed in to the Pilgrim;
  goal.guards spawns 3 skeletons in one pack around the shrine; praying
  rings out light and fully restores Health and mana; any class reward
  handed in to someone in town shows a "New class" banner.
- Enter on the action bar (same day), from the designer: show the Enter
  key "all the time down there, just grayed out if there's nothing to
  interact with." It reads Descend / Go home / Pray, or a disabled Use.
- What counts as a spell (same day): the designer asked to clarify it.
  A spell is an ability with its own damage (the 'fixed' path in
  strike); those carry a Spell tag in tooltips and the hall, and the
  help page explains spells vs the spell damage stat (which also feeds
  ability heals, Guard and Burning).
- Elites (2026-12-08), from the designer: "some sort of 'elite' enemies,
  with some random powers similar to how e.g. Diablo 2 does it", "an enemy
  from the dungeon but with slightly increased stats, a special power from
  a list we can iron out, comes with a few regular enemies of their type,
  and drops extra loot". Data in data/elites.json: per-dungeon chance per
  floor (not the first floor or the boss floor) and power count; Health
  x1.8, damage x1.2, XP x3; escort of 2-3; loot is one magic+ item and 3x a
  gold pile. Names are two random halves plus "the <monster>". Powers:
  Mighty, Stoneskin, Elusive, Vampiric, Mana Burn, Regenerating, Thorns
  (can't kill you), Swift. The Warren has none: with them it took the bot
  3.56 runs to clear the tutorial dungeon instead of 1.89.
- Hunts (same day): the designer fully explored Greyvein and couldn't
  finish a spider hunt. Now a taken hunt's monster spawns at about 130% of
  the remaining count over the floors it lives on, replacing other spawns.
- Density and normalizing (same day), from the designer: normalize "so
  that these changes don't make dungeons reward too much", and "It's also
  fine if monsters get their XP rewards tuned down, the dungeons could
  stand to be a bit more dense with enemies". Monster groups per floor
  x1.3; killXp 0.6 -> 0.47; potion/scroll drop 0.08 -> 0.063 and gear drop
  0.12 -> 0.087 per kill; new tuning.monsterHp 0.9 and monsterDamage 0.92.
  Bot, Warrior+Mage, per run before -> after: Warren XP 71->72, gold
  35->43, gear 4.2->4.1; Briarwood XP 169->167, gold 57->57, gear
  6.2->6.2; Greyvein XP 257->259, gold 76->79, gear 7.5->7.5. Runs to
  first clear: 1.89/2.19/2.27 -> 1.73/3.09/3.03 (Greyvein was too easy,
  per the designer, outside its boss).
- Training hall numbers (same day), from the designer: "I'm not clear how
  much damage spells do... clarify how much damage they do baseline, how
  it scales". Each ability lists its damage/heal/Guard with your stats and
  what goes into it. Talents get a hand-written 'total' (designer's
  example: "+4% XP per rank" then "(12% total)").
- Bandage tooltip (same day): the designer's wording, "Heal X Health.
  (Scales with Adventurer level)". Pyromancer hand-in line is the
  designer's own.
- Title screen (2026-12-08), from the designer: change the description to
  "Real quests for real gamers" and "add a little portrait underneath -
  just have it toggle between the available character portraits, maybe a
  new one every second. Just to give it some visual splash." It cycles
  sprites.looks at 96px; the heading and tagline are centered to match.
- Dungeon drafts (2026-12-09): the designer asked to "pencil in drafts of
  what the rest of the dungeons will look like". They're in
  design/DUNGEON_DRAFTS.md: nine more dungeons over levels 11-40, 6 to 10
  floors each, a class in each of dungeons 4-10, a story thread (the
  Patron, who paid for the Greyvein dig), and the new tech each needs.
  Nothing built; all of it is open to change.
- Dungeon drafts, first tweaks (2026-12-09), from the designer: "Swap
  paladin in place with the ranger, it can be a sort of healer/sustain
  type character, with the healing -> guard conversion or something
  similar", and "Necromancer being the fourth specialist/summoner, I'd
  like to see another engine class after that - rogue is the second". The
  Ashen Bastion (Paladin) is now dungeon 7 at levels 21-25 and Frostfang
  Pass (Ranger) dungeon 10 at 31-35, each keeping its theme. The
  Stormcaller (dungeon 9) is drafted as the next engine; the message was
  cut off there, so that reading needs confirming.
- No set ending (2026-12-09), from the designer: "I don't want a set
  ending for the game, Id like it to be playable indefinitely. At some
  point here I'll want to add in some kind of battle arena, and some kind
  of infinitely scaling delve." The Hollow Gate stays the story's big
  moment, not an ending. Class #9 is "a third engine", something "very
  strange"; the Rogue's engine is "killing/damage", and with one more
  engine "we'd just need a couple of damage and healing/sustain classes
  to mix in". Ideas for the strange engine are in DUNGEON_DRAFTS.md.
- The third engine (2026-12-09), from the designer: "Do virtuoso, but
  style it as "The Esotericist" instead. Something about gaining mana
  when you use an ability, as long as it's not one of the last 3 (or so)
  taht you've used." Class #9, unlocked in Galecrown Spire. First kit
  draft (Recollection, Clean Slate, Echo, Forgotten Rite) is in
  DUNGEON_DRAFTS.md; the Stormcaller leaves that slot.
- **2026-12-09: Pyromancer to Cinderdeep, rough drafts of dungeons 4-12,
  Greyvein as caves.** Designer: "Move the Pyromancer unlock to
  Cinderdeep, and start very basic drafts of the new dungeons." and,
  for Greyvein, "long tunnels a few spaces wide, maybe with some
  stalagmites and other terrain scattered around. Twisty cave tunnels,
  rather than square rooms."
  - The Emberwood Staff quest now pays 120 gold and 200 XP. The Hooded
    Pyromancer turns up once Greyvein is done (or the staff job is ready
    to hand in), takes the staff job, then gives "Cinderdeep": kill the
    Forgemaster for the Pyromancer class. Saves that already have the
    class keep it.
  - Dungeons 4-12 are in the data and playable end to end, using only
    monster tricks we already have (packs, range, dodge, erratic, armor,
    escorts and summons). None of their new tech from DUNGEON_DRAFTS is
    built, and they aren't tuned: bosses, rewards and bounty pay are
    scaled up from Greyvein by level as a first guess.
  - Greyvein's first three floors are twisty caves (map "caves"): tunnels
    two or three tiles wide, side branches ending in chambers, and
    stalagmites in the wider spots. The last two floors stay rooms. Bot
    (Warrior + Mage): 3.15 runs to first clear, was 3.03.
- **2026-12-09: the core classes fleshed out, and a balance baseline.**
  Designer: "getting a solid set of talents in place for the warrior,
  mage, and priest ... use a build of warrior, mage, priest as kind of
  our default, and test character out against each of the dungeons",
  then "A class doesn't need more than 5 or so abilities ... the idea is
  that you keep going to get deeper talent trees."
  - Five abilities each, all by class level 12: the Warrior adds Cleave,
    the Mage Frost Nova, the Priest Radiance. Earlier abilities moved
    down (War Cry 3, Brace 5, Charge 8; Arcane Blast 3, Blink 5, Lance 8;
    Mend 3, Blessing 5, Renew 8). Quest abilities stay as they were.
  - Talent trees go to class level 22: tiers at 1, 4, 7, 11, 15, 19 and
    22, the last a choice of two capstones. New talents include Last
    Stand (Brace keeps you above 1 Health), Retaliate, Warlord, Mana
    Shield (on Blink), Shatter, Archmage, Penance (Smite heals), Saint,
    and Miracle reworked to once per floor at 30% Health.
  - With three classes sharing XP, each reaches about class level 23 by
    character level 40, so the deepest tier is endgame.
  - The baseline, its tuning and the first build comparisons are in
    design/BALANCE_BASELINE.md.
- **2026-12-09: potion cap, and the Priest as the healer.** Designer:
  "Cap how many potions you can bring with you to the dungeon initially,
  let you keep spare ones in th cottage. ANd yeah, the Priest should be
  healing as job #1, with other abilities concerned around
  survivability".
  - You carry at most 3 Health Potions, 2 Mana Potions and 1 Escape
    Scroll into a dungeon (`potionCap` in data/tuning.json). The rest
    stay on the cottage's potion shelf and top you up when you set out.
    Potions found on a run aren't capped.
  - The Priest's kit is all healing and survival: Mend (1), Blessing (3),
    Renew (5), Guardian Spirit (8: for 10 turns, a killing hit heals you
    to half instead) and Radiance (12: a heal that grows with each enemy
    within 2 tiles, and dazes them). Smite is gone, and with it the
    Righteous and Penance talents. Eternal Watch and Wide Radiance are
    new.
  - The monster ramp went from 2.5% to 3% a level to bring the baseline
    back to 2-3 runs per dungeon.
- **2026-12-09: fewer potions found.** Designer: "just have them show up
  less frequently in runs, no cap during run". The later dungeons have
  `potionRate` 0.3: potions and scrolls on the floors and from monsters
  turn up 30% as often. The first three dungeons are unchanged.
- **2026-12-09: talent trees gate on points, with free milestones.**
  Designer: "the whole point of the talent trees is that you have to
  spend points in each one to unlock the next one ... to unlock the
  second one, you need at least 3 points spent across the whole tree,
  and the tier after that requires 6, and so on", and "once you've
  unlocked a tree, then you get the bonus from the next tier up. You
  effectively get those little 1-pointers automatic ... give people
  enough points to open up ... Filling out 6 tiers and then 4 tiers, so
  that you can basically pick which 10 special little milestone talents
  you're getting across your different classes." Rarer, more specific
  milestones go deeper; standard ones early.
  - Every tree has 7 tiers. Tier n opens once 3(n-1) points are spent in
    the tiers above it in that tree (and at a level, as before: class
    tiers at class levels 1, 3, 5, 8, 12, 16 and 20; the Adventurer's at
    character levels 4, 6, 9, 12, 16, 20 and 26).
  - Tier 1 has two ranked talents. Tiers 2-6 have two ranked talents and
    a milestone. Tier 7 has the capstone (a milestone) and one ranked
    talent for spare points.
  - The pool is 30 points: 18 takes one tree to its capstone, 12 more
    opens a second tree to tier 5. That's 10 milestones.
  - Points come steadily from character level 4 to 30 at level 40
    (about 0.8 a level).
  - A point can't come out if that would shut a deeper tier you've spent
    in.
  - All five trees were rebuilt to this shape, the Pyromancer's included
    (its abilities now come at class levels 1, 3, 5 and 8). Quest-ability
    talents (Bloodthirst, Hallowed Ground) and Zeal are gone.

- **Talent pool raised to 33 points (designer call).**
  - 18 takes one tree to its capstone and 15 takes a second to tier 6, so
    you can't have two capstones but can spread across trees.
  - Designer's intent: a build is which classes, and how deep into each.
    A 3-point dip into a class to get its first milestone (say Priest for
    a bit of self-healing next to a Warrior/Pyromancer build) is a good
    build, not a wasted one. Four trees to mix (three classes plus the
    Adventurer) makes it a spectrum on several axes.
  - XP totals don't need to be huge: it should take a couple of runs per
    dungeon, and when you pick up a new class you go back to an older
    dungeon to level it and try it out. The endless delve is where you
    test a finished build.
- **How a new dungeon should feel (designer call).** Each one should
  either take a couple of stabs (maybe reading an Escape Scroll once it's
  clear you can't finish) or a couple of runs back in earlier dungeons to
  level up and sort out your build. The bot's "runs to first clear" of
  2–3 is the yardstick; it always retries the new dungeon and never
  escapes, so it measures the stabs, not the grinding.
- **Bot: class unlocks and talent plans.** The bot used to slot classes
  before they were earned (a Pyromancer from the Warren on). It now
  unlocks each class with the dungeon whose quest gives it (Warrior: Warren,
  Mage: Briarwood, Priest: Greyvein, Pyromancer: Cinderdeep) and fills an
  empty slot with another class you have. `TALENTS=warrior:18,mage:12,priest:3`
  gives it a talent plan: it respecs before each run, fills each tree up
  to its share in order, and puts the rest in the Adventurer's.
- **Menu and guide.** The signpost has only the basic controls and points
  to the guide. The Settings link is now Menu: the settings, plus a "How
  the game works" button that opens the full guide (controls, Health and
  mana, fighting, gear, classes, talents, dungeons, town, saving). Guide
  and menu text are in the voice repo's web voice, on the rules base:
  paragraphs, not bullets, with varied sentence length. The guide reads its
  numbers (talent points, potion caps) from the data files.
- **Mid-tier milestones that change how you play (designer call).** The
  default build is one deep tree plus the rest spread out. Tiers 4 and 5
  (9 and 12 points) should hold talents interesting enough that taking
  two or three of them, across trees, is a real alternative to a
  capstone. Most work across classes, so they're where splash builds
  come together. These replaced the old ability tweaks in those tiers:

  | Tree | Tier 4 | Tier 5 |
  |---|---|---|
  | Warrior | Blood Price: short on mana, pay 2 Health per mana instead (not below 1) | Berserker: +1% damage per 2% Health missing, all attacks and spells |
  | Mage | Mana Shield: always on; hits take mana before Health, 1 for 1, after Guard | Spellblade: weapon hits count as spells (spell damage, boosts, mana back) |
  | Priest | Lifebond: spells heal you for 20% of their damage | Judgment: whenever an ability heals you, the nearest enemy in sight takes the same (half since 2026-12-23) |
  | Pyromancer | Fire Eater: 1 mana a turn per Burning enemy within 3 tiles | Firebrand: every ability hit sets the target Burning for 2 a turn |

  Unstoppable, Concussive, Blink's Mana Shield, Glacial Reach, Eternal
  Watch, Blinding Light, Inferno and Smolder are gone. Capstones got
  stronger so going deep still pays: Warlord 6 Guard per enemy and +15
  max Health, Archmage +3 spell damage and +20% spells, Miracle to half
  Health, Living Flame also +15% damage to Burning enemies.
- The bot spends Health on Blood Price only while above 60% Health.
- **Six points a tier (designer call).** Every tier has 6 points of ranked
  talents (two talents of 3 ranks), plus its milestone from tier 2 on, so
  you pick where to sink the 3 points that open the next tier. No talent
  should be strictly worse than the other in its tier. Talents that were
  2 ranks went to 3. Where three ranks would have taken a cooldown to
  zero, the talent changed: Rallying Cry is weakening turns only,
  Quickening became Thrift (Arcane Lance costs 2 less mana a rank),
  Relentless is gone. New tier 7 talents: Unbroken and Warmonger
  (Warrior), Effortless (now Arcane Blast) and Arcane Depths (Mage),
  Sanctuary (Priest), Ember Heart (Pyromancer), Wayfarer (Adventurer).
- **Totals follow your rank.** A talent's "sum" is a template ({4} is 4 a
  rank, {1 turn} pluralises), shown after the description only once you
  have a point in it: "(+8% XP total)" at 2 ranks.
- **Reset all** next to the points count clears every tree at once.
- **Auto abilities (designer request).** A Menu setting, Auto abilities
  On/Off, and a page that lists your learned abilities to switch on and
  put in order. The list is kept with the character. While Auto runs,
  each turn it uses the first ability on the list that's ready, affordable
  and has something to do: aimed shots at the nearest target, melee,
  charge and pierce in any direction with a target, area abilities with
  an enemy in reach, heals once you're missing that much Health,
  mana abilities once you're missing that much mana, other self buffs
  once an enemy is in sight. Blink moves aren't offered. With Blood
  Price it won't pay Health below half. Otherwise it walks and swings
  as before. Meant for farming a dungeon you can clear easily.
- Monster ramp is now 4.5% Health and damage a level past 14 (was 3%
  past 11).
- **Shop streamlined (designer call).** No more gambling or reforging. The
  smith stocks one item for each slot (weapon, offhand, helmet, chest,
  gloves, boots, ring, amulet), rarity rolled the usual way, new after
  every run. The gold sink is rerolling the whole stock: 10g + 2g per
  item level, times 1.6 for each reroll since you last headed out
  (16g, 26g, 41g, 66g... at item level 3). Numbers in data/town.json
  "smith".
- **Screen wipes (designer request).** Heading into a dungeon, a diamond
  wipe closes over town (far edges first, you last) and then opens on the
  dungeon's first floor, out from you. Falling or taking the portal home
  closes the screen with the same diamond wipe before the summary; an
  Escape Scroll uses a checkerboard instead, one colour of squares and
  then the other. Town keeps its own fade-in. Input waits while a wipe
  plays, and reduced-motion settings skip them.
- **Menu tidy (designer request).** The Menu's settings sit in one Auto
  box: Mode (On, Careful, Off), Target arrow, and Abilities with its
  Choose abilities page. That page lists what's on your bar first (the
  ones Auto uses, in order, then the rest, with a dashed line between),
  then a line and everything not on your bar, dimmed. Auto only uses
  abilities on your bar. The Menu button on the bottom bar and in town is
  now a gold button with its key.
- **Auto hands in dungeon quests.** With nothing in sight, if someone in
  the dungeon is waiting on an item you've found (their "?") and you've
  seen them, Auto walks over and talks to them before exploring further.
- "Your spells hit X% harder" and "% harder spells" now read "+X% spell
  damage" (designer request).
- **Mana Shield is a Mage spell (designer request).** It was a passive
  talent you couldn't turn off. It now replaces Frost Nova at Mage level 12:
  3 mana to raise, then hits come off your mana (1 per 2 damage) once Guard
  is gone. Using it again lowers it for free; it drops when mana runs out.
  Auto raises it only with enemies in sight.
  - The Mage tree's T4 milestone is now **Spell Echo**: a spell hit has a 20%
    chance to land again for the same damage. T5 Shatter became
    **Attunement** (+0.5 damage soaked per mana, per rank), T6 Cold Snap
    became **Resonance** (+5% echo chance per rank), and T6 Deep Freeze
    became the **Concussive Blast** milestone (Arcane Blast dazes 1 turn).
- **Job board, Special tab (designer request).** The "On offer" list showed
  quests you couldn't take yet with a "Needs Mage level N" line, which read as
  confusing. Those now stay hidden until you can take them; what you can take
  sits under "New".
- **Class trials moved to later dungeons (designer request).** All four
  trials sat in the Briarwood, so a level-8 Pyromancer could one-shot the
  Bandit Captain with Firebolt and miss the "while Burning" condition. The
  bot's TRIALS=1 mode (with CAREER) measured what a character can clear with
  the trial class at level 8 and one or two slots empty. Each trial is pinned
  where a character with one empty slot clears about 85–95% of the time and
  one with only the trial class clears about 40–90%:
  - Iron Will (Warrior, no potions): Cinderdeep.
  - The Scholar's Test (Mage, finish the boss with a spell): the Underways.
  - The Vigil (Priest, never below half Health): Thornwick Grove.
  - Trial by Fire (Pyromancer, boss Burning when it dies): the Ashen Bastion.
  A trial only shows on the board once you can reach its dungeon. A fire
  ability's killing blow now counts as Burning.
- **Tier 7 is the capstone alone (designer request).** The 3-rank talents
  beside each capstone went to the talent idea queue in
  design/todo/IDEAS_BACKLOG.md. Saves with points in them get those points
  back. The late game got a little harder without them, so the monster ramp
  past level 14 went from 4.5% to 4% a level.
- **Mana back belongs to the engine classes (designer report, 2026-12-09).**
  A full Mage build with Priest's Renew and spell gear never ran out of mana
  and auto'd through everything. The Mage had three mana-back sources: its
  passive (1 per enemy a spell hits), Arcane Feedback (1 more per hit) and
  Siphon (mana per kill). All three are gone:
  - Mage passive: spells do 20% more damage (was 15% plus mana per hit).
  - Siphon became **Focus**, +5% spell damage per rank.
  - **Arcane Feedback** (T3 milestone) now gives half a spell's cost back
    when it kills 2 or more enemies at once. That's the designer's suggestion.
  - Spellblade no longer mentions mana.
  - Renew added a third of your spell damage to *every* tick, so spell gear
    made it heal a lot. Now your spell damage is added once, spread over its
    turns, the same total Mend gets.
  - Bot, Mage 18 / Priest 12 / Warrior 3: wanted an ability but was short of
    mana on 7.3% of turns (was 4.6%); the Warrior/Mage/Priest baseline 2.9%
    (was 2.5%). Cinderdeep went from 2.8 to 4.1 runs and Sallow Fen from
    2.2 to 3.2 for the Mage build; late dungeons stayed easy for it.
  - Still open: a staff gives mana on every kill, the last regen a non-engine
    build can lean on.
- **Auto conditions (designer request).** Each ability that's on in the Auto
  list has a "When" line. Opening it shows four pickers: Health under
  (100/75/50/25%), Mana under (same), Mana over (25/50/75%) and Enemies in
  sight (2+/3+/4+). Auto skips the ability unless every condition you set
  holds. "Health under 100%" is "missing any Health". Saved per character in
  `autoConds`.
- **Casters without an engine are meant to be fragile (designer,
  2026-12-09).** A staff keeps a modest mana per kill: giving up a real
  weapon means no useful basic attack, so you need mana more, and that's
  a fair trade. A staff plus Catch Breath can carry a caster with no
  engine class, but only just, and leaning on Mana Potions as backup. An
  engine class is what makes you safe: with a Warrior, getting swarmed
  refills your mana by itself. The designer's over-levelled test (Magic
  Missile one-shotting things, a staff, Catch Breath) was mana-positive
  all the time, which is what this is meant to stop.
  - Staff mana on kill is now a flat 2 at every item level (it grew to
    about 5 by level 40). Magic Missile costs 3, so one-shotting everything
    still loses 1 mana a kill, and Catch Breath (3 mana every 3 kills) only
    just covers it. Older staves are reset to 2 on load.
  - Auto checks its list before moving: with Magic Missile then Catch
    Breath, it fires Missile while it can, uses Catch Breath when it can't,
    and with no enemies in sight still uses Catch Breath to top up.
- **The Druid is built (designer request, 2026-12-09).** Utility class,
  unlocked in Thornwick Grove: the Grove Warden on floor 3 asks you to kill
  the Heartrot, which drops the Heartseed; she waits in Millbrook for it.
  - Kit: Rootbound passive (Rooted enemies take 15% more from you), Entangle
    (L1), Call Wolf (L3), Thornskin (L5), Overgrowth (L8), Wild Growth (L12),
    and Grove Guardian from the trial "Roots and Teeth" (Sallow Fen, with the
    Mire Mother Rooted when she falls).
  - New systems: allies (r.allies; their own turn after yours; monsters
    within the taunt range, or that they bite, go after them; they trade
    places with you; they follow you downstairs), Rooted (monsters can't move
    but still attack and shoot), brush from Overgrowth that blocks sight.
  - A summon is as strong as the monsters of the floor you're on, or your
    class level if that's higher: the Druid unlocks at dungeon 4 and only gets
    a share of the XP, so a wolf tied to Druid level was paper late.
  - Auto: Entangle only goes on a second enemy coming, never the nearest
    (otherwise Auto roots one distant enemy forever and never closes in).
- **Bug fixed: Radiance (and any burst-around-you ability) took no turn, no
  mana and no cooldown.** It's been free since it was made. Wild Growth
  found it. The Warrior/Mage/Priest baseline barely moved, since the bot
  only used Radiance when hurt.
- **Bot check, Druid builds (8 characters each):** Warrior 18 / Mage 12 /
  Druid 3 clears the first eight dungeons in about 2-5 runs each but takes
  5-14 from Galecrown Spire on, with some characters stuck; Warrior / Druid
  / Mage the same. Warrior/Mage/Pyromancer is 1-4 throughout. Having the
  bot skip Entangle, Thornskin and Overgrowth, or even the wolf, changes
  little: the Druid adds tools but no damage, and the Pyromancer's burn and
  spell damage per level carry the late dungeons. Open: how strong a utility
  third class should be.
- **Idle mode (designer request).** A fourth Auto mode: tap F or the Auto
  button once and it plays on its own, takes every staircase and the portal
  home at the end, and stops when the run ends, you fall, you tap again or
  press any other key. It keeps going if the window loses focus. New Auto
  settings (all Auto modes): drink a Health Potion under 25/40/60% (default
  40%), a Mana Potion under 10/25/50% in a fight, and read an Escape Scroll
  under 15/25% Health once nothing can see you.
- **Base building (designer, thinking out loud, 2026-12-09):** improving
  the town between runs, as one leg of a loop with adventuring and idling
  dungeons you know you can clear. A death stops the idling. Not designed
  yet; see IDEAS_BACKLOG.
- **Class unlocks mean clearing a new dungeon (designer, 2026-12-09, "at
  least for now").** The Druid's unlock is reworked to match: the Grove
  Warden turns up in Millbrook once Greyvein is done (as the Pyromancer
  does) and asks you to kill the Heartrot. Telling her gives the Druid and
  300 XP. Gone: meeting her on floor 3 and carrying the Heartseed back.
  The Mage (the Scholar's notebook, a 25% drop from Bandit Thugs) and the
  Priest (the Pilgrim's shrine on Greyvein floor 3-4) don't follow the rule
  yet.
- **Class unlocks, revised (designer, 2026-12-09):** about half by a full
  clear of a new dungeon, half by beating an elite pack in it. "The
  earlier ones should be easier to unlock, or at least ensure you always
  have classes to fill any slots you unlock, until you get all 3." The
  Mage and Priest keep their story quests (the designer agreed), with a
  guarantee at the boss whose clear opens their slot: the Bandit Captain
  always drops the Scholar's notebook if you haven't got it (picking it up
  starts the quest if you never met him), and the Hollow Abbot's death
  finishes the Pilgrim's quest, taking it first if needed. The Pilgrim's
  hand-in line is reworded to fit either way. The split for the later
  classes is in DUNGEON_DRAFTS, "Classes in the plan".
- **The five remaining classes are built (designer request, 2026-12-09:
  "Draft up all the remaining classes").** The Rogue, Paladin,
  Necromancer, Esotericist and Ranger are playable first drafts, each with
  a passive, five abilities, a talent tree, a quest ability from a board
  trial, and an unlock quest. Kits and talents are in DUNGEON_DRAFTS,
  "Class kits", generated from the data.
  - Shared tech: quest elite packs (`goal.elite` on a quest, spawned on a
    floor from `goal.floors` while the quest is active; an `elite` quest
    is done when it dies, a `bring` quest drops its item), several
    summons per ability (`summon.count`, `summon.max`), corpses, traps,
    Bleeding, marks, the Esotericist's memory of recent abilities,
    Overflow (heal() spills into Guard), Reprise (`costOf`), Divine
    Shield, and three new shapes: step, leap and corpse.
  - Who unlocks what, and when they arrive in Millbrook (`afterClear`):
    Wren after the Grove (was Magpie in the draft, renamed since Magpie
    is an Adventurer talent), Brother Aldric after Cinderdeep (instead of
    the Guard Captain; no oath-stone), Orrin Gale after the Bastion (Sedge
    the Lantern-keeper drops the Grave Lantern), Ilse after the Fen, and
    Brenna after the Spire (Palefang). Folk with `proper: true` are named
    without "the" in quest lines.
  - Board trials for the quest abilities, at class level 8: Up Close
    (Spire, Rogue: Execute), The Unbroken Oath (Frostfang, Paladin:
    Divine Shield), The Gathering (Deepvault, Necromancer: Bone Golem),
    Empty Vessel (Deepvault, Esotericist: Perfect Recall), The Long Shot
    (Hollow Gate, Ranger: Call the Hounds).
  - Fixed while testing: Clean Slate itself counted as a fresh ability
    (1 mana in, 3 back), and abilities that Reprise made free still paid
    Fresh Mind. Neither pays now.
- **Sixteen more class ideas (designer request, 2026-12-09):** four each
  for engine, damage, healer and utility, drawn from D&D, WoW, Final
  Fantasy and the like. In DUNGEON_DRAFTS, "More class ideas". Every
  dungeon has its class, so where they'd unlock from is open.
- **The Pyromancer's fifth ability (2026-12-09).** It was the only class
  with four. Flashfire (class level 12, 8 mana, 8-turn cooldown): every
  enemy in sight within 2 tiles takes 5-8 plus spell damage and Burns for
  3 a turn over 3 turns. A burst around you, for when things get close;
  Fireball stays the ranged one.
- **Auto: "no enemies in sight" (designer request, 2026-12-09: "an option
  for abilities on auto to NOT cast them when enemies are in sight would
  be nice for things like healing").** The Enemies in sight condition
  gained a "none" setting (stored as -1). The When summary reads "No
  enemies in sight". Auto still checks abilities on every step, so a heal
  set this way fires between fights as soon as you're missing enough
  Health.
- **The Emberwood Staff as a hybrid (designer request, 2026-12-09: "the
  staff is awkward for a non-caster. could the staff maybe be a sort of
  hybrid weapon that adds some spell damage to weapon attacks, or carries
  a version of the mage talent spellblade on it?").** The quest asks you to
  kill the Hollow Abbot with it in your hands, and a staff hit like bare
  fists. Now the unique has its own damage, 4-7 at level 5 (one-hander
  numbers on a two-handed weapon, for all it carries), and a `spellblade`
  stat that works like the Mage's Spellblade milestone: weapon hits count
  as spells and get spell damage and spell boosts. It keeps the staff's
  own stats and Burning on hit. A unique's own `damage` now wins over a
  staff's bare-hands damage, and every unique is refreshed from
  data/gear.json when a save loads.
- **Auto runs quest errands before the stairs (designer request,
  2026-12-10: "make sure the auto-adventure hands in quests befor going
  down stairs").** It already handed a found objective to whoever wanted
  it. The gap was the Pilgrim's shrine: Auto never went to pray, so Idle
  could leave the floor with that step undone. Now, once no enemy is in
  sight, Auto hands in a found objective, prays at the shrine (stands on
  it and uses it), and meets anyone with a quest to give (the Wandering
  Scholar), in that order, before it explores on or heads for the stairs.
- **Balance pass on the five new classes (2026-12-10).** Full tables in
  BALANCE_BASELINE, tenth pass. A new bot option, SWAP, compares a class
  at equal investment: the baseline build through Greyvein, then the new
  class in the slot of the one it replaces, with its XP.
  - Esotericist and Paladin (as a dip for the Priest) are in line.
    Necromancer is in line to the Spire, then 6-8 runs in each of the
    last three dungeons. Ranger likewise from the Spire on.
  - The Rogue is far behind: it dies in melee trades with no way to
    soften them. Extra damage changed nothing. Added Falter to its
    passive (a kill up close dazes the other adjacent enemies for a turn,
    bosses excepted, and leaves them open to a double Backstab), which
    keeps "no survival tools" while making kills buy safety. It helped,
    but the Rogue is still 4-10 runs a dungeon from the Grove on.
  - The last three dungeons favour Warrior/Mage/Priest (1.1-1.9 runs)
    over every other build (4-10). The Mage's area spells and the
    Warrior's damage cuts carry them.
  - Necromancer buff kept; Fresh Mind 2 kept; a harder, faster Volley
    for the Ranger tested and not kept.
- **The smith gambles (designer request, 2026-12-10: "Gambling style
  item buying makes sense. You're usually shopping for a specific slot,
  and just want to burn gold to see what you get.").** Replaces the shelf
  of one item per slot and the rising-price reroll. Pick a slot and pay;
  the smith brings out a random item for it at his item level (the top of
  the furthest dungeon you've cleared). Price is flat per item level:
  20 + 10 per level (50g at level 3, 420g at level 40), set in
  data/town.json under "smith". Odds are a drop's with luck 0.5, which
  comes to about 45% normal, 41% magic, 13% rare, 2% unique. The last
  thing he brought out is shown at the market with how it compares to
  what you wear. It goes to your cottage like before.
- **Idle Repeat (designer request, 2026-12-10: "it might be fun to be
  able to toggle a run to be fully idle, repeating the same dungeon over
  and over").** A Repeat setting in the Menu under Auto. With Idle on and
  Repeat on, a run that ends in a clear or an Escape Scroll shows its
  summary with a 3-second countdown, goes home, and heads straight back
  into the same dungeon on Idle. It keeps going until you press Back to
  town or Stop repeating, or you fall (the summary then says how many
  runs it managed). Gear goes to the cottage and board jobs wait at the
  board, as for any run. Fits the base-building note in
  todo/IDEAS_BACKLOG.md: a death ends the idle.
- **Idle stalls after a fight, fixed (designer report, 2026-12-10: "the
  auto-idle sometimes gets hung up after killing some enemies").** When an
  elite or boss died next to you, its loot could spread onto your own
  tile. Picking up works by stepping onto a tile, so it stayed there, and
  Auto took it as the nearest thing to walk to: a path of no steps, which
  it read as "nothing left to explore" and stopped when the stairs
  couldn't be reached yet. Now loot never lands on your tile, and Auto
  never counts your own tile as somewhere to go. Two more fixes in the
  same place: only monsters in view block Auto's paths (one you saw
  earlier, asleep in a doorway, no longer makes the rest of the floor look
  unreachable), and an enemy in view that can't be reached no longer
  stops Auto; it explores instead. An action the game turns down (no turn
  taken) now makes Auto take a plain step or stop, never retry forever.
  Auto's turn logic moved to js/auto.js, with no DOM, so the test bot
  plays exactly like Idle (tools/bot.mjs IDLE=..., IDLECMP=...).
- **Idle balance check (designer request, 2026-12-10: "what if someone
  just runs this on idle").** BALANCE_BASELINE, eleventh pass. Idle with
  Iron Strike clears a new dungeon about half as often as playing it, and
  farms the one before reliably through the Underways but not past
  Cinderdeep. Not tuned yet: it depends on the pacing change below.
- **Direction: slower pacing, more dungeons (designer, 2026-12-10, not
  built yet).** "A nicer pacing might be a class unlock every other
  dungeon, and a lot more dungeons. With the idle settings in, it might
  be nice to have the pacing be to run each dungeon a number of times to
  get XP and things, then go back to town to check your build and update
  it. With XP cut down dramatically, it will take many runs to get high
  enough level to get to the next dungeon." Draft plan:
  - About 20 dungeons over the 40 levels, two levels apiece, with a class
    unlock every other one (the ten classes so far fill that). The first
    three slots still fill quickly, so a new player has a full build early.
  - Much less XP per run, so getting to the next dungeon's level takes
    several runs: a first try or two by hand, then Idle with Repeat.
  - Shorter dungeons (about 3-6 floors), since each is run many times; the
    current late dungeons run to 10 floors.
  - Idle tuned so the dungeon you're on can be farmed on Idle once you're
    at its level, including the late ones (it can't today, see the
    eleventh balance pass). A new dungeon should still want a hand at the
    wheel.
  - Between runs, town is where the build gets updated: gear from the
    smith's gamble and the cottage, talents, the bar and Auto's list.
- **Pacing: 6-8 runs a dungeon (designer, 2026-12-10).** The designer
  agreed to aim for about 6-8 runs a dungeon, one or two by hand and the
  rest on Idle. The XP curve is 5.5 times as steep and each dungeon has its
  own XP scale; see BALANCE_BASELINE, twelfth pass. Saves record which
  curve they were made under (`xpScale`) and their XP is scaled up on load,
  so nobody loses levels. The first three dungeons stay at about 3 runs,
  since they fill the class slots. Built for the current 12 dungeons; the
  20-dungeon plan will need the scales set again.
- **Blood Price no longer loops on Auto.** With Blood Price, Auto would
  pay Health for Mend and then Mend it back, over and over. Auto now pays
  Health only in a fight, never for a heal, and never below half Health.
- **Idle is only safe when you out-level the dungeon (designer,
  2026-12-10).** "idle should only be safe when you're a higher level than
  the dungeon by a decent margin, or have a particularly good build".
  Built as `levelGap` in tuning: a monster above your character level has
  8% more Health and 12% more damage per level, one below has that much
  less (never under half). Measured in BALANCE_BASELINE, thirteenth pass:
  Idle at a dungeon's own level dies a third to a half of the time in the
  mid and late game, and never two levels past its top. The road-out list
  tags each open dungeon "above you", "your level" or "well under you"
  (two levels past its top), and the guide says where Idle is safe.
- **Level cap 100 (designer, 2026-12-10).** "let's just make all the
  numbers bigger to pad it out, levels I mean. keep the player numbers
  roughly the same from early on to max level, but change max level to
  100." Every level number in the data was stretched by the same map (old
  L to 1 + (L - 1) x 99/39): dungeon ranges, ability unlocks, talent tier
  levels, the first talent point (level 9), trial levels (19), and the
  power, XP, ramp and level-gap curves, so a stretched level is exactly as
  strong as the old one. Saves keep their XP, which lands on the stretched
  level, and their gear's item levels are stretched on load (`levelCap` in
  the save). Item-level steps that were 1 became 2 (Treasure Hunter, boss
  loot). Anything older in these notes or the drafts that names a level is
  in the old 1-40 levels. BALANCE_BASELINE, fourteenth pass.
- **Fixed: save migrations read the merged save.** The XP stretch from the
  slower pacing never ran on old saves, because the loader compared the
  stored save after merging in a fresh one. Both migrations now read the
  save as stored.
- **Auto lists matter (finding).** A list with only Iron Strike farms the
  early dungeons but dies on Idle most of the time from Frostfang on. A
  fuller list with the heals held for under half Health farms every
  dungeon, dying 16-27% of the time in the late ones.
- **Town building, first slice (designer request).** Buildings are placed
  on open grass in Millbrook, one tile each, and work better or worse by
  what stands next to them. Moving is free and taking one down refunds it,
  so there are no permanent mistakes. Gardens, Wells and Lanterns can be
  built any number of times; the rest are one of a kind. The town ticks
  once per trip home; offline production is on the back burner. Each
  dungeon drops its own supply. Eight buildings so far; none unlocks a
  class yet. Full rules in design/TOWN_AND_IDLE.md.
- **Classes: one per dungeon, the rest from town (designer request).**
  Every dungeon opens a class: the Mimic is pencilled in for the Deepvault
  and the Warlock for the Hollow Gate. Other classes are learned from
  teachers in town buildings, for a permanent payment once a condition is
  met. Built: the Guild Hall and the Apothecary (healing from potions:
  Salve, Field Brew, Acid Flask, Quick Draught, Panacea; passive +50% to
  potions). Abilities can now be once a floor (`floorOnce`). A career count
  of potions drunk is kept in `s.lifetime`. Plans and a list of building
  ideas for review are in design/TOWN_AND_IDLE.md.
- **Web-voice pass (designer request).** "Redo all the text we haven't
  manually updated to better match the default Web Voice, to make it a bit
  more natural." Rewritten: the guide (new "Auto and Idle" section; classes
  now say they come from dungeons and from town teachers), the Menu's
  setting descriptions, the Auto abilities and talents explainers, the
  market and smith notes, the Guild Hall blurb, some building and class
  blurbs, and four quest lines. Checked with the voice repo's rhythm tool.
  Lines the designer wrote and NPC dialogue were left as they are. The
  Galecrown Spire blurb lost "You climb this one.", which isn't true yet.

- **Loot lives on monsters (designer request).** A floor's potions, scrolls
  and gear are handed to its monsters when the floor is made, and drop when
  they die. Gold piles stay on the floor. Gear per run in the bot went from
  6.3 to 5.8 in the Briarwood (20 characters), since a monster you skip
  keeps what it had.
- **Gold vs. supplies (designer direction).** Buildings cost supplies only.
  Gold buys potions, the smith's gambles and town teachers, who charge
  about ten clearing runs' worth. The Underways and the Deepvault are the
  rich dungeons, and Gilded gear finds more, so farming gold is a choice you
  make now and then.

- **Tobin the carpenter, and a town you build up (designer request).** The
  job board isn't there from the start any more. After the Warren, Tobin
  moves in beside your cottage with two supply jobs: 10 Scrap from the
  Warren to set up his workshop (which also opens Build mode), then 20
  Timber from the Briarwood for the job board. Each takes two or three runs
  of that dungeon, which is the point: the early dungeons get re-run a
  handful of times before the board's work (the Bandit Captain, Greyvein)
  opens up. A supply job is ready as soon as you have enough at home, and
  handing it in spends the supplies.
- **The cottage, fitted out by Tobin.** His workshop sells one-off upgrades
  for supplies (`data/town.json`, carpenter):

  | upgrade | cost | does |
  |---|---|---|
  | Storage chest | 6 Scrap | Saved items, 20 slots; never sold |
  | Sorting shelves | 8 Scrap | sort by newest, item level, slot, rarity |
  | Gear rack | 12 Timber (needs the chest) | 2 gear sets |
  | Appraiser's lens | 10 Timber (needs the shelves) | filter gear by a stat |
  | Bigger chest | 15 Timber | 50 slots |
  | Bigger rack | 15 Ore | 5 gear sets |
  | Strongroom | 25 Ore | 120 slots |
  | Armory wall | 20 Heartwood | 10 gear sets |

  Locking is gone. Saved items replace it: selling the stash never touches
  them, and gear a set uses goes back there when it comes off. Saves from
  before keep the board and workshop if they'd used them, and locked gear
  moves into a free chest.

- **Everything is earned (designer direction).** The town works like an
  idle game's unlock tree: you start with the market (potions only) and the
  Guard Captain, and every other feature is something you farm supplies
  for. Tobin's workshop sells them, grouped:

  | group | upgrade | cost | unlocks |
  |---|---|---|---|
  | Adventuring | Trail map | 5 Scrap | Auto (hold F), Careful mode, the target arrow |
  | | Practice dummy | 8 Scrap, 4 Timber | Auto uses your ability list |
  | | Potion belt | 8 Timber | Auto drinks potions and reads scrolls |
  | | Tactics board | 12 Timber | conditions on Auto abilities |
  | | Waymarkers | 15 Timber, 8 Ore | Idle mode |
  | | Signal bell | 15 Ore | Repeat |
  | Around town | Smith's forge | 10 Timber, 6 Scrap | the smith's gambles at the market |
  | | Build ledger | 6 Timber | saved builds at the training hall |
  | Your cottage | chest, shelves, rack, lens and their bigger versions | see above | |

  The Menu's settings are shared by every save slot, so a feature a
  character hasn't built reads as off for that character, and the Menu
  lists what's next at the workshop. Saves from before keep everything they
  could already use. `?unlockall` in the address is a testing switch that
  counts everything as built.
- **Next step of the same idea (not built): buildings that bring class
  quests.** The designer wants building something to be what brings the
  next class's quest-giver to town, mixing supply-farming quests with the
  usual "kill the boss, bring back the thing". Proposed mapping is in
  `design/TOWN_AND_IDLE.md` for review.
- **Town proper and fields (designer request).** Class buildings go on fixed
  lots in the town proper so you can't lock yourself out of one. Your own
  buildings go in irregular fields east of town. Buildings move freely but
  can't be taken down. A lot brings its teacher and gives a passive while it
  stands; later lot upgrades are where capstone quests could come from.
- **Class levels (designer request).** Classes level on their own curve (half
  the character's XP per level, `classXpScale`) and keep levelling past the
  character cap. Abilities come at class levels 1, 10, 20, 35 and 50 (quest
  abilities at 20); talent tiers open at 1, 10, 20, 35, 50, 75 and 100, so a
  capstone means playing a class well past the end of the story. The
  Adventurer's abilities come at character levels 1–45 and its tiers at 5–100.
  Per-level class stats were cut to 70% so the faster class levels don't add
  power.
- **Smith.** Item level follows the furthest dungeon cleared (it already did).
  The market now shows what you have equipped, and what he brings out sits
  next to what it would replace, with Equip and Sell.
- **Menu.** Three tabs: How the game works, Auto and Idle, Display. Every
  option there is unlocked by something Tobin builds.
- **Supplies.** Ordinary monsters drop supplies less often (12%); elites carry
  4 and bosses 4. Building and upgrade costs went up about 2.5x, aiming at
  roughly 30–40 runs of a dungeon to buy everything its supply goes into. The
  road out lists each dungeon's supply.
- **Saving.** The game saves when a run ends, not every turn. Tobin's travel
  journal adds mid-run saves: at every flight of stairs and when the tab is
  closed or hidden.
- **Town layout.** The bar at the bottom of town is a fixed height; the build
  panel grows up over the map instead of pushing it.
- **Lot levels and capstone trials (designer request).** Every class has a lot
  in the town proper, the Warrior, Mage and Priest included (Barracks, Library,
  Chapel). Each lot has two more levels. Level 2: 80 of the class's own dungeon
  supply and 1,500 gold, doubles the bonus. Level 3: 150 of it, 30 Relics, 30
  Void Shards and 6,000 gold, triples the bonus, and the teacher offers the
  capstone trial: clear the Hollow Gate as that class with its trial condition.
  Finishing it opens the class's tier 7 (which still needs class level 100).
  Old Wenna turns up at the Guild Hall at its third level for the Apothecary.
- **Talent mix.** Every class tree now has 6 ranked talents that improve a
  specific ability and 6 that raise broader stats, so a build doesn't hang on
  one ability. Swapped: Vanguard → Momentum (Charge), Mage's duplicate Focus →
  Blastcraft (Arcane Blast), Grace → Watchful Spirit (Guardian Spirit), Long
  Vines → Wild Stride (dodge), Whirling Blades → Keen Blades (weapon damage),
  Steadfast → Benevolence (healing), Restless → Soul Harvest (heal per kill),
  Deep Mind → Cantor (Litany), Trapper → Leathers (armor). The Adventurer's
  tree stays all broad, as the shared utility tree.
- Orrin Gale (Necromancer) now lives at the graveyard and Ilse (Esotericist) at
  the observatory; their lots were the wrong way round.
- **Slower supplies in the late dungeons (designer request).** Frostfang
  paid about 36 Rime a clear, so a few Idle runs bought a whole lot. Each
  dungeon now has a `supplyRate` that thins its supply drops (and the
  Salvager's), so every dungeon from Greyvein on pays roughly 6-16 a clear.
  Rates: mine 0.65, grove 0.6, underways 0.45, cinderdeep 0.6, bastion 0.4,
  fen 0.32, spire 0.38, frostfang 0.27, deepvault 0.26, gate 0.3.
- **Tabs instead of long pages (designer request).** Tobin's workshop and the
  market open on tabs, raised with a small shadow so they read differently
  from buttons. Each lot shows as one card: the next level to build, or its
  last level once done.
- **Five ability slots (designer request).** The bar holds 5 abilities, down
  from 8, so choosing what goes on it matters. Class kits are unchanged for
  now; trimming redundant abilities is open.
- **Auto row in runs (designer request).** Above the ability bar: the Auto
  button, then quick toggles for whatever Tobin has built (mode, Repeat,
  abilities on/off, Choose abilities). They change the same settings as the Menu.
- **Nothing moves when something happens (designer request).** A note after an
  action (handing in, buying, building) floats at the bottom of the page and
  fades instead of pushing the page down. A handed-in job stays as a grey card
  until you leave the board, so the next Hand in button doesn't jump.
- **Tabs by default.** The cottage now has tabs: Equipped / Gear sets / Name and
  look on the left, Stash / Saved items / Potions and supplies on the right.
- **More found jobs (designer request).** The pool went from 4 to 43: 16 shared
  plus 2-3 per dungeon, which turn up twice as often there. New kinds: several
  pieces to collect, a named elite to kill (for someone, or on sight), a hunt of
  N of one monster (kills anywhere in the run count), and a locked cache whose
  key a monster on the floor carries (gold and a magic-or-better item).
  Auto meets whoever's asking, hands things back and opens a cache once it
  has the key.
- **Maxed classes (designer request).** At level 100 a class's XP bar shows
  full and hatched in its colour, with "Max level" instead of an XP count.
- **Workshop by the market (designer request).** Moved from the west edge to
  just off the path across from the market, with Tobin beside it.
- **Kits trimmed to 4 (designer request).** With a 5-slot bar, each class keeps
  4 abilities plus its quest ability, unlocking at class levels 1, 10, 25 and 40.
  The Adventurer keeps Throw Rock, Bandage, Catch Breath and Power Strike.
  Cut for overlap: Wild Swing, Scramble, Brace, Arcane Lance, Immolate, Renew,
  Wild Growth, Fan of Knives, Aura of Devotion, Bone Armor, Clean Slate,
  Piercing Shot, Quick Draught. Their talents were retargeted to kept
  abilities. Everything cut is in the recycling queue in
  design/todo/IDEAS_BACKLOG.md, numbers included.
- **The bot plays with a 5-slot bar too.** BAR=a,b,c picks it; otherwise the
  first five of the Idle list, or the game's default fill.

- **Long dungeons (designer request, 2026-12-11).** The first three dungeons stay
  short (3–5 floors), since you play them by hand before Idle is built. From
  Thornwick Grove on, a dungeon has a "length" in data/dungeons.json: Grove 12,
  Underways 15, Cinderdeep and Bastion 21, Fen and Spire 28, Frostfang 36,
  Deepvault and Hollow Gate 40. The written floors are spread over that many
  (stretchDungeons in js/scale.js), and each ordinary floor and kill pays
  proportionally less, so XP, gold, gear, potions and elites per run stay about
  the same. Supplies aren't thinned, so a longer run pays more of them and lot
  farming keeps its old pace. Kill XP in those dungeons was also halved, so you
  farm each one more often. Goal: about 20–30 hours to unlock everything,
  counting Idle time. The bot's career (story only, to the Hollow Gate) now takes
  about 16.5–19 hours.
- **When Idle and Repeat come in.** Auto, Idle and Repeat need 20 Scrap, 40
  Timber and 60 Ore (workshop included). Ore is the slow one: about 6 a Greyvein
  clear, so roughly ten Greyvein runs. Most players have it around the end of
  Greyvein or early in Thornwick Grove, which is where the long dungeons start.
  The rest of the set (ability lists, conditions, potion rules, the travel
  journal) brings it to 60 Scrap, 165 Timber and 60 Ore. That's about 20
  Briarwood clears of Timber, but by then you can farm the Briarwood on Idle.
- **Gold sinks (designer request: "I found my character getting huge amounts
  of money").** Bot test, full career on Idle: gold found plus selling every
  item comes to about 7,000–13,000 gold an hour, and selling is roughly 60% of
  it. Over a 17–22 hour career that's around 200,000 gold, against about
  90,000 of fixed gold costs (lot upgrades, Guild Hall teachers). Two new sinks:
  - **Land deeds** from Tobin, gold only: four plots east of the fields at
    3,000, 8,000, 20,000 and 45,000 (76,000 in all). Bought land turns from
    scrub into buildable grass. The town map is now 53 wide; digits 1–4 on it
    mark each deed's plot.
  - **Enchanter's bench** (Tobin, 60 Ore, 40 Cinderstone, 2,500 gold, after
    the forge): the smith reworks one bonus on an equipped item into another
    that slot can roll. Costs 40 + 6 per item level, and half again each time
    the same item is reworked, so chasing a perfect item never stops costing.
    Numbers are `enchant*` under `smith` in data/town.json.
- **Sell prices halved (designer decision).** Gear now sells for half what it
  did (rarity price plus 0.8 per item level, halved, at least 1 gold). Selling
  was about 60% of income, so total gold income drops to roughly 70% of the
  table in BALANCE_BASELINE.md, about 5,000–9,000 an hour late on.
- **Fields below town (designer request: keep the map more square).** The
  building fields and the four deed plots now sit south of the town proper,
  through gaps in the tree line, so the town map is 30 by 34 instead of 53
  by 17. Deeds: west meadow (3,000), west woodlot (8,000), east meadow
  (20,000), east woodlot (45,000). Old saves move their buildings over: the
  top half of the old east fields becomes the left of the new fields and the
  bottom half the right, so neighbours mostly stay neighbours (`townLayout: 2`).
- **Drag to equip (designer request).** In the cottage, drag an item from the
  stash or Saved items onto a slot to equip it; the slots it fits are outlined
  while you drag. Drag an equipped item onto the stash to take it off.
  Double-clicking an item equips it too (into an empty slot it fits first, so
  a second ring goes on the other hand). A single click still opens the item,
  after a short wait so a double-click doesn't open it first. Drag uses the
  browser's own drag and drop, so on phones it's still tap, then Equip.
- **Meeting Tobin (designer feedback: after the Warren it wasn't obvious how
  to reach the carpenter).** Two causes: Tobin only turned up after the town
  reloaded, so handing in the Warren didn't bring him, and he stood at his
  workshop on the far side of town. Now:
  - He appears the moment you hand in the Warren, standing right beside the
    Guard Captain with a `!` (folk `greet` in data/town.json).
  - The hand-in message ends "Tobin is waiting next to the Guard Captain,
    with a job for you", and coming home says it again until you talk to him.
  - Once you take his job he says he'll see you at his workshop, by the
    market, and walks off there as soon as you step away.
  His offer now says the workshop is by the market, not by your cottage.
- **Easier first Tobin jobs (designer feedback: 12 Scrap took more than two
  Warren runs).** His workshop job is now 6 Scrap (one or two Warren runs) and
  the job board 15 Timber (about two Briarwood runs). Costs ramp up from
  there through his upgrades. A save already on either job is checked against
  the new numbers when you get home.
- **Early gold costs (designer decision).** Tobin's Auto upgrades and the forge
  now cost gold on top of materials, and the materials are lighter:
  forge 15 Timber, 10 Scrap, 100 gold; Auto 6 Scrap, 40 gold; Auto abilities
  14 Scrap, 6 Timber, 80 gold; Potion rules 14 Timber, 80 gold; Conditions 20
  Timber, 150 gold; Idle 28 Timber, 14 Ore, 250 gold; Repeat 28 Ore, 400 gold.
- **Emberwood Staff and the forge.** The staff only turns up in Greyvein once
  the forge is built (`findNeeds` on the quest), since the Hooded Pyromancer
  it sends you to needs the forge to come to town. A save that already has the
  staff job done without a forge is told: "The Hooded Pyromancer won't come to
  Millbrook until there's a forge to work at. Tobin can build one."
- **Spell power (designer request).** The flat spell stat is now called spell
  power everywhere, since it adds to heals and Guard as well as damage. The
  percentage boost from gear and talents is still "spell damage", because it
  only touches damage.
- The testing checkbox for a full pool of talent points is gone from the
  training hall. Saves that had it on lose it, and any extra points spent are
  trimmed when the town loads. The test scripts and the bot still use the
  hidden flag.
- The Auto row's mode chip that plays while you hold F is now called "On", to
  match the Menu.
- **Idle first, sorting later (designer feedback: "the first ones I angled
  for are the idle ones").** The Auto and Idle chain is now mostly gold, with
  small amounts of the first three dungeons' supplies: Auto 4 Scrap 40g, Auto
  abilities 8 Scrap 80g, Potion rules 8 Timber 80g, Conditions 12 Timber 150g,
  Idle 15 Timber 8 Ore 300g, Repeat 15 Ore 500g, Journal 10 Timber 100g.
  Everything downstream moves to mid-dungeon supplies plus gold: forge 20 Ore,
  15 Heartwood, 300g; saved builds 15 Heartwood 200g; storage chest and
  shelves Heartwood (Grove); gear rack and lens Contraband (Underways); chest
  level 2 Cinderstone, rack level 2 Steel, chest level 3 Peat, rack level 3
  Stormglass. The Emberwood Staff still waits for the forge, so it now turns up
  after the Grove.
- Deed names follow the fields being south of town: south meadow (3,000),
  south woodlot (8,000), far meadow (20,000), far woodlot (45,000).
- Fixed: closing the cottage within a fifth of a second of clicking an item
  threw an error (the delayed click opened an item on a page that was gone).
- **Idle without going back (designer feedback: farming the first three
  dungeons for Idle left them over-levelled).** The Idle chain is priced to
  what a normal first pass pays (roughly 3 Warren, 5 Briarwood and 3 Greyvein
  runs: about 1,900 gold found, 10 Scrap, 55 Timber, 35 Ore). Auto 4 Scrap 40g,
  Auto abilities 6 Scrap 60g, Potion rules 6 Timber 60g and Idle 12 Timber, 6
  Ore, 200g all fit inside that. Conditions (10 Heartwood, 150g) and Repeat
  (15 Heartwood, 300g) need the Grove, so they arrive while you farm the
  Grove, the first dungeon meant to be idled over and over. Expected order:
  Idle tools, then town buildings and the forge, then class unlocks, then
  gear sets and sorting.
- **Cheap smith (designer request: gambling is most useful early, before Idle
  makes gear easy to farm).** The forge is now 5 Scrap, 5 Timber and 80 gold,
  so the smith can be back after a Warren run or two and a trip to the
  Briarwood. A try costs 10 + 4 per item level (54 gold at the Warren's level,
  114 after Greyvein). The Emberwood Staff, which waits for the forge, can turn
  up on your first Greyvein runs again.
- **Early unlock pacing (designer request).** The first hour or so should hand
  out something every couple of runs: Tobin's jobs, Auto, the forge, then the
  Idle tools by the end of Greyvein. After Idle, farming a while for bigger
  things is fine. Each early upgrade now costs the supply of the dungeon you're
  in when you want it, so nobody has to go back before Idle:
  Warren (supplyRate 1.6, about 4 Scrap a clear): workshop 6 Scrap, Auto
  3 Scrap + 50 gold. Briarwood: job board 10 Timber, forge 8 Timber + 120 gold,
  Auto abilities 8 Timber + 80 gold, potion rules 6 Timber + 60 gold, garden
  8 Timber. Greyvein: Idle 12 Ore + 250 gold, journal 10 Ore + 150 gold.
  `tools/early.py` replays a fresh save and prints when each thing arrives.
- **Job board first (designer request).** It's the first thing after the
  workshop: 4 more Scrap from the Warren (Warren supplyRate 1.8, about 4.7 a
  clear). Auto moved to Timber (4 Timber + 50 gold).
- **Run buildings (designer request).** Early field buildings that change the
  dungeon game itself, stacking a few percent each, boosted by neighbours:
  Training Dummy (5 Scrap, +3% XP, better by the Training hall), Money Changer
  (8 Timber + 3 Scrap, +4% gold, better by the Market), Scavenger's Shed
  (10 Timber, +8% supplies, better by Tobin's workshop), Charm Seller
  (12 Ore + 6 Timber, +5% magic find), all up to four each; Bait Pit
  (25 Ore + 10 Scrap, one only, +20% monsters per floor) and Trophy Wall
  (20 Ore + 10 Timber, one only, elite packs 30% more often). Lanterns lift
  them all. They're summed in townEffects().run and folded into computeStats.
- **Run buildings are small and many (designer request).** About 1% each
  (Dummy +1% XP, Money Changer +1% gold, Charm Seller +1% magic find,
  Scavenger's Shed +2% supplies, Bait Pit +3% monsters, Trophy Wall elite
  packs 5% more often), no limit on how many. Room in the fields and the deed
  plots is the limit, which is what makes buying land worth it. Bonuses come
  from neighbours in the fields, not from town-proper places, since the
  fields can't touch those: Trophy Wall lifts Dummies, Money Changer and Charm
  Seller lift each other, Bait Pit lifts Sheds, Dummy lifts the Training
  Yard, Money Changer lifts the Counting House, Lanterns lift everything.
- **Run buildings limit themselves (designer decision).** Trimmed to 0.5% XP,
  gold or magic find, 1% supplies, 1% monsters, 2% elite packs each. Each copy
  of a kind costs 15% more than the last (`growth`, refunds what you paid), and
  two of a kind side by side each work 10% worse (`crowded`). Packed well:
  10 of a kind ≈ 7%, 20 ≈ 14%, 30 ≈ 21% (the 30th Money Changer costs about
  490 Timber). No ceiling, just cost and layout.
- **Early gold costs ×5–6, less Heartwood (designer request).** Tobin's early
  upgrades: Auto 300, Auto abilities 400, potion rules 400, forge 600,
  journal 900, Idle 900, conditions 900, chest 900, shelves 900, Saved builds
  1,200, Repeat 1,800 gold (plus their materials). Idle stays at 900, not 6×,
  so it still lands around the hour mark (simulated median 58 minutes).
  Thornwick Grove's supplyRate halved to 0.3: about 9–12 Heartwood a clear.
- **Each zone has its own shape (designer request).** New generators in
  js/map.js, picked by a dungeon's `map`: Thornwick Grove `glades` (round
  clearings in old forest, narrow trails, the odd ancient trunk or pool), the
  Underways `sewers` (a grid of long tunnels, some with a channel you cross on
  bridges, side cellars), the Ashen Bastion `fortress` (outer yard, walled
  inner yard, the keep in the middle with the stairs), Sallow Fen `marsh`
  (islands in black water, causeways, reeds), Galecrown Spire `tower` (round
  floors: outer ring, inner ring, spokes, stairs in the middle), the Hollow
  Gate `void` (platforms over nothing, joined by bridges). A new WATER tile
  blocks walking but not sight or shots. Outdoor zones get their own colours
  (the Grove's blue-green moss, the Fen's dead olive). Bot runs at the same
  settings came out no harder than the old layouts.
- **Class buildings in the order you'd build them.** Tobin's class-building
  tab sorts by the latest dungeon whose supply the next level needs, then cost.
- **Build onboarding and Tobin's class buildings (designer request).** When the
  workshop goes up, a "New: Build" banner says how to build. The Build button
  glows, and the town repeats the tip, until you open build mode once
  (`save.seen.build`). The build bar shows a tile with a picture for each
  building. Tobin's "In town" tab opens with a note that new classes come from
  these buildings, then splits in two: "New classes" (unbuilt lots that bring
  a teacher, each naming the class and the dungeon of its quest) and "For the
  classes you have" (bonus lots and later levels). Cards name the dungeon a
  missing supply comes from. The chain reads: Greyvein's Ore makes the old oak
  (Druid quest in the Grove), Grove Heartwood makes the card den (Rogue quest
  in the Underways), Cinderstone makes the chapterhouse (Paladin, Bastion), and
  so on.
- **Tobin's tabs show the unlock tree (designer request).** Outside "In town",
  each tab is laid out in rows by prerequisite: things with none first, then
  "↓ After the trail map" and so on, each item sorted to sit under what it
  needs. Adventuring reads: Trail map, Travel journal / Practice dummy,
  Waymarkers, Potion belt / Tactics board, Signal bell.
- **Build menus: clear cues for what's next (designer request).** Goal: with
  lots to build, players shouldn't miss something useful. Tobin's tabs push
  anything needing a supply from a dungeon you can't enter yet below a dashed
  "Later" line, which names those dungeons; the rest keep their tree layout.
  Cards you can afford now get a green bar on the left. The build bar has tabs
  (Run bonuses, Potions, Helpers, One of a kind), each with a count of what you
  can build and a one-line explanation. Buildings that aren't open yet show
  greyed after a dashed divider, saying which dungeon opens them.
- **Training hall and dungeon list cues (designer request).** Same idea as the
  build menus. Training hall: tabs show green counts (talent points to spend;
  how many bar slots you could fill). The class list tags a class with Points
  when you can spend a point in its tree, and "N for your bar" only while the
  bar has an empty slot. A class's card lists its abilities, then a dashed
  "Still to come" line and the locked ones, and tags the ones on your bar.
  Talents you can add a point to now get the green edge. Dungeon list: the
  dungeon you've opened but not cleared is tagged Next with the green edge;
  dungeons with taken jobs say "N jobs here"; locked dungeons sit under a
  dashed "Later" line.
- **Signpost and guide rewrite (designer request).** Both are now checked
  against the code rather than written from memory. The guide's numbers that can
  drift (bar size, stairs heal and mana, armor cap, off-hand share, potion caps,
  idle-safe gap, talent points) are read from the data, so they stay true when
  tuning changes. New sections: "How it goes" (the loop in two paragraphs) and a
  rewritten "Building" (supplies, Tobin's four tabs, the build bar, placement,
  moving but not taking down, lot levels). The Bait Pit no longer says to take
  it down: buildings can be moved, not removed.
- **Buildings can be taken down for a full refund (designer decision,
  reversing "rearrange but can't tear down").** Click a building in build mode:
  Move, or Take down, which shows what you'll get back. Since copies get dearer,
  taking one down refunds the dearest price paid for that kind (the copy that
  paid it takes on the cheaper price), so building it again costs exactly what
  you got back. Class buildings in town are Tobin's upgrades and still can't be
  removed.
- **Fishing (designer request).** Mostly a joke, mostly automatic. Tobin sells a
  fishing rod (4 Timber, 100 gold, Around town tab). Walk into the town pond to
  cast; the bite and the catch come by themselves after a few seconds. About 40%
  of casts pull up junk (a boot, the Goblin Chief's other sandal, a kettle with a
  frog in it; a plank or a tin of nails gives 1 Timber or Scrap). Fish have random
  weights, personal bests, and sell to the Fisher for pocket change (1-20 gold).
  The Fisher counts your fish and hands out milestones: 5 fish, his stool (keep
  casting until you move); 15, better bait (faster bites, less junk); 30, a trophy
  wall (mount 3 best fish in the cottage, shown over your cottage in town); 60,
  The Fisher's Hat (unique cap, +5% gold and magic find); 100, Old Gnasher joins
  the pond and the wall holds 6. Fish log and wall: cottage, Fish tab. All numbers
  in data/fishing.json. Roughly 15 minutes of sitting gets you to 100 fish.
- **Fish as a supply, rare fish, and the tavern (designer request).**
  - Common fish no longer sell. Each one adds Fish to your supplies (1 per 3 lb,
    at least 1), for cooking.
  - Rare fish (about 6% of fish bites): Golden Carp, Ghost Perch, Armoured Bream,
    Glass Eel, The Mayor, Crowned Pike, and Old Gnasher after 100 fish. They go
    to a creel in the cottage's Fish tab: sell one to the Fisher for 150-1,000
    gold, or mount it on the trophy wall (3 slots at 30 fish, 6 at 100) for a
    small run bonus (+1% gold, magic find, XP or supplies, +2% elites; Gnasher
    +2% of three). The first version's wall of common fish is cleared on load.
  - Tavern: Tobin rebuilds it (Around town; 20 Timber, 10 Scrap, 400 gold) and
    Hilde cooks. A meal costs ingredients and gives a run bonus for 3 trips home
    (5 for the Feast). One meal at a time; Tobin's tavern kitchen (40 Timber,
    20 Ore, 10 Heartwood, 1,500 gold) allows two and three more recipes.
    "Keep it coming" re-cooks a meal when it runs out if you have the ingredients:
    feeding the tavern keeps the buff going.
  - Meals: Pond Stew +5% XP, Big Breakfast +5% gold, Fisherman's Pie +10% Health,
    Honey Cake +5% magic find; kitchen: Smoked Eel +8% supplies, Cinder Chili
    +10% monsters and +5% XP, Adventurer's Feast (+4% XP, gold, magic find, +5%
    Health for 5 runs).
  - New supplies Fish, Vegetables, Eggs, Honey. New field buildings after the
    tavern: Vegetable Patch (Vegetables every 2 trips), Chicken Coop (Eggs every
    3), Beehive (Honey every 4, speeds up neighbouring patches and gardens),
    Smokehouse (one only, every meal lasts one more run). Wells speed up patches.
    The build bar's Potions tab is now Food and potions.
  - All in data/fishing.json, data/cooking.json and data/buildings.json.
- **Dungeon ingredients for the tavern (designer decision).** Once the tavern
  is rebuilt, monsters in the first six dungeons drop a cooking ingredient as
  well as the dungeon's supply: Goblin Peppers (Warren), Briar Mushrooms
  (Briarwood), Cave Crabs (Greyvein), Thornberries (Grove), Sewer Snails
  (Underways) and Fire Salt (Cinderdeep). 10% a kill, 2 from an elite, 3 from a
  boss, thinned by the dungeon's supplyRate and lost on a fall like supplies.
  New meals: Goblin Pepper Skewers (+3% crit), Mushroom Omelette (+3% dodge),
  Crab Boil (+15% Health); with the kitchen, Thornberry Tart (+7% XP) and
  Underways Escargot (+10% supplies, +3% gold). Cinder Chili now uses Fire Salt
  instead of Cinderstone. The dungeon list shows each ingredient once the tavern
  is open. Meals can now give crit and dodge.
- **Fishing spots in dungeons (designer request).** Floors drawn as glades
  (Thornwick Grove), sewers (the Underways) or marsh (Sallow Fen) can have one
  fishing spot, a fish marker on a shore tile (70-80% of floors with water,
  Deepvault floors in those styles too). Walk into it with a rod to cast; each
  cast takes a turn and the spot gives 3 catches (4 in the Fen). Each spot has
  its own pool: Mossback Trout, a squirrel's acorn hoard (+1 Heartwood) and the
  rare Dryad's Koi in the Grove; Gutter Pike, a goblin's love letter (+1
  Contraband) and the rare Lantern Fish in the Underways; Bog Gar, somebody's
  Wellington (+1 Peat) and the rare Will-o'-Wisp Pike and Drowned Knight's Carp
  in the Fen. Rare fish are likelier than at the pond and their wall bonuses are
  a bit bigger. Catches come home at the end of the run (lost on a fall) and
  count towards the Fisher's milestones. Auto fishes a spot it can see once
  there's nothing to fight. The fish log says where uncaught dungeon fish bite.
- **Hilde's special, rod upgrades, bait and striking (designer request).**
  - Hilde's special changes every 3 trips home: one menu meal (not the Feast)
    made with one rare fish (70% one you've caught before). Bring her that fish
    from your creel and the meal comes at twice the bonus for 2 more runs; or
    sell her the fish at twice the Fisher's price. Once per special. It takes a
    table slot and isn't re-cooked by Keep it coming.
  - Rod upgrades from Tobin (Around town, after the rod): Better reel (bites 30%
    faster), Tackle box (20% two fish on one line), Spinning lure (10% less junk,
    rare fish x1.5), Keepnet (+1 cast at dungeon spots), Golden hook (rare fish
    x2, 10% heavier). Costs climb from Timber/Ore to Peat/Stormglass and 6,000 gold.
  - Bait, picked in the cottage's Fish tab: worms (free) or a dungeon ingredient,
    one per cast: Goblin Peppers (rare x1.5), Briar Mushrooms (15% less junk),
    Cave Crabs (30% heavier), Thornberries (rare x2.2), Sewer Snails (bites 40%
    faster). Back to worms when they run out. Applies at dungeon spots too.
  - Striking: in the town pond the float dips for about a second before the fish
    comes in by itself. Walk into it, or press Space or Enter, to strike: 25%
    heavier and rare fish x1.5. Still optional; the stool keeps it automatic.
- **The Fisher's challenge (designer request: "really slop this up with some
  repeating content").** With a rod, walking into the Fisher opens his page.
  He always has one challenge: n of a pond fish, one over a weight, any rare,
  n junk, n catches at a dungeon spot you've cleared, n fish on dungeon bait,
  or n strikes. It swaps after 3 trips home if left; hand in a done one (a ?
  shows over him) for tokens, a little gold and Fish, and the next starts at
  once. Tokens buy: a crate of 25 Fish (1), 6 random dungeon bait (2), a lucky
  float (rare x2 for 15 casts, 3), trophy plaques (+1 wall slot, up to 3, 8
  each) and The Fisher's Lucky Lure, a one-off unique ring (15). All in
  data/fishing.json under challenge and tokenShop.
- **Crafting and more subsystems: drafted, not built.** The designer wants
  crafting in the spirit of cozy farming and life sims, and as many
  subsystems as possible. Ideas are in design/todo/IDEAS_BACKLOG.md under
  "Crafting and more town subsystems".
- **The museum (designer: "collectionslop sounds good, and gives the game a
  long tail of stuff to do").** Tobin builds it (25 Timber, 20 Ore, 10 Scrap,
  600 gold); Curator Ottilie stands outside. Five wings, 112 cases in all:
  Fish (20, rare ones cost one from your creel), Junk (9), Beasts (57: 25
  kills of an ordinary monster, 3 of a boss; kills are now counted in
  s.slain), Relics (the 4 droppable uniques, given up for good) and Curios (a
  heap of each of 22 supplies: 60 of a dungeon supply, 30 of a field one, 15
  of an ingredient). Each wing pays +2% of something at half full and more
  when done; every wing done gives The Curator's Monocle (+5% XP, gold and
  magic find). Things you haven't met show as ??? with a hint. Numbers in
  data/museum.json.
- **Walk-in rooms (designer: buildings you can clearly walk into, "a more
  visual sense of progress").** The cottage and the museum are now rooms
  (js/rooms.js, drawn by renderRoom in js/render.js). A room is a small
  town-shaped object, so walking, clicking and talking reuse the town code;
  Esc or the door takes you back out. Cottage: bed, mirror (name and look),
  gear stand (equipped), gear rack (gear sets), table, loot bucket (stash,
  heaps up with what's in it), storage chest (saved items), shelf (potions
  on top) and creel (fish tab, once you have a rod); mounted fish hang on the
  back wall, and anything Tobin hasn't built stands faint with a note. Each
  piece opens the cottage page on its own tab, which keeps drag-to-equip.
  Museum: every wing is a run of glass cases showing the fish, junk, monster,
  relic or supply heap once donated, faint if you've met it, ? if not; walk
  into a case to read it or donate (costly ones ask twice). Ottilie and her
  desk inside open the full list. The ? for the museum now sits over the
  building. The lower right of the cottage is left empty for later furniture
  (a crafting bench, say).
- **The market is a room too.** Peg's three shelves (walking into one buys a
  Health Potion, Mana Potion or Escape Scroll), her counter (the potions page),
  and out back the forge, the smith (both open the smith's tab) and a display
  stand with whatever he last made you. Without the forge, it stands cold and
  faint, and the smith isn't there. Object names against the back wall now
  sit on the wall above them, and mounted fish moved to the cottage's
  right-hand wall.
- **Focused furniture panels: on trial, off by default.** With
  globalThis.GQ_FOCUS_PANELS set, the mirror, gear rack, storage chest, shelf
  and creel open a small panel with just their part and an "Open the whole
  cottage page" link; the bucket and gear stand keep the full page for
  drag-to-equip. Waiting on the designer to decide if it's too cluttered.
- **Focused panels are on (designer: "we can iterate on that if it's still a
  bit unwieldy").** The mirror, gear rack, storage chest, shelf and creel
  each open just their part; the bucket and gear stand open the whole page.
- **Art: our own sprites, and the other Kenney packs (designer request, 2026-12-12).**
  60 sprites drawn in the 1-Bit Pack's style live in `data/pixels.json` as text
  grids ('#' lit). `loadSprites` draws them into new rows under the sheet, so a
  data file names one as `"px:name"` and it tints like any other cell. Drawn:
  all 29 catches (fish, rare fish, junk), all 22 supplies and ingredients, and
  sewer rat, ember bat, frost wolf, wraith, bone golem and white stag. Six more
  monsters that shared a sprite moved to unused sheet cells (kobold, drowned,
  hollow seer, voidling, keeper, vault guard). Junk got its own colours.
  The other Kenney packs couldn't be fetched (kenney.nl refuses automated
  downloads). From what they hold: Tiny Dungeon, Tiny Town, Roguelike Indoors
  and Micro Roguelike are full-colour, so they'd clash with the tinted 1-bit
  look unless the whole game switched style. The audio packs (Interface
  Sounds, RPG Audio, Impact Sounds, Music Jingles) don't have that problem and
  are the real gain. Still worth drawing ourselves: townsfolk who share a
  sprite, field buildings, room tiles (floors, rugs, windows).
- **The Kenney packs, compared (2026-12-12).** Downloaded and checked: Micro
  Roguelike, Tiny Dungeon, Tiny Town, Roguelike Indoors, Roguelike RPG, Fish
  Pack, Interface Sounds, RPG Audio, Impact Sounds, Music Jingles (all CC0).
  Graphics: Tiny Dungeon and Tiny Town are full colour with a fixed palette,
  about 130 tiles each; lovely, but they'd clash with the tinted 1-bit look and
  have far fewer monsters and items than the 1-Bit Pack. Micro Roguelike has a
  one-colour version, but at 8x8 it's half our resolution. Roguelike Indoors
  and RPG are colour too, and the Fish Pack is smooth vector art. So graphics
  stay 1-bit plus our own sprites. Tiny Town is still a good reference for
  field buildings we'd draw (beehive, target dummy, signpost, well).
  Sound: 47 clips from the three effects packs, converted to small MP3s, in
  `assets/kenney-audio` (`js/sound.js`). Game code calls `GQ_SFX(name)`, so the
  rules files still run in Node. Visual effects play their sound when they
  show on screen. Volume is a setting (Off, Quiet, Normal, Loud), Quiet by
  default so it isn't a shock for anyone used to a silent game. Music Jingles
  aren't used yet: they need picking by ear for level-ups and clears.
- **Sound kept minimal (designer decision, 2026-12-12).** Sound is a plain On/Off
  setting at one quiet level, no volume steps. Page open/close clicks are gone.
  A chime plays when any run ends (a bell on a fall). While Idle plays by
  itself (Auto in Idle mode, or a Repeat chain between runs), every other sound
  is held back; the "While Idle" setting (shown once Idle is built) picks
  Chime (default), Everything or Silent.

- **Farm, crab pots, chore wheel and the tavern room (designer request, MVP).**
  Town time is counted in dungeon floors cleared. Tobin's hoe (6 Timber,
  4 Scrap, 200 gold) opens Crop Plots: plant a seed, it grows per floor, walk
  in to pick it. Seven crops open as dungeons are cleared (data/farm.json).
  Wells, Beehives, Scarecrows, Compost Heaps and Greenhouses speed up plots.
  Crab pots must touch the pond and catch fish and crabs every ~4 floors.
  The chore wheel (cottage) has separate spokes, each a Tobin upgrade:
  harvest, replant, empty pots, sell plain gear, sell magic gear, sell gear
  10+ levels below you. Auto-sell never sells uniques, quest items, or gear
  better than what's equipped. The tavern is a walk-in room with Hilde inside.
  The arena idea is pinned in the backlog.
- **Exponential XP with a level-gap falloff (designer request).** Each level
  needs 10% more XP than the last; monster XP grows 5% per level; kills of
  monsters more than 4 levels below you pay 15% less per extra level
  (tuning.xpGrowth). Every dungeon pays the same kill units per Idle minute, so
  per-dungeon `xp`, `questXp` and `jobXp` are generated by tools/xpcal.py from
  bot measurements in tools/calib.json. Old saves keep their levels and progress
  (save.js recurve). Simulated: level 100 in about 20 hours; 100 Briarwood runs
  from level 16 reach about 31 (it was 94). See design/AUTOMATION_SCHEDULE.md.
- **Automation costs tiered by dungeon.** Repeat and conditions cost Heartwood;
  the chore wheel and harvest Heartwood and Ore; pots and replant Contraband;
  sell plain gear Cinderstone; sell magic Steel; sell old gear Peat.
- **Late chore-wheel spokes (designer decision).** Cooking (Spire supplies):
  Hilde's Keep it coming now needs this spoke. Donations (Frostfang): fish,
  junk and beast trophies go to the museum on each trip home. Route board
  (Deepvault): Repeat works through the cleared dungeons you tick, in road
  order. Gambling (Hollow Gate): spends gold above a floor (default 20,000) at
  the smith on the slots you pick, up to 10 tries a trip; keeps items rarer, or
  as rare with a higher item level, than what's equipped, and sells the rest.
- **Three more spokes (built).** Restock (25 Ore, 600 gold): Peg tops potions
  and scrolls up to the carry caps from gold. Job clerk (30 Contraband, 2,000
  gold): takes every job on the board and cashes in finished ones at the end of
  a run, summed into one line. Pond line (40 Fish, 20 Timber, 1,200 gold, needs
  the rod): three casts on worms per trip, and hands in the Fisher's challenge.
  More drafts (valet, wardrobe per route stop, bait keeper, supply broker and
  others) are in design/AUTOMATION_SCHEDULE.md.
- **Performance pass (2026-12-13).** Profiled the bot on long Cinderdeep runs:
  62 s down to 18 s for the same work. Monsters' path map is built only when a
  monster needs it and uses a flat queue; "is a monster here?" checks use a
  tile grid instead of searching the list; Auto's explore scan and path search
  stop early; field of view only updates the square around you; the XP table
  is cached. Browser: town drawing is about 3% of a core, a dungeon at rest
  near zero, an Auto turn about 0.4 ms.
- **Stash cap.** The stash holds 500 pieces (tuning.stashMax). Past that, at
  the end of a run Peg buys the ones worth least (never a unique). A save that
  fails because the browser's storage is full now shows a banner instead of
  failing silently.
- **Sixteen new uniques.** Every boss now has its own unique (30% drop, and
  only from that boss; the Chief's Cleaver and Abbot's Censer included). Six
  more can drop anywhere. The Relics wing goes from 4 cases to 20, and the
  museum room gains a fourth pair of case rows.
- **Four new elite powers.** Giant (60% more Health), Slinger (throws stones
  from 4 tiles), Rallying (calls two more of its kind at half Health) and
  Warband (twice the escort).
- **Three new crops.** Sewer Cress (Underways: Sewer Snails and Vegetables),
  Wayfern (Fen: an Escape Scroll) and Frost Melons (Frostfang: lots of
  Vegetables and a little Honey).
- **Valet (designer decision: empty slots only).** A chore wheel spoke, 25
  Contraband and 1,500 gold, after the job clerk. Each trip home it fills any
  empty gear slot from the stash: rarest first, then highest item level. It
  never takes off anything equipped, so a gear set can't be undone, and it
  leaves the offhand empty under a two-handed weapon.
- **Fix: the smith's slot gamble.** Since the boss-uniques commit, a slot
  gamble that rolled a unique could give one for another slot. The unique pool
  now filters by slot again.
- **Valet add-ons (designer request: advanced settings, unlocked with
  materials).** Three Tobin upgrades after the Valet, each a block on a new
  Valet tab of the chore wheel (greyed with its description until built):
  - Slot tags (30 Contraband, 2,500 gold): slots the valet never touches
    (Rings covers both), and "leave a saved gear set alone".
  - Ledger (40 Cinderstone, 4,000 gold): "Upgrades too" as well as empty slots.
    Rarer wins; the same rarity needs an item-level margin you pick. Uniques
    stay on unless you say they can be swapped. What comes off goes to the
    stash, or Saved items if a gear set uses it.
  - Eye (40 Steel, 6,000 gold): rank by one stat (gold find, magic find,
    Health…). More of it wins whatever the rarity; ties go to rarity, then
    item level. Lets a gold-farming character keep its gold-find pieces on.
- **Chore wheel renamed to Tobin's gadgets (designer request).** "Chore wheel"
  was meant as the household rota joke, so the fiction is now little tools and
  automatons that get a chore done in a blink. The cottage furniture is the
  Gadget cabinet (new cog sprite), and each automation is a named gadget:

  | Was | Now |
  |---|---|
  | Restock spoke | Order bell |
  | Harvest / Replant | Clockwork harvester / Seed drill |
  | Crab pot spoke | Pot winch |
  | Pond line | Clockwork rod |
  | Job clerk | Pigeon post |
  | Valet | Clockwork valet |
  | Selling / Magic / Old gear spokes | Sorting chute / Finer chute / Old gear chute |
  | Cooking spoke | Dumbwaiter |
  | Donation spoke | Curio cart |
  | Route board | Route board |
  | Gambling spoke | Wager box |

  End-of-run lines name the gadget ("The pot winch emptied 3 crab pots").
  Save and data ids are unchanged (chorewheel, chorerestock…), so old saves keep
  everything.
- **Gadgets set up in town (designer: "get them set up").** Each gadget you
  own now stands where it works, with its own sprite: the order bell beside
  the market, a pigeon on the job board, the clockwork rod at the pond, the pot
  winch by your first crab pot, the harvester and seed drill on the way to the
  fields, the dumbwaiter at the tavern, the curio cart at the museum, the wager
  box by the forge, and the valet, route board and sorting chute around your
  cottage. One you've switched off is drawn faint. Positions and icons live in
  data/farm.json ('at', 'icon'). The cabinet page splits the gadgets into three
  tabs (Errands in town, Fields and pond, Gear), each showing how many you have,
  so nothing scrolls a long way.
- **Tobin introduces each gadget (designer request).** Buying the cabinet, a
  gadget or a valet add-on shows Tobin's line about it as a long toast (14 s
  instead of 7) over his page: what it does, a joke, and where it stands in
  town or which cabinet tab holds its settings. Lines live in data/farm.json
  'intros'. A pinned box at the top of his page was tried and dropped, because
  it pushed the cards down after a click.
- **Central control:** the Gadget cabinet in your cottage is the one place to
  switch every gadget on or off and set the Valet, Route board and Gambling
  options. The sprites in town are only for show.
- **Tobin's page decluttered (designer request).** Each tab only shows what
  you could work towards now: anything needing a supply from a dungeon you
  can't get into (and you don't already have enough of) is hidden, with one
  line saying how many more ideas he has and which dungeon starts them. What
  you've built leaves its tab for a new **Built** tab, listed one line each by
  group (a class building's lot once, at its highest level). The Build bar
  likewise drops buildings that aren't open yet for "+N more later".
- **Fields in four parcels, build mode on top, workshops (designer request).**
  The fields are now four parcels split by a brook and hedgerows. You start
  with the north-west one; Tobin opens the others in order: a footbridge
  (Timber and Scrap), a gap in the hedge (Heartwood and Planks), then drains
  (Ingots and Contraband). Locked parcels carry a label saying what opens them.
  Old saves get parcels for free by how many buildings they already had.
  Build mode now drops a fixed-height panel across the top of the screen, and
  the map below shows just the fields. Workshops (Mill, Sawmill, Smelter,
  Apothecary, Still) turn supplies into other supplies or potions each trip
  home, waiting if they're short; new crops (Wheat, Wild Herbs), new supplies
  (Flour, Planks, Ingots), a Sprinkler for plots, and two Flour meals give the
  chains somewhere to go. Early on, the hoe is cheap (4 Timber, 3 Scrap, 60
  gold), the town nudges you to buy it, build a plot and plant it, and plots
  show a green + when empty and a ! when ripe.
- **The farm factory (designer request).** Every field timer runs on dungeon
  floors now, so buildings share one schedule. Makers and workshops keep what
  they make in their own store (up to 12) until you walk in and take it; a !
  shows over them when there's something to take. Workshops only work on what's
  loaded into their hopper (up to 3 batches of each input): walk in with the
  goods to load them (a ? means empty). Movers do the carrying instead: a
  Thresher picks ripe crops from the plots around it, replants them if you can
  pay for the seed, and puts the crop into a workshop, crate or bin next to it;
  a Hopper carries up to 6 things a floor from the buildings next to it to
  anything next to it that takes them. Chains end in a Storage Crate (walk in to
  empty it) or a Shipping Bin, which sells what's in it at the end of each
  floor; you can also ship by hand from the bin's page. A Bakery (Flour to
  Bread) and a Ploughman's Lunch give a two-step chain somewhere to go. Movers
  and helpers (Wells, Lanterns) don't need to be reachable, and other field
  buildings can be reached on a corner, so chains can be packed tight. The
  Clockwork harvester gadget still picks every ripe plot into your supplies.
- **Farm gadgets retired (designer decision).** The Clockwork harvester, Seed
  drill and Pot winch are gone in favour of Threshers and Hoppers: the farm is
  automated only by buildings that move goods physically. Saves that had them
  get their price back on load. The cabinet's "Fields and pond" tab is now
  "The pond" (just the clockwork rod).
- **Aimed movers (designer direction, Factorio-style placement).** Threshers and
  Hoppers face a way (R or Turn to aim; a small orange arrow on the map shows it).
  A Thresher picks the 7 plots around it and puts into the tile in front; a Hopper
  takes from the tile behind and puts into the tile in front. In build mode, the
  building in hand, picked or under the mouse lights up what it reaches: blue for
  picked/taken from, orange for put into, green for what a helper boosts. Old saves
  aim existing movers at the neighbour most likely to take their goods.
- **Input and output on every factory building (designer direction).** Workshops,
  makers and Threshers face a way and, each floor, put their output into the building
  they face if it takes it (workshop input, Hopper, Crate, Storehouse, Bin). Hoppers
  hold a few goods and move them a step a floor, taking from behind (crates and crab
  pots included). New: the Storehouse (sends goods straight to supplies), and
  multi-input workshops where chains meet: Toolworks (Planks + Ingots -> Tools),
  Preserver (Vegetables + Honey -> Preserves) and Pie Oven (Flour + Eggs + Preserves
  -> Pies). Tools go into the Pie Oven and the bottom-field deed. Map tiles show a blue
  input bar and an orange output bar. Taking a building down gives its contents back.
  Old saves aim existing workshops and makers at their most useful neighbour.
- **Hold, filters, belts, long arms and chests (designer direction: Factorio-style
  flexibility).** Any building that makes goods can be set to hold its output. Hoppers
  and Long Arms can be set to carry one kind of thing only. Belts (3 Timber) hold 4 and
  pass on what's put onto them but never pull. Long Arms reach two tiles each way. Big
  Chests hold 150. A new "Moving and storage" build tab holds all of these plus the
  Hopper, Crate, Storehouse and Shipping Bin.
- **Belts are Wooden Chutes (designer direction: keep the pastoral village feel).** Same
  building (id `belt`), new name, sprite and wording: a trough of boards on trestles.
- **Gear chutes are sorting hatches (designer direction).** Sorting hatch, Finer hatch
  and Old gear hatch, so "chute" only means the Wooden Chute in the fields. The Hopper's
  description now says "a funnel on legs". Ids are unchanged, so saves keep them.

- **The farm is part of progression (designer decision).** From the Grove on,
  Tobin's work asks for a farm good next to the dungeon supply: Planks, then
  Tools, then one late component per dungeon (Fittings, Bricks, Lenses, Cold
  Stores, Restored Relics, Void Ingots), each from a new workshop the dungeon
  opens. Deeds land at the Grove, Cinderdeep and the Fen. Level-3 landmarks are
  spread over the last three dungeons. Six meals use old dungeon supplies so they
  never go dead. The dungeon list warns when you're under a dungeon's level.
  Career sim: 21 hours to level 100. See `PROGRESSION_GATES.md`.
- **Wager box needs Restored Relics (designer decision).** 60 Relics, 12
  Restored Relics, 30,000 gold, so it lands around the Deepvault (17.8 h in the
  sim). Void Ingots stay for the level-3 class buildings.
- **Roads to the late dungeons (designer decision: pad the late game).** From the
  Bastion on, Tobin builds the way in (siege ladders, causeway, stair irons,
  sledge and furs, vault lift, Gate wards), each costing hundreds of the last
  dungeon's supply, dozens of farm goods and 24,000-105,000 gold. Career sim:
  20.7 h to 25.5 h (about 34 h if a player builds everything else first).
- **Hard switch for the late dungeons (designer decision).** Unlocked by Tobin's
  war drum. Monsters start a level above you, 1.5x supplies, 1.25x gold. For
  players who over-level while idling for the roads.
- **Challenge modes and boss trophies (designer decision).** Hard plus a dry run,
  lights out and a swarm (Tobin's challenge board). Each late boss beaten in each
  mode gives a trophy for the museum's new Feats wing, each with a small bonus.
- **Challenges stay on the late dungeons only (designer decision).** Early dungeons
  would hand a strong character free trophies.
- **Road gold cut by a third (designer decision).** Gold pressure is fine; we'll
  find ways to farm it. Gate at 24–32 h depending on what a player builds first.
- **The Mint and a unique pass (designer request).** The Mint (after the
  Underways) strikes 3 Ingots into a bag of Coin every 4 floors; Coin only
  sells, at 60 gold, and Money Changers next to the Mint speed it up. 39 new
  uniques bring the total to 63, with thirteen new powers in the spirit of
  Diablo and Torchlight uniques (life leech, thorns, cleave, execute, first
  strike, rage when hurt, crit damage, Root or stun on hit, Health, Guard or a
  corpse burst on a kill, riposte). A unique can carry a `minIlvl`, so the
  strongest only drop deep.
- **README reorganised (designer request).** A brief overview at the top, and
  update notes grouped by part of the game describing how things work now.
- **Elites drop uniques (designer decision).** Each elite has a 2% chance to
  drop a random unique on top of its usual loot (`data/elites.json`,
  `loot.uniqueChance`), so packs are worth hunting when you farm.
- **Cottage panels, no overlap (designer request).** The tabbed cottage page is
  gone. Each piece of furniture opens one panel that shows one thing: Your gear
  (loot bucket and gear stand: the paper doll, stats and stash, with drag to
  equip), Name and look (mirror), Gear sets (rack), Saved items (chest),
  Potions and supplies (shelf) and Creel and trophies (creel).
- **Mayor of Millbrook (designer request).** On the first trip home after
  clearing Cinderdeep, the council names you mayor. The town hall opens (one
  tile across from the training hall) and four new townsfolk turn up who exist
  for their opinion meters: Marla Tillwright (farmer, magic find), Agnes Wick
  (chandler, crit), Pip (errand runner, dodge) and Widow Fenwick (gossip:
  when she's Fond, opinions fade half as fast; Sour, twice as fast).
  - Twelve people have an opinion of you from -100 to 100, fading 1 a trip
    home. Fond (50) turns on a perk, Devoted (80) makes it bigger, Sour (-50)
    turns Peg's and the smith's discounts into markups. Perks: potion and
    gamble prices, meals lasting longer (Hilde), extra Fisher's Tokens, and
    small run bonuses (supplies, Health, XP, gold, magic find, crit, dodge).
  - Every 3 trips home the clerk has a piece of business: 18 events, each
    with 2-3 choices (spend gold, supplies or potions to please someone, or
    keep them and annoy someone). Left 4 trips, it's decided for you. Gold
    costs scale with dungeons cleared. Every event comes up once before any
    repeats. Numbers and text are in data/mayor.json.
- **Mayor business queues; the deputy (designer request).** Town business is
  random and repeatable: any event can come round again (never one that's
  already waiting, or the one just decided). It no longer decides itself:
  new business joins a queue every 3 trips home, up to 5 waiting, and waits
  for you, so an idling player can deal with it later.
  - Once you've decided 8 pieces of business yourself, the clerk offers a
    deputy (4,000 gold, 30 Planks, 10 Bread). Set them to Generous (most
    goodwill you can afford), Fair (goodwill weighed against cost, 12 gold a
    point, scaled like event gold) or Stingy (cheapest, takes any gain), or
    leave it to you. They deal with the queue each trip home, never leave you
    under 1,000 gold, and leave anything they can't pay for. Their decisions
    don't count towards your 8. The Business tab marks your deputy's pick.
- **Deputy preset: Keep my friends (designer agreed).** You pick who counts
  as a friend (Peg and the smith by default). Goodwill for a friend counts at
  3x the Fair rate until they're 15 past Fond; anything that would cost a
  friend goodwill always counts against a choice. Everyone else is treated
  Stingy.
- **Deputy add-ons (designer request).** Bought at the town hall's Deputy
  tab once you have a deputy:
  - Deputy's purse (25 Cinderstone, 3,000 gold): choose the gold they always
    leave you, from 0 to 100,000 (default 1,000).
  - Deputy's stores (25 Steel, 6 Fittings, 5,000 gold): a reserve for each
    supply or potion business can cost (Planks, Health Potions, Honey, Fish,
    Ore, Bread, Scrap); they won't spend below it.
  - Standing orders (30 Peat, 8 Bricks, 8,000 gold): the advanced Keep my
    friends. Each person gets a target: Ignore, Not Sour, Fond or Devoted.
    Keep my friends then spends to hold everyone 15 points past their line,
    never picks something that costs a targeted person goodwill, and is
    Stingy with the ignored.
- **More mayor events and follow-ups (designer request).** 40 events now:
  26 come at random, 14 are follow-ups. A choice with `next` queues its
  follow-up `nextIn` trips later (it waits if the desk is full, and never
  turns up at random). Follow-ups can chain: raise the tolls → carts on the
  old track → charge them too → a man from the county. Others: the statue's
  nose (or the bucket), Hilde's cat → Pip's cat racket, Marla's bumper crop
  after you helped her, the pedlar wanting a shop, Pip's protest festival,
  the festival fire, the well getting worse, the smith and Tobin feuding,
  sacked guards turning bandit, wolves in the lane. New random events: the
  footbridge, the county's dues, Garrick and Sabine's wedding, a cough going
  round, the pie contest, the haunted mill, a chimney fire, a wedding
  breakfast. The Business tab marks follow-ups and choices that will come
  back.
- **Brewing hints (designer agreed).** While a follow-up is on its way, the
  town hall's Business tab lists its vague "brewing" line (for example
  "Something's going on along the back of the Briarwood.") under a Brewing
  heading, with no timing, so a choice you made hangs over the town until it
  comes back.
- **Town hall and new townsfolk sprites; town tidy (designer request).** Our
  own 1-bit sprites for the town hall (a little civic building with a clock
  tower), Marla (wide straw hat and a hoe), Agnes (a candle), Pip (a cap,
  shorter than everyone) and Widow Fenwick (headscarf and a cane). Busy
  places sit on the path: the museum moved next to the road out, by the
  market. Landmarks that only matter for their class went to the edges: the
  Chapterhouse to the top, the Barracks to the east side. Marla stands by
  the way down to the fields, Agnes by the tavern, Widow Fenwick by the
  training hall and the town hall. Orrin and Ilse now stand by their own
  buildings, and nobody stands on a building's name any more.
- **Town split in two (designer request).** Buildings you walk into are 2x2:
  the tavern and the museum joined the cottage, market and training hall.
  Landmarks you don't really use (observatory, graveyard, Chapterhouse,
  library, chapel, Barracks, Card den, Old oak) sit in two rows along the top
  of town, with their people beside them. Below a gap, everything you use
  sits on the path: cottage, signpost, training hall, town hall, job board,
  market, forge, workshop, museum (by the road out), tavern (by the pond),
  Guild Hall. Fixed a bug on the way: townsfolk who live in a room (Hilde,
  Peg, Ottilie) blocked town tiles at their room coordinates, which could
  stop you building in the fields.
- **Town, round three (designer asked).** Every townsperson now has a sprite of their own (19 new ones in `data/pixels.json`, `folk_*`). The town hall is 2x2 below the training hall, the Guild Hall sits in the top row with the other landmarks (Old Wenna beside it), and Tobin's workshop moved into the middle of town, above the tavern by the trees.
- **The Old Ridge (designer's loop).** A tower defense side game east of town, open after the Briarwood: towers bought once with dungeon supplies and upgraded per copy, a placement limit per map that grows on later maps, nothing lost on a failed hold, three first-time results per map, and a ridge watch that pays your best map every 10 floors. See `design/RIDGE.md`.
- **Ridge round two (designer asked).** A Fast button; every copy of a tower costs the same (upgrades are what get dear); twelve towers and eight goblin kinds borrowed loosely from genre staples (support banner, reveal lantern, poison bees, knockback dog, stun scarecrow, blast trebuchet, a toll hut that earns; sneaks, flyers, healers, splitters). Later maps need a mix to hold.
- **Ridge maps rework (designer's plan).** Four maps that each last several dungeons, four levels each, opening Greyvein through the Hollow Gate. Tower room runs 6, 10, 15, 20. Later levels pay from a wider range of supplies, covering everything through the Fen, and need towers upgraded with much later supplies. Two new late towers (Storm rod, Frost bell) and two goblins (hill ogre, barrow wraith). Level toughness is tuned by simulation.
- **Ridge maps hand-designed (designer agreed).** Sheep Lane is a hairpin, The Stile a spiral to a barn in the middle, Badger Hollow two tracks that join, and The Gap has a tunnel no tower can see into. Maps are now routes plus pads; toughness retuned by simulation.
- **Ridge horn gadget and deeper upgrades (designer asked).** The ridge watch is now Tobin's Ridge horn, a gadget in the cabinet with a Ridge horn tab to pick the map (an old hired lookout carries over). Early towers upgrade up to 8 levels, each costing supplies from one dungeon further on, so old towers keep up with new kinds; upgrade materials are the walls. Retuned by simulation.
- **Ridge bosses (designer asked).** Each map's level 4 ends with a boss that needs a specific tactic: the Iron Ogre (only bolts, stings, lightning), the Shadow Queen (a healing sneak), the Rat King (splits twice), the Storm Wyrm (flies; only lightning and frost). A boss getting through loses the fight. Boss toughness tuned separately by simulation.
- **Ridge maps padded to 40 levels (designer asked).** Ten levels per dungeon on each map, 160 in all. Each tier's ten are different raids (Skirmish, The rush, Shield wall, Night raid, Crow day, The healers, Ratlings, The long night, Pincer, Warband), held in order. Levels 1-9 pay the previous tier's supplies; only the tenth pays the tier's new supply, so you can't solve a tier by accident. Hardness ramps within a tier; bosses moved to level 40. First-hold and clean bonuses cut to 3 and 4 per level. The map list groups levels by dungeon and shows "x of 10 held".
- **Each ridge map has its own raids (designer asked).** Every map has ten raids of its own, named and themed for the place (Sheep Lane: Stampede, Fog on the lane, Last sheep in...; The Gap: In the tunnel, Barrow-host, Narrow pass...). Raids can also change the rules: fewer towers, fewer lives (4-5 instead of 10), goblins packed nose to tail, or extra waves. All 160 levels retuned; each holds with the expected towers.
- **Ridge mid-bosses (designer asked).** Level 20 of every map now ends with a smaller boss: the Ram Captain (heavy armour) on Sheep Lane, the Haywain (breaks into three brutes) on The Stile, the Rook Mother (flies and heals) on Badger Hollow, and the Frost Troll (armour, breaks into two ogres) on The Gap. Each tuned to hold with the towers you would own by then; a plain archer set loses three of the four.
- **Ridge bosses every ten levels, and map gates (designer asked).** Levels 10 and 30 of each map now end with a boss too, so every tenth level has one (16 in all): the Bellwether, Shearer, Scarecrow Lord, Mill Rat, Old Brock, Warlord, Ice Witch and Avalanche are new. Boss levels pay ×1.25/×1.5/×1.75/×2 as farming plateaus. A new map now opens only once the previous map is fully held and you pay its unlock (Stile: 40 Contraband, 20 Ore, 3,000 gold; Hollow: 40 Steel, 30 Cinderstone, 8,000 gold; Gap: 40 Stormglass, 30 Peat, 15,000 gold).
- **Sheep Lane costs to open too (designer asked).** 25 Ore, 20 Timber and 800 gold, paid once after Greyvein, so every ridge map is a purchase. Saves that already played it keep it open.
- **Roads out of town (designer asked).** The dungeons and the Old Ridge are now exits: the road runs off the edge of the map with a big arrow, and a signpost beside it reads "Dungeons ↑" or "The Old Ridge →". The dungeon road leaves from the top of town; the ridge moved to a new east road off the right edge. Walking off the end opens the same menu as before. The bottom hint says where both roads are.
- **Ridge upgrades gated by ridge progress (designer asked).** A tower or tower upgrade that costs a dungeon's supply now needs the ridge levels that dungeon opens to be reached, on any map, as well as the supplies. A player who comes back to the ridge late and rich can't buy towers past the puzzles; they climb the tiers in order with towers at the strength each tier was tuned for. The towers tab says what to reach next.
- **Pets (designer asked).** Tobin can build a pet house by your cottage (20 Timber, 15 Scrap, 400 gold; bigger at 4 and 7). Then a stray turns up on about 1 floor in 20, marked with a ♥: walk into it and it follows you home (it bolts if you fall). Twelve kinds, one or so per dungeon, each eating its own food from your supplies and giving a tiny bonus (about 1%) scaled by happiness. Happiness drops 1 per 3 floors cleared; feed, brush and play each trip home, where each pet has a favourite toy to find. The pet sitter gadget (20 Vegetables, 10 Eggs, 1,500 gold) brushes everyone and feeds anyone under 60. Data in data/pets.json.

- **Pets: cap 4, rare variants, mess, full automation (designer asked).** House rooms 1/2/3/4 (pethouse4 needs Stormglass and Peat). Rare chance 4%, bonus ×2.5, five colour variants. Mess: each pet adds 1 per 4 floors, 50 doubles happiness decay, 100 blocks strays. Automation: pet sitter (feed and brush), muck rake (Steel, Fittings), toy box (Stormglass, Planks). Numbers in data/pets.json.

- **Switchboard and gear rules (designer agreed, from the systems review).** The cabinet upgrade (id chorewheel) is re-themed as the Switchboard and is the one control page for all automation: gadgets, gear rules, Auto and Idle settings, the deputy, ridge horn, route board and wager box. Gear rules (js/farm.js gearRules/ruleFor) replace the three hatch toggles; gates: selling plain needs the sorting hatch, magic the finer hatch, rare/any and the 10-levels-under test the old gear hatch, stat tests the valet's eye, saving any hatch. Selling never touches uniques, quest or locked items, or anything better than equipped.

- **Weighted mayor draws (designer agreed, from the systems review).** js/mayor.js eventWeight: base 1 (or an event's own weight), ×1.6 per sore person involved, ×1.5 town-wide business when the town's mood is sour, ×1.5 gold-costing business at 20,000+ gold and ×0.5 under 1,000, ×1.6 when a supply it asks for is at 200+, ×0.3 if decided in the last 5. The top reason is stored on the queued item and shown as "Why now?".

- **Museum bundles (designer agreed, from the systems review).** js/museum.js bundles/bundleProgress/payBundles; paid ids in s.bundles; paid on the donation that fills them (by hand, Donate all or the curio cart). Dungeon rooms pay 250×(n)^1.6 gold plus 15+5n of that dungeon's supply, every third +1% supplies for good; theme bundles pay gold, a supply or a small run bonus. Wing half/full bonuses unchanged.

- **Shrine boons and hand-play bonus (designer agreed, from the systems review).** data/boons.json: chance 0.18 a floor, offer 3 of 10. Blessings sit in r.boons and feed computeStats. Hand play: ui counts r.acts and r.autoActs; handPlayed() is true under 20 actions or at most 20% on Auto, and multiplies the supply drop rate by 1.15. Gives manual runs a reason to exist next to Idle without making Idle worse.

- **Ridge tower paths (designer asked: toggleable, not locked).** data/ridge.json towers.*.paths: two per kind, each {add, mul, set} laid over statsOf after levels, clamped (range ≥1, every ≥1, slow 0-0.9, chain ≥1). c.path on each copy; setPath any time outside a fight. Level tuning was done with plain towers, so paths only widen the ways to hold a level.

- **Hilde's order board (designer agreed, shortlist item 7).** Up to 3 meal
  orders on a tavern tab, each due within 4-7 trips home. Filling one pays
  gold and, as mayor, goodwill with the person who ordered. Unpunishing: a
  missed order just comes down. Orders don't use table slots. Not automated
  yet; a later gadget could send out orders you have the ingredients for.

- **Blueprints and production overview (designer agreed, shortlist item 8).**
  Tobin's drafting table, cheap and early (after the hoe). 3 blueprint slots;
  a rebuild is all or nothing and keeps matching buildings in place (crops and
  contents intact). The Output tab is measured, not predicted: the factory
  logs made and used each floor, kept for 30 floors.

- **Notice board (designer agreed: the "internet janitor simulator").** Free
  with being mayor, beside the job board. Posts are notices (harmless, fade),
  junk and grumbles (cost goodwill while up), and rows (escalate a line a trip,
  then boil over). Not automated yet: a deputy-style "board warden" gadget
  with presets is the natural next step.

- **Idling never quietly costs you (designer rule).** Town systems either wait
  for you or run out harmlessly; the trade-off comes from how you choose. The
  notice board was changed to follow it: no per-trip costs, no boiling over.

- **Idling is safe (designer agreed).** No per-trip opinion drift: opinions
  move only through choices (business, notice board, orders). Fenwick's perk
  became word of mouth (+1 / -1 on goodwill you earn with others). Pet
  happiness has a floor of 25 under neglect. Drafts doc idle audit updated.

- **Board warden and order spike (designer agreed).** Built from the drafts.
  The warden never spends gold (a row whose only both-sides answer costs gold
  is left for you). Friends come from the deputy's list or standing orders.
  The spike keeps the deputy's store reserves.

- **Settler dossiers (built, MVP).** Applicants queue like business (max 3, one every 4 trips), never expire, so idling is safe. 4 homes. About 3 in 10 lie in their second claim; Fenwick checks it unless she's Sour. A liar is found out after 3 trips and gives their `trouble` instead of their `run`. Turned-away or departed settlers can reapply after 6 trips. Not yet: settlers walking in town, or existing townsfolk arriving this way. Data in `data/settlers.json`.

- **Chute Fork and hand-play line (built).** The fork (id `splitter`) is a chute with `split`: one thing at a time, alternating left then right, never straight on; if one side is full or missing, everything goes to the other. The run summary now says "Played by hand" when the supply bonus applied.

- **Settlers in town (built).** Residents appear as townsfolk with a tinted settler sprite, at one of four spots (`spots` in data/settlers.json), and take a random step about a third of the time you move, staying within `roam` (3) tiles. They never step onto you or anyone else. Liars who've been found out open with a sheepish line.

- **Settler sprites.** Settlers reuse a townsperson's sprite picked for their trade (cooper uses Tobin's, soldier the Captain's, brewer Hilde's and so on), recoloured. Sprites are one-colour silhouettes tinted at draw time, so the 23 existing ones cover all 14 settlers; each colour is kept clearly apart from the original's.

- **Consolidation (2026-12-19).** Each system announces itself once with a "New:" banner when it opens (NEWS in ui.js; saves that already had a system skip its banner). The town hint leads with "Next:": the first job, then the first uncleared dungeon or Tobin's road to it. The guide hides sections and paragraphs for systems not yet open, so it grows with the game instead of front-loading everything.

- **Cottage furniture, split again (2026-12-21).** The designer: the gear stand
  and loot bucket were redundant. The gear stand is the basic item, for equipping
  and reviewing. The loot bucket is a tool for filtering and selling in bulk, and
  has to be unlocked. The gear rack saves loadouts. Built by turning the Sorting
  shelves upgrade (id `shelves`) into the Loot bucket, cheaper than before
  (12 Timber, 300 gold, was 25 Ore, 900 gold) since bulk selling now waits on it.
  Before that you sell one piece at a time at the stand. Selling in the bucket
  covers exactly what the filters show, minus anything you leave out.

- **Auto stuck on chests, and the Pilgrim's arrival (2026-12-21).** Auto now
  checks that you hold a cache's key, not that the key has a name. Monsters can't
  spawn on the tile you start a floor on. The Pilgrim used to wait for the Bandit
  Captain board job to be handed in, so they could turn up after Greyvein with a
  quest you'd already finished. They now arrive once the Briarwood is cleared,
  with a banner, and have their own hand-in line if you'd never met.

- **Workshop panels (2026-12-21).** The designer: production buildings need an
  interface to add and remove items, since it wasn't clear what a Sawmill was
  doing and goods got stuck in it. Workshops and crates now open a panel instead
  of loading themselves when you walk in. "Take what's ready and fill it up" does
  the old thing in one press. Gardens, coops, chutes and hoppers still hand over
  their goods when you walk in, as there's nothing to choose.

- **First playtest by an agent (2026-12-22).** It cleared nothing in two runs
  because it never equipped the gear it found, and it went home to look for
  loot it had lost. So: a one-time gear banner, crossed-out losses, and no
  mention of handing in at a job board that isn't built.

- **Biscuit's first session, four fixes (2026-12-22).** It wanted Auto and never
  found it, because Tobin's "come by when you want something built" arrived with
  a Build button. So Tobin now pitches the Trail map, both build tips send you to
  his workshop for Auto and the forge, and "Next:" names the first thing on a
  short list (`firsts` in town.json) you can pay for right now. Also: a full
  ability bar explains itself, a fall lists found gear you'd equipped, and
  "an Escape Scroll".
- **"You fell" stays short (2026-12-22).** The designer finds a list of what you
  lost obnoxious. Three lines: floor X of Y, lost all items and gold, kept N
  experience. Quest news still shows under it.
- **Biscuit's second session (2026-12-22).** Greyvein kept beating him because
  good gear was sitting in his stash, not because the mine is too hard (44%
  against 87% from the same save). So the game points out better gear at home and
  the mine stays as it was. `stashUpgrades` in `js/gear.js` is the rule: an empty
  slot, or as rare and 6 levels up. The recharge skull now reads "3 kills".
- **Biscuit's third session (2026-12-22).** Better gear is marked and comes first
  at the gear stand. The loot bucket joined Tobin's "Next:" suggestions once
  you have 25 spare pieces, because a full stash is most of an early upgrade.
- **Biscuit's fourth session (2026-12-22).** "Next:" points out an empty class
  slot. The loot bucket keeps back gear better than what's equipped. The smith
  never brings out plain gear; a plain roll comes out magic, and the odds of a
  rare are unchanged.
- **Quest-givers never block the way (2026-12-22).** `freeToStand` in
  `js/game.js` keeps them out of one-tile gaps. Scripts that load the data
  themselves need `stretchDungeons()` from `js/scale.js`, or the Grove and later
  dungeons come out half their real length.
- **Auto's list fills itself (2026-12-22).** It started empty, so anyone who
  bought the Practice dummy got nothing until they found the Menu page. Now it
  takes what's on the bar, heals first. A list made by hand is left alone.
- **Nothing on Idle goes on for ever (2026-12-22).** With enemies in sight, Auto
  gets one healing or buff turn before it has to fight, or three under half
  Health. Regenerating and Vampiric elites stop healing after 50 hurt turns.
- **Watch: Idle in the Grove (2026-12-22).** Level 35 with a Warrior, Priest and
  Mage clears it 97% of the time. It's a level 26 to 37 dungeon, so that may be
  safer than "a decent margin or a particularly good build".
- **Biscuit's sixth session (2026-12-22).** "Next:" names anyone in town with a
  quest you haven't taken. Losing on the ridge says what got through. Run bonus
  buildings show their bonus on the tile. The run summary has your lowest
  Health. Still to think about: potions pile up at home (130 and 110) with
  nothing to do.
- **Potions are the free action (designer, 2026-12-22).** Drinking a potion
  doesn't take a turn: nobody else gets a go. It won't pour one away on a full
  bar, and holding the key drinks one. Peg buys back potions past the ones you
  carry, for 5 gold (she sells them for 15). Scrolls aren't bought back.
  Measured on Biscuit's saves, 60 runs each: Idle in a dungeon near his level
  went from 33% cleared to 54%, and one above his level stayed at 0%, so idling
  still isn't safe until you're ahead of the dungeon.
- **Biscuit's seventh session (2026-12-22).** Buying the Signal bell turns
  Repeat on. Also fixed: since his fifth session, buying from Tobin wasn't
  saved until the next thing that saved. Still to think about: he has 10,000
  gold and nothing he wants to buy.
- **The forge gets suggested early (designer, 2026-12-22).** Once the Trail map
  is built, "Next:" says to save up for the forge, with what you're short of,
  and holds back Tobin's other suggestions until it's lit.

## Gold purchases (2026-12-22)

The designer picked all six drafts. Numbers are in data/gold.json.

- **The Trader's cart** opens after the Grove. One named item, 3,000 to 8,000 gold, changes every 4 trips home. She holds an item for free, so idling never loses you one you wanted. Boss items are never on it.
- **Crates** are 40 to 128 gold a piece, more for deeper dungeons, 20 a trip across all kinds. A test checks that nothing made from crates sells for more than it cost.
- **Commissions** cost 8 times a try and are always a rare with the bonus you picked.
- **The feast** starts at 5,000 and goes up 30% each time, to 25,000 at most. +20% gold found for 5 runs, and +4 opinion with everyone once you're mayor. It doesn't pay for itself, on purpose.
- **The statue** opens after the Underways, on a plinth in the square. Eight townsfolk have a line for each size.
- **Upstairs** costs 1,000 to open and 26,500 to fill. It does nothing, and says so.
- **"Next:"** names the price of the road after the dungeon you're on, when you can't afford it yet.

**After Biscuit's session 8:** he had 23,000 gold and kept dying in Cinderdeep in a level 8 ring. "Next:" now names a slot that's empty or 15 levels behind the smith, once you can pay for five tries. Uniques are left alone. Simulated on his save, seven commissions and four more levels take Cinderdeep from 0% to 42%.

**After Biscuit's session 9:** shown each gold purchase by name, he bought the Trader's ring (3,900), the small statue (2,500), the stairs and the rug (1,000 each). He passed on the feast ("gold isn't what's holding me back") and the bath. The smith's tries and orders are on separate tabs now, because he paid for a try while picking a slot for an order.

**The death screen names what killed you,** right under "You fell": "An Ash Cultist got you". Bosses get "The", and elites go by their own names. The designer's three lines follow as they were.

**The town feast gives loot, not gold.** Rare and unique gear turns up twice as often for five runs, in place of 20% more gold. Plain magic find was too weak for the price: +20% is about one more rare in a hundred items. On Biscuit's save, five Grove clears bring home about 27 rares instead of 13, and 4.3 uniques instead of 3. The extras sell for a few hundred gold, so nobody can hold feasts for a profit.

**After Biscuit's session 10 (Cinderdeep, six tries by hand: floors 12, 16, 18, 20, 20, 21):**
- Cinderdeep looks about right. On his save at level 52 with ordered gear and three Health Potions, simulated runs clear it 43% of the time, and 63% with Blood Price. At level 47 in his old gear it was 0%.
- He blamed Blood Price for a bad run and gave it up. It was swapping Bandage for Cleave that hurt: 63% down to 27%. Blood Price helped in all three pairs we ran (60 runs each), so Auto still pays Health for it above half. The game announces it now, since it arrives free with tier 4 and he never saw it come.
- An off-hand weapon hits separately, so armor counts twice. His 8 to 12 short sword did 1 to a golem. The log says what armor stopped.
- Job hand-ins are still one click each, on purpose. He had 23 waiting after a lot of idling, so it's worth asking again.

**Hand in all is bought, not free** (designer: "add it in as a paid feature, just because"):
- It's the Captain's stamp, 8 Ore and 500 gold, on Tobin's Around town tab. The Ore means you've reached the mine, about when Idle starts piling jobs up.
- It does jobs only. Quests keep their own click, since they give things like classes and abilities.
- With five or more jobs waiting and no stamp, the board says Tobin can make one.
- It's the step before the Pigeon post, which hands jobs in by itself for 30 Contraband, 4 Tools and 2,000 gold. Both pay through the same code now.

**Found while Biscuit played session 11, by simulating the road ahead of him:**
- Fortress floors could draw a hut over the spot you come in at (19% of Bastion floors, 9% of the last dungeon's). A map like that is now drawn again.
- Entangle counts as a "quiet" turn, like a heal: Auto takes one, or three when you're under half Health, then has to do something that moves the fight along. Idle through the Grove with Entangle on the bar went from 7% to 100% cleared. Builds without it are unchanged.
- A building can't cut off more than 6 tiles of open grass. The first field's way in is two tiles wide, and two buildings there used to make every other tile say "That would wall something off".
- Auto remembers the last place it saw an enemy and goes there before it explores. Without that, an enemy you could see from one tile and not the next had it stepping back and forth for ever (seen once in 8 Idle runs of the last dungeon, not in 52 since).

**Session 12 (level 62 to 69, Bastion and Fen cleared):**
- **Biscuit's clock was wrong.** His tool counted Idle at 4 turns a second and the game runs about 14 to 15 (measured in a browser). A Bastion clear takes about 6 minutes, not 24. By the right clock he cleared the Fen after about 11 hours, and tools/career.py says 9.4. The hours in earlier diary entries are too high for the same reason.
- **Road costs stay as they are.** He wanted to quit during the Steel farm, but he was going by the wrong clock. Judge it again after a session with the right one.
- **Farming a road levels you past the next dungeon's first half.** He idled the Bastion at 62 (levels 52 to 62) and the Fen at 69 (59 to 72) first try. The Spire pushes back: Idle clears 0% at level 74, 42% at 76 and 75% at 79.
- **Hard mode was already the answer to "it's too easy and too slow",** and he never saw it. The workshop's "clears to go" line points at the War drum now. On Idle at level 67, Hard drops the Bastion from 100% to 42% cleared. In the Fen at 72 it's 83%, for a quarter more Peat a run.
- **"Better gear"** compares a rough worth (Health, damage, armor, mana, spell power, crit, dodge) and wants a clear gain. Bulk selling still holds back anything rarer or higher level, to be safe.

**Session 13 (level 69 to 78, the Galecrown Spire cleared on the fifth try):**
- **The pacing model holds up.** tools/career.py has the Spire's first clear at 12.4 hours, and he did it at 13.9. It has the whole game at 26.7, inside the 20 to 30 asked for.
- **The Spire is the first late dungeon that pushed back.** He fell on floors 28, 27, 18 and 26 of 28. Ordered gear with Health on it, Deep Pockets and Guardian Spirit got him through, with 5 Health left. That's the loop we want: fall, change the build, try again.
- **Farming one dungeon for one supply is still his least favourite part,** three sessions running. This time it was about 20 Fen clears for 400 Peat, about two hours. He knew about the War drum and didn't think it was worth it for one road. The designer asked for this padding, so the costs stay for now.
- **Gambling at the smith is long odds late on.** With level 72 rares on, about 1 try in 12 is better, at 300 gold a go. Ordering is the better buy, and he said so himself.
- **tests/unit/names.mjs** runs the linter for names that don't exist. That's how the pet house button broke, and nothing caught it for four sessions.

## Idle has to survive being left alone (2026-12-22)

- **The designer's point:** late costs are padded because a player leaves the game idling
  for a stretch. So anything that quietly ends an Idle chain is worse than it looks, and so
  is anything that makes you come back to press buttons.
- **Everything dies once.** `kill()` ignores a monster that's already off the floor, and
  Judgment skips the one you're finishing off. Tested in tests/unit/onedeath.mjs.
- **Hoppers only pick up what the building in front has room for**, as a Factorio inserter
  does. One Crate and one Hopper can feed a workshop that takes two things. A Glassblower
  went from 3 batches a trip to 16 with a second crate in front.
- **Repeat off with the Signal bell bought** gets a line and a button on the results screen.

## The Handcart (2026-12-22)

- **Designer's idea:** "automation for refilling workshops when you're above a certain
  threshold?" It's a building in the fields, like the rest of the farm's automation.
- It loads every workshop touching it, corners included, from your supplies, up to 6 things
  a floor. Whichever workshop is lowest goes first. It's the Storehouse the other way round,
  so a cart, a workshop and a Storehouse is a loop that runs until you're down to your level.
- **You set how much of each thing it leaves you**, in its panel or in build mode. Auto keeps
  what Tobin's next road costs and at least 50 of anything that drops in a dungeon. Farm goods
  are used freely: a first version kept 50 of those too, and the Fitter never ran.
- Opens after the Underways, for 12 Planks and 4 Tools, so you've loaded a few by hand first.
- On Biscuit's save, ten Frostfang runs made 78 Cold Stores and 10 Fittings. Filled by hand
  once, the same workshops made 6 of each.
- **Not built:** a limit on what gets made ("stop at 45 Cold Stores"). Left alone, a cart keeps
  turning spare Rime into Cold Stores you may not want. Worth adding if players trip on it.

## Biscuit finishes the game (2026-12-22)

- **He cleared the Hollow Gate** at level 100, after about 28 hours and 409 runs. His review,
  drawings and advice for next time are in `tools/petgamer/scrapbook/`.
- **Repeat adds itself up.** From the second run on, the results card opens with the whole
  stretch: clears, falls, gold, XP, levels, supplies gained and used, and which workshops have
  stopped (`js/away.js`). You come back to the total, not only the last run.
- **Idle doesn't get the hand-play bonus any more.** Runs you play yourself find supplies 15%
  more often. Idle's turns were being counted as yours, so it always got it too. Idling for
  supplies is about 13% slower than it was. The pacing sims had the bonus in as well.
- **A Handcart on Auto lets the road's own workshops go first.** If Tobin's next road wants
  Relics and Restored Relics, the Restorer gets all the Relics it needs until there are enough
  restored ones, then the Relics are held back again.
- Picking a crop goes straight to planting, and Enter plants the same again.
- **The last dungeon marks the moment, and the game goes on.** On the first Hollow Gate clear the
  results card has its own title and counts up runs, floors, monsters and potions. Repeat stops
  there, so you come back to it. Everyone in town has one line about it (`gate` in `town.json`,
  first drafts, so change any of them). "Next:" used to go quiet at that point. It names a
  class's last talent now, then the War drum.
- **For the designer:** how hard should the last dungeon be? He beat it first try on Idle, at
  level 100 with good gear, and never dropped below 192 of 257 Health. He wanted Idle to stop
  at the door so he'd have to walk in himself.

## Biscuit's second game (2026-12-22)

He starts from level 1 with his notebook and his own advice. First session: Thornwick Grove cleared
at 0.9 hours and run 18, against 3.2 hours and run 46 the first time. Idle came at 0.7 hours against 2.8.

- **What knowing the game bought him:** the order. Job board, then the Loot bucket, then the
  Waymarkers. He took every job before a run, which is most of the extra XP.
- **Not a clean comparison.** His first game started on the smaller model and with a rougher tool,
  and the game's been fixed since. Some of the gap is that.
- **Same dull patch both times:** farming Greyvein Mine between unlocking Idle and unlocking Repeat.
  Repeat costs 30 Heartwood and 10 Planks, so it can't come before the Grove. Left alone for now.
- **Correction:** the tool only counted falls he looked at. 41 of the first game's 409 runs didn't
  end in a clear, falls and Escape Scrolls together. The 29 falls written down before is too low.
- **Session 2: Cinderdeep at 1.9 hours, against 6.8,** and all on Idle. The biggest single change
  was putting Guardian Spirit on the bar in place of an attack: floor 12 to floor 19.
- **He unlocks classes and doesn't use them.** Three classes in, the Druid turned up at level 1 and
  he called it a trophy. The training hall says how quickly a new one catches up now. If that isn't
  enough, a new class could start partway up. Try the words first.
- **Idea:** once the last boss is dead and you're hurt, Idle could head straight for the way home.
  It explores the rest of the floor first, and that cost him a clear.
- **Session 3: the Ashen Bastion at 4.3 hours, against 9.0,** with no falls in 85 runs. Buying the
  Signal bell and building Sawmills early made the Siege ladders "painless". He nearly stopped there
  last time.
- **The words were enough for new classes.** He read the catch-up line, put the Pyromancer in at
  level 1, and it was 48 an hour later. No need to start them partway up.
- **The hoe was hiding half the farm.** 19 buildings need it, and nothing said so. At level 71 he was
  still filling six workshops by hand. Build mode and "Next:" both point at it now. Whether the
  Causeway still feels like a chore with a Handcart is the thing to look at in session 4.
- **Session 4: Galecrown Spire at 11.4 hours, against 13.9.** His lead was 4.7 hours at the Ashen Bastion
  and it's about 2 now. Knowing the game gets you through the fights and the unlocks faster. It doesn't
  speed up the supply bills much, so the late padding holds up on a second playthrough.
- **The Handcart does what it was for.** He called the causeway bill a chore when he was filling six
  workshops by hand. With a cart, the next one was "not a chore at all". No cost was changed.
- **Fishing leaked gold.** A Sallow Fen run was worth about 90 catches and 6,000 gold in rare fish, because spots
  rolled once per floor and long dungeons never thinned them. They scale like the rest of the loot now, so a
  run has five or six spots. Worth remembering for anything else that rolls per floor.
- **He finished again: 24.6 hours against 28.2, 336 runs against 409, 12 falls against 29.** Eleven of those
  falls came in the first two hours. The lead peaked at five hours around Cinderdeep and mostly went into supply bills.
  He got to Frostfang Pass slightly later than last time, and was 3.6 hours ahead at the end.
  Two things muddy it: the first game started on a smaller model, and the game was being fixed all the way through both.
- **The second game was safer than it was fun at the end.** From session 3 on he idled everything first try, bar one
  fall on floor 39 of the Deepvault, and that fall was one of his favorite bits. Late dungeons are gated by supplies,
  so by the time you've farmed the road you're strong enough to idle what's at the end of it.
- **Trials say why they didn't count.** The boss ones are easy to miss once you hit hard, because the boss dies before you've set it up.

## Late dungeons, and the last boss (2026-12-22)

- **Idle stops at the last boss the first time.** (Every dungeon's boss since 2026-12-26, see the end.) Biscuit asked for it after both games, and the designer said
  "have it stop at the final boss for the first time". Idle takes the stairs down to the Patron's floor and stops
  there, rested, before anything's awake. F won't start it again in Idle mode. Holding Auto (Mode on On) still
  works. Once the Hollow Gate's been cleared, Idle does the whole thing. (`bossIsYours` in js/auto.js)
- **The late dungeons hit harder.** The designer asked whether the last handful needed it, and what the logs showed.
  They did: from the Ashen Bastion on, Biscuit idled nearly everything on his first try, at the dungeon's own level.
  The rule was always that Idle should only be safe well above it.
- **Stats, not more monsters.** More monsters means more XP, gear and supplies per run, so the dungeon pays better as it
  gets harder, and the pacing moves. Each late dungeon has `tough` in data/dungeons.json instead: [Health, damage].
  XP and loot don't change. Damage does most of the work, because more Health only makes fights longer.
- **Ordinary builds set the numbers, not Biscuit's.** The first pick (Gate 1.15 and 1.5) gave Biscuit's characters
  a fair fight and walled everyone else out: 14% on Idle at level 100. The table's in BALANCE_BASELINE.md.
- **The Bastion and the Spire didn't change.** A character arriving at either still loses more often than not.
- **The Hollow Gate has the smallest margin** because level 100 is the cap. Nobody can out-level it, only out-gear it.
- **Another Idle stall, about 1 run in 300.** A boss that fell on a wayside shrine put the way home under it, and Enter means
  pray there. The way home opens beside it now. Found by replaying runs in bulk while tuning, so it's worth doing that now and then.

## Playing on a phone (2026-12-22)

- **The designer got stuck on the results screen** after a first Briarwood clear on a phone, with too many jobs and items to reach
  "Back to town". It was sized in `vh`, which on a phone counts the part of the page behind the browser's toolbar. An earlier fix
  for the same thing on short desktop windows had the same mistake in it.
- **The way home goes at the top of the results,** the designer's idea. The list scrolls under it, so a longer list can't push it anywhere.
- **Pop-ups are sized against `#modal`, never in `vh` alone.** `tests/browser/endcard.cjs` shortens `#modal` the way a toolbar does and checks each one fits.
- **Tapping the minimap to walk is on by default.** People will go looking for it, and anyone who doesn't like it can turn it off.
  Settings saved before this change over once, because they hold 'off' whether or not anyone picked it.
- **Holding a button to see what it does works well on a phone.** Keep it.
- **Selling one piece at a time was too much friction.** The designer, after one Briarwood run: "actually incredibly frustrating". The gear
  stand has a plain Sell all from the start, for everything not equipped, and the loot bucket is worth building because it can choose:
  several rarities, under a level, under a price, and it remembers. Keep that split. The basic version of a chore is free, and picking and choosing is the unlock.
- **Dragging gear with a finger is our own code now,** not the browser's drag and drop, which the designer couldn't get to work in the bag on
  their phone. Hold for a fifth of a second to pick something up, so a swipe still scrolls. The tray brings the slots to your finger,
  because on a phone they're usually off the screen.

## Late dungeons as walls, and who stands in for a player (2026-12-22)

- **Biscuit's second game is the better stand-in for a person.** The designer: once he knows how things work, "he performs much better
  and gets stuck a lot less". Someone who's played this kind of game before looks at it and thinks "I bet I can do this" or "I'd better
  retreat, have a potion, go into a hallway". So test with the experienced Biscuit by default, and keep the first-timer for
  checking what the game explains.
- **The late dungeons should ask for different builds,** "rather than just settling on a strategy that works and using it to face roll
  the whole game". Hard for melee, hard for one-at-a-time builds, "1 million tiny wolves". It's fine, and wanted, for a dungeon to be a real
  wall for some builds, so players go back to the drawing board with their classes and gear sets.
- **It starts at the Ashen Bastion,** which is where a player has six classes, two engines (Warrior, Rogue) and two damage
  classes (Mage, Pyromancer).
- **One trick per dungeon, said out loud.** The dungeon list has a line on each (`trouble` in data/dungeons.json), and so does the
  log on a first visit. Don't put a second dungeon's trick in: the Deepvault had the Bastion's knights and the Fen's drowned on a few floors,
  and that quietly shut the Ranger out. The Hollow Gate is the exception, and says so.
  The next dungeon along shows its line while you're still saving for the road, because that's when you'd start levelling a class for it.
- **What a clear pays doesn't change.** Swarm monsters pay a `share`, and a dungeon with `few` monsters pays more for each.
- **Five levels over is the other way through.** Every wrong build we tried clears its wall 64-100% of the time five levels up.
- **Battle Rhythm trimmed.** The designer: the extra mana on hit "seems kinda busted". It adds to every other hit now, not all of them.
  The passive stays at 2 mana a hit: getting swarmed is meant to refill a Warrior.
- **The Rogue and the Esotericist get lifted, the Warrior stays put.** The Warrior is well ahead as an engine, and it's the passive that does it.
  The designer's pick: "yeah buff the rogue and esotericist". The Warrior keeps 2 mana a hit.
  - **Rogue:** critical hits give 3 mana from any distance (mana back on a crit was always meant to be the Rogue's), and Backstab does 160%.
    Kills still have to be next to you to pay, so it isn't mana per kill stapled to a class, and it still has nothing to stay alive with.
  - **Esotericist:** it remembers two abilities, not three. The bar was cut from 8 to 5 after it was designed, and with a heal and
    Catch Breath on there, that left too few buttons to stay fresh.
  - **Auto bends your order for these two,** and says so on its page. A Rogue finishes something off before it heals. An Esotericist goes for what
    it hasn't used lately. Both classes only work if you play them that way, and a list from top to bottom can't.
  - Built around, each engine now does about as well as the Warrior: 36% against 40% up close, 83% and 86% against 79% with a Mage. They don't drop into a
    build made for a Warrior, and a Rogue with a Necromancer is still the weak pairing. Numbers are in BALANCE_BASELINE.md.
- **The Ranger is the thrifty one,** as settled in 2026-12-06, so Aimed Shot costs 2 mana.
- **The Bastion works the way we wanted.** Biscuit came back at level 53, lost with the Iron Strike build that's finished the game twice, read the
  dungeon card, moved his whole build to the Mage and cleared it on the third try. "A clean, fair-feeling wall." His old build goes 0 for 40 in there.
- **One extra line when you fall, only in a late dungeon you haven't cleared.** The designer wants that screen short, and it is everywhere else.
  But he asked four times what he should change, and the dungeon's own line answers it.
- **"Better gear" goes by your build.** Rarity and item level were steering casters into weapons and shields. A piece is marked when your stats score higher
  with it on (`gearWorth` in js/game.js), counted in Health. It's a hint, so a small gain isn't marked at all. The measurements are in BALANCE_BASELINE.md.
- **Everything in the cottage uses that one score:** the marks, the "Next:" line, the loot bucket, the gear rules and the valet. If the valet went by rarity, it'd
  keep taking off what the gear stand marks as better. Its margin is any gain, or 5, 10 or 20% of your Health, where it was +1, 5, 10 or 20 item levels.
- **Nothing sells what you had made.** Not the gear stand's Sell all, not the loot bucket unless you pick it.
- **You choose the kind of piece the smith makes,** the slot and one bonus. Everything else is still luck, so the forge keeps its gamble. Biscuit ordered two
  weapons for a build with a shield, and both came out as two-handed axes, at 2,064 gold each.

## The Priest trim (2026-12-23)

- **Martyr works once a turn, and Judgment does half.** With its talents filled in first, a Priest got almost any build through almost any late dungeon, which
  made the walls pointless. Martyr paid out on every hit, so a swarm made it stronger, and Judgment turned a heal into an attack that ignores plate and
  reaches anything in sight. The Mend talents stay as they were, since healing is the Priest's job.
- It bites hardest a few levels under a dungeon's top. Before the Bastion it hardly shows. Numbers are in BALANCE_BASELINE.md.

## The Showground (2026-12-23)

- **The arena is a travelling show off the west road,** open after Thornwick Grove. The designer asked for "some kind of more active play type of content" with
  "very specific mechanics sort of required", as "an alternate source, rather than idling a dungeon for a bunch of materials". The full design is in ARENA.md.
- **One act per dungeon, and the boss is a tall story.** The ringmaster has heard what you did and tells it bigger, which is why his Goblin Chief is twelve feet
  tall, and why nobody dies in there. Losing costs nothing.
- **The floor tells you, and there's one trick to each.** Every trick uses the ring, so any class can do it. A stun, Root or Burning is a shortcut where it fits.
- **Bosses are on guard until the trick works.** The first try had normal bosses with more Health, and strong builds ignored the trick. Now 40% gets
  through on guard, 150 to 175% off balance, and one opening can't cost a boss more than about a fifth of its Health.
- **No Auto, and no potions.** Mana comes from the crowd: get out of the way of something and you get a cheer.
- **It fills while you idle and pays when you play.** A win empties an act's purse, and 30 floors in any dungeon fill it again. A full one is about a clear and a
  half of that dungeon in supplies, and it never pays XP or gear, so the dungeons keep their job.
- **It only tells you how once you've lost.** The clue's on the poster. The answer turns up after your first loss.
- **The last act is an exam.** The Patron turns into four of the others, one after another, and each goes down the way it did before. No new rules at the end, only
  whether you remember.

## Short versions, and Biscuit's first look at the Showground (2026-12-23)

- **A short version is a dungeon on one packed floor.** The designer's idea was "a one-level shrunken down version of a dungeon, but it's very dense with
  enemies that are much more challenging, come in bigger packs". The first try was only that, and there was nothing to decide: everything woke up at once and
  you lived or you didn't.
- **Three ringleaders, each giving the floor an edge until they're down.** That's the decision. You can see all three on the map from the first turn, and
  Biscuit's plan was different with every build. "Who you go for first really does matter, which is more than I can say for most of my button pressing."
- **Nothing notices you until you're within four squares.** Only in here. A dungeon floor's the way it was.
- **They go down fast and hit hard.** With normal Health, a pack of wolves was a queue. Everything has 30% less now, and does 10% more.
- **A tall story is the second half of an act.** It used to be the whole fight again with bigger numbers, and by the third time round "I know the fight is won and
  there are still three to go". The half people haven't seen much of is the harder and funnier one.
- **He found nearly every trick from the poster, first go.** So the clues are clear enough. Any more work on the acts should go on what happens after you've worked
  it out, not on hiding it better.
- **Not done:** an act you're 30 levels past is over in two openings. That's fine, the designer said so, and the tall story's there for it.

## What did the work, and playing without the usual three (2026-12-23)

- **The end of a run says what did the work.** Where the damage, healing and mana came from, who took the hits, and what on your bar never got used. Biscuit
  asked for it after his first game. With a dozen classes and a bar of five, he was guessing which button mattered. The numbers are in the Training hall, on
  Last run, next to the things you'd change.
- **Damage counts what the enemy lost, not what you rolled.** No credit for overkill, or a big hit looks better than it is.
- **You don't need a Warrior, a Priest or a Mage.** Biscuit cleared the Fen and Frostfang with a Paladin, a Pyromancer and a Rogue he never pressed a button of.
  "I missed Mend less than expected, and this was more fun."
- **Holy Strike costs 1 mana with Zealot, not 0.** A free attack that also heals never runs dry, and mana's meant to come from the engine classes. Next to a
  Warrior or a Rogue it hardly notices. Without one, it does.
- **The Druid's wolf was in the wrong company, not too weak.** A Paladin wants to be hit, so a wolf that takes the hits is in the way. Cheaper, tougher and
  permanent wolves all made no difference there. Beside a Mage and a Priest it clears the Fen every time. The class page says who it suits now.
- **Every class but the Apothecary has helped him clear a late dungeon now.** The Necromancer, the Esotericist and the Ranger did the Gate, and the Druid did the Deepvault. "Skeletons for
  crowds, wolves for giants."
- **Short Memory moved to the bottom of the Esotericist's tree.** With it at three points, two cheap attacks taking turns paid for themselves, and the class is meant to
  be about not repeating yourself. Flow took its place. In the bots' hands it's as strong as it was.
- **Auto puts an attack that recharges ahead of one that doesn't.** The other way round, the second one's always ready first and the new button never fires.
- **Every talent gets tried by a test.** Devotion (Lay on Hands heals more) had never done anything, because the heal's worked out from your Health afterwards.
- **Save for the boss.** Idle drank everything on the way to the Patron, and that's the one fight it hands back to you.
- **Playing by hand shouldn't pay off a whole bill.** A short version's worth a bit under two clears of its dungeon now.
- **Biscuit beat the Patron at no mana, with the echo of his last Arcane Blast.** "Best moment of the whole game." Making the last boss yours to fight was the right call.

## Kinder falls, and the Delve (2026-12-23)

- **A fall leaves you your best find and half the gold.** The designer's call, after Biscuit asked: "if you go on a run and you lose and you found a unique on that
  run, that feels bad". Rarest first, then highest level. The rest is still lost, along with the supplies and anything a traveller gave you.
- **Two upgrades raise it, and that's the ceiling:** the Hidden pocket (two finds, 65%), then the False-bottomed bag (three, 75%). "I don't think that there should be
  like no consequences to falling. There should be a reason to use an escape scroll."
- **The Delve is for finding out what a build can't do.** Every floor is a dungeon you know, in an order you don't, a level harder each time. The well's list is by set of
  classes, because that's the question it answers.
- **It pays about two thirds of a dungeon, jobs included, and no supplies.** The designer's numbers. Idling a dungeon is still the way to get on, and the ladder is somewhere
  for all those old supplies to go.
- **The bucket is what makes an endless dungeon fair.** A trip only ever ends in a fall or in giving up, so what you've found has to be safe before that. Every ten floors it is.
- **XP counts a floor as five levels over you at most.** Riding one lucky trip twenty floors past your level paid better than any dungeon.
- **Bosses you haven't met stay out of it.** The Patron shouldn't turn up on floor 30 before you've seen his door.
- **The Showground's the hands-on one, the dungeons are the idle one, and the Delve is the yardstick.** The designer's split. How much playing by hand should count for is
  still to work out.

What Biscuit's first four games down there changed (44 trips, 19 sets of classes, levels 53 to 100):

- **Going deep is the prize, so the gear can't be.** Level 72 pieces on a level 56 character were the best finds of his game, and they'd have carried him through the
  Bastion. Gear and gold stop five levels over yours now, like XP. At level 100 there's nothing left to skip, so it carries on.
- **There's something waiting the first time you get to a landing.** A rare, or a unique from floor 100. "I wanted one rare or unique past 100 that made me change something."
- **The middle was too soft.** A level 75 build got to floor 104. Some of the floors you draw are easy ones, so each has to be a bit tougher than a dungeon of its level for the
  whole trip to come out even. Now it's about five to ten floors past your level.
- **The first stretch of ladder goes to floor 30.** Nobody pays to skip the Goblin Warren.
- **The end card says why.** What hurt you most, and why a button never got used. "The best button on the bar just sat there" turned out to be mana one time and a
  switch in the menu the other. A fall you can't explain doesn't teach you anything about the build.
- **Unlikely builds did best.** Rogue, Pyromancer, Esotericist with only a Bandage tied his tank. "I would never have guessed." That's the place doing its job.

And his second go, with builds he'd never tried (levels 73 and 100, 30 trips, 8 more sets of classes and two on their own):

- **Pay goes by depth and nothing else.** A boss was paying up to 30 times what it should, and a Hollow Gate floor paid three times a Bastion one at the same depth. Both evened out.
- **Plate armor's eased down there.** Fallen Knights were 11 of his 13 falls on one save, with builds that hit often and not hard. In the Bastion that's a puzzle. When you can't see it coming, it's a coin toss.
- **The list says what got you, and the end card says what was waiting at a landing.** He'd picked up two uniques without knowing where they came from.
- **One class on its own doesn't work,** and shouldn't. A Paladin got one floor, a Ranger four.
- **A test that crashes counts as a failure now.** The runner only looked for the word FAIL, so two unit tests had been stopping partway and passing. Fixing that turned up
  elites in the Deepvault coming back from a mid-run save with twice their Health.
- **Uniques that lose to a good rare.** He found three past floor 100 and none was worth equipping. "A unique that loses 20 Health is not the thrill I wanted." Reworked, below.

## Uniques worth equipping, and the Delve as a slog (2026-12-23)

Designer: "Rework uniques, I trust Biscuit's take on this." And on the Delve: "I want the delves to feel like a sort of 'epic slog'... you can push as high a level as
possible and earn higher level gear that way."

- **A unique does something no other gear does.** All 63 kept their name, kind and joke, and got a power: the Patron's Crown takes a turn off every cooldown, Gravel Choir always carries on
  into the next one, Cobbler's Last Hope leaves you on 1 Health once a floor, Ram's Brow hits with your armor. The power comes first on the tooltip.
- **They're as good as a rare before you count that.** They were losing because their stats replaced the plain item's instead of adding to it. The ones you already own get the new stats.
- **No mana regen on them.** That's still for the engine classes and staves.
- **The ▲ counts powers now,** so do the Valet and Sell all, or they'd have thrown out the best things you own.
- **The Delve's a level every two floors, on bigger floors, with a boss every five.** The question was bigger floors or slower levels, and a slog wants both. A level takes three times as long
  as it did, and a trip's about 12 minutes on Idle.
- **Landings stay ten floors apart.** With one at every boss, a fall would hardly cost anything.
- **Gear goes up to ten levels over yours,** from five. It still stops, because gear 15 levels over walks through the dungeons that are meant to stop you. At level 100 it doesn't.
- **A boss's own unique drops at the level you met it.** That's the thing only the Delve gives: the one you liked at level 20, at level 90.
- Biscuit's laps of it are the next section.

## Biscuit's laps of the Delve, and which classes hold up (2026-12-23)

Designer: "Send Biscuit to do some laps, give feedback, and you can iterate on it... have him try out the Delve and how items and the system in general works, but also have him try a range of
classes and try to get a sense of balance for them and how they work together."

Four of his saves (levels 53, 73, 89 and 100), 20 sets of classes he'd never tried, and bots on all 165 sets. What he said and what came of it is in tools/petgamer/FEEDBACK.md ("The laps" and
"Which classes"), the numbers are in BALANCE_BASELINE.md.

- **No class needed cutting down.** The best and the worst are five and a half levels apart at 75, and what a set gets out of mana and healing matters more than which classes they come from.
- **The Paladin stays as it is.** Biscuit put it first in three games out of four, the bots put it second from last. It fits how he plays, which is Idle with a shield up.
- **The Druid got a heal.** Every Druid mix Biscuit took down ran out of Health, not damage. Overgrowth heals you while you're standing in it now. It gets used, but the class is still last for depth. It's the utility
  one, so that might be fine. Wait for the designer's own feel for it before pushing further.
- **The Ability bar tab shows Auto's order and what's missing.** Auto goes down its own list, not the bar, and that was only visible in the Auto menu. "Sort it for me" puts heals first, then things on
  a cooldown, then what's always ready. Under it, a line says if nothing on your bar heals you or makes mana, and what would.
- **Bosses in the Delve are tougher,** and the end card says how each one went. He'd never noticed them.
- **The Delve pays about two thirds of a dungeon's XP now.** It was paying more than the dungeon in places. See DELVE.md.
- **Three uniques changed** that were near-copies or only numbers: Hedge Knight's Buckler, Gravedigger's Gloves, Gambler's Knucklebone.
- **Martyr's Shroud gives a third less Guard.** It was worth more than five levels over a good rare, and the other uniques are worth up to about three. tools/uniques.mjs measures one.
- **Second go (levels 85 and 100).** Everything above came back "better" or "no different". Two things he asked for went in: Idle can stop near your deepest floor and hand it to you, and the well tells you when the
  ladder could go further.

## The Druid's a summoner (2026-12-23)

Designer, after seeing the kit laid out: "Make it soemthing like Summon Crow, Entangle, Call Wolf, Thornskin, Grove Guardian - the class can be sort of a summoner, with the heal over time passive."

The old passive was 15% more damage to Rooted enemies, and only one of its own buttons roots anything, so most builds got nothing from it. All seven milestones needed one particular button too.

- **Regrowth is the passive:** 1% of your max Health every turn, in a fight or out of one. It works with anything on the bar, which is what a utility class is for. It counts in tenths, so a
  small Health bar still gets something, and it isn't written over your head every turn. The end card has the total.
- **Summon Crow is the level 1 ability.** It goes for archers first, then whatever's closest, and what it's pecking hits 20% softer. Nothing can hit it, it doesn't pull anything off you, and you can walk
  under it. It's there to make a fight easier. The wolf's there to be hit, and the treant for when it's all gone wrong.
- **The crow pecks at half a crow's strength.** At full strength a pair of them did up to 45% of a build's damage, and it didn't get anybody deeper. The softer hits do that.
- **The capstone gives a crow a quarter of your spell power.** All of it on every peck was worth ten levels.
- **The wolf runs two tiles a turn.** It was out for nearly every fight and biting in about one turn in a hundred, because everything was dead before it got there.
- **Order:** Crow 1, Entangle 10, Wolf 25, Thornskin 40, and the treant from Roots and Teeth like before. Overgrowth is in the ideas backlog with its numbers.
- **The talents are about company now.** Thick Fur, Sharp Fangs and Quick Call work on everything you summon. The milestones: Good Company (Regrowth doubles with a summon out), Pack Bond (the crow stays all
  run, the wolf until it dies), Strangling Roots, Two by Two (two crows, two wolves) and Shared Hide (a summon takes a quarter of every hit on you). Six of the twelve you spend points on are good for any build.
- **Two talents had been lying.** Thick Fur and Sharp Fangs said 50% and 20% and gave 10%, left over from when a wolf's numbers were smaller. They're worked out as a share now, so they can't drift.
- Points in talents that are gone come back, and the crow takes Overgrowth's place on the bar.
- **On the bots:** it went from the last class to eighth, two levels deeper on average. Still in the lower half, which suits the utility one.
- **A tag for each kind of summon,** so two crows and two wolves don't push the bar up on a phone. The floor and the Menu button share that line now, and a long dungeon name gets cut short before anything moves.

## The Druid, after Biscuit had it (2026-12-23)

Designer: "Send Biscuit". Two old saves, level 45 and level 100, most mixes with the Druid and then without. He'd take it now, and set his Delve record with it. What changed:

- **The crow's at three tenths of a crow, down from half.** "Two unhittable birds are the build." They were doing 39 to 57% of the damage at level 100. The softer hits are what it's for.
- **Grove Guardian draws everything in for as long as it's up,** like its description always said, and hits everything next to it at once. It only caught what was close when it came up before, and Auto was planting
  it with everyone still eight tiles off. Auto waits for two enemies within four tiles now, or a boss or an elite.
- **Briars and Calloused swapped tiers.** Briars needs Thornskin, at 40, and it was in the third tier.
- **Summons don't touch the hoods** in the Showground while you're picking. They went for the lowest Health, which is always an empty one.
- **"Never used" says what got in the way when it mattered.** A heal that's set to wait for low Health is waiting most of the time, so that was always the answer, even when the real one was no mana.
- **Left alone:** no mana from summons' kills, since that's what the engine classes are for. Two casters and a Druid still struggle, and the class page says so.
- **The bots never had the quest abilities.** Grove Guardian, Divine Shield, Bloodlust and the other seven were locked for every class test before this, so a build with one on its bar was a slot short. They have the ones
  they'd have earned by their level now. The class table in BALANCE_BASELINE is from after that. It came out much the same: about six levels between the best class and the worst, and nothing that needs cutting down. The Druid's fifth of eleven.

## The Ranger, harder to pin down (2026-12-23)

Designer: "Fix the Ranger". It came last of the eleven classes, and its quest ability did next to nothing.

- **Steady Aim goes both ways.** Three tiles off, things take 15% more from you and do 30% less to you. The Ranger didn't need more damage (we tried five kinds), it needed to live longer, and this does it the way a Ranger would. It's as good for a caster as
  for a bow, so the class is worth bringing for the passive alone.
- **Quarry was tried and dropped:** each hit on the same enemy stronger than the last. A nice idea for a hunter, and it got nobody any deeper. It's in the backlog.
- **Bows do 4 to 8, up from 3 to 6.** Biscuit: "Mine was weaker than my mace." Bows in old saves are brought up to match when they load.
- **Volley does 120%.** At 80% it needed three targets to be worth pressing, and it usually finds one.
- **Auto had Volley behind Aimed Shot for good,** because Pin Down puts a Root on Aimed Shot, and Auto files anything that Roots under help, ahead of attacks. Bone Prison did the same to the Necromancer's Bone Spear. An attack is an attack now, whatever's on it.
- **An area attack waits for two on Auto,** if something else that's ready would hit the one harder. That's Volley, mostly. Arcane Blast and Fireball hit one enemy harder than the cheap spell does, so they go off like before.
- **The hounds are quick,** like the wolf.
- **Left alone:** Execute, which does as little on the bots as the hounds did.

## The Ranger, after Biscuit had it (2026-12-23)

Designer: "Send Biscuit to test". Three old saves, about 25 runs. He'd called it dead weight, and he's changed his mind, "given mana". His Rogue, Druid and Ranger got to floor 229 of the Delve, his best of the day.

- **Call the Hounds costs 6 mana,** down from 10. "They so rarely come out." Auto uses whatever it can afford first, so with 19 mana at most it hardly ever had 10 to spare. On 15 builds with the hounds that's worth about a level.
- **Its trial is in the Deepvault,** at the Patron's Keeper. It was at the Hollow Gate, the end of the game, so you'd have had the hounds for the Delve and nothing else.
- **Keen Edge is +2 weapon damage a rank.** "+1 weapon damage a rank is nothing", he said, and it was: about 3% a rank, at the sixth tier.
- **Weapons group by type** at the gear stand once you pick the Weapon filter.
- **Left alone:** he wants the Ranger to make its own mana, and that's for the engines. He wants it to do something with a staff, and that turned into the Hexbow in CLASS_IDEAS.md.

## Thirteen new classes, drafted (2026-12-23)

Designer: "I'd like to get some of Biscuit's ideas on what classes we could add into the game. Take those, add your thoughts and feedback - what we can use, what won't work - and let's draft up another dozen classes or so. We can figure out where to put the unlocks later on, have them ramp up in density over the course of the later game so that it doesn't get too dull while you're working on unlocking new dungeons".

It's all in [CLASS_IDEAS.md](CLASS_IDEAS.md): what Biscuit came up with and what we'd use, thirteen drafts, which of the fifteen old ideas to keep, and a sketch of the unlocks. Nothing's built.

## The Goose Herder, the Publican and the Cartographer (2026-12-23)

Designer: "Build those three". They came out much like the drafts in [CLASS_IDEAS.md](CLASS_IDEAS.md). What changed on the way, and why:

- **All three are taught at the Guild Hall,** spaced over the stretch where new classes used to dry up: the Publican after the Bastion, the Cartographer after the Spire, the Goose Herder after Frostfang.
  Each teacher wants something you'd be doing anyway (eat at the tavern, look in the corners), and it counts on Idle. Prices are set by what Biscuit had in his third game: 9,000 gold after the Fen, 14,000 after the Spire and 38,000 after Frostfang.
  They want something off the farm too, which he'd hardly touched.
- **The goose comes from the chain letter.** The notice board has had a joke post about a goose for ages. After Frostfang it goes up and stays up, and it turns out it wasn't lying.
- **The tab is half of what gets past your Guard, over five turns.** It can't kill you, but it'll leave you on 1. It's on your Health bar as a striped bit at the end, so you can see what you've got once it's all come out.
- **Settle Up counts the whole tab,** so Lock-in and then Settle Up is the big combination: five turns of taking it all for free, and then somebody else pays.
- **Uncharted pays 2 mana for every 30 new tiles.** At 25 it was the best passive in the game. It gives nothing for standing still, so a long boss fight still runs it dry.
- **Survey draws ground in as "not looked at yet".** Auto still goes and looks, so nothing gets skipped on Idle.
- **Shortcut was yours to press at first,** like Blink. Auto takes one now, but only along the way it was already going, with nobody about and at least half your mana. A button that's dead on Idle isn't worth a slot.
- **The goose has a go every two turns.** It was every three, and that left the class near the bottom. The talent that used to do that is now Goose at Large: it goes for anything within six tiles, archers included.
- **Bosses ignore it,** apart from once a floor with a talent.
- **Attacks that use whichever's bigger,** your weapon or your spell power (Here Be Monsters, Throw Goose), so neither class cares what you're holding.
- **Old Wenna has a trial for each,** in any order. The quest abilities come from the job board: Lock-in for clearing the Spire without a potion, X Marks the Spot for seeing all of Frostfang, and The Rest of Them for 200 wasted turns in the Deepvault.
- **On the bots:** all three are in the middle, half a level to a level under the average partner at level 75, and a bit further under at 100. Numbers in BALANCE_BASELINE.
- **Fixed on the way:** the Paladin's Beacon went off on any heal worked out from max Health, and it's meant to be Lay on Hands. Keen Edge's running total was still adding up the old +1.

## The Goose Herder, the Publican and the Cartographer, after Biscuit had them (2026-12-23)

He earned the goose himself at level 89, by taking the chain letter down out of spite, then took all three classes into Frostfang, Galecrown, the Delve and the Hollow Gate with other partners and with none of their attacks.
He loves the goose. The other two he didn't miss when he swapped them out.

- **It's the Goose Herder,** not the Goose Herd. It's the person, not the flock.
- **Throw Goose was broken.** It wasn't marked as a throw, so Splash Landing did nothing and the Patron could never have the goose thrown at him. The test for it couldn't fail, which is how it got out. There's a test now that meets each
  of the three capstones by doing it.
- **Auto throws the goose at a boss first.** Otherwise the mana's gone on something else, and Biscuit never got his throw in.
- **Hair of the Dog is part of A Round,** a quarter off the tab every time. It was the talent he'd always take, and it's what makes the class feel like it's helping you.
- **Put It on His** is in its place: an enemy that dies next to you takes a fifth of the tab with it.
- **Stew Pot costs 5 mana,** down from 6.
- **The end card blames whoever hit you.** "Hurt most by: your tab" made the class look like it was hurting you, when it's the monsters' damage turning up late.
- **Auto's order knows about benched classes.** An ability used to be put in order against the classes you had on at the time, so Here Be Monsters went on the list behind Magic Missile and never got pressed.
- **Tried and left out:** Guard for new ground. No difference on the bots.
- **Left alone:** the goose's damage. It did about half for him with every goose talent, but the class as a whole is about a level over average at 100 and a level under at 75.

## The Warrior and the Paladin, and the road to 24 classes (2026-12-23)

- **The plan is about 24 classes, six of each kind:** engines, damage, utility and resilient. Resilient is anyone who keeps you alive, either by healing or by building up a lot of Guard.
- **Every class has to bring something nobody else does,** so that putting three together feels like a build. Biscuit's opinion counts, but not when he's being silly.
- **Iron Strike had taken over.** You got it at level 1 and never needed anything else: it hit hard, it came back every turn or two, and it gave you Guard. On Idle in the Briarwood, a Warrior with nothing but Iron Strike did better than one with
  Bandage as well (1.5 runs to a clear against 2.0), so there was no reason to find a healer.
- **Payback is in its place.** 120% weapon damage, and 25% more for each hit you've taken since the last one, up to five. It wants you in the middle of things, and it doesn't keep you alive, so Bandage, potions and a healer are worth having. Now
  it's 3.8 runs with Payback alone and 2.2 with Bandage.
- **Cleave gives back 1 mana for everyone it hits,** and the mana when you're hurt stays, so the Warrior's still an engine.
- **Outnumbered** (was Bulwark): each enemy next to you after the first takes 8% off what hits you, up to half.
- **Holy Strike puts half its damage into Guard,** and it piles up, to 40% of your Health. That's the Paladin's thing now, and it came out about three levels better in the Delve for it.
- **Old saves** get Payback wherever they had Iron Strike.

## The Angler (2026-12-23)

- **What it's for:** nobody else moves enemies. Every other class waits for them to come over or runs away from them.
- **On the Hook pays 4 mana for company:** once for each enemy that gets next to you, and every time you reel one in. It started at 3, which left the class about a level under the other Guild Hall ones on the bots.
- **An enemy only pays for walking up once.** Otherwise you could step back and forth all day. Dragging it over again does pay, because that costs you a Cast.
- **Bosses don't budge, so Cast drags you to them,** and a boss next to you is worth 1 mana a turn. Boss fights are where engines run dry.
- **Attacks use your weapon or your spell power,** whichever's bigger, like the other Guild Hall classes.
- **Dragged enemies set off traps,** so it goes with the Ranger.
- **On Auto,** Cast goes for whoever's shooting at you first, Chum waits for two or more and half your Health, and The Big One waits for three or a boss.

## The Gambler, the Hexbow, the Mason and the Fieldhand (2026-12-23)

- **What each one's for.** The Gambler pays for expensive abilities, the Hexbow makes mismatched gear and classes work together, the Mason keeps you alive without healing, and the Fieldhand gives them something else to hit.
- **The Gambler's luck comes out of a bag of four,** one winner in each, so there's never a long dry spell. Plain attacks draw from it too, or an empty mana bar would be a dead end. It started at one in three and that was too good (80.0 in the Delve, against
  78 or so for the other engines).
- **On the house waits for you.** It covers the next ability you use, whatever it costs, so the skill is having something expensive ready.
- **Roll the Bones never rolls a dud.** It skips anything that wouldn't do something right now. A turn spent on nothing isn't funny twice.
- **The Hexbow's passive goes for every class's attacks.** That's what makes it worth bringing with a Mage and a Warrior. An off-hand weapon doesn't get the bonus.
- **Loose Everything takes all your mana, up to 40.** Auto saves it for a boss, an elite or a nearly full bar.
- **The Mason's wall only goes up when you stand still** with an enemy in sight, so it isn't free armor for walking around.
- **Brick doesn't cost you any Guard,** and Bring the House Down costs all of it. That's the choice the class is about.
- **Brambles only catch each enemy once a patch,** or two Sows would hold a boss for good.
- **Scarecrows are allies that don't move.** Everything within 4 tiles goes for them. They count as summons for everything else.
- **Enemies take the straightest of the shortest ways to you now.** They used to pick the first of several equal steps, which was nearly always down and to the side, so they'd walk round a bramble patch by accident.
- **Teachers.** Fitch counts what you've bought from the smith, Marla counts harvests, and Ilse and Brenna want you to have both of their classes already.

## The Paymaster, the Beekeeper, the Bard, the Beastmaster and the Clockmaker (2026-12-23)

- **That's 24,** six engines, six damage, six resilient and six utility. Each class has its kind on its card, and the Training hall and the Guild Hall sort by it.
- **What each one's for.** The Paymaster lets you leave your mana to somebody else, the Beekeeper heals a bit every turn, the Bard changes what it's good at whenever you like, the Beastmaster's pet is anything you can catch, and the Clockmaker gets extra turns.
- **The purse isn't your gold.** It fills up as you hit things and empties at the end of the run. Biscuit's idea had damage for the gold you're holding, which would make every purchase in town a mistake.
- **Auto saves up.** It keeps enough coins back for the next hire before it throws any, and once The Whole Company's ready it saves for that.
- **Bribe takes the enemy where it stands,** and it counts as beaten, so you get the XP. Not bosses or elites.
- **Bees heal by your max Health,** not your spell power, so the class suits anything that's hard to kill. It started at 2% a turn and came out a level or so short.
- **Smoke works both ways.** Nobody outside can shoot in, but you can shoot out.
- **Songs never take a turn.** Each one has something it does at the start and something it does while it's on, so there's a reason to change and a reason to stay put. Auto picks by what's going on: hurt, crowded, or waiting for things to recharge.
- **One beast at a time, and it's saved.** Its Health comes from yours and its bite from your weapon or your spell power, so a late one isn't better than an early one, it's just different. An archer shoots, a bat's quick, and a treant's slow to kill and doesn't hit as hard.
- **Auto never tames anything.** Who comes home with you is up to you.
- **Every sixth turn's yours.** It was every eighth, and nobody would've noticed. The count only moves in a fight and it's on screen, so you can save something for it.
- **Rewind doesn't undo anything for the enemies.** You get your Health, mana and place back, and they stay how they are.
- **Small Change was the new Iron Strike.** It did 40 to 90% of the damage in nearly every Paymaster build the bots liked: no mana, five tiles, either stat, and it went through armor. It costs 6 coins now and armor stops some of it, so there's a
  reason to hire somebody, and Fallen Knights are a problem again. Found by playing all 24 classes mixed together instead of one batch at a time.
- **The Priest, Bard, Hexbow and Necromancer each got a bit more out of their passive** after the same test. The best and the worst class are about five levels apart at 75, and four at 100.
- **Where they're taught.** The Beekeeper after the Fen, the Clockmaker after the Spire, the Beastmaster after Frostfang, the Bard and the Paymaster after the Deepvault. Each teacher wants something from the town as well: a beehive, five gadgets, three pets, 35 dinners, a Mint.

## All 24 classes, round one (2026-12-24)

- **Auto's conditions matter for area attacks.** Designer: "Putting an AoE ability front but only setting it to fire on 2+ enemies for example." There was only "Enemies in sight" before, which isn't the same as enemies in the blast. "Would hit" counts who it'd catch from where it'd be aimed, and a boss or an elite by itself is enough. Only abilities that can reach more than one enemy have it.
- **Sort it for me uses it** once you've got the Tactics board: area attacks first, waiting for two. It leaves anything you've set yourself alone. Without the board it sorts the way it did.
- **Balls go where the crowd is.** Auto used to throw at the nearest enemy in range.
- **Every spell used to get the same spell power,** so the biggest ones hit no harder than Magic Missile late on. Big ones count it 1.5 or 2 times now, and say so.
- **Auto saves up** for the dearest thing that's ready, for up to five turns, if it's more than halfway to paying for it. Being hit doesn't count: heals still come first.
- **Stats barely move a class.** More Health, more healing and more mana made next to no difference to how deep the bots got. Weapon damage and spell power per level did, and so did what an attack costs. The Priest's heals could be half as big again and it'd still be at the bottom, because it's one less class that can hit anything. That's the class, so it's been left a bit behind on purpose.
- **Raise Dead was never on a good build because the bots never tried it.** They only drew a summon when there was a slot left over. Now they do, and it's on 15 of the Necromancer's 21 best.
- **When classes open:** [CLASS_UNLOCKS.md](CLASS_UNLOCKS.md). The deeds are small on purpose. The most harvests in any of Biscuit's three long games was 30.

## All 24 classes, round two (2026-12-24)

- **No attack that's always ready should also be the best one.** Aimed Shot and Holy Strike were the new Iron Strike: 85% and 76% of the damage in the builds that had them. They take two turns to recharge now and hit harder. The bots got just as deep with either version, so it's about the other four buttons getting a turn, not about making the classes weaker. A bar with only one attack on it is still going to be about that attack, and the bots like those: one ability did over 70% of the damage in 17 of their 176 best builds, and 12 before.
- **Big attacks have to be affordable.** Biscuit's builds with cheap spells got about ten floors further than his builds with big ones, because the big ones hardly ever had the mana. Fifteen abilities cost a few mana less.
- **Auto saves up from further away.** It used to need half the mana already. It'll hold off the cheap attacks for up to eight turns from any amount now. On the bots that made no difference to how deep they got, and the big abilities get cast.
- **Execute is the Rogue's finisher again:** 400% for 3 mana, and Auto tries it before the attacks that work on anything.
- **The Esotericist's been trimmed again,** since it was still three and a half levels ahead. Litany takes five turns to recharge, and the class gets less spell power a level. That hardly did anything, because it was never about damage. It's the mana, so Fresh Mind goes by your last three abilities now, not two. That's how the designer first described it.
- **The Marching Song's 30%,** and the Bard gets a bit more damage a level. More damage on the Paladin didn't get it any deeper, and the Priest's behind on purpose, so they've been left alone.
- **The Mason's wall is a wall.** Biscuit couldn't tell the class from the Paladin, since both were a bar of Guard. Buttress puts up three blocks you can see. Enemies have to knock them down or go around, arrows stop at them, and you can step through your own, which takes it down. Bring the House Down drops them on whoever's beside them.
- **The Beastmaster starts with a rat.** It started with a wolf, and so did the Druid. The class is about what you've caught, so the first one shouldn't be the best one.
- **Sort it for me treats help like an attack** if it's meant for a crowd. War Cry, Muck, Sow, Honk, Day-old Bread and Cast Net wait for two as well.
- **A hat shouldn't be the healer.** Gravewarden's Hood did up to 68% of the healing in his builds. It heals half as much, and the two others like it are down a bit.
- **Whoever a building brings is there when it's built.** Townsfolk only got refreshed when you came back from a dungeon, so Wren seemed not to have turned up.

## All 24 classes, round three (2026-12-24)

- **Backstab was the last one doing everything.** It was free to press every turn and did 58 to 79% of the damage in Biscuit's Rogue builds. It takes two turns to come back now and hits for 200%, up from 160%. A kill makes it ready again right away, so clearing a pack still feels like a Rogue. The bots pick their bars again and get just as deep (81.3, from 81.6).
- **Weak things can be tamed at full Health.** "Under half Health" never happened to a wolf that dies in one hit, and those were most of what's worth taming in Frostfang. If one hit of yours would finish it, it'll listen.
- **Your beast lets you go first.** Biscuit's rat killed seven frost wolves before he could tame one. By hand, with Tame ready, the beast holds off for two turns on anything that'd listen, unless it's more of what you've got. On Auto it bites like normal.
- **An Execute that kills is free, no mana and no turn.** Nobody ever found a build that wanted it, so it went from 300% to 400%, and that did nothing. It only works under 40% Health, so there's hardly anything left for it to hit: about 7 damage a go. What it can save you is the turn. Auto uses it before any other attack. The bots get as deep with it as with anything else in that slot, so it's a choice, not a must.
- **A wall buys time, it doesn't end the fight.** Showground bosses that can't get round a Buttress come up and knock a block down, in three swings at most. The first go left that up to how hard they hit, and one that's far below you hardly scratched it.
- **Auto keeps an emergency for an emergency.** Guardian Spirit waits until you're under 60% Health. The bots did no worse with it, but only four builds use it, so that's not saying much.
- **"Not enough mana" has to be true.** If you were never hurt, the end card says so. A wrong reason is worse than none, since people go and fix the wrong thing.
- **Loose Everything does 25% a point of mana, up from 14%.** Biscuit thought Auto was firing it on an empty tank, so I tried saving up for it. It didn't do any more of the damage that way, so it was just weak. Only three of the bots' builds use it, too few to say what it's worth in levels.
- **The Esotericist's buttons say what they'll pay.** A blue +2 next to the cost of anything that isn't one of your last three. Remembering the last three yourself was the only hard thing about the class, and not in a good way.
- **An area attack that'd only catch one lets a harder hit go first,** up close as well as at range. Arcane Blast was taking Holy Strike's turn.
- **A full stash doesn't sell what you took off yourself.** At the end of a run Peg buys whatever's worth least once you're over 500 pieces. Biscuit put on a two-handed staff, his shield came off, and the next run sold it. Anything a gear set uses is safe too. What the valet swaps out can still go, or it'd fill up on a long idle.
- **The two at the bottom.** The Goose Herder's Throw Goose costs 4 mana now, down from 5, which is worth about a level. The Priest stays as it is: bigger or cheaper heals don't get it any deeper, and it isn't meant to do damage. All 24 are within two and a half levels of average at level 75.

## Eight fresh games, first sitting (2026-12-24)

- **Nothing you've earned should sit there doing nothing without a word.** Five of eight put a new class in with a full ability bar and never noticed it had no abilities. It isn't swapped in for you, because a bar somebody's set up by hand is theirs, but it's said in three places and it's one press.
- **The next bottleneck should be named before you hit it.** The Signal bell, Tactics board, Card den and Guild Hall all want Planks at about an hour and a half, and a Sawmill takes a few trips to pay off. The costs are the same. The Next: line just says so earlier.
- **Gold per hour is about the same everywhere,** from Greyvein to the Hollow Gate (roughly 20,000 to 27,000 on Idle), while what things cost goes up four times over. So far that's only a pile of gold early on. Left alone until somebody shows what it breaks.

## Eight fresh games, second sitting (2026-12-24)

- **The Siege ladders were a wall nobody could read.** Eight of eight stopped there, for 2 to 18 hours, with up to 350,000 gold. They want 90 Planks and 36 Tools, about 180 Timber all told, and a Sawmill holds nine floors' worth, so a sixty-floor Idle leaves it empty for fifty of them. Jammie got through at 13.8 hours, two hours after building a Handcart. The price is the same. What was missing was anybody saying "build a Smelter", "build a Handcart", "you need 160 more Timber", so the Next: line does that for every road, one step at a time, and odd jobs can't push it off.
- **A trip home means you went somewhere.** Everything that counts trips (the Trader's item, the Fisher's challenge, Counting House interest, the mayor's business) used to tick for an Escape Scroll on the first tile. Now it takes a floor.
- **Anything that pays has to cost a floor.** The Ridge paid for every replay, which went against the rule that every timer runs on floors cleared. A first hold still pays right away.
- **Idle from the bottom of a level range should be a gamble.** Thornwick and the Underways have 20% more Health and 28% more damage. The bots clear them about one time in three at the bottom of the range, nine in ten five levels up, and nearly always at the top.
- **Shortbread's build with no abilities is fine.** Same save, five runs each: floor 188 with everything, 179 with ordinary rares in place of the thorns pieces, 169 with no abilities, 160 with neither. Abilities are worth about ten levels, thorns about five.
- **Open: the Delve goes round the Bastion.** One press at level 59 is about four levels, 10,000 gold and gear up to level 70, with only Cinderdeep cleared. By the hour it pays what a dungeon does, so it isn't fast, but nothing else you could do at that point gives gear that far ahead. It might want to open after the Bastion.

## Eight fresh games, third sitting (2026-12-24)

- **The Siege ladders are a job now, not a wall.** All eight got past them, seven of them this sitting and in 1 to 3.4 hours, and everybody said the Next: line took them there. They finished at 10 to 30 hours, with seven to ten dungeons cleared.
- **Jobs pay whoever did them.** XP went to whichever classes were on when you handed in, so 16 saved jobs took a new class from 1 to 45. Each job remembers your classes from when you finished it. Quest rewards still go to whoever's on, since each one only pays once. A new class still learns fast on one Idle press at your own level, and that stays: catching up quickly is the point, as long as the class goes along.
- **The road's Ingots are spoken for.** Shortbread took their Toolworks down because it was eating what the Fitter needed. A Handcart on Auto counts everything the next road still takes, all the way down, and keeps it from workshops that aren't part of that.
- **The Next: line** says when a workshop's stopped because it's full (two Biscuits were sent for more Timber with a full Sawmill), when to save for a Handcart, and where farm goods like Herbs come from.
- **Left alone:** the Ashen Bastion going ten for ten on a first visit. They'd been stuck so long that they were well over its level, and the bots say it's a coin toss for most builds at the bottom of its range. See how it goes for somebody who gets there on time. The Esotericist's quest wants no ability twice in a row, so Idle doesn't finish it, and Digestive liked that.
- **Still piling up:** gold (60,000 to 410,000), finished jobs, spare gear, unspent talent points, and Guild Hall teachers arriving three at a time.


## Eight fresh games, fourth sitting (2026-12-24)

- **Ginger won again: hunts got around the job fix.** Kill counts carry over between trips, and the whole reward went to whoever was on for the last kill. A level 1 Necromancer came out of one at 34. A hunt now remembers how many kills each set of classes made and splits its XP that way.
- **Story quests pay whoever finished them too.** I'd left those alone last time because each one only pays once, but Shortbread took a Druid from 1 to 37 with one. If nobody was slotted (your first dungeon), the class the quest teaches still gets it. All the XP you hand in for now goes by who did the work.
- **Acid Flask was soft.** Two of the three who tried the Apothecary by hand said so, and it had been missed when the big spells got more from spell power. It's at 1.5 times now, like Fireball. The bots' depth didn't move (82.9 before, 82.2 after, eight sets at level 75, which is noise).
- **Crab Pots stop at six catches** and nothing said so. Several farms ran an Icehouse on pots emptied by hand. The Next: line says when they're full while you need Fish, and the pot's description mentions the Hopper.
- **Town business** that's piled up to five gets a mention on the Next: line. Bourbon's had waited 260 trips. It still never costs you anything to leave it.
- **Looked at and left alone:** taking gear off and putting it back on (it keeps your share of Health, rounded down, so it isn't a heal). Jammie's Mason with thorns in the Deepvault clears 1 in 6 at level 85 and 6 in 6 at 90, so the wall's there. Frostfang is easy for that build at 80, and it's a crowd of weak enemies, which is what thorns are for.
- **Everybody's over-levelled from the Bastion on,** by about ten levels there, four in the Fen, and one or two after that. That's left over from the old Siege ladders stall, so it needs a new game with the Next: line's road plan in it before any numbers change.
- **Classes come slower than planned.** At 12 to 40 hours in, they have 5 to 10 of the 24. The plan was one every hour and a half from the Bastion. Most say they'd rather have the road, and the gold sits there meanwhile.
- **Still piling up:** gold (42,000 to 385,000). By Frostfang there's plenty to spend it on, so it's the stretch from the Bastion to Galecrown that needs something.

## Eight fresh games, fifth sitting (2026-12-24)

- **Hobnob won: a new class could learn nothing.** XP is split between your three classes in whole numbers, and any odd points went to the first slots. A kill in an old dungeon pays 1 XP, so all of it went to slot one, and a level 1 Fieldhand came out of eleven Warren clears on 0 of 25. The odd points take turns now. Garibaldi saw it too, with a Mason.
- **How fast a new class levels in an old dungeon** hasn't changed otherwise. What a kill pays still goes by your character level, so at 90 the Warren is a place to try a class out, not to level it. A dungeon near your level takes one from 1 to 20 or so in a clear.
- **Wren's quest named the wrong floors.** It said 3 or 4, and it's been 7 to 9 since the dungeons got longer. Quest text fills the floors in from the data now (`{floors}`), so it can't drift again.
- **The loot bucket sold gear out of sets** (Shortbread). Sell all already left them alone. Switching sets could also push Saved items over its limit, because what came off went in before what was there.
- **The no-repeat trials count your abilities** (Garibaldi). With abilities off and Idle on, you never repeat one, so Ilse taught the Esotericist to somebody who'd pressed nothing. They want 20 used. The Ashen Marshal being Burning from a ring's crits is fine: the quest only says it has to be Burning.
- **One of each rare fish on the wall** (Ginger). Idle fishing piles up copies, and five of the same Koi was 7.5% XP.
- **Small ones:** taking down a planted plot gives the seed back, the Shipping Bin pays 10 for a potion (a friend of Peg's could buy at 12 and sell at 15), a story in town business can't start again while it's still going, "Lowest Health" doesn't say 0 when something saved you, the Trader's second button doesn't turn into another "Buy 1", and the Guild Hall's card follows the tab.
- **Jammie beat the last boss,** the first of the eight, at 37 hours and level 97, on 1 Health with no potions left.
- **Not the game:** Bourbon's Auto standing still and Jammie's blueprints that wouldn't save were both the play tool.
- **Still true:** classes come slower than planned. Custard's reason is that every teacher wants something they haven't done yet, not the gold.

## The Practical (2026-12-24)

Designer, on Hobnob's idea: "that would be a much better unlock condition for each class's last ability rather than the quests - roll the quests into the Practical". Built, and written up in design/PRACTICAL.md.

- **All 23 ability quests are gone.** They're in the backlog, and the capstone quests stay as they were.
- **The last ability comes sooner,** at about class level 20. Most of the quests waited for a later dungeon.
- **Undo is free,** and goes all the way back to the start. The room shows you everything and has no luck in it, so there's nothing to protect.
- **The Apothecary** has four abilities and never had a quest, so theirs only earn a certificate.
- **Checked with the bots:** ten builds at the Grove, the Underways and Cinderdeep, with and without the last abilities. Nothing got easier overall. The summoner without an engine class got much worse on Auto, because the Treant's 12 mana came out of its healing: about one clear in ten, down from half or so. Waiting for 75% mana puts that right, so **Sort it for me** sets that on the Treant and the Bone Golem.

## Eight fresh games, sixth sitting (2026-12-24)

- **Garibaldi won: a Delve landing could cost you your gear for the night.** A fall puts you back in what you came in with, but passing a landing made that whatever you had on at the time. It remembers what you came down in now. What you'd found and equipped goes in your stash.
- **The Old Ridge carried four towers into a level with room for six** (Hobnob, who lost both times). It keeps doing it, since you might want the same layout, but it says in gold how many more you've got room for.
- **"Nothing held this time"** after winning a level was only a missing payment. It says "No supplies this time" now.
- **Hettie counts every gadget.** The order bell, the hatch and the pigeon post weren't on her list.
- **The valet's description** said it never takes off your gear, which isn't true once you've bought it the ledger. A piece from a set only stays in your stash if Saved items is full.
- **Not the game:** a spell saying nobody's next to you, and Bourbon's Mana Potion, were the play tool.
- **Nobody's found the museum by accident.** Ginger needed telling it was in Tobin's Around town tab.
- **Best bits, from all of them:** Hard mode, the Necromancer's skeletons, and the Clockmaker.

## Eight fresh games, seventh sitting

All eight tried the Practical, 26 lessons passed between them. They liked it best when the room told them enough to work it out, so most of the changes are about that.

- **Most first and second lessons have a bit more slack:** a turn or two over the shortest way, and some extra Health. The solver still says you can't skip what each one's teaching. A few couldn't be loosened without breaking that, so they're as they were. Third lessons are still tight on purpose.
- **Hold a button in the room to see what it does.** That already worked, but nobody knew, so the tab says it.
- **Two descriptions were wrong.** The Druid's sign said you only heal while nobody's hitting you, and Regrowth works either way. Shadowstep said an enemy loses track of you, but it can still turn round and hit you. It's the Backstab after that counts double.
- **Hints that didn't help** are rewritten: the Druid's second, the Paladin's third, the Apothecary's first and the Rogue's second.
- **A pet can't be brushed twice for free.** Going in and straight back out used to count as a new day.
- **Aiming at somebody out of reach** says nobody's next to you that way, not that nothing's there.
- **Not the game:** a full Thresher does get a "!" over it. The Biscuits' text map wasn't showing it.
- **Left alone:** later lessons waiting for class level 10 and 20, old dungeons paying 1 XP a kill, and Midnight, which Shortbread thinks might be too strong. Worth a look with bots.

## Round eight: Garibaldi and Shortbread

Two this time, each in a new chat with their save and notebook.

- **The Auto abilities page** told you to tap When before you'd got the Tactics board, and there's no When to tap. It says who builds it now.
- **Mana under 25% and over 75%** on the same ability can never happen, so the page says so.
- **Midnight's staying as it is.** Shortbread cleared the Hard Deepvault on Idle 5 times in 9 without it and once in 3 with it. That's too few to say it's weak, but it's no sign that it's too strong.
- **Auto and Repeat held up.** Nothing got stuck, and Stop at landings stopped every ten floors.
- **Worth a look:** at level 94, Galecrown with every ability switched off still cleared ten times out of ten, on plain swings and Retribution.
- **Not covered:** neither of them went back to the Practical, so nobody's tried the easier lessons yet.

## Jammie and Bourbon go back to the Practical

- **Bourbon** passed Mage 2 first try, which beat them last time, and Priest 1. Fair and fun, both of them. Necromancer 1 beat them again.
- **Necromancer 1 has a new room.** The old one needed you to walk away from the rat first, for no reason you could see. Now it's kill the rat, raise it, and fight the knight together, which is the whole lesson.
- **The class's passive** is on the tab, and in the note you get for holding a button in a room. Jammie's Volley was hitting harder than it said, and it was the Ranger's passive doing it.
- **A blue ring shows where Disengage lands,** in a lesson, while it's ready.
- **Fieldhand 1 stays.** Jammie ran out of tries but called it fair and fun.
- **Ranger 3 is still tight on purpose.** See whether the ring's enough before touching it.

## Fixes from somebody who's never played (2026-12-26)

Biscuit's playthrough from an empty save said he'd have quit at 9.6 hours (`tools/petgamer/playthroughs/newcomer`). The designer said to
apply the fixes and send him through again.

- **Idle leaves every dungeon's boss to you the first time.** It used to be the last dungeon only. Idle had beaten four new dungeons in a row
  on the first try, and he "never saw a single floor" of one. It plays down to the boss's floor and stops. Clear it once and Idle does the whole
  thing. The Delve and the Showground aren't affected. (`bossIsYours` in js/auto.js)
- **The Next: line covers three more things:** the Signal bell once Thornwick Grove's cleared (what it does and what it still takes, same price),
  a full stash, and the newest act at the Showground until you've had a go at it. The act only gets a spare place, or the first one while you're saving for a road.
- **A raid carries on** when you walk back to the Old Ridge. It used to freeze.
- **The Smith's first tab** says an order's always a rare with a bonus you pick, and **a job for a shut dungeon** says what opens it.
- **On hold: paying for roads in parts.** See if the replay still needs it.
