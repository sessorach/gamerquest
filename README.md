# GamerQuest

A turn-based, pixel-art dungeon crawler for the browser, sitting on top of an
idle town-building and farm-factory game. Mix up to three classes on top of a
base Adventurer, clear dungeons by hand, then let Idle farm them while your
town grows.

**Play it:** https://sessorach.github.io/gamerquest/ (GitHub Pages, built from the
`claude/first-playable` branch).

To run it locally, serve the folder (`python3 -m http.server`) and open
`index.html`. `?unlockall` in the address counts everything as built, for testing.

Art: [1-Bit Pack](https://kenney.nl/assets/1-bit-pack) by Kenney (CC0). Our own sprites for fish, junk, supplies and a few monsters are drawn in the same style, in `data/pixels.json`. Sound effects come from Kenney's [Interface Sounds](https://kenney.nl/assets/interface-sounds), [RPG Audio](https://kenney.nl/assets/rpg-audio) and [Impact Sounds](https://kenney.nl/assets/impact-sounds) (CC0), in `assets/kenney-audio`.

## The game in brief

**The loop.** You run a dungeon, bring home its supplies, and spend them with
Tobin the carpenter. His buildings open new classes, new conveniences (Auto,
Idle, Repeat, gear sets, gadgets) and the roads to later dungeons. You play a
new dungeon by hand until you can clear it, then farm it on Idle while you
work out your next build. A full career to level 100 and the Hollow Gate is
about 26–30 hours, most of it idling.

**At a glance**
- **Dungeons:** 12, from the Goblin Warren to the Hollow Gate, each with its own
  layout, monsters, boss, unique and supply. Elite packs with random powers,
  found jobs, fishing spots and quest characters turn up on the way down.
- **Classes:** 24, plus the Adventurer you always are. Bring three at a time.
  Each has 4 abilities plus one from the Practical, a passive, and a talent tree that
  ends in a capstone trial. There are six of each kind:
  - *Engines* make mana: Warrior, Rogue, Esotericist, Cartographer, Angler, Gambler
  - *Damage:* Mage, Pyromancer, Ranger, Necromancer, Hexbow, Paymaster
  - *Resilient* ones heal you or build up Guard: Priest, Paladin, Apothecary, Publican, Mason, Beekeeper
  - *Utility:* Druid, Goose Herder, Fieldhand, Bard, Beastmaster, Clockmaker
- **Gear:** random drops by rarity and item level, 63 uniques (every boss has
  its own), a smith to gamble with, an enchanter to rework bonuses, gear sets
  and a Valet that equips for you.
- **Town:** Millbrook. Tobin builds class lots, cottage upgrades, gadgets and
  roads; you place field buildings, crops and a whole farm factory in the
  fields south of town.
- **Side systems:** fishing (pond, dungeon spots, rare fish, the Fisher's
  challenges), the tavern (meals that buff your next runs), and the museum
  (six wings to fill, each paying a bonus).
- **Endgame:** the Delve (an endless dungeon for testing builds), Hard and challenge modes on the late dungeons, boss trophies for
  the museum, capstone trials, land deeds and gold sinks.

**Where the design lives:** `design/DESIGNER_NOTES.md` (decisions),
`design/PROGRESSION_GATES.md` (what gates what), `design/AUTOMATION_SCHEDULE.md`,
`design/BALANCE_BASELINE.md`, `design/DUNGEON_DRAFTS.md`, `design/TOWN_AND_IDLE.md`
and `design/todo/IDEAS_BACKLOG.md`. `tools/` has the balance bot
(`bot.mjs`), the career simulation (`career.py`) and the early-game schedule
(`early.py`).

**Our playtester:** Biscuit, an agent that plays the game like a person would.
His diary, feedback and drawings are in [`tools/petgamer/`](tools/petgamer).

## Update notes

Grouped by part of the game, newest last in each group. They describe how
things work now; earlier versions that were later replaced are left out (the
full blow-by-blow is in the git history).

### Combat and the dungeon screen
- Turn-based, played back in order: you, then each enemy. Shots and spells fly
  and land, melee lunges, numbers float, and an aiming preview shows where an
  ability goes. Shots aim at any enemy in sight and in range.
- Health and Guard sit just above a 5-slot ability bar, with Enter always on
  the bar (Descend, Go home, Pray). Minimap, objectives and log fold away.
- Mana comes from the stairs, levelling up, your classes' engines, a few
  abilities and staves. Each flight of stairs gives back 25% Health and 15% mana.
- Dual wielding is two hits a turn; two-handers hit harder; bows shoot anything
  in sight up to 5 tiles; staves give spell power and mana per kill.
- Monsters above your level hit harder and take longer to kill; ones below you
  are softer, and pay less XP the further below they are.
- Elites: named, tougher monsters with random powers (Mighty, Vampiric, Thorns,
  Giant, Slinger, Rallying, Warband and more) and an escort. They drop extra loot.
- A fall loses what the run found (gold, gear, supplies) but keeps XP and quest
  progress. Escape Scrolls only work with no enemy in sight.
- Diamond wipes in and out of dungeons, a checkerboard wipe for Escape Scrolls,
  and sound for combat and town, with a quiet setting for Idle.

### Classes, abilities and talents
- Every class adds its full stats, so adding one never costs you anything.
  Spell power from any class powers every spell.
- Abilities come over class levels 1–50. The training hall has your bar, the
  class list and the talent trees, with "Points" and "for your bar" tags.
- Talent trees open a tier for every 3 points spent in the tree, with a free
  milestone talent per tier and a capstone at tier 7. 33 points total: one
  capstone and a second tree most of the way. Half of each tree improves
  abilities, half is broader. Reset all is free in town.
- Capstones need a trial: clear the Hollow Gate as that class with a condition.
- Classes come from Tobin's lots in town: build the lot, its teacher moves in
  and sends you to the next dungeon. The Apothecary comes from the Guild Hall.

### Dungeons and quests
- 12 dungeons over levels 1–100, each with its own layout: Warren rooms,
  Briarwood thickets, Greyvein's cave tunnels, Grove glades, Underways sewers,
  the Bastion's walls, Fen islands, the Spire's round floors, the Hollow Gate's
  platforms over the void.
- The first three dungeons are short; from the Grove on they get much longer,
  with loot spread thinner per floor.
- The late dungeons need a road built by Tobin before you can enter.
- Quest markers (! and ?), a job board with special quests and bounties, 43 kinds
  of found jobs (collect, slay, hunt, locked caches), and story characters who
  move to Millbrook. Every reward waits to be handed in back in town.

### Gear and the market
- Rarities from normal to unique; magic bonuses include gold found, XP and magic
  find. Potions, scrolls and gear are carried by monsters and drop when they die.
- The market is a walk-in room: Peg's potion shelves at the front, and the smith
  out back once the forge is built. The smith gambles: pick a slot and pay, and
  he brings out a random item at your deepest dungeon's level.
- The enchanter's bench reworks one bonus on equipped gear, for a price that
  climbs each time. Gear sells for half what it once did.
- The cottage is a walk-in room: a gear stand (equip from
  your stash, up to 500 pieces), loot bucket (filter and sell in bulk, once
  Tobin builds it), gear rack for sets, Saved items chest, shelf, creel and mirror. Drag
  gear onto a slot to equip it.
- You carry 3 Health Potions, 2 Mana Potions and 1 Escape Scroll into a run;
  spares wait on the cottage shelf.

### Auto and Idle
- Auto (F) fights, explores, picks up loot, runs quest errands and fishes. Auto
  abilities use your bar in an order you set, with conditions (Health under,
  mana under, enemies in sight).
- Idle plays the whole dungeon by itself; Repeat goes straight back in, and the
  route board sends Repeat through a list of dungeons.
- Every piece of this is something Tobin builds, from the trail map to the
  signal bell. Idle arrives at the end of Greyvein, about 45 minutes in.

### Tobin, the town and the fields
- Tobin moves in after the Warren. His workshop shows only what you can work
  towards, with a "Later" divider and a Built tab, and he introduces each
  gadget when you buy it.
- Millbrook has a town proper with fixed lots for class buildings, and four
  parcels of fields south of town, opened in turn. Land deeds sell more.
- Field buildings give small run bonuses (XP, gold, magic find, supplies,
  crowded floors, elite packs). Each copy costs more and two of a kind side by
  side work worse, so layout matters. They can be moved or taken down for a
  full refund.
- Build mode is a panel across the top, with tabs, picture tiles, and green
  marks on what you can afford.

### The farm factory
- Everything in the fields runs on dungeon floors cleared, so it all shares one
  clock. Crop Plots grow, Chicken Coops and Beehives produce, and workshops turn
  one good into another: Mill, Bakery, Sawmill, Smelter, Apothecary, Still,
  Toolworks, Preserver, Pie Oven, and six late workshops for Tobin's bigger jobs.
- Buildings hold what they make and put it into the building they face. Hoppers,
  Long Arms and Wooden Chutes move goods; Threshers pick and replant crops;
  crates, Big Chests, the Storehouse and the Shipping Bin store, collect or sell.
  Build mode lights up what each building reaches.
- Farm goods gate Tobin's work from the Grove on, so the factory is part of the
  main path, not a side game.
- The Mint strikes Ingots into Coin, which only sells. Money Changers next to it
  speed it up.

### Gadgets (automation)
- A gadget cabinet in your cottage switches every gadget on or off. The gadgets
  stand in town where they work: an order bell (restocks potions), pigeon post
  (jobs), dumbwaiter (meals), curio cart (museum), clockwork rod (pond), sorting
  chutes (sell gear by rule), wager box (gamble), and the Clockwork valet, which
  fills or upgrades gear slots by rules you set.

### Fishing, the tavern and the museum
- Fishing at the town pond and in the Grove, Underways and Fen: fish, junk and
  rare fish, rod upgrades, bait, the Fisher's milestones and his rotating
  challenge, paid in Fisher's Tokens.
- The tavern cooks meals that buff your next few runs, from fish, field produce
  and each early dungeon's own ingredient. Hilde has a rotating special.
- The museum has six wings (fish, junk, monster trophies, relics, supply heaps,
  and boss trophies from challenges), each with a bonus at half and full.

### Endgame
- Level 100, with an XP curve that rewards the deepest dungeon you can handle.
- Hard and challenge modes (dry run, lights out, swarm) on the late dungeons,
  each won once for a boss trophy.
- Gold sinks: roads, deeds, the enchanter, the smith and the wager box.

### Latest

- **The Practical.** Three short puzzles for every class, in the Training hall. Everything's lent and there's no luck in it, you can see what everyone's about to do, and you can take back as many turns as you like. Pass all three and you learn the class's last ability, so the old ability quests are gone. If you'd finished one, you keep what it gave you. The idea's Hobnob's.
- **Easier to learn at the Practical.** Early lessons have a little more slack, the hints are clearer, and the tab tells you to hold a button to see what it does. The Druid's sign and Shadowstep's description were wrong, so they're fixed.
- **More to go on at the Practical.** You can read the class's passive there, a ring shows where Disengage will land, and the Necromancer's first room is a fairer one.
- **Ability notes** for Disengage, Shadowstep, Raise Dead, Radiance and a few others said "undefined" where their range should be. They don't now.
- **The Auto abilities page** says who builds the conditions if you haven't got them yet, and tells you when two of them can't both be true.
- **Big summons on Auto.** Sort it for me has the Treant and the Bone Golem wait until you're over 75% mana, so they don't eat what your heals need.
- **Eight Biscuits, eight new games.** They're each playing a different way, to find where people get stuck. From their first couple of hours:
  - **A new class can't get lost any more.** If your ability bar's full when you put one in, its card in the Training hall says so and offers it a place. So do the dungeon list and the Next: line.
  - **The Next: line brings up the Sawmill** once you've got Idle, since Tobin's next few jobs all want Planks. It says when the Sawmill's empty, too.
  - **Sell all leaves a quest's weapon alone,** along with whatever you put down to hold it.
  - **The Next: line plans the road for you.** All eight got stuck at the Siege ladders with an empty Sawmill, so once you're waiting on a road it names the next workshop to build, then the Handcart that keeps them loaded, then how much more Timber it'll take.
  - **Leaving before you've cleared a floor isn't a trip home** any more. It used to restock the Trader for free. Her crates come in by the floor now, four for each one you clear.
  - **A finished job pays the classes that did it.** You could save up jobs, put a brand new class on and hand them all in, and it was level 45 without a fight.
  - **So do hunts and story quests.** A hunt that took a few trips splits its XP by how many kills each set of classes made, and a quest's XP goes to whoever finished it, not whoever's on when you talk.
  - **Acid Flask** gets half as much again from spell power, like the other big spells.
  - **The Next: line** says when your Crab Pots are full (a Hopper can empty them), and when town business piles up.
  - **Falling in the Delve** always puts you back in what you came down in, even if you'd changed since.
  - **The Old Ridge tells you** when a level has room for more towers than you brought from the last one.
  - **A new class learns from every fight.** On kills worth 1 XP the odd point always went to your first slot, so a brand new class could clear the whole Warren and get nothing. The slots take turns now.
  - **Gear in a set is safe from the loot bucket,** like it already was from Sell all. Saved items stays within its limit when you switch sets, and deleting a set asks first.
  - **Wren's quest names the right floors.** It still said 3 or 4, from when the Underways was short.
  - **"Never the same ability twice in a row"** wants at least 20 abilities used, so turning them all off doesn't count.
  - **One of each rare fish** on your trophy wall. Copies go back in the creel.
  - **Workshops share better.** A Handcart keeps the Ingots for whatever your next road needs, so the Toolworks can't take the Fitter's. The Next: line also says when a workshop's full, and when to save for a Handcart.
  - **The Old Ridge pays for a repeat** once you've cleared another dungeon floor, not every time you press Try again.
  - **Thornwick Grove and the Underways are tougher.** Idle was clearing them ten times out of ten from the bottom of their level range.
  - **Jobs you find inside a dungeon** have their proper names on the job board, and say what they really pay.
- **A third look at the classes,** and Biscuit can tell all the look-alikes apart now. What changed:
  - **Backstab** hits harder but takes two turns to come back. If it kills something, it's ready again right away.
  - **Execute** costs nothing if it kills, not even your turn.
  - **Taming's easier.** Anything one hit of yours would finish will listen, not just what's under half Health. Look for the paw print. When you're playing by hand, your beast holds off for two turns so you can get there first.
  - **Loose Everything** does nearly twice as much, and **Throw Goose** costs 4 mana, down from 5.
  - **Auto keeps Guardian Spirit** until you're hurt, and lets a harder hit go ahead of an area attack that'd only catch one enemy.
  - **The Esotericist's bar** has a small blue +2 on anything that'll give you mana back.
  - **Showground bosses knock down the Mason's wall** if they can't get round it. You used to be able to stand behind it all day.
  - **A full stash never sells something you took off yourself,** or anything a gear set uses. Biscuit lost a shield that way.
  - **The end card tells you when you were never hurt enough to need a heal.** It was blaming your mana. The Showground counts as your last run, too.
- **Biscuit went back for another look at the classes,** eight of him again. What changed because of it:
  - **Aimed Shot and Holy Strike** hit harder but take two turns to recharge, so everything else on your bar gets a go.
  - **Big attacks cost less.** Fireball, Flashfire, Firestorm, Arcane Blast, Starfall, Holy Wrath, Cleave, Ricochet, Loose Everything, Acid Flask, Forgotten Rite and a few more. Auto saves up for them from further away too.
  - **The Mason's Buttress is real wall.** Three blocks go up between you and whoever's coming, and they have to knock them down. Arrows can't get through either.
  - **Execute does 400%** and costs less.
  - **The Beastmaster starts with a rat.** Anything better, you'll have to tame.
  - **The Bard's Marching Song is 30%,** and the Esotericist gets its mana for anything that isn't one of your last three abilities, not two.
  - **Spark Arrow jumps to two more enemies,** not one.
- **Whoever a new building brings is there as soon as it's built.** Wren used to take a run or two to show up at the Card den. Empty lots tell you what Tobin wants for the building, once you can get it.
- **The "When" button makes more sense on heals.** It says "Once you need the Health" now, not "Always".

- **When each class opens, all 24 of them.** The first eight come two of each kind, before you're through the Bastion. After that there's a new one about every hour and a half, if you buy them as they turn up. The Guild Hall's teachers each want to see you've tried a different part of town first: the farm, fishing, the pet house, a Kiln, the tavern, Tobin's gadgets, the notice board, the Showground, the smith. Their fees are lower, and paid in supplies you've just started finding. The whole list is in [design/CLASS_UNLOCKS.md](design/CLASS_UNLOCKS.md).
- **Auto can wait for a crowd.** With the Tactics board, an area attack can have the condition "Would hit 2+, or a boss". Sort it for me puts your area attacks at the front of the list and sets that up. Fireball and the like go where they'll catch the most enemies now, not at whoever's nearest.
- **Auto saves up for the big ones.** It holds the cheap attacks back for a few turns when something better's ready and nearly paid for.
- **Biscuit played all 24 classes,** eight of him at once. What changed because of it:
  - **Big spells hit like big spells.** Starfall and Firestorm count your spell power twice, and Fireball, Flashfire, Holy Wrath, Forgotten Rite and Corpse Explosion half as much again. Wildfire does twice what the Burn had left.
  - **The end card gives credit to buffs,** with "Harder hits from", "Softer hits from" and "Turns nobody else got".
  - **Taming's free,** and anything that's ready to come home with you has a paw print over it.
  - **Field Brew works every other floor,** and Blessing makes your next Mend free.
- **The classes at the back got a lift:** the Priest, Bard, Necromancer, Angler, Cartographer, Hexbow and Paladin. Skeletons are tougher and you can have three. The Esotericist's Recollection costs 3 mana.
- **All 24 classes played against each other,** 176 sets of three. The Paymaster was way out in front, so Small Change costs 6 coins now and armor stops some of it. The Priest, Bard, Hexbow and Necromancer each get a bit more out of their passive.
- **The last five classes, which makes 24,** six each of engines, damage, resilient and utility.
  - **The Paymaster** (damage) pays for everything out of a purse instead of its mana. Throw change at people, hire some help, or pay an enemy to change sides. It never touches your own gold. Sabine teaches it, once she's seen your Mint.
  - **The Beekeeper** (resilient) has bees that sting whoever's nearest every turn, and you get the Health. Tansy Combe teaches it if you've got a beehive.
  - **The Bard** (utility) always has a song on, and changing it doesn't take a turn. Four songs, four different things to be good at. Lark Penhallow teaches it, after enough dinners at the tavern.
  - **The Beastmaster** (utility) has a wolf, or whatever else you've tamed. It stays yours from trip to trip. Rusk teaches it if you've got three pets.
  - **The Clockmaker** (utility) gets every sixth turn of a fight to itself, and can go back four turns when it's all gone wrong. Hettie Cogg teaches it, once you own five of Tobin's gadgets.
- **The Training hall sorts your classes by kind,** with a tab for each once you've got a lot of them. So does the Guild Hall.
- **Four more classes, which makes twenty.** The Guild Hall teaches all of them, later on in the game.
  - **The Gambler** (engine) gets an ability for free every so often, and never knows when. Fitch wants to see that you've bought 80 things off the smith without knowing what they were.
  - **The Hexbow** (damage) uses your weapon damage or your spell power for everything, whichever's bigger, and its shots jump from one enemy to the next. Ilse and Brenna teach it together.
  - **The Mason** (resilient) builds a wall of Guard by standing still, throws bricks off it, and then drops it on everyone. Tobin's cousin Hob teaches it.
  - **The Fieldhand** (utility) puts up scarecrows for them to hit instead of you, and grows brambles where they're trying to walk. Marla Tillwright teaches it.
- **Enemies come straight at you** instead of drifting off to one side on the way, so your traps and brambles catch what you'd expect.
- **The end card says what else you used,** for abilities that don't do damage or healing. "Also used: Shortcut 12 times."
- **The Angler,** the sixteenth class and the fifth engine. Cast hooks an enemy and drags it to you, or drags you to it if it's a boss. It makes mana from company: 4 for everyone who gets next to you, and 4 again for everyone you reel in. The Fisher teaches it at the Guild Hall, once you've cleared the Sallow Fen and caught 45 fish.
- **The Warrior's a front-line fighter now.** Iron Strike is gone. Payback hits harder for every hit you've taken since the last one, Cleave gives mana back for everyone it hits, and the new Outnumbered talent means a crowd around you hurts less. The mana when you're hurt stays.
- **The Paladin has the Guard.** Half of what Holy Strike does goes into it, and it piles up.
- **The Goose Herder can throw the goose properly now.** It wasn't counting as a throw, so the Splash Landing talent did nothing and the capstone couldn't be finished. Auto throws it at a boss first thing.
- **The Publican's A Round** knocks a quarter off the tab from the start, and Stew Pot costs 5 mana. A new talent, Put It on His, lets an enemy that dies next to you take a fifth of the tab with it.
- **The Cartographer's Shortcut works on Auto.** It takes one along the way it was going anyway, when there's nobody about and mana to spare.
- **Fixed:** an ability you put on the bar while another class was on the bench could end up behind that class's always-ready attack, and then Auto never used it.
- **Fixed:** the end card says who hit you, not "Your tab".
- **Three new classes,** all taught at the Guild Hall. That makes fifteen.
  - **The Publican** puts half of every hit on a tab and pays it off over five turns. Hilde teaches it, after the Ashen Bastion, once you've eaten enough of her meals.
  - **The Cartographer** makes mana by seeing new ground, and can draw in the map through walls. Edda Quill teaches it, after Galecrown Spire, if you're the sort who checks the corners.
  - **The Goose Herder** has a goose. It can't be hurt, and every other turn somebody has to deal with it instead of you. It turns up after Frostfang Pass, once you've answered that chain letter.
- **Old Wenna's capstone trials** can be done in any order, and she only offers the ones for classes you've got.
- **The guild's prices** have commas in them.
- **Thirteen new classes, on paper.** Biscuit's ideas and ours, what would work and what wouldn't, and where they might unlock: [design/CLASS_IDEAS.md](design/CLASS_IDEAS.md). There's a goose.
- **Call the Hounds costs 6 mana,** down from 10, and its trial moved from the Hollow Gate to the Deepvault. Keen Edge gives +2 weapon damage a rank.
- **Weapons group by type** at the gear stand when you pick the Weapon filter, so your bows are all in one place.
- **The Ranger's harder to hit from range.** Anything three or more tiles away does 30% less to you, on top of taking 15% more from you. It works with any build, bow or not.
- **Bows hit about a third harder,** and that goes for the ones you've already got.
- **Volley's worth its mana.** It does 120% weapon damage, so it beats Aimed Shot as soon as it's hitting two things.
- **Call the Hounds:** they run two tiles a turn now, like the wolf.
- **Fixed:** Auto never used Volley once you had the Pin Down talent, and "Sort it for me" put Aimed Shot first. An area attack also waits on Auto when it'd only catch one enemy and something else you've got hits that one harder.
- **Grove Guardian earns its mana.** Everything within four tiles goes after it for as long as it's up, where it used to be only whoever was close when you called it, and it hits everything next to it at once.
  Auto waits for a crowd, or something big, before planting it.
- **The crow does less of the damage** and the wolf more. It still makes what it's pecking hit you softer, which is what it's for.
- **Your summons leave the hoods to you.** In the Showground, a wolf could pick the wrong one of the three and get you the knives.
- **Fixed:** the end card said a heal you never used was "waiting on the conditions you set" when it was really out of mana on the turns you needed it.
- **The Druid's a summoner now.** It starts with Summon Crow, a bird nothing can hit that makes whatever it's pecking hit you softer, archers first. Then Entangle at 10, Call Wolf at 25 and Thornskin at 40,
  with Grove Guardian from its quest. It heals you a little every turn too, whatever's on your bar. The talents are new, and points you had in the old ones come back to you.
- **The wolf's quick.** It runs two tiles a turn, so it gets to the fight before it's over.
- **On a phone, the bar stays put** when you've got company. Summons of a kind share a tag, next to the floor.
- **Fixed:** the class pages show the mana and cooldown you'd really get, with your talents counted.
- **Idle can hand you the hard part.** In the Delve it can stop ten floors short of the deepest you've been, or at every landing, and give it back to you. It's "Down the well" in the Menu, under Auto and Idle.
- **You'll know when the ladder can go further.** The well and the end card say so once you've been deep enough, and whether you've got what Tobin needs.
- **See what Auto will do.** The Ability bar tab in the Training hall shows the order Auto goes through your abilities, with a button that sorts it for you. It also says if nothing on your bar heals
  you or makes mana, and what would.
- **Delve bosses are tougher,** and the end card says how much Health you had left after each one. The Delve pays less XP than it did, about two thirds of what a dungeon would.
- **Martyr's Shroud gives a third less Guard.** It was well ahead of every other unique you can put on.
- **Three uniques do something new:** Hedge Knight's Buckler can stun, Gravedigger's Gloves carry a hit on into the next enemy, and Gambler's Knucklebone makes your next hit a crit after you dodge.
- **The gear lists have a Uniques filter.**
- **Uniques are worth finding.** All 63 are reworked, and each does something no other gear does: hit with your armor, set a crit Burning, leave you on 1 Health instead
  of dropping you. They used to be missing the stats a plain item has, so a good rare beat them. The ones you already own have changed too.
- **The Delve's a slog now.** It gets a level harder every two floors where it was every one, the floors are bigger, and there's a boss every five. Gear keeps getting better until it's ten levels
  over yours, or for as deep as you can get at level 100, and any boss can drop its own unique at that level. Your depth and your ladder carry over at the same level.
- **The end card says more.** What hurt you most, and why something on your bar never got used: not enough mana, something else always going first, your
  own conditions, or it isn't on your Auto list. An ability you've switched off for Auto is marked on the ability bar, and the dungeon list says so if
  you've got an empty class slot.
- **Fixed:** closing the game in the Deepvault and coming back gave its elites twice the Health. Bosses in the Delve paid far too much XP, and its later
  floors paid too little of everything else.
- **The Delve.** Once you've cleared the Underways, the bottom drops out of the old well by the pond, and it doesn't stop. It keeps getting
  harder, and each floor could come from any dungeon you've opened. Every ten floors there's a landing, where everything you've found goes up to
  town in the bucket, with a rare waiting the first time you get there, or sometimes a unique. Tobin can build a ladder down so you don't start
  from the top. It pays about two thirds of a dungeon, with no supplies, and it keeps a list of how deep each of your builds has got. Idle and Repeat
  both work.
- **Falling costs less.** You keep half the gold you found and your best find: the rarest, then the highest level. Two new upgrades from Tobin, the
  Hidden pocket and the False-bottomed bag, bring that up to three finds and 75%. An Escape Scroll still saves the lot.
- **What did the work.** After a run, the summary says where your damage, healing and mana came from, who took the hits, and what never got used. The
  Training hall has the numbers, under Last run.
- **Save for the boss.** A new setting for the potion belt: Auto leaves your last one or two of each potion alone until the bottom floor.
- **The Paladin.** Zealot makes Holy Strike cost 1 mana, not nothing. Devotion works now (it never had), and Ready Shield brings Shield Slam back sooner.
- **The Esotericist.** Short Memory moved from near the top of the tree to near the bottom, and Flow took its place. Changing buttons matters again.
- **Auto's starting order.** A new attack that recharges goes ahead of ones that don't, so it gets used.
- **Short versions pay a bit less late on.** One win in the Deepvault's used to cover a third of the Gate's bill.
- **Biscuit finished a third game,** and beat the last boss by hand. His [drawings](tools/petgamer/scrapbook/game-3-moments.md) and his
  [review of the late game](tools/petgamer/scrapbook/game-3-review.md) are in the scrapbook.
- **Short versions, on the Showground's other tab.** Each dungeon squeezed onto one packed floor, with three ringleaders on it. The Drummer makes everything hit harder, the Hexer halves your healing, the Crier keeps sending for more, and so on, until you beat them. Beat all three and you've won. Nothing wakes up until you're close, so look at the map and decide who goes first.
- **The boss acts had a round with Biscuit.** Posters show an act's level, the Goblin Chief has a second swing, and a tall story skips straight to the second half of a fight, the hard bit. If you lose, the end card says what hit you over your last three turns.
- **The Showground is open, off the west road,** once you've cleared Thornwick Grove. It's a travelling show that puts on the dungeon bosses, only bigger, and you fight them by hand: short fights where the floor shows you what's coming and there's a trick to each one. There's one for every dungeon. Losing costs nothing, and a win pays that dungeon's supplies. The design is in [ARENA.md](design/ARENA.md).
- **Biscuit has a book of his own:** [everything he knows](tools/petgamer/BISCUIT.md), from every game he's played, with pages he writes himself. He reads it before he plays, or doesn't, if we want to see the game through fresh eyes.
- **The Priest doesn't carry everything on its own.** Martyr gives you Guard once a turn now, not on every hit, and Judgment does half of what you healed as damage. Healing is as good as ever, but a late dungeon still wants a plan.
- **You tell the smith what kind of piece to make,** as well as the bonus. It starts on the kind you've got equipped, so a build with a shield doesn't end up with a two-handed axe.
- **Crop plots tell you about the Thresher** once you can build one, and the Icehouse says Crab Pots catch fish too.
- **"Better gear" means better for you.** The ▲ marks, the "Next:" line and the loot bucket went by rarity and item level, and following them could leave you weaker. Now they look at what your build gets out of a piece: spell power if you cast, damage if you swing, and less for more of something you've already got a lot of. The marks are in your bag on a run too.
- **The clockwork valet and your gear rules go by the same thing.** The valet doesn't swap in something that does nothing for you, and the sorter doesn't sell something that does. The valet's margin is a share of your Health now, not item levels.
- **Anything the smith makes for you has your name on it,** and selling in bulk leaves it alone.
- **Rare gear has 36 names, up from 10,** so you don't end up with three different Old Leather Caps.
- **Falling somewhere new says what's hard about it.** In a late dungeon you haven't cleared, there's one more line on the screen, the same one the dungeon list has.
- **The next dungeon says what's hard about it while you're still saving for the way there,** so you can level the right class before you go. It used to say so only once the way was open.
- **The Rogue makes more mana.** A critical hit gives 3 now, from any distance, so it can keep a Mage or a Pyromancer going as well as fight up close. Backstab does 160% weapon damage, up from 140%.
- **The Esotericist is easier to keep going.** Only the last 2 abilities you used count as recent, down from 3, so any three in turn always pay.
- **Auto knows how to play them both.** With a Rogue, it finishes off an enemy next to you before it heals, because the kill dazes the others, and it doesn't Shadowstep into the middle of a pack. With an Esotericist, it goes for attacks you haven't used lately.
- **A kill from full mana isn't wasted.** What it gives you goes toward the ability you just used.
- **Idle doesn't get stuck across a chasm.** With a job to hand in and an enemy in sight that it couldn't get to, it could walk back and forth for ever.
- **The Auto abilities list fits on a phone.** Every ability is on one row, not stacked up five lines tall.
- **Battle Rhythm gives less mana.** The Warrior's talent added up to 3 mana to every hit you took. In a crowd that could be 10 to 18 mana a turn, more than you could spend. Now it adds to every other hit. The Warrior still gets 2 mana from each one without it.
- **The last six dungeons are each hard in their own way.** The Bastion's knights shrug off weapons, the Fen's dead curse your healing, the Spire's casters blink away from you, Frostfang is one wolf pack after another, the Deepvault has a few enormous guards, and the Hollow Gate has some of everything. The dungeon list says what you're up against. No one build clears them all, so it pays to try your other classes. XP, gold, gear and supplies for a clear are about what they were.
- **The Ranger's Aimed Shot is stronger and cheaper:** 180% weapon damage, up from 150%, for 2 mana instead of 3, and armor doesn't slow it down. It was a good bit behind the Mage's Magic Missile at the same cost.
- **Sell all at the gear stand.** One button sells everything you haven't got equipped. It asks first, and says if you're about to sell something better than what you've got on. You can also drop a piece on the box next to it to sell just that one.
- **The loot bucket is pickier.** It can sell several rarities at once, only gear under a level, or only gear worth less than a price, and it remembers what you picked.
- **Dragging gear works with a finger,** in the bag on a run and at the gear stand. Hold an item to pick it up, and a tray slides in with the slots it fits. Two quick taps equip it. On a phone, the bag opens on what you found.
- **Town pages fit on a phone.** The market's Buy buttons ran off the side of the screen, and your gold was printed over some titles.
- **You can always get home from the results screen.** On a phone, a long list of loot and finished jobs could push "Back to town" off the bottom, with no way to scroll to it. It's at the top now, and the list scrolls under it. Every pop-up fits the part of the screen you can see.
- **Tapping the minimap walks you there by default.** To turn it off, open the menu, then Display, and set Minimap to Just a map.
- **The last boss is yours the first time.** Idle goes as far as the Patron's floor and stops there. Once you've won, it can do the whole dungeon.
- **Four late dungeons hit harder:** Sallow Fen, Frostfang Pass, the Deepvault and the Hollow Gate. Biscuit idled most of them on his first try, so monsters there have a bit more Health and do 15 to 30% more damage. XP and loot are the same.
- **Idle no longer stands praying at the end of a run.** If a boss fell on a wayside shrine, the way home opened on the same spot, and Enter only ever prayed.
- **Biscuit finished the game a second time,** with his notes from the first. 24.6 hours instead of 28.2, and 12 falls instead of 29. He wrote up [what changed](tools/petgamer/scrapbook/game-2-second-time.md), and drew [a few pictures](tools/petgamer/scrapbook/game-2-moments.md).
- **Trials say why they didn't count.** If the Mire Mother wasn't Rooted at the end, the results card tells you.
- **You can't get stuck behind your own buildings.** Leave build mode in a spot you've closed off and you climb out.
- **Workshops say when your Handcart is saving something,** instead of telling you they've run out.
- **Fishing in long dungeons pays what it used to.** Spots turned up once per floor, so Sallow Fen was handing out about 90 catches a run. It's more like 20 now.
- **Tap a building to open it,** even if you've walled it in. Build mode has an Open button too.
- **The Handcart follows the whole chain.** If Tobin's next road wants Fittings, the Smelter making the Ingots for them gets its Ore as well.
- **The hoe is part of the Farm tools now,** and build mode lists everything they open.
- **The results card says which potions you drank.**
- **Build mode says what opens the rest.** Instead of "+9 more later", it names the job at Tobin's workshop that unlocks them and what it costs. "Next:" suggests it once you've got Idle and a first workshop.
- **Workshops that run dry** get a line on the results card, with what they're out of.
- **New classes say how fast they catch up.** The training hall shows how far one more level's worth of XP would take a class that's well behind the others.
- **Falling after the boss** tells you the boss was dead, and that it only counts once you're out.
- **A new ring goes over your weaker one** when you double-click it.
- **The smith explains himself.** His page says what his item level goes by, and how ordering a rare compares with taking chances. "Next:" gives both prices.
- **Tobin warns you about Idle.** The Waymarkers say what it won't do until you've got the Practice dummy and the Potion belt.
- **Clearing the last dungeon means something.** The first time, the results card says what it took you, everyone in town has a line about it, and "Next:" points to the last talents and Hard mode. The game carries on after it.
- **Repeat adds up the whole stretch.** Leave it running and the results card opens with the total: clears, gold, XP, supplies gained and used, and any workshop that's stopped.
- **Fixed: Idle was getting the bonus for playing by hand**, 15% more supplies. Only runs you play yourself get it now.
- **Replanting is one step.** Pick a crop and the planting list opens, with the same crop ready under Enter.
- **Biscuit finished the game.** His drawings, review and advice are in [his scrapbook](tools/petgamer/scrapbook).
- **The Handcart** loads the workshops touching it from your supplies while you're out, and never goes below the level you set for each thing. It opens after the Underways.
- **Idle no longer stalls on a finished last floor.** With the Priest's Judgment, some kills counted twice and took another monster off the floor, sometimes the boss.
- **Hoppers can feed workshops that need two things.** They only pick up what the building in front has room for. The workshop panel says how to set one up, and where to get anything you've none of.
- **The results screen offers to turn Repeat on** when you own the Signal bell and it's off, and "Next:" says when finished jobs are piling up.
- **Pet house:** pressing Muck out works again. It cleaned up but never saved, and the panel didn't change.
- **"Next:" says which of Tobin's tabs a road is under,** like "Stair irons from Tobin (under Around town)".
- **Better gear tip:** a ring is judged against the weaker of the two you've got on.
- **Workshop:** for something you're farming towards, the card says about how many more clears it'll take, going by your last few. In the late dungeons it mentions the War drum, which opens Hard mode and half again as many supplies.
- **Better gear tip:** it only names pieces that leave you better off. It used to go by rarity and level alone.
- **Workshops in the fields** say when the building they face has no use for what they make.
- **Auto and Idle** follow an enemy that slips round a corner. They could get stuck swapping between two tiles.
- **Training hall:** it tells you a class's talent points come back when you take it out of its slot.
- **Ashen Bastion and the last dungeon:** you can't start a floor inside a wall any more. Auto and Idle used to give up when it happened, about one floor in five in the Bastion.
- **Idle with Entangle on your bar** attacks between roots and heals. It used to swap between the two forever.
- **You can't seal off your own field.** If you already have, the game names the building to move.
- **The Captain's stamp:** 8 Ore and 500 gold at Tobin's workshop, and the job board gets a Hand in all button. Quests still get their own click.
- **The job board holds still** when you hand in a whole row.
- **The log says when armor stops most of a hit,** like "You hit the Slag Golem for 1. Its armor stopped 6."
- **Free milestone talents say so when you get one,** and when you lose one.
- **Hilde's menu puts what you can make first.**
- **The town feast gives better loot** instead of more gold: rare and unique gear turns up twice as often for five runs.
- **The death screen says what got you**, like "An Ash Cultist got you".
- **The way home stays on screen** after a run with a long list of loot. The list scrolls instead.
- **The smith has two tabs**, one for taking a chance and one for ordering, so you can't pay for the wrong one.
- **"Next:" points at the smith** when one of your slots is far behind what he makes and you have the gold.
- **Easier to find, harder to regret.** The Trader and the empty plinth have a ! until you've been to them, and selling a whole pile of potions asks twice.
- **Big things to spend gold on.** The Trader sells one named item at a time (she'll hold it for you) and crates of supplies, the smith makes rares to order, and the tavern can hold a town feast. You can also put a statue of yourself in the square and furnish a room upstairs in your cottage.
- **"Next:" warns you about pricey roads.** While you're working on Cinderdeep, it says the Siege ladders after it cost 16,000 gold.
- **The forge comes up sooner.** "Next:" tells you to save for it as soon as you
  have the Trail map.
- **Potions don't take a turn.** Drink one mid-fight and nobody else gets a go.
  Peg at the market buys your spares for 5 gold each.
- **Clearer next steps.** "Next:" names anyone in town with a job for you, a
  lost ridge level says what got through, and the run summary shows your lowest
  Health.
- **Auto uses your abilities from the start.** Its list fills in from your bar
  once you have the Practice dummy, and it can't get stuck healing for ever.
- **Talent tabs.** One for each tree, marked when there are points to spend.
- **Better gear at home.** The "Next:" line and the dungeon list tell you when
  something in your stash beats what you've got on, and it's marked at the gear
  stand. A full stash gets you a tip about the loot bucket, which won't sell
  your upgrades by accident. An empty class slot gets a tip too. Recharging abilities say
  "3 kills" instead of a skull, and Talents opens on a tree you can spend in.
- **Clearer pointers.** The "Next:" line in town says when Tobin can make an
  early must-have you can pay for, starting with the Trail map for Auto. A full
  ability bar tells you so, and the "You fell" screen is down to three lines.
- **Kinder first dungeon.** The first gear you find gets a banner and a glowing Bag button, the "You fell" screen crosses out what you lost, and jobs done before there's a job board say you'll be paid once there is one.
- **Fixed: monsters starting a floor on top of your summon.** The same mix-up that could put one on top of you.
- **Workshop panels.** Walking into a workshop opens a panel: what it's doing, how long the next batch will take, and buttons to put goods in, take them back or collect what it made. Crates and chests have one too. Nothing goes in unless you put it there.
- **Fixed: Auto stuck on locked chests.** Auto and Idle now leave a locked chest alone until they've picked up its key, then go back and open it. A monster could also start a floor on your own tile, which stopped Auto for good; that can't happen now.
- **The Pilgrim explains things.** The Pilgrim turns up once you've cleared the Briarwood, with a banner. If you kill the Hollow Abbot before that meeting, the hand-in now says what you did when you hand the quest in.
- **Gear stand and loot bucket split up.** The gear stand is for looking over and equipping gear. The loot bucket is now one of Tobin's upgrades (it replaces the Sorting shelves: 12 Timber, 300 gold) and does the filtering, sorting and bulk selling.
- **Centred bars.** On a wide screen, Health, mana and XP sit centred over the ability bar, with Guard and statuses to their left and the dungeon name and Menu to their right. The bars stay put as statuses come and go.
- **Fix: quest chests and quest-givers left behind.** A locked quest chest or a quest character from one floor stayed on the next floor at the same spot, often inside a tree or a wall, where you couldn't reach it. They're now cleared when you take the stairs.
- **Minimap click to walk.** A new Display setting, Minimap: Click to walk. Click an explored spot on the minimap and you walk there. Off by default, no unlock needed. **Forge card** now leads with gambling for gear and only hints at the Pyromancer until it's built.
- **Drag and double-click in the bag.** On a run, drag an item from your bag onto a slot, or double-click it, to equip it; drag an equipped slot back onto the bag to unequip. Same as the cottage.
- **Consolidation pass.** A "New:" banner the first time each part of town opens, and the town hint leads with what to aim for next. The guide only covers what you've opened. Tests now live in `tests/` (`tests/run.sh`). Small voice fixes and dead code removed.
- **Settlers walk in town.** Each resident you let in stands near a spot of their own and wanders a few tiles from it as you walk about. Bump into one to chat; one who lied about their papers admits it.
- **Chute Fork** (6 Timber, 2 Planks): a chute that sends goods out to its left and right in turn, so one line feeds two workshops. Pair it with Hopper filters to sort. **Hand-play line:** the run summary now says when a run counted as played by hand and earned the supply bonus.
- **Settler dossiers.** Once you're mayor, someone asks to move to Millbrook every 4 trips home. Read their dossier, ask Widow Fenwick whether the second claim is true, then let them in or turn them away. Up to 4 homes; each resident brings a small run bonus, or a small minus if they lied and get found out. Applications wait; anyone turned away or asked to leave can apply again later. Town hall, Settlers tab.
- **Board warden and order spike (gadgets).** Board warden (20 Steel, 10 Fittings, 4,000 gold): deals with the notice board each trip home; Tidy (junk and grumbles down, rows told off, never spends gold) or Keep my friends (backs a friend in a row, leaves friends' posts). Order spike (15 Planks, 10 Bread, 2,500 gold): sends out Hilde's orders you can fill that pay at least a set amount, keeping the deputy's reserves. Settings on the Switchboard's Board and orders tab. Gadgets no longer show in town beside a building that isn't up yet.
- **Idling is safe.** Mayor opinions no longer fade each trip home; they only move through your choices. Widow Fenwick's perk is now word of mouth: Fond, goodwill you earn with anyone else counts 1 more; Sour, 1 less. Neglected pets stop losing happiness at 25%, so they keep a little of their bonus and never leave.
- **Notice board waits for you.** Like town business, nothing on it costs goodwill while you're away: junk, grumbles and rows stay until you deal with them (rows stop growing at their last line), and notices still fade. Drafts of the next features, plus an idle audit, in `design/todo/DRAFTS_REVIEW.md`.
- **The notice board.** Goes up beside the job board once you're mayor. Each trip home there's a 75% chance of a new post, up to 6. Notices fade by themselves; junk (Pip's dragon scales) and grumbles (the smith on Peg's scales) cost goodwill each trip they stay up; rows (Peg against the smith over nail prices) grow a line a trip and boil over after the last. You take posts down, pin replies, or settle rows by backing one side or both. 16 posts and 5 rows in `data/board.json`.
- **Field blueprints and the production overview.** Tobin's drafting table (20 Timber, 10 Planks, 800 gold, after the hoe) adds two build-mode tabs. **Plans**: 3 saved field layouts; rebuilding one takes down what doesn't match (full refund, contents to supplies) and puts up the rest, all or nothing, or says what you're short of. **Output**: made, used and net per 10 floors over the last 30 floors, shipping-bin gold, and workshops that are stuck (waiting for goods, or full).
- **Hilde's order board.** A second tab at the tavern holds up to 3 orders from townsfolk (1-3 of one meal, due within 4-7 trips home). Hilde cooks them from your supplies; you get gold (2.5x what the ingredients would fetch in a bin, at least 40 a meal) and, as mayor, 5 goodwill with whoever ordered. A new order every 2 trips home; missed ones just come down. Numbers in `data/cooking.json` under `orders`.

- **Ridge tower paths.** Every tower kind has two paths, after Bloons TD 6, but switchable: each copy can take either or stay plain, free to change any time outside a fight (Towers tab, or under each tower while placing). Each path is a trade laid over the copy's levels, e.g. archer Longbow (+2 reach, slower) or Volley (two arrows, each weaker); bolt Heavy or Repeater; frost bell Deep freeze or Shatter; storm rod Forked or Lightning strike. Data in data/ridge.json, each tower's paths.

- **Wayside shrines and the hand-play bonus.** About 1 floor in 6 has a wayside shrine (a pale blue \*). Press Enter on it and pick one of three blessings for the rest of the run, from ten (Health, crit, dodge, Armor, spell power, gold, XP, supplies, magic find, or a full heal). Auto and Idle walk past them. A run played mostly by hand (at most a fifth of actions on Auto) also brings home 15% more supplies. Data in data/boons.json.

- **Museum bundles.** 21 themed bundles across the wings, after Stardew's Community Center: a room for each dungeon (its beasts and its supply heaps), plus Pond life, Prize catches, Wild waters, Lost property, Far-flung junk, the farm fair, Workshop goods, Fine goods and the Rogues' gallery of bosses. Fill one and Ottilie pays once: gold and supplies, and for some a small permanent bonus. A Bundles tab on her page shows each one's progress; the curio cart's line says when it fills one. Data in data/museum.json, bundles.

- **Mayor business follows the town's mood.** Random business is now drawn with weights, after Reigns: people sore with you make more of it, a glum town draws town-wide business, a full purse (20,000+) draws money asks and an empty one (under 1,000) fewer, a stack of 200+ of a supply draws business that wants it, and business decided recently comes round less. The town hall says why each piece turned up. Numbers in data/mayor.json, weights.

- **The switchboard, and gear rules.** Tobin's gadget cabinet is now the **Switchboard**: one wall of levers in your cottage for everything that works while you're out. Tabs: the gadgets (by group), **Gear rules**, **Auto and Idle** (the Menu's settings), **Deputy** (once you're mayor), plus the Ridge horn, Route board and Gambling. **Gear rules** replace the sorting hatches' on/off switches: a list read top to bottom, each rule `rarity · level · stat → sell / save / keep`, first match wins. The hatches and the valet's eye unlock what a rule can test and do; rules you can't use yet show greyed with what they need. Old saves turn their hatch switches into rules. The clockwork valet's settings sit on the same tab.

- **Pets, more of it.** The pet house holds 1, then 2, 3 and 4 with Tobin's upgrades (the new palatial house is the last). About 1 stray in 25 is a rare variant (golden, silver, ghostly, ember or starry) with its bonus ×2.5. The house gets messy as you clear floors; past half, pets get glum twice as fast, and when it's filthy no stray moves in. Muck out by hand, or later buy the muck rake and the toy box gadgets, which with the pet sitter automate all pet care.
- **Pets (designer asked).** Tobin can build a pet house by your cottage (20 Timber, 15 Scrap, 400 gold; bigger at 4 and 7). Then a stray turns up on about 1 floor in 20, marked with a ♥: walk into it and it follows you home (it bolts if you fall). Twelve kinds, one or so per dungeon, each eating its own food from your supplies and giving a tiny bonus (about 1%) scaled by happiness. Happiness drops 1 per 3 floors cleared; feed, brush and play each trip home, where each pet has a favourite toy to find. The pet sitter gadget (20 Vegetables, 10 Eggs, 1,500 gold) brushes everyone and feeds anyone under 60. Data in data/pets.json.
- **Ridge upgrades gated by ridge progress (designer asked).** A tower or tower upgrade that costs a dungeon's supply now needs the ridge levels that dungeon opens to be reached, on any map, as well as the supplies. A player who comes back to the ridge late and rich can't buy towers past the puzzles; they climb the tiers in order with towers at the strength each tier was tuned for. The towers tab says what to reach next.
- **Roads out of town (designer asked).** The dungeons and the Old Ridge are now exits: the road runs off the edge of the map with a big arrow, and a signpost beside it reads "Dungeons ↑" or "The Old Ridge →". The dungeon road leaves from the top of town; the ridge moved to a new east road off the right edge. Walking off the end opens the same menu as before. The bottom hint says where both roads are.
- **Sheep Lane costs to open too (designer asked).** 25 Ore, 20 Timber and 800 gold, paid once after Greyvein, so every ridge map is a purchase. Saves that already played it keep it open.
- **Ridge bosses every ten levels, and map gates (designer asked).** Levels 10 and 30 of each map now end with a boss too, so every tenth level has one (16 in all): the Bellwether, Shearer, Scarecrow Lord, Mill Rat, Old Brock, Warlord, Ice Witch and Avalanche are new. Boss levels pay ×1.25/×1.5/×1.75/×2 as farming plateaus. A new map now opens only once the previous map is fully held and you pay its unlock (Stile: 40 Contraband, 20 Ore, 3,000 gold; Hollow: 40 Steel, 30 Cinderstone, 8,000 gold; Gap: 40 Stormglass, 30 Peat, 15,000 gold).
- **Ridge mid-bosses (designer asked).** Level 20 of every map now ends with a smaller boss: the Ram Captain (heavy armour) on Sheep Lane, the Haywain (breaks into three brutes) on The Stile, the Rook Mother (flies and heals) on Badger Hollow, and the Frost Troll (armour, breaks into two ogres) on The Gap. Each tuned to hold with the towers you would own by then; a plain archer set loses three of the four.
- **Each ridge map has its own raids (designer asked).** Every map has ten raids of its own, named and themed for the place (Sheep Lane: Stampede, Fog on the lane, Last sheep in...; The Gap: In the tunnel, Barrow-host, Narrow pass...). Raids can also change the rules: fewer towers, fewer lives (4-5 instead of 10), goblins packed nose to tail, or extra waves. All 160 levels retuned; each holds with the expected towers.
- **Ridge maps padded to 40 levels (designer asked).** Ten levels per dungeon on each map, 160 in all. Each tier's ten are different raids (Skirmish, The rush, Shield wall, Night raid, Crow day, The healers, Ratlings, The long night, Pincer, Warband), held in order. Levels 1-9 pay the previous tier's supplies; only the tenth pays the tier's new supply, so you can't solve a tier by accident. Hardness ramps within a tier; bosses moved to level 40. First-hold and clean bonuses cut to 3 and 4 per level. The map list groups levels by dungeon and shows "x of 10 held".

- **Ridge bosses (designer asked).** Each map's level 4 ends with a boss that needs a specific tactic: the Iron Ogre (only bolts, stings, lightning), the Shadow Queen (a healing sneak), the Rat King (splits twice), the Storm Wyrm (flies; only lightning and frost). A boss getting through loses the fight. Boss toughness tuned separately by simulation.

- **Ridge horn gadget and deeper upgrades (designer asked).** The ridge watch is now Tobin's Ridge horn, a gadget in the cabinet with a Ridge horn tab to pick the map (an old hired lookout carries over). Early towers upgrade up to 8 levels, each costing supplies from one dungeon further on, so old towers keep up with new kinds; upgrade materials are the walls. Retuned by simulation.

- **Ridge maps hand-designed (designer agreed).** Sheep Lane is a hairpin, The Stile a spiral to a barn in the middle, Badger Hollow two tracks that join, and The Gap has a tunnel no tower can see into. Maps are now routes plus pads; toughness retuned by simulation.

- **Ridge maps rework (designer's plan).** Four maps that each last several dungeons, four levels each, opening Greyvein through the Hollow Gate. Tower room runs 6, 10, 15, 20. Later levels pay from a wider range of supplies, covering everything through the Fen, and need towers upgraded with much later supplies. Two new late towers (Storm rod, Frost bell) and two goblins (hill ogre, barrow wraith). Level toughness is tuned by simulation.

- **Ridge round two (designer asked).** A Fast button; every copy of a tower costs the same (upgrades are what get dear); twelve towers and eight goblin kinds borrowed loosely from genre staples (support banner, reveal lantern, poison bees, knockback dog, stun scarecrow, blast trebuchet, a toll hut that earns; sneaks, flyers, healers, splitters). Later maps need a mix to hold.

- **The Old Ridge (designer's loop).** A tower defense side game east of town, open after the Briarwood: towers bought once with dungeon supplies and upgraded per copy, a placement limit per map that grows on later maps, nothing lost on a failed hold, three first-time results per map, and a ridge watch that pays your best map every 10 floors. See `design/RIDGE.md`.

- **Town, round three (designer asked).** Every townsperson now has a sprite of their own (19 new ones in `data/pixels.json`, `folk_*`). The town hall is 2x2 below the training hall, the Guild Hall sits in the top row with the other landmarks (Old Wenna beside it), and Tobin's workshop moved into the middle of town, above the tavern by the trees.
- **A tidier town.** The town hall and the four new townsfolk have sprites of their own. Buildings you walk into (cottage, market, training hall, tavern, museum) are all 2x2. Landmarks you don't use much sit along the top of town, and everything you use is lower down, on the path.
- **Mayor of Millbrook.** After Cinderdeep you're named mayor. The town hall gives you a piece of town business every few trips home, Crusader Kings-style: spend your own gold and supplies to keep people happy, or keep them and let the town grumble. Business is random and repeatable (26 events), and it queues up (up to 5) until you deal with it. Some choices come back later as follow-ups, 14 of them, and a few chain into short storylines. The town hall hints at what's brewing. Later you can hire a deputy and set them to Generous, Fair, Stingy or Keep my friends (spend to keep the people you pick at Fond) to deal with the queue while you idle. Add-ons for the deputy set how much gold they leave you, a reserve for each supply, and a target mood for each person. Twelve townsfolk, four of them new, have opinion meters; the ones who like you give perks such as cheaper potions, longer meals or small run bonuses, and the ones who don't can make the market dearer.
- **The Mint:** a workshop after the Underways that turns 3 Ingots into a bag
  of Coin every 4 floors, for the Shipping Bin to sell at 60 gold.
- **39 new uniques**, 63 in all, with new powers: life leech, thorns, cleave,
  more damage to the nearly dead or the untouched, harder hits while you're
  hurt, crit damage, Root or stun on hit, Health, Guard or a burst on a kill,
  and a riposte when you dodge. Stronger ones only drop at higher item levels.
- **The cottage, one job per piece of furniture:** the gear stand
  opens your gear (equipped and stash), the mirror your name and look,
  the gear rack your sets, the chest your Saved items, the shelf your potions
  and supplies, and the creel your fish. No more tabs that repeat each other.
- **Elites carry uniques:** each elite has a 2% chance to drop a unique, any
  one that can drop at its level.
