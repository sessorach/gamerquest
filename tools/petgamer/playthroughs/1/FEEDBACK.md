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
| "Greyvein floor 3 is the wall right now" (six falls there so far) | Fix, done | The mine is fine. Replayed 120 times from his save: 44% cleared in the gear he had on, 87% in the best gear already in his stash. He had a level 3 jerkin on with a level 16 rare chain shirt at home. The "Next:" line and the dungeon list now point out better gear at home. |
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

## Session 4, 2026-12-22 (level 27 to 33, forge, loot bucket, Idle, Travel journal)

| Remark | Sorted | Checked |
|---|---|---|
| *(not said, from the save)* His third class slot has been empty since he cleared Greyvein | Fix, done | Nothing told him, with the Mage sitting on the bench. The "Next:" line now does. |
| "I sold the spare gear in the bucket, and it turns out that included my offhand Tome" | Fix, done | It also sold a level 16 amulet while he had on a level 1. The bucket now keeps back anything better than what you've got on. |
| "114 gold for boots with the same +2% dodge as the ones I had" | Fix, done | 44 in 100 tries came out plain. They come out magic now. The odds of a rare are the same. |
| "The Grove is the wall right now" (floor 5 on Idle, floor 10 by hand) | Watch | 20 tries each: 0% from his save, 10% with the Mage in and level 26 magic gear, mostly falling on floors 10 to 12. A new dungeon is meant to take a few tries, so nothing changed yet. |
| "Only three potions go into a dungeon" | Ignore | That's on purpose. |
| "The talent list is a lot to take in at once" | Think about | Second time he's said it. |
| "Set out only works from the open dungeon list" | Ignore | The tool. |
| "Idle played the whole Briarwood and walked me home with the loot, and I didn't touch a button" | Liked | |
| "That's 1,895 gold for a stash that was costing me time to scroll through" | Liked | The loot bucket tip worked. |
| *(not said, from the tests)* A quest-giver could stand in the only gap to the stairs | Fix, done | About 1 Grove floor in 3,000. It would have stranded an Idle run for good. |

## Session 5, 2026-12-22 (level 33 to 35, five Greyvein and Warren runs on Idle, a fall in the Grove)

| Remark | Sorted | Checked |
|---|---|---|
| "The Grove on idle is still too much for this Warrior" | Fix, done | His Auto ability list was empty, so every Idle run was plain attacks. It fills from the bar now. Idle in the Grove went from 0 in 30 to 97 in 100. |
| *(not said, from the sims)* Idle could heal every turn for ever and never attack | Fix, done | 40 of 240 simulated Grove runs. Auto now has to fight between heals, and an elite that heals itself gives out after 50 turns. None in 330 since. |
| "The Greataxe is two-handed, so the buckler knocked it off my hands" | Fix, done | The gear stand says so before and after. |
| "The talent tree only shows Mage by default" | Fix, done | A tab for each tree, marked when it has points to spend. Shorter text above it. |
| *(not said, from the save)* Never built in the fields or bought a tower | Fix, done | "Next:" now suggests a first building, and a first tower. |
| "The list reorders after every hand-in" | Ignore | Button numbers are the tool's. Its labels are longer now. |
| "The death screen is clear: I lost the items and gold from the run but kept 153 XP" | Liked | |
| "Greyvein on idle is my farm now" | Liked | |

## Session 6, 2026-12-22 (level 35 to 37, Grove cleared twice on Idle, first look at the ridge and the fields)

| Remark | Sorted | Checked |
|---|---|---|
| *(not said, from the log)* Ran the Grove again looking for the Grove Warden, who was in town | Fix, done | "Next:" says who's in town with a job, and the Old oak says so too. |
| "Level 2 lost twice at the same spot... I'm stuck on what to fix" | Fix, done | It's fair: his five towers win 158 of 250 random layouts, and archers with bolt throwers all 250. A loss now says which goblins got through. |
| "The descriptions don't say what they boost" (run bonuses) | Fix, done | The bonus is on each tile now. |
| "I didn't know the arrow meant better until I opened it" | Fix, done | The note was under 104 items. It's above them now. |
| "I can't tell from the summary how close I got to dying" | Fix, done | The summary has your lowest Health and potions used. |
| "Build mode got stuck for me" | Tool, done | He can only place things with a command, and it refused while build mode was open. |
| "3213 gold and nothing to spend it on that's clearly worth it" | Watch | The Signal bell is next, and it needs Planks. |
| *(not said, from the save)* 130 Health and 110 mana potions at home, 3 to a run | Think about | They pile up with no use. |
| "This screen is a lot to take in at once" (the ridge) | Think about | |
| "That's a real goal and I can see the next step, so this is the most fun I've had planning so far" (the Old oak) | Liked | |
| "Idle cleared the whole Grove, floor 12, 165 kills, and it didn't die... it feels good to watch" | Liked | |

