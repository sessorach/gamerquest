# Ideas backlog

Loose ideas, not commitments. Move an idea out once it's drafted into real
data or DESIGNER_NOTES; log ones we turn down under "Reviewed and
declined" with a line on why.

- A Warrior talent that gives back mana when you take damage.
- Pyromancer talent "Kindling": a Burning enemy that dies gives 2 mana.
- Dungeons themed around a class unlock (druid grove, burning mine with a
  Pyromancer shrine).
- Rogue passive or talent that improves dual wielding (a bigger offhand
  share, or offhand crits).
- Two-handed weapons: big damage, no offhand item.
- Themed bonus bundles on gear, for flavor without attributes: "of the
  Bear" (Health + armor), "of the Sage" (mana + spell damage). The item
  still lists each stat.
- Inactive or new classes earn bonus XP until they reach your average.
- Generic Adventurer abilities bought with gold; per-class purchases as gold sinks.
  Mid-game gold drafts are in GOLD_PURCHASES.md.
- Tech tidy-up, not needed yet: split each save slot in two. One part for
  what changes in town (character, stash, talents, quests), written when
  it changes; one for what changes in a run (positions, health, what's
  seen), written every turn, with the floor's layout written once per
  floor. Today every turn rewrites the whole save: about 13 KB and 0.12 ms
  with 40 stash items (measured 2026-12-07), so it's tidiness for now.
  Worth doing when saves get big, e.g. hundreds of stash items, bigger
  maps, or slow phones. The thing to get right: both parts must always
  agree (write the run part last, and treat a run part that doesn't match
  its slot as unreadable).
- An "engine" class built around mana on kill (2026-12-08). Kills no
  longer give everyone 1 mana (tuning.manaPerKill is 0, kept as a knob), so
  mana on kill is free for a class passive or talents. Staves already have
  it, as the one gear source.
- Passive abilities that take a bar slot and are always on while slotted
  (designer, 2026-12-08). Catch Breath stays active for now because its
  spiky, kill-recharged form is more fun and can carry more mechanics.
- A quest ability for the Adventurer, on top of its six by level 10
  (designer, 2026-12-08).

## Reviewed and declined

- One deep Diablo-style dungeon with persistent floors and waypoints:
  went with several Mystery Dungeon-style dungeons and fresh floors per
  run instead (2026-12-06).
- Settings to consider: turn speed / animation speed; reduced motion as a game setting; whether Auto picks up items; confirm before the stairs; move the minimap and log folding from the save into settings.
- Elite powers to iron out with the designer: the first list is Mighty,
  Stoneskin, Elusive, Vampiric, Mana Burn, Regenerating, Thorns, Swift.
  Ideas not in yet: Fire Enchanted (Burning hits), Summoner, Teleporting,
  Aura (buffs its escort), Explodes on death.


## Talent idea queue

Talents taken out of the trees, to shuffle back in where they fit. Tier 7 is the capstone alone now (designer request), so the 3-rank talents that sat beside each capstone moved here.

- **Seasoned** (Adventurer, was tier 7, 3 ranks): +1 armor per rank. `per: {"armor": 1}`
- **Wayfarer** (Adventurer, was tier 7, 3 ranks): +4 max Health and +2 max mana per rank. `per: {"maxHp": 4, "maxMana": 2}`
- **Unbroken** (Warrior, was tier 7, 3 ranks): +1 armor and +5 max Health per rank. `per: {"armor": 1, "maxHp": 5}`
- **Warmonger** (Warrior, was tier 7, 3 ranks): +2% crit and +1 weapon damage per rank. `per: {"crit": 0.02, "damage": 1}`
- **Effortless** (Mage, was tier 7, 3 ranks): Arcane Blast costs 1 less mana per rank. `per: {"arcaneblast.mana": -1}`
- **Arcane Depths** (Mage, was tier 7, 3 ranks): +1 spell damage and +4 max mana per rank. `per: {"spellAll": 1, "maxMana": 4}`
- **Saint** (Priest, was tier 7, 3 ranks): Healing from any class's abilities is 6% stronger per rank. `per: {"healing": 0.06}`
- **Sanctuary** (Priest, was tier 7, 3 ranks): Guardian Spirit comes back 4 turns sooner per rank. `per: {"guardian.cooldown": -4}`
- **Pyromania** (Pyromancer, was tier 7, 3 ranks): Your hits do 5% more damage to Burning enemies per rank. `per: {"burningPct": 0.05}`
- **Ember Heart** (Pyromancer, was tier 7, 3 ranks): +5 max Health and +1 armor per rank. `per: {"maxHp": 5, "armor": 1}`

