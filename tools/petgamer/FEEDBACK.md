# What Biscuit says, sorted

**Fix**: a real problem. **Think about**: a matter of taste, for the
designer. **Ignore**: the pet's own mistake, or the text version's fault.

## Trial, 2026-12-22 (before it had a name; 60 turns, skims text)

| Remark | Sorted | Why |
|---|---|---|
| "Gear stand was empty" after finding 4 items | Fix, done | The "You fell" screen listed lost items like kept ones. Now crossed out. |
| *(didn't say, but the log shows)* never equipped anything, fell twice | Fix, done | Nothing pointed at the bag. Now a banner and a glowing Bag button. |
| *(from the log)* told to hand in at a job board that isn't built | Fix, done | Says you'll be paid once there is one. |
| The first dungeon is hard without gear or gold | Think about | True bare-handed. See whether equipping gear settles it. |
| Nothing to sell and 0 gold at the market early on | Think about | Falling on the first run leaves you with nothing. |
| The name box and looks did nothing | Ignore | Never pressed Save, and the text version didn't show the pick. It does now. |
| "Drank a Health Potion twice" | Ignore | Pressed the key twice. |
| Died with no warning | Ignore | It was warned at 9 Health and chose to keep fighting. |

## Session 1, 2026-12-22 (level 4 to 19; every remark is in `remarks/`)

"Checked" says what the log or the code showed. The four fixes were made the same day.

| Remark | Sorted | Checked |
|---|---|---|
| "Where's the Idle or Auto option, since I want the game to play itself" | Fix, done | It never opened Tobin's workshop. It could have paid for the Trail map (4 Timber, 300 gold) with its 20 Timber and 590 gold. Tobin says to come by when you want something built, and a Build button appears at the same moment, so it pressed that, twice. The "Next:" line only ever said which dungeon to clear. |
| "I can't tell if the press swapped anything" (Magic Missile onto a full bar) | Fix, done | Nothing happens and nothing says why. It played the rest of the session without the Mage. |
| "The Maul went too even though the summary didn't list it" | Fix, done | True. Gear found and equipped on the same run is lost but isn't listed or counted. |
| *(not said, from the log)* "You pick up a Escape Scroll." | Fix, done | Should be "an". |
| "The bag won't tell me what's armour and what's junk", "I'd like to know which piece is best" | Think about | It took level 1 to 8 gear into Greyvein (level 16+), with no helmet or amulet, and left better pieces in a stash of 42. Probably why it fell. It reads a text list, so it doesn't see the comparison players get. |
| "The storage category doesn't open" | Think about | It did open, but had nothing to build yet, only "+8 more later". It was after the Storage chest, which is Tobin's. |
| "The Escape Scroll can't be read with enemies in sight, a problem I didn't know about" | Think about | True until Escape Artist. It never tried the scroll there, only read the talent. |
| "The talent text is a wall", "I have no idea which talent is worth points" | Think about | It sees the page as one block of text, so worse for it than for a player. |
| "The '3 skull' marker on Catch Breath is a mystery to me" | Think about | It's kills left until it's ready again. The tooltip says so, the button doesn't. |
| "The 'paid once there's a job board' line keeps coming up" | Think about | New wording from the last session. It understood it, and the wait annoyed it. |
| "The Bandit Captain is still showing as ready to hand in" | Think about | It said "Handed in", under a "Ready to hand in" heading. |
| "Healing is too slow for the damage I'm taking" (Greyvein floor 2) | Think about | One dungeon taking a few tries is intended, and its gear was poor. Watch it next time. |
| "The buckler knocked the Hand Axe off my hand" | Ignore | The tool's `wear` had put the axe in the off hand. Fixed in the tool. |
| "The Hardy press failed quietly" | Ignore | It worked. |
| "I had no warning to leave" | Ignore | Stopped at 19 of 51 Health and chose to fight on. |
| "Button numbers change on every screen" | Ignore | Only true of the text version. |
| "Screen is mixed up", "a mystery how I got here", "no Chief" | Ignore | It lost track inside its own long chains. `fight` had killed the Chief. |

**It liked:** the lost-items list, the job board's hand-ins, clearing the
Warren at last, escaping with its loot, and how solid the Warrior felt.

## Session 2, 2026-12-22 (level 19 to 23, found the Trail map)

| Remark | Sorted | Checked |
|---|---|---|
| "Greyvein floor 3 is the wall right now" (five falls there so far) | Fix, done | The mine is fine. Replayed 120 times from his save: 44% cleared in the gear he had on, 87% in the best gear already in his stash. He had a level 3 jerkin on with a level 16 rare chain shirt at home. The "Next:" line and the dungeon list now point out better gear at home. |
| "I don't know what that skull count means" (four times, both sessions) | Fix, done | It's kills until the ability is ready. It now says "3 kills". |
| "Only three potions come with me, which is why I kept running dry" (33 at home by then) | Fix, done | The shelf said "you carry 3", but not that he had plenty. Buying past the limit now says the rest wait at home. |
| "The talent tab opens on the Mage tree" | Fix, done | It kept the last class you'd looked at, even with nowhere to put a point. It now opens on a tree you can spend in. |
| "Escape Scrolls can't be read with enemies in sight... the button should say that" | Tool | Players see it dimmed, and it says why when pressed. The tool now tells him what's dimmed. |
| "'On' and 'Careful' are a bit cryptic" | Think about | Both explain themselves in the menu and on hover, which he can't see. |
| "Escape closed the whole hall, not just the panel" | Ignore | That's how every panel works. |
| "'go Dungeons' dropped me straight into Greyvein" | Ignore | He strung actions together and lost his place. `enter` is the simpler way. |

## Session 3, 2026-12-22 (level 23 to 27, Priest, Practice dummy, Potion belt)

| Remark | Sorted | Checked |
|---|---|---|
| "Still says 4 pieces at the gear stand after I'd equipped the new gloves and ring" | Fix, done | The count was right, but nothing said which four. They now come first at the stand with a green mark. The chain shirt was one of them; with all four on he'd clear Greyvein 99% of the time. |
| "The stash is full of Sharp Short Swords and Chain Shirts I'll never wear, so selling them would be nice" | Fix, done | 127 pieces worth 1,135 gold, while he farmed the Briarwood for 400. "Next:" now suggests the loot bucket once you have 25 spare pieces. |
| "Only one of my three presses seems to go through" | Tool, done | The game holds one press while a turn plays out. The tool now waits for the turn. It also shows when an ability is waiting for a direction, and shows every log line since his last look. |
| *(not said, from the sims)* `fight` spent his mana in bar order | Tool, done | 45% of Greyvein runs cleared that way, 84% in the order a person would use: heal when hurt, War Cry on a crowd, hit, rocks last. It now does that. |
| "The screen should say which one to remove" (full bar) | Ignore | It's his choice. |
| "The Scattered Coin Purses objective is still showing" | Ignore | He fell with them, so they still need finding. |
| "That was fun and quick" (the Briarwood) | Liked | |
| The new "You fell" screen, the "you only carry 3" line, Tobin's costs | Liked | |
