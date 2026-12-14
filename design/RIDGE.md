# The Old Ridge (tower defense)

A side game off the east edge of town, open after the Briarwood. Goblins come down a track; you put towers on stone pads to stop them.

- **Towers are bought once and kept** with dungeon supplies at the ridge. Each copy of a kind costs 30% more than the last (`costGrowth`).
- **Upgrades are per copy.** Each level costs supplies from a later dungeon, so main-game progress opens better ridge solutions.
- **Each map has a placement limit** (2, 3, 4, 5, 6 across the five maps). Early maps are tight, later maps take more, so towers bought early are never wasted.
- **Nothing to lose.** A failed hold costs nothing; each wave held pays a share of the map's supplies, and you can retry as often as you like.
- **Three results per map,** each paying a bonus the first time: Held; Not one through; With one to spare (no leaks, one tower fewer than the limit).
- **The ridge watch** (a lookout you hire there) holds one chosen map for you. Every 10 floors you clear, it pays that map's idle share, x1, x1.5 or x2 by your best result there. Maps only pay supplies from earlier dungeons, at well under what idling that dungeon would earn: a trickle for the farm, never the fastest route.
- Maps unlock with dungeon clears: Sheep Lane (Briarwood), The Stile (Greyvein), Badger Hollow (Grove), Old Crossing (Underways), The Gap (Cinderdeep).
- Towers: Archer post (single target, reach 3), Bolt thrower (heavy, ignores armour), Honey pot (slows), Fire brazier (hits everything next to it).
- Goblins: grunt, runner (fast), armoured brute, chief (costs 3 lives if it gets through).
- Numbers live in `data/ridge.json`; logic in `js/ridge.js`.
