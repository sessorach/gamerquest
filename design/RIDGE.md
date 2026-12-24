# The Old Ridge (tower defense)

A side game off the east edge of town, open after Greyvein Mine. Goblins come down a track; you put towers on stone pads to stop them.

## The loop (designer's)
- **Towers are bought once and kept** with dungeon supplies. Every copy costs the same; variety comes from what the goblins do, not from price ramps.
- **Upgrades are per copy** and they're what gets dear. Each level costs supplies from one dungeon further on plus a farm good, and amounts grow (10, 16, 22...). Early towers go up to 8 levels (their last needs supplies from the Spire to the Hollow Gate); later towers start stronger but have fewer levels left (Storm rod 3, Frost bell 2). The first four levels add features (reach, double shots, chains); later levels make a tower about 30% better at what it does.
- **Old towers stay useful.** In the simulation, a set of only the first nine tower kinds, upgraded as far as your supplies allow, holds every level. Newer kinds bring new tactics (chain lightning, flyer-hitting slows) rather than raw power, and the hard walls are upgrade materials.
- **Four maps, each lasting several dungeons,** with forty levels each: ten per dungeon, one tier per dungeon. Each map has its own ten raids, repeated in each of its tiers with that tier's goblins, so no one layout holds them all. Besides leading with a goblin kind, raids can change the rules: fewer towers (`limit`), fewer lives (`lives`), goblins packed nose to tail (`gap: 0`) or extra waves. Sheep Lane: Market day, Stampede, Tinkers' cart, Fog on the lane, Crow-scarers, One gate short, Shearing week, Last sheep in, Brute and crow, The lane raid. The Stile: Over the stile, Barn dance, Rats in the hay, Lantern-out, Weathervane, Tight turns, Harvest moon, Packed lanes, Last bale, Round the barn. Badger Hollow: Two burrows, Badger's revenge, Chieftain's guard, Ratling warren, Hedge creepers, Rookery, Roots in the way, The long dig, Sett held, Hollow warband. The Gap: Through the Gap, In the tunnel, Barrow-host, Rockfall, Updraft, Narrow pass, Warchiefs, Endless pass, Last watch, Storm over the Gap. Levels open in order. Levels 1-9 of a tier pay the previous tier's supplies; only the tenth (Warband) pays the tier's new supply, so the ridge horn can only farm it once the whole tier is held. Hardness ramps through a tier: steps 1-9 are tuned to 50-78% of what the expected towers can hold, the Warband to 85%. First-hold bonus 3 and clean bonus 4 per level (were 8 and 12, with ten times the levels). A level opens after its dungeon and once you've held the level before it. Later levels pay from a wider range of supplies:

| Map | Towers | Level 1 / 2 / 3 / 4 open after | Pays |
|---|---|---|---|
| Sheep Lane | 6 | Greyvein, Grove, Underways, Cinderdeep | Scrap, then + Timber, + Ore, then all three x1.5 |
| The Stile | 10 | Underways, Cinderdeep, Bastion, Fen | Ore, Heartwood, Contraband |
| Badger Hollow | 15 | Bastion, Fen, Spire, Frostfang | Heartwood, Contraband, Cinderstone, Steel |
| The Gap | 20 | Spire, Frostfang, Deepvault, Hollow Gate | Cinderstone, Steel, Peat |

  Together they cover supplies through the Fen (8 of 12 dungeons).