## Base building (designer, 2026-12-09)

Superseded by design/TOWN_AND_IDLE.md (2026-12-10), which makes it the main loop.

"Ways to improve the town screen." The loop the designer is after: building
up the town, adventuring in new dungeons, and idling dungeons you know you
can clear (Idle mode), with a death stopping the idle. Not designed yet.
Threads to pull on when it is:
- What the town gets: new buildings (a bank, a herbalist that brews potions,
  a kennel for the Druid's wolves), upgrades to existing ones (the smith's
  stock quality, the market's potion caps, the cottage's stash), and
  decoration.
- What it costs: gold, which needs a sink anyway, and maybe materials that
  only some dungeons drop, so idling a particular dungeon has a purpose.
- What idling feeds: a queue of idle runs on a cleared dungeon, each paying
  out materials and gold, stopping at the first death. Repeat runs aren't
  built; Idle mode stops at the end of one dungeon.
- Ties to the existing loop: town upgrades that change runs (a shrine that
  gives a blessing for the next run, a training dummy that grants class XP
  while you're away).

## Recycling queue: the ability quests (2026-12-24)

Each class's last ability comes from the Practical now (design/PRACTICAL.md), so these 23 are free to use for something else, like capstones, museum trophies or a harder set of jobs. The code that checks their conditions is still in the game.

- **The Scholar's Test** (Mage, for Starfall): Clear the Underways as a Mage, and finish off the Fence with a spell.
- **Iron Will** (Warrior, for Bloodlust): Clear Cinderdeep as a Warrior, without drinking a potion.
- **Trial by Fire** (Pyromancer, for Firestorm): Clear the Ashen Bastion as a Pyromancer, and make sure the Ashen Marshal is Burning when it falls, or that a fire spell lands the killing blow.
- **The Vigil** (Priest, for Consecrate): Clear Thornwick Grove as a Priest, without ever dropping below half Health.
- **Roots and Teeth** (Druid, for Grove Guardian): Clear Sallow Fen as a Druid, with the Mire Mother Rooted when she falls.
- **Up Close** (Rogue, for Execute): Clear Galecrown Spire as a Rogue, and be standing next to the Storm Warden when it falls.
- **The Unbroken Oath** (Paladin, for Divine Shield): Clear Frostfang Pass as a Paladin, and be holding Guard when the White Stag falls.
- **The Gathering** (Necromancer, for Bone Golem): Clear the Deepvault as a Necromancer, with at least three of your summons standing when the Patron's Keeper falls.
- **Empty Vessel** (Esotericist, for Perfect Recall): Clear the Deepvault as an Esotericist, without drinking a Mana Potion.
- **The Long Shot** (Ranger, for Call the Hounds): Clear the Deepvault as a Ranger, and be at least 3 tiles from the Patron's Keeper when it falls.
- **On the Wagon** (Publican, for Lock-in): Clear Galecrown Spire as a Publican, without drinking a potion.
- **Filling in the Blanks** (Cartographer, for X Marks the Spot): Clear Frostfang Pass as a Cartographer, and see at least nine tenths of every floor on the way down.
- **Public Nuisance** (Goose Herder, for The Rest of Them): Clear the Deepvault as a Goose Herder, with your goose wasting at least 200 of their turns.
- **The One That Didn't Get Away** (Angler, for The Big One): Clear Galecrown Spire as an Angler, dragging in at least 60 enemies on the way.
- **Beginner's Luck** (Gambler, for Hot Streak): Clear the Deepvault as a Gambler, using at least 60 abilities on the house on the way.
- **Trick Shots** (Hexbow, for Twin String): Clear the Deepvault as a Hexbow, with at least 80 hits from arrows that jumped.
- **A Good Solid Wall** (Mason, for Keystone): Clear the Sallow Fen as a Mason, with your Guard taking at least 150 hits on the way.
- **Outstanding in Their Field** (Fieldhand, for Bumper Crop): Clear Frostfang Pass as a Fieldhand, with at least 150 attacks wasted on your scarecrows.
- **A Going Concern** (Paymaster, for The Whole Company): Clear the Deepvault as a Paymaster, having spent at least 600 coins on the way.
- **Mind the Bees** (Beekeeper, for Kick the Hive): Clear Stormspire as a Beekeeper, with at least 300 stings on the way.
- **A Set List** (Bard, for Grand Finale): Clear the Deepvault as a Bard, having started at least 80 songs on the way.
- **New Friends** (Beastmaster, for Alpha): Clear Frostfang Pass as a Beastmaster, and tame at least 3 things on the way.
- **On the Hour** (Clockmaker, for Midnight): Clear Frostfang Pass as a Clockmaker, with at least 120 turns to yourself on the way.

## Recycling queue: abilities and talents cut in the 5-slot trim (2026-12-11)

The bar went to 5 slots, so each class kept 4 abilities plus its quest ability. These were cut for overlapping another ability. Their numbers are here so they can come back as talents, quest abilities, item powers or a new class.

### Abilities

- **Wild Swing** (adventurer, was level 30): Hit every enemy next to you for {pct}% weapon damage.
  `{"id": "swing", "name": "Wild Swing", "level": 30, "mana": 3, "cooldown": 2, "shape": "around", "power": 0.5, "desc": "Hit every enemy next to you for {pct}% weapon damage."}`
- **Scramble** (adventurer, was level 45): Move up to {range} tiles in a straight line, past anything in the way.
  `{"id": "scramble", "name": "Scramble", "level": 45, "mana": 3, "cooldown": 8, "shape": "blink", "range": 2, "desc": "Move up to {range} tiles in a straight line, past anything in the way."}`
- **Brace** (warrior, was level 20): For {brace.turns} turns, take half damage from every hit, and get 1 mana back each time something lands one.
  `{"id": "brace", "name": "Brace", "level": 20, "mana": 4, "cooldown": 10, "shape": "self", "brace": {"mult": 0.5, "turns": 3, "mana": 1}, "desc": "For {brace.turns} turns, take half damage from every hit, and get 1 mana back each time something lands one."}`
- **Arcane Lance** (mage, was level 35): A beam that goes through every enemy in a line, up to {range} tiles.
  `{"id": "lance", "name": "Arcane Lance", "level": 35, "mana": 10, "cooldown": 3, "shape": "pierce", "range": 6, "damage": [6, 9], "desc": "A beam that goes through every enemy in a line, up to {range} tiles."}`
- **Immolate** (pyromancer, was level 20): Set an enemy up to {range} tiles away on fire without hitting it. It Burns for {burn.dmg} a turn for {burn.turns} turns.
  `{"id": "immolate", "anim": "fire", "name": "Immolate", "level": 20, "mana": 4, "cooldown": 0, "shape": "line", "range": 6, "burn": {"dmg": 3, "turns": 6}, "desc": "Set an enemy up to {range} tiles away on fire without hitting it. It Burns for {burn.dmg} a turn for {burn.turns} turns."}`
- **Renew** (priest, was level 20): Heal {regen.amount} Health a turn for {regen.turns} turns. Your spell damage adds to the total, spread over those turns.
  `{"id": "renew", "name": "Renew", "level": 20, "mana": 6, "cooldown": 6, "shape": "self", "regen": {"amount": 2, "turns": 6}, "desc": "Heal {regen.amount} Health a turn for {regen.turns} turns. Your spell damage adds to the total, spread over those turns."}`
- **Wild Growth** (druid, was level 50): Root every enemy within {radius} tiles of you for {root} turns.
  `{"id": "wildgrowth", "anim": "vine", "name": "Wild Growth", "level": 50, "mana": 7, "cooldown": 10, "shape": "nova", "radius": 2, "root": 2, "desc": "Root every enemy within {radius} tiles of you for {root} turns."}`
- **Overgrowth** (druid, was level 40, cut 2026-12-23 for Summon Crow): brush over the open ground around you that nobody can see through, and you heal for as long as you're standing in it. The code for it is in the history just before the crow (`overgrow` in js/game.js).
  `{"id": "overgrowth", "name": "Overgrowth", "level": 40, "mana": 6, "cooldown": 15, "shape": "self", "radius": 2, "growth": {"turns": 10, "heal": 2}, "desc": "Brush grows over the open ground around you, {size}x{size}, for {growth.turns} turns. Nobody can see through it, archers included, but anyone can walk through. You heal {growth.heal} Health for each turn you're standing in it. Your spell power adds to the total, spread over those turns."}`
- **Fan of Knives** (rogue, was level 35): Throw knives at every enemy you can see within {radius} tiles, for {pct}% weapon damage each.
  `{"id": "fan", "anim": "knife", "name": "Fan of Knives", "level": 35, "mana": 5, "cooldown": 4, "shape": "nova", "radius": 2, "power": 0.8, "desc": "Throw knives at every enemy you can see within {radius} tiles, for {pct}% weapon damage each."}`
- **Aura of Devotion** (paladin, was level 20): For {aura.turns} turns, every hit you land or take heals you {aura.heal} Health.
  `{"id": "aura", "name": "Aura of Devotion", "level": 20, "mana": 5, "cooldown": 20, "shape": "self", "aura": {"turns": 15, "heal": 2}, "desc": "For {aura.turns} turns, every hit you land or take heals you {aura.heal} Health."}`
- **Bone Armor** (necromancer, was level 35): Gain {ward} Guard, plus {wardPer} for each of your summons, plus your spell damage.
  `{"id": "bonearmor", "name": "Bone Armor", "level": 35, "mana": 5, "cooldown": 15, "shape": "self", "ward": 4, "wardPer": 3, "desc": "Gain {ward} Guard, plus {wardPer} for each of your summons, plus your spell damage."}`
- **Clean Slate** (esotericist, was level 10): Forget the abilities you've used lately, so the next ones all count as fresh. Clean Slate itself gives no Fresh Mind mana.
  `{"id": "cleanslate", "name": "Clean Slate", "level": 10, "mana": 1, "cooldown": 10, "shape": "self", "forget": true, "desc": "Forget the abilities you've used lately, so the next ones all count as fresh. Clean Slate itself gives no Fresh Mind mana."}`
- **Piercing Shot** (ranger, was level 50): An arrow that goes through every enemy in a line, up to {range} tiles, for {pct}% weapon damage each.
  `{"id": "piercingshot", "anim": "arrow", "name": "Piercing Shot", "level": 50, "mana": 6, "cooldown": 6, "shape": "pierce", "range": 7, "power": 1.3, "desc": "An arrow that goes through every enemy in a line, up to {range} tiles, for {pct}% weapon damage each."}`
- **Quick Draught** (apothecary, was level 35): Once a floor, drink a Health Potion without spending a turn.
  `{"id": "quickdraught", "name": "Quick Draught", "level": 35, "mana": 0, "cooldown": 0, "floorOnce": true, "shape": "self", "quaff": "health", "desc": "Once a floor, drink a Health Potion without spending a turn."}`

### Talents replaced because their ability was cut

- **Hold the Line** (warrior): Brace lasts 1 turn longer per rank.
- **Last Stand** (warrior): While Brace is up, nothing can take you below 1 Health.
- **Piercing Lance** (mage): Per rank, Arcane Lance reaches 1 tile farther and does 1 more damage.
- **Thrift** (mage): Arcane Lance costs 2 less mana per rank.
- **Lasting Renew** (priest): Renew lasts 2 turns longer per rank.
- **Quick Prayers** (priest): Renew and Radiance come back 1 turn sooner per rank.
- **Slow Burn** (pyromancer): Immolate Burns 2 turns longer per rank.
- **Creeping Roots** (druid): Wild Growth's roots hold 1 turn longer per rank.
- **Thicket** (druid): Overgrowth lasts 3 turns longer per rank.
- **Hidden Paths** (druid): While you stand in Overgrowth, enemies that can't see you lose track of you.
- **Deep Roots** (druid): Entangle lasts a turn longer. It was a milestone; Creeping Roots covers it.
- **Rootwise** (druid): Rooted enemies take 5% more damage from you per rank. Part of Creeping Roots now. The old passive was the same thing at 15%.
- **Deep Cuts** (rogue): Fan of Knives hits 15% harder per rank.
- **Devotion** (paladin): Aura of Devotion heals 1 more per rank.
- **Retribution** (paladin): While Aura of Devotion is up, anything that hits you up close takes 3 damage, plus your spell damage.
- **Ever Devoted** (paladin): Aura of Devotion comes back 3 turns sooner per rank.
- **Bone Wall** (necromancer): Bone Armor gives 1 more Guard for each summon, per rank.
- **Palimpsest** (esotericist): Clean Slate comes back 2 turns sooner per rank.
- **Bodkin Points** (ranger): Piercing Shot hits 15% harder per rank.
- **Steady Pour** (apothecary): Quick Draught works twice a floor.
- **Tabula Rasa** (esotericist) now works off Reprise; it used to work off Clean Slate. The Rogue's Bleed talent no longer mentions Fan of Knives.
- **Last Stand** (warrior) was "while Brace is up, nothing can take you below 1 Health"; it's now once a floor. **Retribution** (paladin) was "while Aura of Devotion is up"; it's now "while you have Guard".

**From the Warrior's re-do (2026-12-23):**
- Iron Strike: 130% weapon damage, and half of it kept as Guard. Holy Strike has the Guard now.
- Bulwark: all the Guard you gain is 25% bigger, from any class.
- Warlord's other half: 6 Guard from War Cry for every enemy it reaches.

## Cooking and the tavern
Built (see DESIGNER_NOTES). Ideas left over:
- Dungeon ingredients (mushrooms from the Briarwood, cave crabs from Greyvein)
  for later recipes.
- Fishing spots in dungeons with water (Grove, Underways, Fen) and their own rare
  fish.
- Hilde's requests: a rotating "special" that pays double if you bring a rare
  ingredient.

## Crafting and more town subsystems (designer, 2026-12-12)

The designer wants crafting in the spirit of cozy farming and life sims, and
"as many subsystems as possible" layered on the base building. These are
drafts, not built. They take the genre's ideas, not any one game's look,
names or systems wholesale.

### Crafting

- **Workbench and recipes.** Tobin builds a workbench. You learn recipes by
  finding them (dungeon chests, found jobs, the Fisher's and Hilde's rewards,
  townsfolk you've helped) and keep them in a recipe book in the cottage.
- **What you make.** Things for the town and the cottage, not gear that beats
  drops: fences, paths, lamps, benches and flower beds for the fields; rugs,
  shelves and trophy cases for the cottage; bait, potions and bombs for runs.
- **Decor that does something.** Each piece has a small "comfort" or "charm"
  value. Town charm totals unlock things (a festival, a visiting merchant, a new
  townsperson) and adds a tiny bonus, so decorating isn't only cosmetic.
- **Processing chains.** Raw supplies become refined ones over trips home:
  Timber into Planks at a sawpit, Ore into Ingots at a smelter, Fish into
  Smoked Fish. Higher Tobin upgrades and late recipes want the refined kind.
- **Tool upgrades.** A rod, a pickaxe for ore nodes in caves, an axe for trees
  in the fields, a net for insects in the Grove. Each tool has levels, like the
  rod has now.

### Town life

- **Townsfolk friendship.** Gifts and finished favours raise a heart meter
  with each named townsperson. Hearts unlock their recipes, discounts, a
  personal quest line and, at the top, a small permanent perk.
- **Collections and a museum.** A curator who wants one of every fish, rare
  item, junk, monster trophy and unique. Donations fill the wings, and a full
  wing pays a reward.
- **Bestiary.** Kill counts per monster unlock its entry, then a small damage
  bonus against it, then a cosmetic trophy.
- **Seasons and weather.** A season changes every N trips. Each season has its
  own fish, crops, festival and a dungeon modifier (frost in winter: slower
  monsters, slippery floors).
- **Festivals.** A short event every season: a fishing derby (biggest catch
  wins), a harvest fair (best crop), a monster-hunt night (an elite rush in a
  chosen dungeon). They pay festival tokens for cosmetics.
- **Farm plots.** Crops on a growth timer counted in trips home: plant, water
  (a Well nearby), harvest. Crops feed the tavern and festival contests.
- **A pet.** A dog or cat that lives at the cottage, levels up from walks
  (runs), and fetches a small daily gift.
- **Mail.** Townsfolk send letters between runs: thank-you notes with gifts,
  requests that become small quests, and Tobin's bills.

### From idle games

- **Prestige ("Retire and pass the torch").** Late on, retire your character
  for a permanent currency that buys global bonuses, and start a new
  adventurer in the same town. The town and collections stay.
- **Expeditions.** Send benched classes or townsfolk on timed errands to
  cleared dungeons; they come back after a few of your own runs with supplies.
- **Achievements board.** Hundreds of small goals ("catch 500 junk") with a
  tiny bonus each, shown in the town hall.
- **Daily and weekly goals.** A board of three small goals that refresh every
  N trips, like the Fisher's challenge, for a shared currency.
- **Mystery crates.** Bought with gold or tokens, opened for a random
  cosmetic, recipe or supply bundle. No real money, ever.
- **Automation buildings.** A fishing hut that fishes while you run, a
  sawmill that turns Timber into Planks on its own, unlocked late so the early
  game stays hands-on.
- **Offline progress.** Still on the back burner, as decided.
- **Wheel of fortune.** One free spin per trip home at the tavern for a small
  prize. Pure padding, which the designer has asked for.

## The arena (pinned, designer request)

Once the farm, pots and chore wheel can run a dungeon loop by themselves, the
dungeons become the idle farming zone. Active play then needs a home of its
own: an arena with hand-built boss fights and challenges meant to be played
manually. Each fight would gate progression (a capstone, a building level, a
class), so the build you farm for on Idle gets tested by hand. Nothing built
yet; revisit after the automation schedule settles.

## Farm and automation MVP: follow-ups

- More crops per dungeon, and seeds that only drop in dungeons.
- A cook spoke on the chore wheel is redundant with Hilde's "Keep it coming";
  fold that toggle into the wheel later so all automation lives in one place.
- Auto-sell filters by slot and by stat, a "keep anything with magic find"
  rule, and a log of what the wheel sold.
- A sawmill and smelter that turn Timber and Ore into Planks and Ingots for
  higher-tier buildings.
- Crop and pot sprites are placeholders.
- **Valet's eye, second stat (on hold, designer agreed).** A tie-break stat
  after the first. Held until the valet weighs whole outfits rather than one
  slot at a time, since one stat already covers gold or magic-find farming.

## Farming and base building, next layers (cozy-farm-game ideas)

Drawn from the general shape of cozy farm and village games, not any one game.
Each fits the town clock (dungeon floors) and the trips-home loop.

- **Seasons.** The town clock rolls a season every so many floors. Some crops only
  grow in one season; a festival day at each turn (fishing derby, harvest fair,
  lantern night) with a one-off prize.
- **Crop quality.** Silver and gold crops, more likely next to Compost and
  Sprinklers. Workshops pay out more for better inputs; gold Wheat makes
  Fine Flour for better meals.
- **Fertiliser and soil.** Plots remember what grew last; rotating crops keeps the
  soil good, the same crop twice runs it down. Compost resets it.
- **Kegs and preserves jars.** Slow workshops that turn crops into high-value
  goods for gold (jam, cider, pickles). A late gold sink that pays back.
- **Animals that need feeding.** Coops and Hives already exist; a Barn with
  cows or goats that need Hay (from Wheat) each trip, and give Milk for meals.
  Unfed animals stop producing, never die.
- **Friendship.** Townsfolk hearts raised by gifts from your farm (Hilde likes
  Honey, Tobin likes Planks). Each heart level gives a small perk or recipe.
- **Shipping bin.** Drop surplus farm goods in a bin; they sell while you're away.
  An early gold trickle and a reason to over-plant.
- **Town rating.** Decor and tidy fields raise a star rating; each star brings a
  visitor (a travelling merchant, a seed seller) or a small town-wide bonus.
- **Decor.** Fences, paths, flower beds, lamps. No stats, or tiny ones; they
  count towards the town rating.
- **Gadgets for the farm chain.** Later gadgets that move goods between
  workshops: a hopper that feeds the Mill from your Wheat as it ripens, a cart
  that carries Flour to the tavern. The full pipeline then runs itself.

## Town minigames (backburner, designer's ideas, 2026-12-14)
Extensions of being mayor. Not to start until the ridge and mayor systems settle.
- **The notice board ("internet janitor simulator").** A board beside the job board where townsfolk pin messages. Posts pile up between trips home; some start quarrels that grow into threads (Peg vs the smith over prices, Pip's anonymous jokes, lost-cat notices that turn into blame). You moderate: take posts down, pin a reply, step in to settle a quarrel (costs or pays opinion with the people involved), or leave it and see how it plays out. Ties into opinion meters and could feed follow-up mayor events. A deputy-style gadget could moderate on a preset later.
- **Settler dossiers (loosely Papers, Please).** The town starts sparse; over time people ask to move in. Each applicant comes with a short dossier (trade, what they'd bring, a quirk, sometimes a claim to check against what you know). You admit or turn them away; admitted folk get opinion meters, small perks and their own mayor events. A roster screen lists residents and applicants, and lets you ask someone to leave. Anyone turned away or sent off can apply again later, so the pool never runs out. Build a big roster, reusing the townsfolk already drafted (mayor folk, class-quest givers, shopkeepers) so some current residents could arrive this way instead of being there from the start.
- **Jobs that ask for a class.** "Clear Thornwick Grove with a Druid", posted by that class's teacher,
  paying a bit better than usual. The Pyromancer's trial was the only thing that got Biscuit to
  think about swapping, and he said he'd try the Druid for a reason like that. (Biscuit, second
  game, session 3)
- **Sell spare rare fish in bulk.** The creel sells one at a time. An unlock that sells everything but the
  heaviest of each kind would suit anyone who idles Sallow Fen a lot. Could come with the Keepnet.
- **From Biscuit's second review** (tools/petgamer/scrapbook/game-2-second-time.md):
  - Staying alive late on depends a lot on the Priest tree, and Martyr most of all (one rank: 4% to 63% on Idle in the Spire).
    Worth giving the other trees something as good, or trimming Martyr. And after a few falls in one dungeon, the
    results card could mention that talents are free to move. (From tuning the late dungeons, 2026-12-22)
  - ~~Stop Idle at the last door for the first clear of the Hollow Gate.~~ Done 2026-12-22: it stops on the Patron's floor.
  - "One button for the field." We don't do collect-all buttons, so the answer's probably pointing people at Threshers
    sooner. He planted and picked eight Crop Plots by hand at level 90 without building one.
  - A new wrinkle with each late road, not only bigger numbers. "The Causeway was the same job with bigger numbers."

## The Delve, next (2026-12-23)

- **A title for how deep you've been,** by your name in town and on the title screen. Biscuit's idea.
- **Something for each new set of classes** that gets to, say, its own level. It pays you for trying builds, which is what the place is for.
- **A floor with a twist** now and then: no potions, everything's an elite, the lights are out.
- **Museum pieces** for levels 50, 100 and 150.
- **Execute does next to nothing on the bots** (level 100, December 2026). It only comes up when something's under 30% Health and next to you, and by then one more of anything kills it.
- **Quarry** (Ranger passive, tried and dropped): every hit you land on an enemy makes your next one on it 5% stronger, up to 50%. Good fun on a boss, no deeper in the Delve. Could be a talent or a unique.
- **Guard for new ground** (Cartographer, tried and dropped): a little Guard every time Uncharted pays out. No difference on the bots, but Biscuit asked for it, and it'd suit a unique.

## Left over from round two of the classes (2026-12-24)

- **Something to do while a Showground boss is on guard,** or a shorter guard. By hand it's a lot of walking about.
- **A "Rooted enemies" condition for Auto,** for Harvest and anything else that wants them held.
- **"Save mana for this one"** as a setting on one ability. Auto does it by itself now, so see if anybody still asks.
- **Buttress, the old way:** for 5 turns, a hit only knocked down half as much of your Guard. It worked, but you couldn't see it. Would suit a unique shield.
- **White Stag Bow:** Biscuit thinks it's absurd (level 102, off a deep floor). The bots say it's as good as a rare. Look again if a person says so.

## From the Biscuits (2026-12-24)

Winners of each round's competition get an idea in [BISCUIT_IDEAS.md](BISCUIT_IDEAS.md), in full and with notes:

- **The Lodging House** (Ginger): kit out strangers from your stash and send them down old dungeons, after Recettear and Darkest Dungeon.
- **The Lantern Road** (Jammie): Slay the Spire with the classes you've learned, played by hand.
