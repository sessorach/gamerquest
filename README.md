# GamerQuest

A turn-based, pixel-art dungeon crawler for the browser. Mix up to three
classes on top of a base Adventurer, find synergies, and take on
Mystery Dungeon-style runs from town.

**Play it:** https://sessorach.github.io/gamerquest/ (GitHub Pages, built from the
`claude/first-playable` branch).

Art: [1-Bit Pack](https://kenney.nl/assets/1-bit-pack) by Kenney (CC0). Our own sprites for fish, junk, supplies and a few monsters are drawn in the same style, in `data/pixels.json`. Sound effects come from Kenney's [Interface Sounds](https://kenney.nl/assets/interface-sounds), [RPG Audio](https://kenney.nl/assets/rpg-audio) and [Impact Sounds](https://kenney.nl/assets/impact-sounds) (CC0), in `assets/kenney-audio`.

To run it locally, serve the folder (`python3 -m http.server`) and open `index.html`. Design notes are in
`design/DESIGNER_NOTES.md`.

## Changelog

### 2026-12-06: First playable
Settled the core design, then built a first playable dungeon run.
- Town, the five-floor Goblin Warren, and the Warrior.
- Mana comes from exploring and fighting, not waiting; Health doesn't come back on its own.
- Difficulty checked with a bot: you'll probably fall to the Goblin Chief once.
- Gear: random drops with rarities and bonuses, a few uniques, and equipment and stash screens in town.
- Draft Pyromancer and Priest, class slots you swap in town, and an ability bar you can arrange.
- Mana made leaner, and classes now share their Health and mana growth, so a Warrior feeding a Pyromancer is the strong pairing rather than tank plus healer.
- Fighter renamed Warrior, with a new set: Heavy Strike, War Cry, Brace, Charge and Bloodlust (a quest reward, open for now).
- Adventurer's five abilities, weak versions of other classes' tricks, come at character levels 1-5. Catch Breath recharges on kills, not over time.
- The first run is now a tutorial: you start as only an Adventurer, the Goblin Warren is 3 floors, and clearing it unlocks the Warrior.
- No more mana from exploring: mana comes from kills, the stairs and abilities. The Warrior gets mana when it's hit, not when it hits.
- Adventurer's Kick became Power Strike. No more blue flash when you tap on a phone.
- Quests: a board in town plus a hermit you can meet in the Briarwood. They unlock the Priest and Pyromancer and the three quest abilities, and send you after the Bandit Captain.
- Every class learns abilities at class levels 1, 3, 6 and 10, plus one from a quest.
- Pyromancer settled: Firebolt, Fireball, Immolate, Wildfire and Firestorm (quest), and its hits do extra damage to Burning enemies.
- Priest settled: Smite, Mend, Blessing, Renew and Consecrate (quest). Healing past full becomes Guard if you have none.
- Ability heals are flat numbers now, and no damage depends on monster type.
- Class abilities now come before Adventurer's on the default ability bar.
- A second dungeon, the Briarwood: a 5-floor forest with wolf packs, bandit archers who shoot from range, and the Bandit Captain. Clearing the Warren opens it.
- Gear can be swapped mid-run from the Bag (B). Dying undoes the swaps for now.
- Warrior's Heavy Strike became Iron Strike: a hit that gives Guard equal to the damage. Absorbed damage is now called Guard everywhere.
- Floating damage and heal numbers, a red flash when you're hit, ability tooltips, and an aiming preview that shows where each ability will go.
- Gloves, a new gear slot for attack stats. Any one-handed weapon can go in your off hand: your weapon hits add 40% of its damage, at the cost of a shield or tome.
- Talents: a Talents panel in town with the Adventurer's tree (16 talents in 7 tiers, run rewards and utility), free respec, and a testing switch that gives all 35 points.
- Sprites: Kenney's 1-Bit Pack, tinted per monster, item rarity and potion. Brick walls, forest trees, and a teal hero.
- Minimap in the top-right corner of dungeons: explored ground, stairs, portal, shrine and quest characters once seen, enemies in sight, and you. N or the Map button shows or hides it.
- Town: Millbrook, a small village you walk around. Buildings replace the old town page: your cottage (gear), the general store, the training hall (classes and talents), the quest board, and gates to each dungeon.
- The smithy: gear for sale that changes after every run, gambling on an unknown item for a slot, and reforging an item's bonuses.
- Scaling up to level 40: each dungeon has a level range, monsters and loot grow on one power curve, levels give much less and gear much more, armor takes a share off each hit, and crit and dodge are capped. Throw Rock now hits for half your weapon damage, and Bandage grows with your level.
- Every class now adds its full stats (adding one never lowers them), spell damage from any class powers every spell, and XP is split across your active classes while Adventurer gets it all. The training hall shows what each class gives. The Briarwood is a step harder than before.
- Class passives are flat signature effects: Pyromancer hits do 10% more to Burning enemies, Priest abilities heal 20% more. Training hall class cards show role, passive, stat growth with your totals, and upcoming abilities greyed out. Iron Strike's Guard halved.
- One road out of town, "Dungeons", lists every dungeon with its level range. The Priest's overheal-to-Guard is gone; it's just +20% healing.
- The Mage: a fragile glass cannon (Magic Missile, Arcane Blast, Blink, Arcane Lance, Starfall from a quest). A Wandering Scholar in the Briarwood teaches it if you get his notebook back from the bandits. The Pyromancer moves to a later unlock.
- Animation: each turn plays back in order, you first, then each enemy. Arrows, rocks, fire and magic fly from attacker to target and hit when they land; melee attacks lunge; blasts and shouts ripple out. Your next move waits until the turn has played.
- Bounties on the quest board for every open dungeon (hunt some monsters, or clear it), and one objective per run on the middle floor: help a lost traveller or bring something home. Finishing things now pays most of your XP and gold; kills give less.
- A pass over the game's text so it reads less stiffly: class roles, the town's places and folk, dungeon descriptions, the people you meet on a run, and a reason on each bounty ("The mill pays per goblin. Don't ask how they count.").
- The training hall is a full-screen page: your build across the top, every class down the left to flip through (arrow keys work), the class you picked in the middle with a button to slot it in or swap it, its talent tree on the right, and saved builds you can load by name.
- Millbrook is rearranged along a winding path: you come home to your cottage, then pass the training hall on the way up to the market (the general store and smithy in one) and the road out. Townsfolk have a few things to say, and some change their tune after a quest. The Wandering Scholar moves to town once he has his notebook back.
- What people say shows in a bubble over their head until you move, in town and in dungeons.
- Your cottage is a full-screen page too: what you're wearing and your stats, the stash as a grid of icons you can filter by slot, and the item you pick shown next to the one it would replace.
- A proper start: you begin outside your cottage with no gold and a few potions, and the road out is gated until you talk to the new Guard Captain by the job board. He sends you after the goblins under the mill, and the gate opens.
- Quest markers: a yellow ! over anyone with something for you, and a ? when they're waiting on what you've found. In dungeons, an objectives list in the top left shows your quests, bounties and the run's objective (J hides it).
- Clearing the Warren now means reporting back to the Guard Captain, who hands over the Warrior class himself. He's gruff until you've proved yourself and friendlier after.
- Every reward now waits to be handed in back in town. Story quests go back to whoever gave them (the Wandering Scholar now teaches the Mage in Millbrook). Everything else waits at the job board, quests, bounties and run objectives, each with its own Hand in button.
- Story characters move to Millbrook as soon as you take their quest, and wait there with a grey ? until you bring them what they asked for. The Wandering Scholar's notebook now has to get home with you.
- Dying keeps your XP and quest progress, but loses what you were carrying (gold, gear, quest items) and the run's objective. Escape Scrolls only work with no enemies in sight.
- The job board has tabs: Special for story and unlock quests, and one per dungeon. Each dungeon has a quick job, a big job, and a job you find inside, which stays yours until it's done and pays once you get out alive. You take each job from the board yourself, and a dungeon's big job only goes up once you've cleared it.
- The job board and the market are full-screen pages in three columns, so there's no scrolling through them.
- A title screen with three save slots. Name your character and pick their look at your cottage.
- The Briarwood is more open: small clusters of trees, lines of trees with gaps, and bushes you can walk through but can't see or shoot past.
- Fixed a black screen on loading after an update: a browser could keep an old cached file next to the new ones. Every file now loads with the version stamped on it, and if the game ever can't start it says so instead of showing a blank page.
- Tapping somewhere to walk now takes the straightest route there, in dungeons and in town.
- On a phone, ability tooltips show when you press and hold a button, so a quick tap no longer covers the map while you aim. With a mouse they still show on hover.
- Less clutter on small screens: the objectives list starts folded (tap it to open), and the minimap is smaller.
- The bag is now a full inventory page with a paper doll of your gear, everything you've found, your potions and your numbers. Changing gear in a dungeon is free, and the dungeon waits while the bag is open. The cottage uses the same paper doll.
- Leaving mid-dungeon no longer loses the run. It's saved every turn, so a reload, a crash or closing the tab picks up on the same turn. A death is saved straight away, so reloading won't undo one.
- A pass over the explainer text (the signpost, market, cottage, bag, job board, training hall, tooltips and a few class notes) so it reads less stiffly. Dialogue is unchanged.
- Whole numbers everywhere except crit and dodge: XP is never fractional (an uneven split goes to your first slots), damage shows as a range rather than an average, and class growth shows the next level you gain a point.
- Gear no longer regenerates mana: "of Hunger" (mana per kill) and "of Fury" (mana per hit) are gone, so gear only raises max mana. Kindling Band now does +10% damage to Burning enemies, and Chief's Cleaver gives max mana. Old items convert on load.
- The job board only shows a ! for special quests now, not for the bounties that are always up.
- Shorter early dungeons, about a level per floor: the Warren covers levels 1-3, and the Briarwood is 4 floors over levels 3-7, so one clear should usually do it.
- A third dungeon, Greyvein Mine: five floors (levels 7-11) down an old copper mine where kobolds have dug into a buried abbey's catacombs. Kobold diggers and slingers, tunnel spiders, then skeletons, ghouls and restless spirits on cold grey stone, and the Hollow Abbot at the bottom. It opens after the Briarwood and has its own main quest, bounties and a new unique.
- The Lost Pilgrim and her shrine move to the mine's catacombs, so the Priest is now the mine's unlock.
- No more Rusty Sword: with nothing in your weapon slot you fight bare-handed, for the same damage.
- Auto: hold F (or the Auto button on a phone) to fight the nearest enemy in sight, or explore toward the nearest unseen ground when there's none. Let go to stop.
- Comparing gear now says "Now in your chest slot" rather than "Now in your chest".
- The ability bar never rearranges itself: abilities you unlock stay where they are, and a new one only goes into an empty slot at the end.
- Auto now picks up loot: with no enemy in sight it heads for whichever is nearer, an item you've seen or unexplored ground.
- Class quests now say "Clear the Briarwood as a Warrior" instead of "with the Warrior out".
- Throw Rock costs 2 mana now, but hits for your full weapon damage and recharges faster: the Adventurer's first taste of spending mana.
- A pass over the ability descriptions so they read less stiffly. Throw Rock's is unchanged, because it's a rock.
- Cottage stash: lock items you want to keep (a padlock shows on the icon, and a locked item can't be sold), then "Sell all unlocked" sells the rest after one confirmation that says how many, for how much, and whether any magic or better items are in there.
- The Pyromancer can be unlocked again: somewhere in Greyvein's catacombs lies the Emberwood Staff, a two-handed staff whose hits set enemies Burning. Kill the Hollow Abbot with it in your hands, and a Hooded Pyromancer turns up in Millbrook to teach you.
- Two-handed weapons: wearing one takes off whatever's in your offhand, and putting something in your offhand takes the two-hander off.
- Staves, a new two-handed weapon: they hit no harder than your bare hands, but add spell damage that grows with item level and make your spells hit 20% harder. The choice for a pure caster. The Emberwood Staff is one now too.
- Comparing gear takes two-handers into account: it shows the offhand that would come off, and how much harder your spells would hit.
- Dual wielding is now two attacks: every basic attack hits with your main hand, then your off hand for half its damage. Each hit crits on its own and counts for anything that happens on a hit, like Bloodlust. Abilities add the off hand's half into their one hit.
- Two-handed weapons: the Greataxe and the Maul hit about 1.4 times as hard as a one-hander and ignore armor.
- Weapon abilities hit twice when dual wielding too, so a dual wielder triggers on-hit effects twice as often. Armor now counts against two-handers like everything else; they hit about 1.6 times as hard as a one-hander in one hit, so armor takes a smaller share.
- The Tome is now a small caster offhand: a bit of spell damage, and spells hit 10% harder.
- Staves give mana each time you kill something, on top of the usual 1. Only staves have it. Staves you already own get it too.
- The training hall shows your ability bar as eight numbered slots, like the one in the dungeon. Drag an ability onto a slot to put it there (swapping with whatever was in it), or drag it off the bar to take it off. Abilities not on the bar sit underneath; drag one onto a slot or click it to add it.
- Ability buttons are tinted with their class's colour, in the hall and in the dungeon.
- The ability bar can have gaps: drag an ability to any slot, empty ones included, and the slots in between stay empty. A newly unlocked ability goes in the first empty slot after your last one, so gaps you left on purpose stay empty.
- The training hall lists your abilities in a row per class you have out, each with its key if it's on the bar. Click one to add it or take it off, or drag it onto a slot.
- The Briarwood is harder again: bandits and wolves hit harder (the Captain a little less, so the difficulty is spread over the floors), and the off hand's share of a dual-wield hit is 40% instead of 50%. A first clear as a Warrior should take two or three tries.
- Kills no longer give mana. The baseline is now just the stairs down and levelling up; everything else comes from your classes, a few abilities and staves. To make up for it, the Warrior's passive gives 2 mana when you're hit instead of 1.
- The Adventurer gets its basics sooner: Throw Rock at level 1, Bandage at 2 and Catch Breath at 3, all inside the first Warren run. Power Strike moves to level 5 and Wild Swing to 7, and there's a new one at level 10, Scramble: hop up to 2 tiles in a straight line, past anything in the way. Six Adventurer abilities by level 10.
- Bandits and wolves in the Briarwood hit a little harder again, to keep it at two or three tries now the Adventurer starts stronger.
- Difficulty is now tuned assuming you use every class slot you have. Fixed the testing bot, which had been counting the Adventurer twice.
- Greyvein is harder: everything in the mine and catacombs hits about 60% harder, and the Hollow Abbot about 30% harder. With two classes out, a first clear should take two or three tries.
- Dungeon screen rearranged: Health and mana sit just above the ability bar, the minimap and your objectives are top left, and the log is top right. Each folds up with its own button (or N, J and L). The Map button on the bar is gone, since the minimap has its own now.
- The training hall has three tabs: Classes, Ability bar, and Talents and builds. It only lists classes you've earned.
- Ability descriptions are plainer: weapon attacks say how hard they hit as a percentage ("for 130% weapon damage"), and the jokes at the end are gone, except Throw Rock's.
- Walls next to floor you can see are lit too, so room corners and walls seen at a slant no longer show odd dark tiles among lit ones.
- The bag screen puts your stats first, then what you're wearing, then what you've found.
- Abilities only go on the bar once you've learned them, and the training hall only lists learned ones. A new one drops into a free slot when you learn it.
- Auto walks you to the stairs (or the way home) once the floor is explored and every item is picked up, and tells you to press Enter. It doesn't go down by itself.
- Gear wording is the same everywhere: you equip and unequip items, and what you're wearing is "equipped".
- Coming into town, from a run or when the game starts, the town fades in from where you're standing in a widening diamond. It's skipped if your system asks for reduced motion.
- Small XP bars sit next to Health and mana in the dungeon, one per class you have out, in the class's colour, stacked to the same height. They fill as you earn XP. The bag and your cottage show the numbers for each class ("70 of 100 XP").
- You can equip two rings, one on each hand. The paper doll is mirrored now: amulet, helmet and gloves along the top, your hands either side of you, a ring on each side of your chest, and boots at the bottom.
- In the bag and your cottage, the item you pick shows at the top of the item list, with its Equip buttons right above what you clicked. What it would replace sits beside it on a wide screen, and below it on a narrow one.
- A Settings page (the link in town or on the dungeon's info line, or O). Settings are shared by all your save slots. The first one is Auto: On (as before), Careful (once an enemy is in sight, Auto takes one turn per press instead of carrying on while held), or Off (no Auto button, and F does nothing).
- Clicking someone in a dungeon who has something to say walks you up next to them and talks to them, in one click. Like any click-to-walk, it stops if an enemy comes into sight.
- The objectives panel is shorter: a run's objective you haven't found yet just says "Undiscovered", and anything finished shows as a green tick with its name and "Ready for turn-in".
- Shots and blasts aim at an enemy now, not along one of eight lines. Throw Rock, Firebolt, Immolate, Magic Missile, Smite, Fireball, Arcane Blast and Firestorm can hit anyone you can see within range, as long as no wall or bush is in the way. Press the ability and the nearest target is marked: click an enemy, press the ability again or Enter to fire at the marked one, or Tab to the next. A direction key still works, picking the nearest target that way. Charge, Arcane Lance and Blink still go in a straight line.
- A hit your Guard soaks up completely still gives the Warrior mana, so defending well isn't punished.
- Helping someone in a dungeon (handing over what they lost) counts as soon as you hand it over: if you fall on the way out, you can still turn it in. Something you're carrying home is still lost if you fall.
- With the Sling talent, Throw Rock's description includes what Sling adds and ends "It's still a rock."
- Bows. A bow is two-handed and hits about like a one-hander (3–6 at item level 5), and it turns your basic attack into a shot: click or tap any enemy in sight within 5 tiles, with no wall or bush in the way, and you shoot it for full damage. Clicking an enemy out of reach just says "out of range" (or "no clear shot") over you, and never walks you toward it. Walking into an enemy still hits it for full damage. Auto shoots the nearest enemy in reach instead of walking up to it. The bow's description says how far it shoots.
- The Mage gets mana back from its spells: every enemy a spell hits gives 1 mana, once the spell's cost is paid. A Mage on its own should now clear the Briarwood in two or three tries, like a Warrior.
- Greyvein's monsters hit 15% harder, to keep a first clear at two or three tries.
- New setting, Target arrow (off by default): a small arrow over the enemy Auto would go for next.
- Dungeon tabs on the job board show a round badge when there's a job to take, instead of a plain "!".
- Job wording: a found job reads "Bring the Old Locket back to town" in your objectives, and picking one up just logs "New job: bring the Old Locket back to town." The job board no longer adds "It pays once you're out of the dungeon alive."
- Dungeon screen tidied: Guard shows in its own spot just left of the Health bar (empty when you have none), and the gold, items-found and class-level text is gone (it's all on the bag screen). Hover over the XP bars (or tap them) to see each class's level and XP to the next one.
- The Wandering Scholar has a new line when you return the notebook, and speech bubbles can now break a long line into paragraphs.
- Job board: anything ready to hand in now sits in a strip across the top (and the strip is gone when there's nothing), with Special and Dungeon jobs in two columns below. On wide screens the page stays a readable width instead of stretching across.
- Talent trees for the Warrior, Pyromancer, Mage and Priest, all drawing on the one pool of points from your character level. Each tree mixes talents that improve that class's abilities with broader ones that help any build (Battle Rhythm's mana when you're hit, Bulwark's bigger Guard, Arcane Feedback's mana from any class's spells, the Priest's Zeal and Miracle), so which classes you bring decides which talents you can reach.
- Talent tiers now open by level instead of by points spent in the tree: a class's tiers at that class's level (1, 4, 7, 11, 15), the Adventurer's at character level. A shut tier says "Opens at Warrior level 11", on the tier and as a tooltip.
- Ability tooltips show your real numbers when talents change them (War Cry's reach and length, Fireball's blast size, Renew's turns and so on).
- Bandage's tooltip says its heal grows with your character level.
- The Lost Pilgrim is reworked. Once the Bandit Captain is dead, the Pilgrim turns up in Millbrook and asks you to check on her shrine in Greyvein's catacombs (it's no longer on the job board). Three skeletons stand around the shrine now, so it takes a fight to get there. Praying at it fills the catacomb with light and restores all your Health and mana. When you hand it in, a "New class" banner comes up, and the same banner now marks every new class you earn.
- Enter has a permanent slot on the action bar. It lights up as Descend, Go home or Pray when there's something to use where you're standing, and is greyed out otherwise.
- Spells are marked: any ability that does its own damage carries a Spell tag in its tooltip and in the training hall, and the help page explains spells and spell damage.
- Elites: named, tougher versions of a floor's monsters (Rotmaw the Kobold), with a gold ring under them and their name over their head. Each has random powers (Mighty, Stoneskin, Elusive, Vampiric, Mana Burn, Regenerating, Thorns or Swift), one in the Briarwood and two in Greyvein, and brings 2 or 3 regular monsters of its kind. It announces itself and its powers in the log when you first see it, and drops a magic-or-better item and a big pile of gold. No elites in the Goblin Warren.
- Hunts can always be finished in one full run: if you've taken one, the floors spawn about 130% of the kills you still need, in place of other monsters.
- Floors are about 30% more crowded. To keep progression where it was, each monster is a bit weaker (90% Health, 92% damage) and gives less XP, and regular drop chances are lower. Per run, XP, gold and gear come out the same as before.
- The training hall shows ability numbers: damage, heals and Guard with your stats ("Damage 8–11 (6–8 base, +1 spell damage, +20% to spells)"), and base numbers for classes that aren't in a slot. Tooltips on the action bar show the same line.
- Ranked talents show their full effect, e.g. "+4% XP per rank. (+12% XP total)".
- Bandage's tooltip: "Heal X Health. (Scales with Adventurer level)".
- The Hooded Pyromancer has a new hand-in line.
- Title screen: the tagline is now "Real quests for real gamers", with a large portrait underneath that switches to the next character look every second. The heading and tagline are centered over it.
- Design only: drafts of the nine dungeons after Greyvein Mine (levels 11-40, each with its theme, monsters, boss, unlock and what it needs built) are in `design/DUNGEON_DRAFTS.md`.
- Greyvein Mine's first three floors are now twisty cave tunnels, two or three tiles wide, with side passages, small chambers and stalagmites. The bottom two floors are still the abbey's rooms.
- The Pyromancer is now unlocked in Cinderdeep. The Hooded Pyromancer comes to Millbrook once Greyvein is done, takes the Emberwood Staff job (which now pays gold and XP) and asks you to put out the Forgemaster at the bottom of Cinderdeep.
- Rough drafts of all nine later dungeons are playable: Thornwick Grove, the Underways, Cinderdeep, the Ashen Bastion, Sallow Fen, Galecrown Spire, Frostfang Pass, the Deepvault and the Hollow Gate. Each has its own monsters, boss, colours, bounties and elites. None of them is tuned yet, and their special mechanics come later.
- The Warrior, Mage and Priest each have five abilities, all learned by class level 12: new are Cleave (Warrior), Frost Nova (Mage) and Radiance (Priest), and the earlier ones come sooner. Their talent trees now go to class level 22, with two capstones to choose between at the end.
- Character level caps at 40.
- The later dungeons are tuned against a Warrior, Mage and Priest character: they pay less XP than before and their monsters grow a little stronger past level 11, so a first clear takes about 2-3 runs and you arrive at each about a level into its range. The full results are in `design/BALANCE_BASELINE.md`.
- Each of the nine later dungeons is designed out in full in `design/DUNGEON_DRAFTS.md`: floors, monsters and their tricks, boss phases, its new mechanic, the class unlock quest, uniques and jobs.
- You can carry 3 Health Potions, 2 Mana Potions and 1 Escape Scroll into a dungeon. Spares wait on the potion shelf in your cottage and top you up each time you set out.
- The Priest is now all about keeping you alive: Mend, Blessing, Renew, Guardian Spirit (for 10 turns, a killing blow heals you to half Health instead) and Radiance (a heal that grows with each enemy close by, and dazes them). Smite is gone.
- Potions and scrolls turn up less often in the dungeons after Greyvein Mine, on the floors and from monsters (about a third as often). There's still no limit on how many you can pick up during a run.
- Talent trees work the classic way: each tier opens once you've spent 3 points per tier above it in that tree. Every tier past the first has a milestone talent that's yours for free as soon as the tier opens, ending in a capstone at tier 7. You get 30 points by level 40, enough to take one tree to its capstone and another four tiers deep. All five trees are rebuilt to fit, and the Pyromancer's abilities now come at class levels 1, 3, 5 and 8.
- The talent pool is now 33 points: enough for one capstone and a second tree to tier 6, but never two capstones.
- The signpost now lists just the basic controls. Settings became a Menu, which also opens a full guide to how the game works.
- Tiers 4 and 5 of each class tree now have milestones that change how you play (Blood Price, Berserker, Mana Shield, Spellblade, Lifebond, Judgment, Fire Eater, Firebrand), and capstones are stronger.
- Every talent tier now has 6 points of talents to choose from. A talent shows its running total once you've put a point in it, and Reset all clears every tree at once.
- Auto can now use your abilities: switch on Auto abilities in the Menu and choose which ones, in order.
- The smith now has one item for each slot, and you can pay to reroll the whole stock. Each reroll costs more until your next run. Gambling and reforging are gone.
- Diamond screen wipes going into a dungeon and coming out of one, and a checkerboard wipe for Escape Scrolls.
- The Menu groups the Auto settings together and the Menu button stands out more. Auto hands in quests to people in the dungeon once you've got what they asked for.
- Mana Shield moved from a Mage talent to a Mage spell you raise and lower (replacing Frost Nova). New Mage talents: Spell Echo, Attunement, Resonance, Concussive Blast.
- Job board: special quests appear only once you can take them.
- Class trials moved to later dungeons (Grove, Underways, Cinderdeep, Ashen Bastion) and only show once you can reach them; a fire spell's killing blow counts as Burning.
- Tier 7 of each talent tree is now just the capstone; the other tier-7 talents are in the idea queue.
- Auto abilities can have conditions (Health under, Mana under, Mana over, Enemies in sight).
- Mage no longer regenerates mana on its own: passive is +20% spell damage, Siphon became Focus, Arcane Feedback refunds half a spell's cost on a 2+ kill. Renew's spell-damage bonus is now spread over its duration.
- Staves give a flat 2 mana per kill at every item level (older staves are reset on load).
- The Druid: a utility class unlocked in Thornwick Grove (Grove Warden quest). Entangle, Call Wolf, Thornskin, Overgrowth, Wild Growth; summons, Rooted and sight-blocking brush are new systems.
- Fixed: Radiance cost no mana, took no turn and had no cooldown.
- Idle mode for Auto: tap once and it plays the whole dungeon, stairs and portal included. Auto can drink potions and read Escape Scrolls at set Health and mana levels.
- Design: first kit drafts for the Rogue, Paladin, Necromancer and Ranger, and Esotericist talents (design/DUNGEON_DRAFTS.md).
- The Druid's unlock is now a town quest: the Grove Warden turns up in Millbrook after Greyvein and asks you to kill the Heartrot at the bottom of Thornwick Grove.
- The Mage and Priest can't be missed: the Bandit Captain always drops the Scholar's notebook if you don't have it, and killing the Hollow Abbot finishes the Pilgrim's quest.
- Five new classes, playable as first drafts: the Rogue (an engine: mana from kills up close), Paladin (healing past full becomes Guard), Necromancer (corpses become Skeletons or blow up), Esotericist (an engine: mana from abilities you haven't used lately) and Ranger (shots that hit harder from far away, traps). Each has five abilities, a talent tree, a quest ability from a board trial, and someone in Millbrook who unlocks it: Wren, Brother Aldric, Orrin Gale, Ilse and Brenna. Three unlocks are elite packs that wait on a set floor while you have the quest.
- Fixed: hand-in lines no longer say "the" before a person's name ("Report back to Wren").
- Design: sixteen more class ideas, four each for engine, damage, healer and utility (design/DUNGEON_DRAFTS.md, "More class ideas").
- The Pyromancer gets a fifth ability like every other class: Flashfire (level 12), a burst of fire around you that hits and sets alight every enemy within 2 tiles.
- Auto conditions: "Enemies in sight" can now be set to none, so an ability like a heal only goes off between fights.
- The Emberwood Staff is a hybrid now: it hits like a real weapon (other staves hit like bare hands), and it carries Spellblade, so its weapon hits count as spells and get your spell damage and spell boosts. It still sets what it hits Burning. A staff you already have updates when your save loads.
- The Rogue's Cutthroat now also dazes: when an enemy dies next to you, the other enemies next to you are dazed for a turn (bosses aren't) and a Backstab on one does double.
- Auto runs quest errands before the stairs: once no enemy is in sight it hands in what you've found, prays at the Pilgrim's shrine, and meets anyone in the dungeon with a quest to give.
- Balance: the five new classes tested against Warrior/Mage/Priest (design/BALANCE_BASELINE.md, tenth pass).
- The smith gambles now: pick a slot, pay a flat price, and he brings out a random item for it, with better odds of magic and rare than a drop. The shelf and the reroll are gone.
- Idle can repeat: turn on Repeat in the Menu, and a run that ends in a clear or an Escape Scroll goes home and straight back into the same dungeon, until you stop it or fall.
- Fixed: Idle no longer stops after killing an elite or boss next to you. Their loot could land on your own tile, and Idle took that as nothing left to explore. Loot never lands under you now.
- Balance: a check of what Idle alone can clear (design/BALANCE_BASELINE.md, eleventh pass).
- Pacing: levels take much more XP now, so each dungeon takes about 6-8 runs, a try or two by hand and the rest on Idle. The first three dungeons stay quick. Existing characters keep their levels.
- Fixed: with Blood Price, Auto no longer pays Health for Mend and heals it back in a loop.
- Balance: pacing tests (design/BALANCE_BASELINE.md, twelfth pass).
- Monsters above your level hit harder and take longer to kill, and ones below you are softer. Idle at a dungeon's own level is a gamble now; two levels past its top, it's safe. The road out tags each dungeon "above you", "your level" or "well under you".
- Balance: Idle safety by level (design/BALANCE_BASELINE.md, thirteenth pass).
- Levels now go to 100. Everything that counts levels was stretched to match, so you're as strong at a level as you were at the old equivalent (old 40 is the new 100). Your save keeps its XP and lands on the stretched level; your gear's item levels are stretched too.
- Idle is safe five levels past a dungeon's top now (it was two, in the old levels).
- Fixed: older saves now really do keep their levels after the slower pacing; the XP stretch hadn't been applied to them.
- Balance: the level-100 rescale (design/BALANCE_BASELINE.md, fourteenth pass).
- Town building: once the Warren is cleared, the Build button (B) lets you place buildings on open grass in Millbrook. Neighbours help or hinder each other, moving is free, and taking one down refunds it. Eight buildings to start: Herb Garden, Well, Lantern, Herbalist, Watchtower, Training Yard, Salvager and Counting House.
- Supplies: each dungeon drops its own (Scrap, Timber, Ore and so on), from kills, elites and the boss. They're lost on a fall like gold, and shown in the cottage.
- The town ticks once each time you come home, so a Repeat chain grows it as it runs.
- The Guild Hall (needs Thornwick Grove): teachers who stay in town. The first is Old Wenna, who teaches the Apothecary once a Herbalist stands in town and you've drunk 30 potions, for 250 gold and 10 Contraband. What you pay is gone for good, and the class stays yours.
- New class, the Apothecary: Salve, Field Brew (a potion once a floor), Acid Flask, Quick Draught (a potion without spending a turn, once a floor) and Panacea. Its passive makes potions do 50% more.
- Text pass: the guide, the Menu, and several blurbs and quest lines were rewritten to read more naturally. The guide has a new section on Auto and Idle, and now mentions classes learned in town.

### Gear sets, find stats, monsters carry the loot, supply-only buildings
- New magic affixes: Gilded (gold found), of the Scholar (XP earned), of Fortune (better drops).
- The cottage can save what you have equipped as a named gear set and swap sets in one click.
- A floor's potions, scrolls and gear are carried by its monsters and drop when they die. Only gold lies on the floor. Treasure Sense now makes gear carriers glint.
- Buildings cost supplies only. The Apothecary costs 4,000 gold and 25 Contraband. The Counting House pays up to 200 a trip.
- The Underways (gold piles x2.5) and the Deepvault (x2) are the places to farm gold.
- The page loads every script and data file with a fresh version tag, so an update never runs on stale cached code.

### Tobin the carpenter
- After the Warren, Tobin moves in. His first two jobs (10 Scrap, then 20 Timber) set up his workshop and put up the job board, which is no longer there from the start.
- His workshop builds cottage upgrades for supplies: a chest for Saved items (never sold), sorting shelves, a stat filter, and racks for gear sets. Item locking is gone.
- Build mode opens with his workshop.

### The unlock tree
- Every convenience is now built by Tobin for supplies: Auto (trail map), Auto abilities (practice dummy), potion rules (potion belt), Auto conditions (tactics board), Idle (waymarkers), Repeat (signal bell), the smith (forge) and saved builds (build ledger), alongside the cottage upgrades.
- A fresh character starts with the market's potions and the Guard Captain. The Menu shows what's next at the workshop.
- Older saves keep everything they could already use. `?unlockall` in the address counts everything as built, for testing.

### Town proper and the fields
- Millbrook now has a town proper with fixed lots for class buildings, and fields to the east (trees, a pond) for everything you build yourself.
- Tobin builds the lots: Forge, Old oak, Card den, Guild Hall, Chapterhouse, Observatory, Graveyard, Kennel. Each brings its class's teacher and gives a small passive while it stands.
- Buildings can be moved but not taken down.

### Class levels, market, menu, supplies, saving
- Class abilities come over class levels 1–50, and the last talent tier opens at class level 100. Classes level on a cheaper curve of their own and keep going past the character cap.
- The smith shows what you have equipped, and what he brings out sits next to what it would replace, with Equip and Sell.
- The Menu has tabs: How the game works, Auto and Idle, Display.
- Supplies drop mostly from elites and bosses; costs went up about 2.5×. The road out says which supply each dungeon drops.
- The game saves when a run ends. Tobin's travel journal adds saves at every flight of stairs and when you close the game.
- In town, the bottom bar no longer pushes the map up when the build panel opens.

### Lot levels, capstone trials, talent mix
- Every class has a lot in town, including new Barracks, Library and Chapel for the Warrior, Mage and Priest. Each lot builds up twice more: level 2 doubles its bonus, level 3 triples it and brings the class's capstone trial.
- A class's last talent tier needs its capstone trial: clear the Hollow Gate as that class with a condition, such as no potions for the Warrior.
- Each class tree now has 6 talents that improve one ability and 6 broader ones.
- Late dungeons drop far fewer supplies (Frostfang: about 36 Rime a clear down to about 10). Tobin's workshop and the market use tabs; each lot is one card.
- Ability bar down to 5 slots; an Auto row with quick toggles above it in runs. Notes float instead of pushing pages down; hand-in cards keep their place. Cottage tabs. Found jobs: 43 of them, with collect, slay, hunt and locked-cache kinds. Maxed classes show a hatched bar. The workshop moved next to the market.
- Every class kit trimmed to 4 abilities plus its quest ability; the cut ones wait in the ideas backlog. The test bot is limited to a 5-ability bar.
- Land deeds: Tobin sells four plots east of town for gold (3,000 to 45,000).
  The enchanter's bench lets the smith rework one bonus on equipped gear, for
  a price that climbs by half each time.
- Gear sells for half what it used to.
- The building fields and deed land moved from east of town to below it, so the town map is closer to square.
- Cottage: drag gear onto a slot to equip it, or double-click it.
- Tobin now waits beside the Guard Captain when you hand in the Warren, so the next step is right in front of you.
- Tobin's first two jobs are smaller: 6 Scrap for the workshop, 15 Timber for the job board.
- Tobin's Auto upgrades and the forge cost a little gold, with lighter material costs.
- The Emberwood Staff only turns up once the forge is built.
- The spell stat is now called spell power.
- The testing switch for all talent points is gone, and the Auto mode chip says "On" instead of "Hold".
- Idle upgrades are cheaper (mostly gold); storage, sorting, gear sets, saved builds and the forge use mid-dungeon supplies.
- Idle is reachable on a normal first pass of the first three dungeons; Conditions and Repeat need Heartwood from the Grove.
- The forge (and the smith's gambling) is cheap: 5 Scrap, 5 Timber, 80 gold; a try costs 10 + 4 per item level.
- Early unlock pacing: the Warren drops more Scrap (about 4 a clear). Tobin's
  early upgrades cost the supply of the dungeon you're in: Scrap for the
  workshop and Auto, Timber for the job board (now 10), forge, Auto abilities
  and potion rules, Ore and gold for Idle and the journal. Something unlocks
  every run or two until Idle arrives at the end of Greyvein, about 45 minutes
  in. `tools/early.py` simulates the schedule.
- Job board moved first: Tobin's second job is 4 more Scrap from the Warren.
  New run buildings for the fields, from the first three dungeons: Training
  Dummy (XP), Money Changer (gold), Scavenger's Shed (supplies), Charm Seller
  (magic find), Bait Pit (denser floors) and Trophy Wall (more elite packs).
- Run buildings are now about 1% each with no limit, and boost each other
  when placed side by side in the fields. Fixed the guide text that stopped
  the game loading in the last commit.
- Run buildings: smaller bonuses (0.5–2% each), each copy costs 15% more, and
  two of a kind side by side work 10% worse.
- Tobin's early upgrades cost 5–6× more gold; Idle is 900. The Grove drops
  half as much Heartwood.
- Every zone has its own layout: Grove glades, Underways sewers with
  channels, the Bastion's walled rings and keep, Fen islands, the Spire's
  round tower floors, the Hollow Gate's platforms over the void. Tobin's class
  buildings are listed in the order you'd get to them.
- Build onboarding: a banner and a glowing Build button until you first build; picture tiles in the build bar; Tobin's "In town" tab split into New classes (naming the class and quest dungeon) and bonuses for the classes you have.
- Build menus: a "Later" divider for things needing supplies you can't reach yet, green marks on what you can afford, and tabs in the build bar with locked buildings shown greyed.
- Training hall and dungeon list cues: Points and "for your bar" tags, a "Still to come" divider for abilities, green edges on talents you can take, a Next tag and job counts on dungeons, and a "Later" divider for locked ones.
- Text pass: rewrote item, place, class, building and help text that read like ad copy ("Same landholder, steeper price.") or made things the actors ("The dungeon waits."). The guide's building numbers now match the trimmed bonuses.
- Signpost and guide rewritten to match the game as it is now: keys 1–5, B for build mode in town, how stairs restore Health and mana, how classes come from Tobin's buildings, a new "How it goes" overview and a full Building section. The guide has a row of section links at the top.
- Field buildings can be taken down for a full refund: click one in build mode and pick Take down.
- Fishing: buy a rod from Tobin, walk into the town pond, and catches come in by themselves. Junk, six fish plus a legend, personal bests, the Fisher's milestones (auto-casting stool, better bait, a trophy wall, a hat), and a fish log in the cottage.
- Fish are now a supply for cooking, rare fish go to a creel to sell or mount for small run bonuses, and a rebuilt tavern cooks meals that buff your next few runs, fed by new Vegetable Patches, Chicken Coops, Beehives and a Smokehouse.
- Dungeon ingredients: once the tavern is open, the first six dungeons drop a cooking ingredient each (Goblin Peppers, Briar Mushrooms, Cave Crabs, Thornberries, Sewer Snails, Fire Salt), used by five new meals and the Cinder Chili.
- Fishing spots in the Grove, the Underways and the Fen, each with its own fish, junk and rare fish. Auto fishes them once the fighting is done.
- Hilde's rotating special (a meal made with a rare fish, at twice the bonus, or she buys the fish), five rod upgrades from Tobin, dungeon ingredients as bait, and an optional strike when the float dips.
- The Fisher's challenge: a rotating fishing goal that pays Fisher's Tokens, spent in his tackle box on Fish, bait, a lucky float, trophy plaques and a one-off ring.
- The museum: Curator Ottilie's five wings of fish, junk, monster trophies, relics and supply heaps, 112 cases in all, with a run bonus for each wing half full and full, and a unique for finishing it.
- Walk-in rooms: the cottage and the museum are rooms you walk around. Cottage furniture (loot bucket, gear stand, mirror, rack, chest, shelf, creel) opens its part of the cottage page, and the museum's glass cases fill up with what you donate.
- The market is a walk-in room: walk into Peg's shelves to buy potions and scrolls, and the smith works the forge out back.
- **Our own sprites.** Every fish, piece of junk and supply now has its own 16×16 picture in the 1-Bit Pack's style, and twelve monsters that shared a sprite with another now have their own. They're in `data/pixels.json` as text grids and join the sheet when it loads. Supplies show their picture in lists, and the museum's cases show the real thing.
- **Sound.** Hits, crits, getting hurt, kills, spells, pickups, the stairs, level-ups and the end of a run all have a sound, and so do doors, shops, building, the museum and fishing in town. The Menu's Display and sound tab turns it on or off.
- **Quiet Idle.** While Idle plays by itself, its fights are silent and a chime marks the end of each run, so a Repeat chain doesn't fill the room with combat. The "While Idle" setting can play everything instead, or nothing at all.
- **Farming, crab pots and the chore wheel.** Tobin's hoe opens Crop Plots in the fields: plant a seed, and it grows a little for every dungeon floor you clear. Crab pots on the pond's edge catch fish and crabs while you're away. The chore wheel in your cottage can pick, replant, empty the pots and sell gear you don't need each time you get home, one spoke at a time. The tavern is now a room you walk into, with Hilde behind the bar.
- **A steeper XP curve.** Each level now takes 10% more XP than the last, and stronger monsters pay more, so the deepest dungeon you can handle is the way to level. Kills of monsters well below you pay less and less, so idling an old dungeon for XP soon stops working; it's still good for supplies and gold. Your saved levels carry over. The chore wheel's spokes now cost supplies from later dungeons, so automation keeps arriving through the game.
- **Four late spokes for the chore wheel.** Cooking keeps your meals coming (Hilde's Keep it coming now needs it), donations take the museum anything it's missing, a route board sends Repeat through a list of dungeons in turn, and a gambling spoke spends gold above a floor you set at the smith, keeping upgrades and selling the rest. Each costs supplies from one of the last four dungeons.
- **Three more chore wheel spokes.** Restock has Peg top your potions back up as you get home, the job clerk takes new jobs and cashes in finished ones, and the pond line casts a few times in the pond while you're away and hands in the Fisher's challenge.
- **Faster.** Long runs and Idle take about a third of the processing they did, mostly from quicker pathfinding for monsters and Auto.
- **More to find.** Every boss has its own unique now, six more uniques can drop anywhere, elites have four new powers, and three new crops grow in the fields.
- **Stash limit.** The stash holds 500 pieces; past that, Peg buys the cheapest at the end of a run. If the browser ever runs out of room to save, the game says so.
- Chore wheel: the Valet fills empty gear slots from your stash after each run.
- Fixed: the smith's slot gamble could hand over a unique for a different slot.
- Valet add-ons from Tobin: slot tags, a ledger that swaps in upgrades by a margin you set, and an eye that ranks gear by one stat.
- The chore wheel is now Tobin's gadgets: a gadget cabinet in your cottage, with an order bell, a clockwork harvester, a pigeon post and the rest, each named in the end-of-run summary.
- Tobin's gadgets stand in town where they work, each with its own sprite, and the gadget cabinet splits them into three tabs.
- Tobin tells you what each gadget does, and where it is, when you buy it.
- Tobin's workshop only shows what you can work towards now, and what you've built moves to a Built tab. The Build bar hides buildings that aren't open yet.
- The fields are four parcels split by a brook and hedgerows. You start with one, and Tobin opens the rest in turn.
- Build mode is a panel across the top of the screen, with the fields below it.
- Workshops turn supplies into other things each trip home: Wheat into Flour, Timber into Planks, Ore into Ingots, Herbs into potions. New crops, a Sprinkler and two Flour meals go with them.
- The town nudges you to get Tobin's hoe early and plant something, and Crop Plots show a + when empty and a ! when ripe.
- The farm factory: everything in the fields runs on dungeon floors. Buildings keep what they make until you take it or a Hopper carries it on, workshops work on what's loaded into them, Threshers pick and replant crops, and a Shipping Bin sells what goes in it.
- The Clockwork harvester, Seed drill and Pot winch are retired: Threshers and Hoppers automate the farm now. If you'd bought them, you get your Heartwood, Contraband and gold back.
- Threshers and Hoppers now face a way: press R or Turn to aim them. Build mode lights up the tiles a building reaches (blue in, orange out, green boosted).
- Farm buildings have an input and an output: each one puts what it makes into the building it faces. New Storehouse, Toolworks, Preserver and Pie Oven; chains can now meet at multi-input workshops.
- Build mode: hold a building's output, set a Hopper to carry one thing only, and lay Wooden Chutes, Long Arms and Big Chests (new "Moving and storage" tab).
- Farm goods now gate Tobin's work from the Grove on. Six new late workshops
  (Fitter, Kiln, Glassblower, Icehouse, Restorer, Void Crucible), deeds spread
  over the Grove, Cinderdeep and the Fen, six meals that use old supplies, and a
  "you're N levels under it" note in the dungeon list.
- The late dungeons need a road built by Tobin before you can enter: big supply,
  farm-good and gold costs that take a stretch of idling to line up.
- Tobin's war drum adds a Hard switch to the late dungeons: monsters start a level
  above you, with more supplies and gold.
- Challenge modes for the late dungeons (Hard, dry run, lights out, swarm), each
  boss's trophies for a new Feats wing in the museum.