## Session 7, 2026-12-22 (level 37 to 45, the Druid, the Underways, about 8.5 hours in all)

| Remark | Sorted | Checked |
|---|---|---|
| "The bell did not send me straight back in" | Fix, done | Half his, half ours. Repeat works, but it came switched off after he paid 1,800 gold for it, and he pressed the other "On". Buying it turns it on now. His `idle` command also ignored Repeat, which is fixed in the tool. |
| "I don't know where to get Eggs or Vegetables" (the tavern) | Fix, done | The menu names the buildings and the tab they're under now. |
| "The gear stand's 500-item stash is unreadable" | Fix, done | He has the loot bucket and forgot it. The gear stand mentions it past 100 pieces. |
| "I have 10,000 gold and nothing to spend it on yet" | Think about | Third time he's said it. |
| *(not said, from the save)* 341 Health and 299 mana potions at home | Fix, done | Peg buys spares for 5 gold each. The designer's idea. |
| "The Underways and Cinderdeep are cleared on idle" (his report) | Wrong | The save has the Underways once and no Cinderdeep. |
| "Build mode opened by accident" | Ignore | The tool. |
| "Grove cleared on idle with the Heartrot Seed on... Easy" | Liked | Lowest Health 86 of 107, from the new line on the summary. |
| "Druid's a toolbox... I want to see it work" | Liked | |
| "A pet house for strays, cute, I want one" | Liked | He built it, then a bigger one. |

## Session 8, 2026-12-22 (level 45 to 46, Cinderdeep twice, sold everything)

| Remark | Sorted | Checked |
|---|---|---|
| *(not said, from the log)* Asked to find the new gold purchases, he saw one of six and bought none | Fix, done | The banners played while the page was loading, before he looked. The Trader and the plinth have a ! until you've been to them. |
| "Two deaths in Cinderdeep... needs a stock of potions or a stronger build" | Fix, done | It's his gear: a level 8 ring and a level 16 one, with 23,000 gold. In 60 simulated runs each, he clears it 0% as he is, 5% with seven commissions at level 46, and 42% with those at level 50. "Next:" points at the smith now when a slot is 15 levels behind and you can pay for five tries. |
| "Sell spares... 342 potions gone in one press with no confirm" | Fix, done | It asks twice for more than five. |
| "Mend does nothing when I press it, and mana stays at 19" | Tool, done | Mend healed about as much as he was hit for, and the Warrior got the mana back from the hits. The tool only showed the last three log lines once a run's log filled up. |
| "The screen shows town after set out, so I can't tell if the run started" | Tool, done | It didn't wait for the wipe. |
| "No button for the Escape Scroll in the bag" | Ignore | It's on the bar (T), and greyed while enemies are in sight. |
| "Walking into the potion shelf bought one by accident" | Ignore | That's how the shelf works, and it's 15 gold. |
| "My press 5 switched Auto to Idle by mistake" | Ignore | A number from an older screen. |
| "499 items for 10,313g is a clear price, so I'll sell it all" | Watch | Selling loot is about 130 gold a run on top of what he finds, so he earns nearer 380 than 250. |
| "War Cry plus fight pulled me out at 74 HP. Good fun, tense" | Liked | |
| "The stat list is clear enough that I can compare it" (the smith) | Liked | |

## Session 9, 2026-12-22 (level 46 to 47, the gold purchases, five Grove runs on Idle)

He was sent to each gold purchase by name, so this says what he thinks of them, not whether players find them.