- **Nothing to lose.** A failed hold costs nothing, and each wave survived pays a share. After a repeat or a failed hold has paid, the next one doesn't until you've cleared another dungeon floor. First hold of a level (★) and first hold with nothing through (★★) pay bonuses.
- **The Ridge horn** (a Tobin gadget in your cabinet, switched on and pointed at a map there or on the ridge's Ridge horn tab) sends a lookout to hold one map at your best level. Every 10 floors you clear it pays that level's supplies, 25% more if you held it clean. It's a trickle for the farm, never the fastest route.
- **Fast button** plays a fight at three times the speed. "Try again" keeps your layout.

## The maps (hand-designed, one feature each)
- **Sheep Lane, the hairpin:** out along one straight and back along another, so towers between them get two goes at every goblin.
- **The Stile, the spiral:** the track winds in to a barn in the middle, so towers on the hill inside see two or three laps.
- **Badger Hollow, two tracks:** goblins come from two sides (alternating) and join at the hollow. Towers at the join cover both; the far ends need watching too.
- **The Gap, the tunnel:** the middle run passes under the cliff, where no tower can see a goblin. Long straights either side suit the trebuchet.

Maps are stored as routes (corner to corner) and pad lists in `data/ridge.json`; the grid is drawn from them.

## Towers (genre staples, our own take)
Slinger (cheap, fast, short), Archer post (long, hits flyers), Honey pot (slows), Bolt thrower (ignores armour), Sheepdog kennel (knocks back, three times per goblin), Lantern post (reveals sneaks; later they take extra damage), Bee skep (poison through armour, hits flyers), Scarecrow (scares still, then the goblin shrugs off the next fright for a moment), War banner (support: +damage to towers near it), Trebuchet (long-range blast, can't hit flyers), Toll hut (no fighting, more pay per wave), Fire brazier (hits everything near it), Frost bell (Frostfang: chips and slows everything near it, flyers too), Storm rod (Spire: lightning that chains to more goblins, through armour).

## The ridge gates its own upgrades
A tower, or a tower's next level, that costs a dungeon's supply can only be bought once you've reached the ridge levels that dungeon opens, on any map (an Archer post's Heartwood level needs Sheep Lane level 11 open, and so on). Having the supplies isn't enough. So a player who ignores the ridge for a while and comes back rich still climbs through the puzzles in order, with towers at the strength each tier was tuned for. Supplies from before Greyvein (Scrap, Timber) never gate anything. The towers tab says what to reach: "reach the ridge levels opened by Thornwick Grove first".

## Opening maps
Every map opens once (1) its first dungeon is cleared, (2) every level of the map before it is held (not needed for Sheep Lane), and (3) you pay its unlock once: Sheep Lane 25 Ore, 20 Timber, 800 gold; The Stile 40 Contraband, 20 Ore, 3,000 gold; Badger Hollow 40 Steel, 30 Cinderstone, 8,000 gold; The Gap 40 Stormglass, 30 Peat, 15,000 gold. Maps you'd already played on an old save count as open.

## A boss every ten levels
Levels 10, 20, 30 and 40 of every map end with a boss, sixteen in all, each tuned on its own (`bossHp`). They're farming plateaus: boss levels pay ×1.25, ×1.5, ×1.75 and ×2, so the ridge horn on a boss level is a step up.
- **Level 10:** the Bellwether (fast), the Scarecrow Lord (heals), Old Brock (only bolts, trebuchet, fire, lightning hurt him), the Ice Witch (flies fast, armour 4).
- **Level 30:** the Shearer (armoured sneak), the Mill Rat (splits into ratling sacks), the Warlord (armour, heals chiefs), the Avalanche (armour 10, breaks into four brutes).

## Mid-bosses (level 20 of each map)
Each map's second tier ends with a smaller boss that tests one idea. Toughness tuned on its own (`bossHp`), and like every boss, letting it through costs all 10 lives.
- **Sheep Lane: the Ram Captain.** Armour 10, so small hits do nothing.
- **The Stile: the Haywain.** A slow cart that breaks into three brutes.
- **Badger Hollow: the Rook Mother.** Flies and heals everything near her.
- **The Gap: the Frost Troll.** Armour 12, and breaks into two ogres.

## Bosses (level 40 of each map, the last Warband)
Each map's last level ends with a boss that needs a particular answer. Letting one through loses the fight (it costs all 10 lives). The level list marks them with ☠, and the level's page says what the boss needs.
- **The Iron Ogre** (Sheep Lane): plated; only bolts, bee stings and lightning hurt it.
- **The Shadow Queen** (The Stile): a sneak who heals every goblin near her; light the whole track.
- **The Rat King** (Badger Hollow): bursts into four ratling sacks, which burst again; needs towers that hit a crowd.
- **The Storm Wyrm** (The Gap): flies and only lightning and frost touch it, so it needs the Storm rod or Frost bell.

In the simulation, a set of only the first nine tower kinds still holds Sheep Lane and Badger Hollow level 4 (bolts and bees answer those bosses), but loses The Stile and The Gap level 4. Boss toughness (`bossHp`) is tuned separately from the level's other goblins.

## Goblins
Grunt, runner (fast), armoured brute, sneak (only hit when a lantern shows it), crow rider (flies: only some towers hit it; ignores slows and knockback), shaman (heals goblins near it), ratling sack (bursts into three runners), chief (costs 3 lives), hill ogre (slow, very armoured), barrow wraith (sneaks and flies).

## Balance
Each level's goblin toughness (`hp`) is tuned by a simulation: the towers you could own and upgrade by that level's dungeon, placed simply, hold it with at least 6 lives left; with towers from two dungeons earlier, every level after each map's first loses; a full set of archers loses everywhere past the first two maps. Numbers live in `data/ridge.json`; logic in `js/ridge.js`.
