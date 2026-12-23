# Dungeon drafts (penciled in 2026-12-09)

> Levels in this file are the old 1-40 levels. Since 2026-12-10 the cap is 100: old level L is now about 1 + (L - 1) x 2.54 (5 is 11, 8 is 19, 12 is 29, 20 is 49, 40 is 100). The live numbers are in data/.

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
  - Elite pack: the Rogue (Wren and her crew, the Underways),
    Necromancer (Sedge the Lantern-keeper and her coven, Sallow Fen),
    Ranger (Palefang and the Pale Pack, Frostfang Pass). All three built
    2026-12-09.
  - The first ones are easier, and you always have a class for every
    slot you open until you have all three. Slots open on your first,
    second and third different dungeon cleared (the Warren, the
    Briarwood, Greyvein), so the Mage and Priest are guaranteed by those
    clears: the Bandit Captain always drops the Scholar's notebook if you
    don't have it, met him or not, and killing the Hollow Abbot finishes
    the Pilgrim's quest even if you never found the shrine (or took her
    quest). The thug drop and the shrine are still the early way in.
- **Order of work (designer, 2026-12-09):** iron out the Druid and turn
  it on first, then the Rogue. Done: the Druid, then all five remaining
  classes as first drafts (2026-12-09).
- **With one more engine in, the rest are damage and healing/sustain**
  classes to mix in (the designer, 2026-12-09).
- **Healer and sustain:** the Priest, and the Paladin, whose healing
  turns into Guard.
- **Specialist / summoner:** the Necromancer is the fourth.
- **Utility:** the Druid (built 2026-12-09). You bring it for one or two
  tools, not the whole kit.
- **Damage:** the Pyromancer, and the Ranger (under "Class kits").
- **Sixteen more ideas** for later, four for each role, are under "More
  class ideas".

## Class kits (built 2026-12-09, first drafts)

All five are in the game: kits, talent trees, unlock quests and trials.
The kit lists below come straight from the game's data, so they match
it. Numbers are first guesses, checked with the bot (see
BALANCE_BASELINE). The shape is the same as the other classes: a
passive, five abilities at class levels 1, 3, 5, 8 and 12, a quest
ability from a board trial, and a talent tree of two 3-rank talents per
tier with a free milestone in tiers 2-6 and the capstone alone in tier
7. The Esotericist's place in its dungeon is under Galecrown Spire.

### Rogue: the second engine (the Underways)

Mana from kills up close, and nothing to keep you alive but the killing
itself: each kill up close leaves the enemies around you dazed for a
turn. The class you pair with a Mage: the Mage softens things at range,
the Rogue steps in and finishes them.