| Remark | Sorted | Checked |
|---|---|---|
| "The Back to town button won't press on this results screen" | Fix, done | A real bug. With 21 items the card was taller than the window and couldn't scroll. The list scrolls now and the button stays put. |
| "That Helmet press didn't pick a slot for an order. It rolled the 186 gamble straight away" | Fix, done | Two identical rows of slots, and one of them charged you. They're on separate tabs. |
| "The screen doesn't tell me why I died" (Cinderdeep) | Fix, done | The designer said yes to a line for it: "An Ash Cultist got you". |
| "A spell book for a warrior" (an offhand from the smith) | Think about | He doesn't look at your classes. It's a gamble, so maybe that's fine. |
| "The filter numbers keep shifting" (the gear stand) | Tool | Button numbers are only in his tool. |
| "Gold isn't what's holding me back, so no" (the feast, 5,000) | Fix, done | It gave more gold, so it was worth least to whoever could afford it. It doubles rare and unique gear now. |
| "A 10,000 bath is a lot for a bath" | Ignore | It's meant to be. |
| "Cinderdeep is still a wall" | Watch | He never ordered gear, and idled it at level 46 and 47. Fell on floor 11 the first time. The save has no clear. |
| "The first time the line has pointed at the right thing" (Next:, the level 16 ring) | Liked | |
| "This is a unique ring with 20 percent more damage... I'm buying it" | Liked | |
| "A thousand gold to mend stairs to a room nobody can reach. I'd buy it on curiosity alone" | Liked | |

## Session 10, 2026-12-22 (level 47 to 52, six tries at Cinderdeep by hand, on a stronger model)

| Remark | Sorted | Checked |
|---|---|---|
| "Nearly all my hits did 1 or 2 damage... nothing told me it was armoured" (Dreadhook) | Fix, done | His off-hand sword does 8 to 12, and golem armor comes off each hit. The log says so when armor stops at least half. |
| "It was a free milestone I did not notice and it is quietly killing me" (Blood Price) | Half right | It arrives silently, which is fixed. It wasn't killing him: it takes his odds from about 50% up to 65%. Swapping Bandage for Cleave in the same run was the real damage. |
| "The Hilde menu is a long wall... Cookable ones should be listed first" | Fix, done | They are. |
| "The pet-house nag on the death screen is a bit odd there" | Fix, done | Only when you come home on your feet. |
| "23 separate Hand in buttons wants a Hand in all" | Added | It's an upgrade: the Captain's stamp, 8 Ore and 500 gold from Tobin. |
| "23 quests sat ready to hand in, and no (!) pointed me there" | Tool, done | The board has a (?) in the game. His tool didn't show it. |
| "The hand fight never drinks my Mana potions for me" | Tool, done | It does now. |
| "Old Locket shows as ready although every run I picked it up ended in death" | Fine | It's from the Briarwood, sessions ago. |
| "The amulet was a weak buy: 1,488g for +2 Health and +3% crit over my unique" | Watch | Two of nine orders. One bonus is certain and the rest is luck. |
| "215 XP a run, so levelling there is pure chore" (the Grove at 48) | Fine | On purpose. A failed Cinderdeep run paid 2,000 or more. |
| "Know what to do differently... I went 12, 16, 18" | Liked | |
| "The death screen naming him is great" (Bonetooth) | Liked | |
| "Brushed Captain and the little sprite who is apparently also called Biscuit. That made me smile" | Liked | |

## Session 11, 2026-12-22 (level 52 to 62, Cinderdeep and the Underways cleared)

| Remark | Sorted | Checked |
|---|---|---|
| "I need a Toolworks but the field has no free spot for one" | Fix, done | A real bug, and it stopped him cold. His Sawmill and Vegetable Patch filled the two-tile way in to the field, so every other tile said "That would wall something off". You can't do that any more, and a field that's already shut off names the building to move. |
| "Taking a class out of its slot refunds its talents, which surprised me" | Fix, done | The training hall says so beside the swap buttons. |
| "I cannot find how to take a building down" | Tool, done | You click it in build mode. His tool couldn't, so it has `move` and `takedown` now. |
| "Show a field count, or a list of what I have built" | Tool | Build mode shows the field itself. He only gets words. |
| "Cinderdeep has gone from wall to stroll in one session... now it is too easy" | Watch | He was level 61 in a dungeon for 42 to 54. That's when Idle is meant to be safe. |
| "Health dropped 216 to 176 the moment the meals ran out" | Watch | True: Crab Boil and Stone Soup are a big share of his Health. He lost a run to it, then did without. |
| "Gold is easy now" (21,695) | Watch | 16,000 of it goes on the Siege ladders. |
| "WAIT. Idle cleared Cinderdeep, all 21 floors and the boss" | Liked | |
| "Sold 185 items for 4083 gold in one click, very satisfying" | Liked | |
| "Fenwick said Jory never built that clock, so I turned him away. I read it twice to get which claim was the fake one" | Liked | |

