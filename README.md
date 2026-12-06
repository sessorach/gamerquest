# GamerQuest

A turn-based, pixel-art dungeon crawler for the browser. Mix up to three
classes on top of a base Adventurer, find synergies, and take on
Mystery Dungeon-style runs from town.

First playable: one dungeon, Adventurer + Warrior. Serve the folder
(`python3 -m http.server`) and open `index.html`. Design notes are in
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
- Floating damage and heal numbers, a red flash when you're hit, ability tooltips, and an aiming preview that shows where each ability will go.