- **Passive.** Cutthroat gives you 4 mana when an enemy dies next to you, and dazes the others next to you for a turn (but not bosses). A dazed enemy isn't paying attention, so Backstab does double on it. Critical hits give 3 mana too, from any distance (added 2026-12-22, so it can feed a caster).
- **Backstab** (L1, 2 mana). Hit an adjacent enemy for 160% weapon damage (140% until 2026-12-22), or double that if it isn't paying attention to you: asleep, stunned, Rooted, or busy with one of your summons.
- **Shadowstep** (L3, 3 mana, 8-turn cooldown). Step behind an enemy up to 5 tiles away. It loses track of you until your next hit, so a Backstab does double damage.
- **Mark for Death** (L5, 3 mana, 10-turn cooldown). Mark an enemy up to 7 tiles away for 8 turns. It takes 25% more damage from you, and if it dies while marked, Cutthroat counts it wherever it is.
- **Fan of Knives** (L8, 5 mana, 4-turn cooldown). Throw knives at every enemy you can see within 2 tiles, for 80% weapon damage each.
- **Killing Spree** (L12, 6 mana, 20-turn cooldown). For 8 turns, you hit 20% harder, Cutthroat counts every kill wherever it happens, and each kill brings Shadowstep back.
- **Quest ability: Execute** (4 mana). Finish off an adjacent enemy below 30% Health, for 300% weapon damage. If it dies, you get the mana back. From the trial "Up Close": Clear Galecrown Spire as a Rogue, and be standing next to the Storm Warden when it falls.
- **Ranked talents (3 ranks each):** T1 Sharp Edges (+2% crit chance a rank), Ruthless (Backstab hits 15% harder a rank); T2 Cold Blood (Shadowstep comes back 1 turn sooner a rank), Opportunist (Cutthroat gives 1 more mana a rank); T3 Lingering Mark (Mark for Death lasts 2 turns longer a rank), Serrated (Backstab and Fan of Knives make what they hit Bleed for 1 damage a turn per rank, for 4 turns); T4 Exposed (Marked enemies take 10% more damage from you a rank), Whirling Blades (Fan of Knives costs 1 less mana a rank); T5 Deep Cuts (Fan of Knives hits 15% harder a rank), Swift Death (Killing Spree lasts 2 turns longer a rank); T6 Nimble (+2% dodge chance a rank), Exploit (Every hit on an enemy that isn't paying attention to you does 20% more a rank).
- **Milestones:** T2 Quick Hands (Backstab costs 1 less mana). T3 Bloodletting (An enemy that dies while Bleeding counts for Cutthroat wherever it is). T4 Ambush (Shadowstep dazes the enemy you step behind for 1 turn). T5 Open Season (Mark for Death costs no mana and comes back 4 turns sooner). T6 Ghost Step (Shadowstep doesn't take a turn).
- **Capstone: Assassin.** Cutthroat gives double mana, and your first hit after a Shadowstep is always a critical hit.

**Unlock (an elite pack).** Wren turns up in Millbrook once Thornwick
Grove is cleared. Taking her dare costs you 20 gold. While it's active,
she and her crew (an elite Cutpurse with two powers and three
Cutpurses) are always on floor 3 or 4 of the Underways. Beat her, then
find her in town: she teaches you the Rogue and pays you back 60.

**Changed from the draft.** Shadowstep puts you behind the enemy and
it loses track of you, so the Backstab after it doubles. Fan of Knives
reaches 2 tiles. Killing Spree makes every kill count for Cutthroat
instead of adding mana. Magpie became Wren, since Magpie is already an
Adventurer talent. Cutthroat's daze (Falter) was added after the first
bot tests, which had the Rogue dying in trades it couldn't win.

### Paladin: healer and sustain (the Ashen Bastion)

Healing that doesn't go to waste. The Priest keeps you topped up; the
Paladin turns topping up into a shield, and the shield into damage. For
builds that stand in the fight.

- **Passive.** Healing past your full Health becomes Guard, up to a quarter of your max Health.
- **Holy Strike** (L1, 3 mana). Hit an adjacent enemy for 120% weapon damage, and heal half the damage you do.
- **Lay on Hands** (L3, 6 mana, 15-turn cooldown). Heal 40% of your max Health, plus your spell damage.
- **Aura of Devotion** (L5, 5 mana, 20-turn cooldown). For 15 turns, every hit you land or take heals you 2 Health.
- **Shield Slam** (L8, 4 mana, 6-turn cooldown). Spend 50% of your Guard to hit an adjacent enemy for 100% weapon damage plus the Guard you spent. It's stunned for 1 turn.
- **Holy Wrath** (L12, 7 mana, 10-turn cooldown). Holy light hits every enemy you can see within 2 tiles, and heals you 2 for each one.
- **Quest ability: Divine Shield** (6 mana, 40-turn cooldown). For 3 turns, nothing can hurt you. From the trial "The Unbroken Oath": Clear Frostfang Pass as a Paladin, and be holding Guard when the White Stag falls.
- **Ranked talents (3 ranks each):** T1 Fortitude (+5 max Health a rank), Righteous (Holy Strike hits 15% harder a rank); T2 Deep Well (Overflow holds 10% more of your max Health as Guard a rank), Mercy (Lay on Hands comes back 2 turns sooner a rank); T3 Devotion (Aura of Devotion heals 1 more a rank), Steadfast (Aura of Devotion lasts 3 turns longer a rank); T4 Heavy Shield (Shield Slam hits 20% harder a rank), Gleaming Shield (+10% Guard from everything a rank); T5 Wrathful (Holy Wrath heals 1 more for each enemy it hits, a rank), Sacred (+1 spell damage a rank); T6 Unyielding (+1 armor a rank), Ever Devoted (Aura of Devotion comes back 3 turns sooner a rank).
- **Milestones:** T2 Watchful (Start each floor with Guard equal to 10% of your max Health). T3 Retribution (While Aura of Devotion is up, anything that hits you up close takes 3 damage, plus your spell damage). T4 Zealot (Holy Strike costs no mana). T5 Beacon (Lay on Hands also gives you back a quarter of your max mana). T6 Hallowed (Holy Wrath dazes whatever it hits for 1 turn).
- **Capstone: Unbreakable.** Overflow can hold as much Guard as your max Health, and while you hold any Guard you heal 1 Health a turn.

**Unlock (a full clear).** Brother Aldric, who was chaplain to
Commander Venn, comes to Millbrook once Cinderdeep is cleared. Venn is
the Ashen Marshal now. Put him to rest and go back to Aldric.

**Changed from the draft.** Aldric gives the quest instead of the
Guard Captain, and there's no oath-stone to kneel at. Judgment became
Holy Wrath. Guard from Overflow adds to the Guard you have, up to the
cap.

### Necromancer: specialist, summoner (Sallow Fen)

The dead fight for you. Many allies, short-lived, fuelled by the
bodies on the floor.

- **Passive.** Enemies that die within 4 tiles of you leave a corpse for 15 turns, for your abilities to raise or blow up.
- **Raise Dead** (L1, 4 mana). Raise a Skeleton from a corpse up to 5 tiles away. It fights beside you for 20 turns, or until it dies. You can have 2 at once; raising another lets the oldest go.
- **Bone Spear** (L3, 3 mana). A spear of bone that goes through every enemy in a line, up to 5 tiles.
- **Corpse Explosion** (L5, 4 mana, 4-turn cooldown). Blow up a corpse up to 6 tiles away, whichever has the most enemies around it. Every enemy in the 3x3 blast gets hit, and your summons are safe.
- **Bone Armor** (L8, 5 mana, 15-turn cooldown). Gain 4 Guard, plus 3 for each of your summons, plus your spell damage.
- **Army of the Dead** (L12, 10 mana, 30-turn cooldown). Every corpse you can see gets up as a Skeleton for 10 turns. They don't count toward Raise Dead's limit.
- **Quest ability: Bone Golem** (12 mana, 30-turn cooldown). A Bone Golem pulls itself together next to you for 40 turns, or until it dies. Enemies within 3 tiles of it go after it instead of you. From the trial "The Gathering": Clear the Deepvault as a Necromancer, with at least three of your summons standing when the Patron's Keeper falls.
- **Ranked talents (3 ranks each):** T1 Dark Pact (+1 spell damage a rank), Grave Dust (+3 max mana a rank); T2 Sturdy Bones (Your Skeletons have 30% more Health a rank), Restless (Your Skeletons last 5 turns longer a rank); T3 Sharp Bones (Your Skeletons hit 20% harder a rank), Splinter (Bone Spear does 1 more damage a rank); T4 Volatile (Corpse Explosion does 2 more damage a rank), Shallow Graves (Corpses last 5 turns longer a rank); T5 Bone Wall (Bone Armor gives 1 more Guard for each summon, a rank), Rabble (Army of the Dead lasts 3 turns longer a rank); T6 Deathly (+5% spell damage a rank), Unliving (+4 max Health and +2 max mana a rank).
- **Milestones:** T2 Grave Robber (You can have one more Skeleton from Raise Dead). T3 Final Gift (When one of your Skeletons falls apart, it bursts for 4 damage, plus your spell damage, on every enemy next to it). T4 Bone Archers (Your Skeletons shoot at enemies up to 4 tiles away when nothing's next to them). T5 Grim Harvest (Corpse Explosion heals you 2 for each enemy it hits). T6 Bone Prison (Bone Spear Roots everything it hits for 1 turn).
- **Capstone: Lord of the Dead.** Your summons add your spell damage to every hit, and Skeletons from Raise Dead stay until they die.

**Unlock (an elite pack).** Orrin Gale moves into the house at the edge
of Millbrook once the Bastion is cleared. While his quest is active,
Sedge the Lantern-keeper and her coven (an elite Bog Witch with two
powers and three witches) are on floor 4 or 5 of Sallow Fen. She drops
the Grave Lantern; bring it to Orrin.

**Changed from the draft.** Corpse Explosion picks the corpse with the
most enemies around it for you. The Bone Golem draws enemies off you
instead of eating corpses. Chain Reaction and Soul Siphon became Grim
Harvest and Bone Prison.

### Esotericist: the third engine (Galecrown Spire)

Mana from never doing the same thing twice. It rewards a full, varied
bar, from every class you've got in a slot.

- **Passive.** Fresh Mind gives you 2 mana for using an ability that isn't one of the last 2 you used (3 until 2026-12-22, when the bar had long since gone from 8 slots to 5). Abilities that cost nothing don't count.
- **Recollection** (L1, 2 mana). Hit an enemy up to 6 tiles away. It does 1 more damage for every turn since you last used it, up to 8 more.
- **Clean Slate** (L3, 1 mana, 10-turn cooldown). Forget the abilities you've used lately, so the next ones all count as fresh. Clean Slate itself gives no Fresh Mind mana.
- **Reprise** (L5, 4 mana, 8-turn cooldown). Your next ability costs no mana and doesn't go on cooldown.
- **Litany** (L8, 6 mana, 4-turn cooldown). Hit an enemy up to 6 tiles away once for each different ability among the last 3 you used.
- **Forgotten Rite** (L12, 10 mana, 12-turn cooldown). Hit every enemy you can see. It does 1 more damage for each different ability you've used on this floor, up to 10 more.
- **Quest ability: Perfect Recall** (6 mana, 30-turn cooldown). For 6 turns, every ability you use counts as fresh. From the trial "Empty Vessel": Clear the Deepvault as an Esotericist, without drinking a Mana Potion.
- **Ranked talents (3 ranks each):** T1 Studious (+3 max mana a rank), Obscure Lore (+1 spell damage a rank); T2 Insight (Fresh Mind gives 1 more mana a rank), Long Recall (Recollection can build up 2 more damage a rank); T3 Palimpsest (Clean Slate comes back 2 turns sooner a rank), Refrain (Reprise comes back 1 turn sooner a rank); T4 Chorus (Litany's hits do 1 more damage a rank), Mnemonic Ward (Every fresh ability also gives you 1 Guard a rank); T5 Ritualist (Forgotten Rite can build up 3 more damage a rank), Eidetic (+5% spell damage a rank); T6 Deep Mind (+4 max mana a rank), Novelty (Fresh abilities do 5% more damage a rank).
- **Milestones:** T2 Flow (A fresh ability with a cooldown comes back 1 turn sooner). T3 Encore (Reprise covers your next two abilities, not just one). T4 Antiphon (Litany hits one more time). T5 Tabula Rasa (Clean Slate also brings every recharging ability 3 turns closer). T6 Short Memory (Only the last ability you used counts as recent, not the last 2).
- **Capstone: The Unrepeated.** Fresh Mind gives double mana, and fresh abilities do 20% more damage.

**Unlock (a full clear, with a catch).** Ilse, the Wandering Scholar's
old teacher, comes to Millbrook once Sallow Fen is cleared. Clear
Galecrown Spire without using the same ability twice in a row, then go
to see her.

**Changed from the draft.** Echo became Reprise (your next ability is
free and skips its cooldown), and Litany is new. The bar crosses out
the cost of anything you've used lately, so you can see what gives mana
right now.

### Ranger: damage at range (Frostfang Pass)

A damage class for the late game, built on shots. The Mage hits hardest
from far away; the Ranger is steadier and has tools for keeping its
distance.

- **Passive.** Your hits do 15% more damage to enemies 3 or more tiles away.
- **Aimed Shot** (L1, 2 mana). Shoot an enemy up to 6 tiles away for 180% weapon damage. Armor and plate don't help them. (It was 3 mana and 150% until 2026-12-22.)
- **Snare Trap** (L3, 3 mana, 3-turn cooldown). Set a trap on your tile. The first enemy to step on it takes 100% weapon damage and is Rooted for 3 turns. You can have 3 out at once.
- **Volley** (L5, 5 mana, 6-turn cooldown). Arrows come down on an enemy up to 6 tiles away and everything in the 3x3 area around it, for 80% weapon damage each.
- **Disengage** (L8, 3 mana, 10-turn cooldown). Jump up to 3 tiles away from the nearest enemy. Anything that was next to you is dazed for 1 turn.
- **Piercing Shot** (L12, 6 mana, 6-turn cooldown). An arrow that goes through every enemy in a line, up to 7 tiles, for 130% weapon damage each.
- **Quest ability: Call the Hounds** (6 mana, 30-turn cooldown). Brenna's three hounds come running and fight beside you for 15 turns, or until they die. From the trial "The Long Shot": Clear the Deepvault as a Ranger, and be at least 3 tiles from the Patron's Keeper when it falls.
- **Ranked talents (3 ranks each):** T1 Eagle Eye (Aimed Shot reaches 1 tile farther a rank), Steady Hand (+2% crit chance a rank); T2 Strong Snares (Snare Trap holds 1 turn longer a rank), Trapper (You can have 1 more trap out a rank); T3 Long Shot (Your hits do 5% more damage to enemies 3 or more tiles away, a rank), Barbed Arrows (Volley hits 10% harder a rank); T4 Deadly Aim (Aimed Shot hits 15% harder a rank), Fleet (Disengage comes back 2 turns sooner a rank); T5 Bodkin Points (Piercing Shot hits 15% harder a rank), Predator (+2% dodge chance a rank); T6 Keen Edge (+2 weapon damage a rank), Fieldcraft (+4 max Health a rank).
- **Milestones:** T2 Hair Trigger (Snare Trap costs no mana and comes back 2 turns sooner). T3 Pin Down (Aimed Shot Roots what it hits for 1 turn). T4 Rain of Arrows (Volley covers a 5x5 area). T5 Blast Trap (Snare Trap also hits everything next to the enemy that sets it off). T6 Wind Runner (Disengage jumps 2 tiles farther and costs no mana).
- **Capstone: Deadeye.** Every third hit you land on an enemy 3 or more tiles away is a critical hit.

**Unlock (an elite pack).** Brenna, the Lost Trapper's sister, comes
to Millbrook once Galecrown Spire is cleared. Palefang, an elite Frost
Wolf, runs with the Pale Pack on floors 4 to 6 of Frostfang Pass. Kill
Palefang and go back to her.

**Changed from the draft.** Snare Trap goes on your own tile, and you
step off it. Disengage jumps from the nearest enemy and dazes anything
that was next to you. Deadeye's every-third hit is a crit instead of
double damage.

## More class ideas (2026-12-09)

(Newer: [CLASS_IDEAS.md](CLASS_IDEAS.md) has thirteen more, Biscuit's ideas
among them, and says which of these to keep.)

Sixteen more classes that would fit the mold, four for each role. Each
starts from a class in another game and gets a hook of its own, built
from what this game already has: tiles, turns, mana, Guard, Burning,
Rooted, summons, corpses, traps. None of them are built.

Update (designer, 2026-12-10): every dungeon opens a class, and the rest
come from teachers in town. The Mimic goes to the Deepvault and the Warlock
to the Hollow Gate; the others are taught in town buildings, and the
Apothecary is built. Who teaches what, and what they want, is in
design/TOWN_AND_IDLE.md.

| Class | Role | Hook | Draws on |
|---|---|---|---|
| Monk | Engine | Mana for standing your ground | the D&D monk; martial artists in WoW and Diablo |
| Dancer | Engine | Mana for circling an enemy | Final Fantasy's dancers; D&D's swashbuckler |
| Alchemist | Engine | Mana from everything you pick up | the alchemists of Final Fantasy Tactics and Ragnarok Online |
| Mimic | Engine | Mana from enemy tricks, and copying them | Final Fantasy's Blue Mage; D&D's spellthief |
| Lancer | Damage | Reach, and a jump that lands on a target | Final Fantasy's Dragoon |
| Warlock | Damage | Doom: a big hit a few turns from now | D&D and WoW warlocks; the Doom spell from Final Fantasy |
| Blademaster | Damage | A hit that charges while you wait | Final Fantasy's Samurai; D&D's kensei |
| Stormcaller | Damage | Lightning that jumps, and totems | WoW's shaman; D&D's storm sorcerer |
| Apothecary | Healer | Potions that do more, and potions you make | Final Fantasy Tactics' Chemist |
| Oracle | Healer | Stops damage before it lands | D&D's divination wizard and its Portent |
| Spiritbinder | Healer | Shares your pain with enemies and summons | WoW's Spirit Link; D&D's Warding Bond |
| Hemomancer | Healer | The dying heal you | blood mages in Dragon Age and Diablo |
| Chronomancer | Utility | Haste, slow, and a rewind | Final Fantasy's Time Mage |
| Geomancer | Utility | Walls where you want them | Final Fantasy's Geomancer; D&D's earth spells |
| Bard | Utility | Songs that play while you fight | the D&D bard; Final Fantasy's bards |
| Beastmaster | Utility | Tame a monster as a pet | WoW's hunter pets; Final Fantasy's Beastmaster |

Older ideas folded in: the Spellthief and the Scrapper from the third
engine list became the Mimic and the Alchemist. The Debtor's idea is
already the Warrior's Blood Price talent, so the Hemomancer heals from
kills instead.

### Engines

**Monk.** The Warrior makes mana by being hit. The Monk makes it by not
moving.
- **Passive: Centered.** Each turn you don't move while an enemy is next
  to you gives 2 mana. Taking a step starts it over.
- **Palm Strike.** Knock an enemy 2 tiles back. If it hits a wall, it's
  dazed for a turn.
- **Flurry.** Three weapon hits at 50% on one enemy, each able to crit.
- **Iron Skin.** For 6 turns, gain 2 Guard each turn you don't move.
- **Still Water.** The next hit against you up close goes back to the
  one who swung it.
- **Pairs with** casters who stand still anyway: the Mage, the
  Esotericist.
- **Needs** knockback (pushing along a line, stopping at walls) and a
  count of turns without moving.

**Dancer.** The opposite of the Monk: mana for moving around a fight.
- **Passive: Footwork.** A step from one tile next to an enemy to
  another tile next to the same enemy gives 2 mana. Circle it.
- **Feint.** Step to any free tile around an enemy next to you. It
  loses track of you, so a Backstab does double.
- **Tango.** Swap places with an enemy next to you.
- **Tempo.** For 5 turns, every step you take next to an enemy also hits
  it for 50% weapon damage.
- **Whirl.** Hit every enemy next to you, then take a free step.
- **Pairs with** the Rogue (Feint sets up Backstab) and the Paladin
  (Aura of Devotion heals on every hit).
- **Needs** swapping places. The rest is Shadowstep and Blink.

**Alchemist.** Mana from loot. Every gold pile, potion and piece of gear
you pick up feeds it, so it wants to open every room.
- **Passive: Transmute.** Picking up anything gives 3 mana.
- **Break Down.** Turn a piece of gear in your bag into mana on the
  spot: 5 for common, up to 25 for legendary.
- **Acid Flask.** A 3x3 splash up to 5 tiles away that does spell
  damage and takes 2 armor off what it hits.
- **Quicksilver.** Your next potion doesn't take a turn.
- **Gold to Lead.** Spend 20 gold for 10 mana. A gold sink in a pinch.
- **Pairs with** the Adventurer's loot talents (Magpie, Treasure
  Sense), and full clears.
- **Needs** breaking gear down during a run. Pickups and splash shapes
  are already there.

**Mimic.** Mana from what enemies do, and the trick of doing it back.
- **Passive: Study.** Gain 2 mana whenever an enemy you can see shoots,
  summons, or uses an elite power.
- **Mimicry.** Use the last enemy trick that hit you, at your own
  power: an archer's shot, a shaman's summon, an elite's Frost Nova.
- **Absorb.** For 4 turns, shots at you give mana instead of damage.
- **Reflect.** The next shot at you goes back to whoever fired it.
- **Pairs with** the Warrior (both like being attacked), and dungeons
  full of archers and casters: the Underways, the Spire.
- **Needs** a hook on monster actions, and monster tricks turned into
  abilities you can use. The tricks themselves exist.

### Damage

**Lancer.** Reach, and the jump.
- **Passive: Reach.** With a spear, your attacks hit an enemy 2 tiles
  away in a straight line.
- **Jump.** Leave the floor for 2 turns, where nothing can hit you, then
  land on an enemy up to 5 tiles away for 250% weapon damage.
- **Skewer.** Hit both tiles in a line at once.
- **Set Spear.** For 5 turns, anything that steps next to you takes a
  weapon hit first.
- **Pairs with** the Paladin (Jump covers the turns Divine Shield
  can't), and the Ranger (both like distance).
- **Needs** spears as a weapon type, a turn off the map (Divine Shield
  has most of it), and a delayed landing.

**Warlock.** Damage on a timer. Doom marks an enemy for a big hit a few
turns away, so the Warlock plans ahead.
- **Passive: Pact.** Your curses do 20% more.
- **Doom.** In 4 turns, the target takes 300% spell damage. If it dies
  first, Doom moves to the nearest enemy.
- **Hex of Pain.** The target takes 3 a turn for 6 turns. Like Burning,
  but it doesn't spread.
- **Bewitch.** For 3 turns, the target attacks its nearest friend
  instead of you.
- **Drain Soul.** A beam that heals you each turn you hold it.
- **Pairs with** the Monk and the Blademaster (they wait anyway), and
  the Necromancer (a Doom kill leaves a corpse where you want one).
- **Needs** effects on a timer and monsters attacking monsters. The
  ally system has most of the second.

**Blademaster.** A hit that charges while you wait.
- **Passive: Sheathed.** Each turn you wait adds 50% to your next hit up
  close, up to 3 times. Moving keeps the charge; attacking spends it.
- **Draw Cut.** Hit every enemy in a 3-tile line with your charged hit.
- **Parry.** The next hit against you up close misses, and whoever
  swung is dazed.
- **Flowing Step.** Move 2 tiles in one turn without losing your charge.
- **Pairs with** the Monk (both stand still), and the Paladin (Guard
  keeps you up while you charge).
- **Needs** a charge counter. The Esotericist's memory has the pattern.

**Stormcaller.** Lightning that jumps. It held the Galecrown Spire's
slot before the Esotericist.
- **Passive: Static.** Lightning leaves Static on what it hits. The next
  hit on a Static enemy jumps to another one within 2 tiles.
- **Chain Lightning.** Hit a target, then up to 3 more, each within 2
  tiles of the last.
- **Storm Totem.** A totem that stays put for 10 turns and zaps the
  nearest enemy within 3 tiles each turn.
- **Thunderclap.** Everything next to you is pushed back a tile and
  dazed.
- **Pairs with** the Necromancer and the Druid (enemies bunch up around
  your summons), and the Mage.
- **Needs** chain targeting, and a summon that doesn't move.

### Healers

**Apothecary.** Healing from potions. The potion cap becomes its
toolbox.
- **Passive: Steady Hands.** Health Potions heal 50% more.
- **Field Brew.** Once a floor, make a Health Potion from what's lying
  around.
- **Salve.** Heal 3 a turn for 6 turns. You can put it on a summon
  instead.
- **Tonic.** For this floor, +5 max Health and +2 max mana.
- **Quick Draught.** Drinking a potion doesn't take a turn, once a
  floor.
- **Pairs with** builds without an engine that live on potions, like
  the Pyromancer's. Gold turns into healing.
- **Needs** almost nothing new.

**Oracle.** The healer that never heals. It changes what's about to
happen instead.
- **Passive: Foresight.** The first hit against you on each floor
  misses.
- **Premonition.** The next 2 hits against you do half damage.
- **Fate's Turn.** The next hit meant for you lands on another enemy
  next to you.
- **Omen.** See every enemy on the floor, and the stairs, for 10 turns.
- **Pairs with** anything fragile: the Rogue, the Mage.
- **Needs** a way to catch a hit before it lands. Divine Shield's hook
  has most of it.

**Spiritbinder.** Healing by sharing the pain out.
- **Passive: Spirit Link.** When you're hit, half the damage goes to
  your summons instead, split between them.
- **Soul Tether.** Tie an enemy to you for 5 turns. Half the damage you
  take goes to it.
- **Mending Totem.** A totem that stays put and heals you and your
  summons 2 a turn within 2 tiles.
- **Spirit Walk.** Swap places with one of your summons.
- **Pairs with** the Necromancer and the Druid, who have summons to
  share with.
- **Needs** a damage redirect, and the Stormcaller's totems.

**Hemomancer.** The dying heal you. A healer that wants to be where the
killing is.
- **Passive: Sanguine.** When an enemy dies within 2 tiles of you, heal
  5% of your max Health.
- **Transfuse.** A beam that takes 3 Health a turn from an enemy and
  gives it to you, while you hold it.
- **Blood Boil.** Every Bleeding enemy within 2 tiles takes all its
  bleed at once.
- **Blood Rite.** Turn 10 Health into 10 mana.
- **Pairs with** the Rogue (bleeds and kills up close), and the Warrior
  (Blood Price likes a Health bar that refills).
- **Needs** little. Bleeding is in now.

### Utility

**Chronomancer.** Time. Haste and slow, and a rewind, which nobody
else has.
- **Passive: Borrowed Time.** Your cooldowns are 10% shorter.
- **Haste.** For 3 turns, you act twice for each enemy turn.
- **Slow.** For 4 turns, enemies within 2 tiles act every other turn.
- **Rewind.** Go back to where you were 3 turns ago, with the Health
  and mana you had then. Once a floor.
- **Stop.** Freeze an enemy for 3 turns. Nothing can hurt it meanwhile.
- **Pairs with** anything. A splash class for Rewind alone.
- **Needs** a record of your last few turns, and extra turns for you.

**Geomancer.** Shapes the floor.
- **Passive: Tremor Sense.** See enemies through walls within 6 tiles.
- **Stone Wall.** Raise a wall on 3 tiles in a line, for 8 turns.
  Corridors become yours.
- **Quicksand.** A 3x3 patch for 10 turns. Anything that walks in is
  Rooted.
- **Quake.** Everything within 2 tiles is dazed, and takes more the
  closer it stands to a wall.
- **Pairs with** ranged builds that want enemies kept out: the Ranger,
  the Mage.
- **Needs** walls that come and go, with sight and pathing keeping up.

**Bard.** Songs that keep playing while you fight, one at a time.
- **Passive: Inspiring.** Your summons hit 15% harder.
- **Song of Valor.** While it plays, you and your summons hit 10%
  harder. Starting another song ends it.
- **Lullaby.** Enemies within 2 tiles fall asleep for 3 turns. Asleep
  counts as not paying attention, so Backstab does double.
- **Ballad of Rest.** While it plays, heal 1 a turn.
- **Discord.** An enemy attacks its nearest friend for 2 turns.
- **Pairs with** the Rogue (Lullaby feeds Backstab), and summoners.
- **Needs** a song slot that keeps going (like the Aura), and putting
  monsters back to sleep. Asleep monsters already exist.

**Beastmaster.** Tame a monster and keep it.
- **Tame.** An enemy under 25% Health that isn't a boss or an elite
  becomes your pet for the floor. One pet at a time.
- **Command.** Your pet attacks the enemy you point at, for double on
  that hit.
- **Mend Pet.** Heal your pet half its Health.
- **Pack Leader** (an idea for a milestone). You can tame elites, and
  they keep one of their powers.
- **Pairs with** the Rogue (a pet to hide behind), the Necromancer and
  the Druid (a whole crowd of summons).
- **Needs** turning a monster into an ally. Summons already use monster
  stats.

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

**The Druid's kit.** Since 2026-12-23 it's a summoner: Summon Crow, Entangle,
Call Wolf, Thornskin and Grove Guardian, with a passive that heals you a
little every turn (DESIGNER_NOTES, "The Druid's a summoner"). What follows is
the first version, kept for the reasoning.

**The first kit (built 2026-12-09; this is the draft it was built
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

**Unlock: the Rogue** (an elite pack, built 2026-12-09).
1. Once Thornwick Grove is cleared, a pickpocket called Wren turns up in
   Millbrook. Taking her dare costs you 20 gold.
2. While the quest is active, she and her crew are always on floor 3 or
   4: an elite Cutpurse with two powers and three Cutpurses.
3. Beat Wren, then find her in town. She pays you back 60 and teaches
   you the Rogue: the second engine, with mana from kills up close.
   (Magpie became Wren, since Magpie is an Adventurer talent.)

**Uniques**
- **Fence's Ledger** (offhand, from the Fence, 30%): +gold found, and
  the first Cutpurse that robs you each run drops twice what it took.
- **Leechfang Dagger** (dagger, from Bog Leech elites, 10%): your hits
  drain 1 mana from enemies to you.

**Jobs.** Hunts: Cutpurses (8-12), Sewer Rats (16-24). Clear: Shut the
Market.

**Built so far:** map (rooms, no water), monsters, boss, jobs and
elites, with plain stats, and Wren's quest. Not built: water,
stealing, the rat swarm bonus, reloading, hiding in water, smoke.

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

**Unlock: the Paladin** (healer/sustain; healing turns into Guard;
built 2026-12-09).
1. Once Cinderdeep is cleared, Brother Aldric comes to Millbrook. He was
   chaplain to Commander Venn, who's the Ashen Marshal now.
2. Kill the Marshal.
3. Back in town, Aldric teaches you the Paladin. (Built with Aldric
   instead of the Guard Captain, and without the oath-stone.)

**Uniques**
- **Venn's Oath** (offhand shield, 30%): +armor, and 25% of the healing
  you get past full becomes Guard (a taste of the Paladin).
- **Banner of the Watch** (amulet, from Banner Bearer elites, 10%):
  +10% damage while an enemy is within 3 tiles.

**Jobs.** Hunts: Fallen Knights (6-10), War Hounds (12-18). Clear: Hold
the Wall.

**Its trick (built 2026-12-22):** plate armor: knights and the Marshal lose most of a weapon's damage, and spells and fire go through (`plate`). The dungeon list says so.

**Built so far:** map (rooms in ash grey), monsters, boss, jobs and
elites, and Aldric's quest. Not built: facing and shields, gatehouses,
banners, the hounds' speed, the honor guard's protection.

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
   Sedge the Lantern-keeper and her coven. Kill her; she drops the
   Lantern. (Built 2026-12-09.)
3. Bring it to Orrin. He teaches you the Necromancer, whose dead come
   back as your allies.

**Uniques**
- **Grave Lantern** (offhand, quest drop, then from the Mire Mother,
  30%): fire and holy damage +10%.
- **Mudwalkers** (boots, from Marsh Lurker elites, 10%): shallow water
  costs you no extra turn.

**Jobs.** Hunts: Drowned (8-12), Crows (15-20). Clear: Drain the Fen.

**Its trick (built 2026-12-22):** curses: a hit that reaches your Health cuts healing for a few turns (`curse`). The dungeon list says so.

**Built so far:** map (forest, no water yet), monsters, boss, jobs and
elites, Orrin and his quest, and corpses (the Necromancer's). Not
built: monsters getting back up, the curse, hiding in water, the raise
phases.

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
3. Ilse teaches you the Esotericist. As built (2026-12-09), she comes to
   Millbrook once Sallow Fen is cleared and gives the quest there, and
   you go back to her in town. The kit is under "Class kits".

**Uniques**
- **Quill's Spectacles** (helm, from the Storm Warden, 30%): +spell
  damage, and the first ability you use on each floor costs no mana.
- **Lodestone** (ring, from Storm Elemental elites, 10%): lightning
  strikes on marked tiles miss you.

**Jobs.** Hunts: Storm Elementals (8-12), Gargoyles (6-10). Clear:
Climb Again.

**Its trick (built 2026-12-22):** casters that blink away when you're next to them (`blinks`). The dungeon list says so.

**Built so far:** map (rooms, going down), monsters, boss, jobs and
elites, and Ilse's trial. Not built: climbing, marked tiles, wind,
statues, the Initiate's pattern, chain lightning.

**The Esotericist (designer, 2026-12-09): the third engine.** Its mana
comes from variety. Built 2026-12-09; the kit as it stands is under
"Class kits". From the first draft, Echo became Reprise and Litany is
new. The Stormcaller is out of this slot, and is back as an idea under
"More class ideas".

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
   Wolf pack, Palefang and its pack. (Built 2026-12-09.)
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

**Its trick (built 2026-12-22):** wolves in packs of seven. The dungeon list says so.

**Built so far:** map (ice caves), monsters, boss, jobs and elites. Not
built: ice, flying over walls, the trolls' regeneration, slowing, hit
and run. Brenna, her quest and the hounds are in.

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

**Its trick (built 2026-12-22):** fewer, much bigger monsters that heal (`few`), and no plate or curses on the Bastion and Fen floors. The dungeon list says so.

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

**Its trick (built 2026-12-22):** some of each, by floor: swarms, plate, blinking seers, cursing wraiths. The dungeon list says so.

**Built so far:** map (hollow rooms), monsters, the Patron (one phase),
jobs and elites. Not built: hollow tiles, splitting, walking through
walls, swapping places, the second phase, the reveal, the town
afterwards.

## No ending: the arena and the endless delve

The designer, 2026-12-09: no set ending, the game should be playable
indefinitely. The story's last dungeon is a high point, and after it:
- **A battle arena.** Built 2026-12-23 as the Showground: see ARENA.md.
- **An infinitely scaling delve.** Built 2026-12-23, down the old well:
  see DELVE.md. Your deepest floor with each set of classes is the score.
- Past the level cap it's gear alone that keeps growing: the Delve's floors
  go over 100, and so does what drops on them.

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
  quest (Rogue, Necromancer, Ranger unlocks). Built 2026-12-09.
- Water tiles, stealing, hiding monsters (Underways).
- Burning on the player, timed floor hazards, immunities (Cinderdeep).
- Facing and shields, monster auras, rooms that lock until clear
  (Bastion).
- Corpses (built for the Necromancer), monsters that come back, healing
  reduction (Fen).
- Telegraphed tiles, pushing, sleeping statues; a tower that goes up
  (Spire).
- Ice sliding, flying over walls, hit-and-run (Frostfang).
- Leaving partway and starting from there next time (Deepvault).
- Two-phase bosses, the town changing after the Gate (Hollow Gate).

## Open, for the designer

- The Patron as the main thread, or something else entirely.
- Where the sixteen new class ideas would unlock from, with every
  dungeon's class taken.
- Floors per dungeon: 6 rising to 10 is a guess. Longer dungeons with a
  way out partway are the other option for the middle of the game too.
- Whether the arena takes a class.
- Growth past level 40, and what the endless delve pays.