## Session 12, 2026-12-22 (level 62 to 69, the Ashen Bastion and Sallow Fen cleared)

| Remark | Sorted | Checked |
|---|---|---|
| "Fifteen Bastion clears in, I would have put the game down around the fifth" | Tool, done | His clock ran nearly four times fast on Idle. He was told 0.4 hours a clear, and it's about 6 minutes. Ask again now it's right. |
| "A faster way to farm a cleared dungeon would keep me" | Fix, done | There is one: the War drum's Hard mode. Nothing pointed at it. The workshop does now. |
| "After all that farming I wanted it to push back a little more" | Watch | Farming the ladders put him at the top of the Bastion's levels. The Spire after the Fen pushes back. |
| "Quiet Boots cost me 12 Health and 3 armor. For an idle warrior that is not better" | Fix, done | He's right. The tip went by rarity and level alone. |
| "Sawmill says it feeds the Smelter, which has no use for Planks" | Fix, done | It says there's no use for them now. |
| "Which way a workshop faces is a mystery to me" | Watch | Build mode shows an arrow. He only gets words. |
| "Two Toolworks, and go Toolworks only ever takes me to one" | Tool, done | `go Toolworks 2` works. |
| "Walking between three panels for one chore. A Collect all button would be lovely" | Think about | Chutes, Hoppers and the Storehouse are meant to be that answer, and the designer chose them over buttons. He never built one. |
| "Idle play hides what the Rogue and Bloodlust actually did" | Fine | |
| "SIEGE LADDERS BUILT. That was the big goal and it felt great" | Liked | |
| "CAUSEWAY BUILT. More relief than joy, but I am dying to see the Fen" | Liked | Mostly. |
| "Free move and full-refund takedown made juggling workshops painless" | Liked | |

## Session 13, 2026-12-22 (level 69 to 78, the Galecrown Spire cleared)

