# Systems review: what similar games do, and what we could borrow

A pass over every GamerQuest system against popular games with a similar one.
Each row: who does it, what they do well, and one or two concrete tweaks that
keep it tied to the core loop (run dungeons, bring supplies home, build,
automate, run deeper). Nothing here is built yet. Stars mark my top picks.

The loop test for every idea: does it make a dungeon run worth more, or make
the town turn runs into something new? If not, it's flavour, and that's fine
in small doses (pets).

## Combat and classes
- **Compared with:** Diablo II / Path of Exile (multi-class builds, uniques), Hades (boons), Shattered Pixel Dungeon (turn-based roguelike).
- **They do well:** a run has a few big, visible build moments.
- **Tweak:** ★ *Shrines as mini-boons.* A floor shrine offers 1 of 3 small run-only bonuses (Hades style). We already have shrines; make them a pick. Gives manual runs a choice that Idle doesn't need to make.
- **Tweak:** show a "build summary" line on the run start screen (classes, key talents, gear stat totals). PoE players live on this.

## Gear, stash and selling
- **Compared with:** Path of Exile loot filters, Diablo III's salvage, Last Epoch's loot filter with rule list.
- **They do well:** a filter is a ranked list of plain rules ("hide plain items below level X", "show uniques"); one screen, read top to bottom.
- **Tweak:** ★ *One rule list.* Our chutes, valet ledger and valet eye are three places that each decide something about gear. Merge them into one "Sorting rules" list in the cabinet, Last Epoch style: each rule is `when [rarity/level/stat] → keep / sell / equip if better`. Same unlocks, one screen.
- **Tweak:** item highlight on the floor by rarity (already in) plus a "new best for this slot" sparkle.

## Auto and Idle
- **Compared with:** Melvor Idle, Idle Champions (formations), Revolution Idle (automation settings), Forager (automation from a tech tree).
- **They do well:** active play pays more than idle; automation is earned through the tree, and each piece is learned by hand first.
- **Tweak:** ★ *Active bonus.* A run played by hand (Auto off for 80%+ of turns) pays +15% supplies. Keeps manual play worth it, as the idle-design advice says.
- **Tweak:** a single "automation" page listing every automated thing in the game (Auto settings, gadgets, deputy, ridge horn, pet care) with on/off. Right now they're spread over the cottage, town hall and pet house.

## Town building and fields
- **Compared with:** Ball x Pit (base between runs), Stardew Valley (farm), Factorio (chains), Animal Crossing (decor).
- **They do well:** Ball x Pit uses the base as a breather between runs; reviewers liked it and disliked fiddly placement.
- **Tweak:** ★ *Blueprints.* Save a field layout and have Tobin rebuild it (Factorio blueprints). Cuts the fiddly part reviewers complained about in Ball x Pit.
- **Tweak:** a production overview: per supply, made per floor vs used per floor (Factorio's production tab). Our chains are now long enough to need it.

## Tavern, fishing, cooking
- **Compared with:** Stardew Valley (fishing, cooking), Dave the Diver (restaurant from catches).
- **They do well:** Dave the Diver ties every catch to a menu item, so a dive is shopping.
- **Tweak:** ★ *Hilde's order board.* 3 orders at a time ("2 Crab Boils by Friday": n trips home) that pay gold and goodwill. Makes cooking a target rather than a buff you top up.

## Museum and collections
- **Compared with:** Animal Crossing (Blathers), Stardew Valley's Community Center bundles.
- **They do well:** Stardew bundles ask for a themed handful and give one concrete reward each.
- **Tweak:** ★ *Bundles.* Group cases into bundles of 4-6 with a concrete reward each (a recipe, a gadget discount, a deed). Today wings pay at half and full; bundles give more frequent wins.

## Mayor and townsfolk
- **Compared with:** Crusader Kings III (event chains), Reigns (4 pillars; card draw weighted by state).
- **They do well:** Reigns draws only cards that fit the kingdom's state, which makes random events feel like a story.
- **Tweak:** ★ *Weighted draws.* Make a mayor event more likely when it fits: sour opinions draw complaints, rich treasuries draw grifters, low supplies draw shortages. Our events are uniform random today.
- **Tweak:** a town mood summary on the hall (one line per faction), Reigns style.

## Old Ridge (tower defense)
- **Compared with:** Bloons TD 6 (3 paths, 2 crosspaths), Kingdom Rush (heroes, barracks).
- **They do well:** BTD6 makes every tower a choice: one path to 5, one to 2, one locked.
- **Tweak:** ★ *Two paths per tower.* Split each tower's upgrades into two paths (e.g. archer: Longbow (range) or Volley (multi-shot)); each placed copy picks one. Same supply costs, more puzzle per tower. Fits "variety from strategy, not cost".
- **Tweak:** your character as a ridge hero (Kingdom Rush): place yourself once per level, using your main class's look.

## Pets
- **Compared with:** Stardew Valley (pet once a day, water bowl), Tamagotchi.
- **They do well:** Stardew keeps it tiny: one pet a day, one bowl. Never punishing.
- **Tweak:** the pet comes along: one pet can follow you into dungeons as a cosmetic companion that fetches a stray item once per floor. Ties the most "for love" system back into runs.

## Shortlist, in the order I'd build
1. One gear rule list (streamlines three screens into one).
2. One automation page (streamlines four places into one).
3. Weighted mayor draws (cheap, big feel).
4. Museum bundles.
5. Shrine boons on manual runs, plus the active-play supply bonus.
6. Ridge upgrade paths.
7. Hilde's order board.
8. Field blueprints and the production overview.

## Sources
- Idle design: https://ericguan.substack.com/p/idle-game-design-principles , https://www.gamedeveloper.com/design/when-grinding-is-fun-i-forager-i-s-compelling-approach-to-idle-game-design
- Stardew pets: https://stardewvalleywiki.com/Pets
- Ball x Pit base building: https://www.destructoid.com/reviews/ball-x-pit-review/ , https://www.nintendolife.com/reviews/nintendo-switch/ball-x-pit
- Loot filters: https://maxroll.gg/poe/getting-started/lootfilter
- BTD6 crosspathing: https://www.bloonswiki.com/Upgrades
- Reigns: https://gamedeveloper.com/design/game-design-deep-dive-creating-an-adaptive-narrative-in-i-reigns-i-
