# The Old Ridge (tower defense)

A side game off the east edge of town, open after the Briarwood. Goblins come down a track; you put towers on stone pads to stop them.

- **Towers are bought once and kept** with dungeon supplies at the ridge. Every copy costs the same (designer: variety should come from strategy, not price ramps).
- **Upgrades are per copy,** and they're what gets dear: each level costs more, from a later dungeon, so main-game progress opens better ridge solutions.
- **Fast button** plays a fight at three times the speed.
- **Each map has a placement limit** (2, 3, 4, 5, 6 across the five maps). Early maps are tight, later maps take more, so towers bought early are never wasted.
- **Nothing to lose.** A failed hold costs nothing; each wave held pays a share of the map's supplies, and you can retry as often as you like.
- **Three results per map,** each paying a bonus the first time: Held; Not one through; With one to spare (no leaks, one tower fewer than the limit).
- **The ridge watch** (a lookout you hire there) holds one chosen map for you. Every 10 floors you clear, it pays that map's idle share, x1, x1.5 or x2 by your best result there. Maps only pay supplies from earlier dungeons, at well under what idling that dungeon would earn: a trickle for the farm, never the fastest route.
- Maps unlock with dungeon clears: Sheep Lane (Briarwood), The Stile (Greyvein), Badger Hollow (Grove), Old Crossing (Underways), The Gap (Cinderdeep).
- Towers (genre staples, our own take): Slinger (cheap, fast, short), Archer post (long, hits flyers), Honey pot (slows), Bolt thrower (ignores armour), Sheepdog kennel (knocks back), Lantern post (reveals sneaks; later they take extra damage), Bee skep (poison through armour, hits flyers), Scarecrow (stuns nearby), War banner (support: +damage to towers near it), Trebuchet (long-range blast, can't hit flyers), Toll hut (no fighting, more pay per wave), Fire brazier (hits everything near it).
- Goblins: grunt, runner (fast), armoured brute, sneak (only hit when a lantern shows it), crow rider (flies: only some towers hit it, ignores slows and knockback), shaman (heals goblins near it), ratling sack (bursts into three runners), chief (costs 3 lives).
- Simulation check: from Badger Hollow on, a full set of archers loses and a mixed set holds, so variety comes from what the goblins do.
- Numbers live in `data/ridge.json`; logic in `js/ridge.js`.