| Remark | Sorted | Checked |
|---|---|---|
| (He didn't notice, but the page logged an error) | Fix, done | Muck out in the pet house called something that doesn't exist. It cleaned, but didn't save or say so. He first hit it in session 10, and I missed it. |
| "Found the Stair irons under Around town, not Adventuring where I looked first" | Fix, done | "Next:" names the tab. |
| "Smith gambles gave nothing marked better, 3900 gold for shrugs" | Fine | 13 tries at about 1 in 12. The tip was right. It had a flaw with rings, though, and that's fixed. |
| "It plays itself fine but there's nothing for me to do while it does" | Think about | Third session running. About 20 Fen clears for one road. |
| "Sledge and furs: about 19 more clears of a place I beat with 5 Health left. That's where I'd put it down for the night" | Watch | At level 78 Idle clears it about 7 times in 8. He may be surprised. |
| "The stash panel prints hundreds of bare item levels, which tells me nothing" | Ignore | That's how his tool shows a grid of pictures. |
| "`enter Galecrown Spire` didn't work" | Tool, done | It works now and says what happened when it doesn't. |
| "GALECROWN SPIRE CLEARED! Fifth try, Health gear and Guardian Spirit did it" | Liked | |
| "Choosing slot and bonus feels far better than the gamble did" | Liked | |
| "The clears estimate under each item is really useful" | Liked | New this session. |
| "The panel told me straight out, nice" (the Sawmill and the Kiln) | Liked | New this session. |

## Session 14, 2026-12-22 (level 78 to 92, Frostfang Pass cleared)

| Remark | Sorted | Checked |
|---|---|---|
| "Third time the floor-cleared stall, and it kills Repeat. That is the worst bug I hit today" | Fix, done | Real, and worse than it looked. With the Priest's Judgment, a killing blow that also healed him killed the same monster twice, and the second time took some other monster off the floor. About 3 kills in 10. When that was the boss, no way home opened. |
| "The Kiln and Glassblower only hold three batches, so most of those floors are wasted" | Fix, done | A Crate and a Hopper are meant to solve this, and couldn't: the Hopper jammed on any workshop that needs two things. It only picks up what there's room for now, and the card says how to set it up. |
| "This restocking loop is the chore part. A Fill everything button would be nicer" | Watch | See above. Ask him to build the line and leave it. |
| "WOW. Repeat on means one idle press did 10 runs. I thought the Signal bell did nothing" | Fix, done | He'd switched it off in session 11 and forgot, for 95 runs. The results screen offers to turn it on now. |
| "The Glassblower wants Herbs and nothing says where they come from" | Fix, done | The card says so for anything you've none of. |
| "28 quests had piled up on the Job board. I never looked" | Fix, done | "Next:" says so from five up. |
| "A call with about 18 actions silently stops at the 16th" | Tool, done | It says so now. |
| "The bills cascade: three dungeons and four buildings. I can follow it but it is homework" | Think about | The Vault lift. Try it again with a line that feeds itself first. |
| "No wall at all after 3 hours of saving, a little anticlimactic" | Watch | He was level 87 in a level 77 to 87 dungeon, and the bug was taking monsters off the floor for him. |
| "The lift bill is where I would take a break" | Watch | |
| "Fine, because I set it and walked, but the middle restock loop was dull" | Liked | The idling, that is. |
| "Five tries to beat it and now it is a nap" (the Spire) | Liked | |
| "SLEDGE AND FURS BUILT. That felt great, three hours of saving in one click" | Liked | |
| "Full refunds are the best thing in the building system" | Liked | |
| "Hand in all. Lovely button" | Liked | |

## Session 15, 2026-12-22 (level 92 to 100, the game finished)

| Remark | Sorted | Checked |
|---|---|---|
| "I BEAT THE HOLLOW GATE. First try, on idle. Thrilled and also a bit cheated: the final boss died while I was making toast" | Think about | He was level 100 for a level 100 dungeon, in good gear. The designer's call: how hard should the last one be? |
| "The end screen is the same as the Briarwood one" / "who do I tell that I beat the Gate?" | Fix, done | True. The first clear has its own card now, the town talks about it, and "Next:" says what's left. The game goes on for good, so it isn't an ending. |
| "The screen only tells me about the last run, so no idea what the other 9 earned" | Fix, done | Repeat adds it all up now, at the top of the card, and says which workshops have stopped. |
| "It hoards Relics for the wards, so the Restorer starves unless I say use it all" | Fix, done | On Auto, a workshop making something the road needs gets all it wants until there's enough of it. |
| "Herbs are the one chore: harvest, walk in again, replant, three times over" | Fix, done | Picking a crop goes straight to planting, and Enter plants the same again. A Thresher does it for you, and he never found it. |
| "I guess the box fills up and they just sit" | Fix, done | The card says it's full at 12, and to face it into a Storehouse. |
| "Adventuring tab says Nothing left to build here, but my notes say I still have a Vault lift to buy" | Fix, done | An empty tab says which tabs have more. |
| (He couldn't have known) | Fix, done | Idle turns were counting as played by hand, so Idle got the 15% supply bonus meant for playing yourself. Found while checking the new summary. |
| "Deepvault is now a money printer, a little too comfy for the second-to-last dungeon" | Think about | Same question as the last boss. |
| "44 of 45 Fittings. ONE short. I actually groaned" | Liked | Probably. |
| "The Handcart screen is great. It knows what I am saving for" | Liked | New this session. |
| "This is exactly what I wanted" (one cart, five workshops) | Liked | |
| "TEN for ten on Deepvault. Best dinner break yet" | Liked | The Idle loop working as meant. |
| "VAULT LIFT BOUGHT. 70,000 gold gone in one click and it felt great" | Liked | |

His full review of the game is in `scrapbook/review.md`. New in it, and not covered above:

| Remark | Sorted | Checked |
|---|---|---|
| "Stop Idle at the last door and ask me to walk in myself. Then a page showing the 28 hours, then Millbrook turning out to say something" | Think about | |
| "Nearly stopped around the fifth identical Bastion clear with fifteen still to go" | Watch | Compare with the second playthrough, which starts with the Handcart. |
| "The difficulty moved from dungeons into shopping bills" | Think about | After the Spire he only fell to one kind of monster. |
| "Town business piled up for 200 trips because nothing in it pushed me" | Fine | On purpose: idling should be safe. |
| "After a run, say which abilities did the work" | Think about | |
| "I never went back to the ridge, because dungeons paid for everything I needed" | Watch | |
| "Druid got benched without my seeing its spells" | Watch | |
