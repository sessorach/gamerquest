# Somebody who's never played

Biscuit's playthrough from an empty save with no notes (2026-12-25), three hours of game time an evening. A usage limit cut the fifth evening short, and he finished the next day (2026-12-26). The fixes below went in after that, so he played the whole game without them. Evenings one to five are what most of this page is about, and [the last three dungeons](#how-he-finished) are near the end. Everything he said is in [remarks.md](remarks.md).

**He finished it.** The Patron went down first try at 32 hours, on run 406, at level 99. He fell 11 times, all before 10 hours.

## The short version

**The first four hours work.** Something new opened after nearly every run, and he'd have come back every night.

**He'd have quit at 9.6 hours.** He'd spent most of an evening paying for the Causeway. Idle then cleared Sallow Fen in one press, and Tobin handed him a longer bill for the next road.

> "A bigger shopping list the moment the last one was paid, and about 15 runs I would not even watch. What would keep me is a smaller first goal or something new to see on the way."

**The Signal bell rescued it,** at 12 hours. "One press of idle ran Sallow Fen ten times by itself and came back with 11800 gold and a level, the bell is brilliant."

## How it went

| Evening | Hours | Excited (of which 3s) | Annoyed (1 / 2 / 3) | What stuck the next day |
|---|---|---|---|---|
| First | 0 to 3.1 | 52 (11) | 12 / 3 / 0 | The main loop, and the Showground |
| Second | 3.1 to 6.8 | 20 (10) | 5 / 2 / 0 | Being mayor, and his first trip down the Delve |
| Third | 6.8 to 9.8 | 13 (3) | 6 / 3 / 1 | Mostly errands, and the Delve |
| Fourth | 9.8 to 13.5 | 7 (3) | 3 / 2 / 0 | The bell, and that the Stair irons "took ages" |
| Fifth, cut off | 13.5 to 17.1 | 4 (2) | 1 / 0 / 0 | The host wrote this one's note |

Some of that drop is Idle covering more hours with fewer things to remark on.

| Dungeon | First clear | Level | How |
|---|---|---|---|
| Cinderdeep (42 to 54) | 4.7 h | 45 | Idle, first try, down to 42 of 115 Health |
| The Ashen Bastion (52 to 62) | 6.8 h | 60 | Idle, first try, 42 of 133 |
| Sallow Fen (59 to 72) | 9.6 h | 67 | Idle, first try, 72 of 181 |
| Galecrown Spire (70 to 80) | 11.9 h | 74 | Idle, first try, 75 of 198 |

| Road | Time to pay for it |
|---|---|
| Siege ladders | 2.0 hours |
| Causeway | 2.7 hours |
| Stair irons | 2.2 hours |
| Sledge and furs | 7.6 hours |
| Vault lift | 4.3 hours |
| Gate wards | 5.8 hours |

## What to fix, in order

Ranked by how much each one had to do with him wanting to quit, then by how easy it is. All but number 3 went in on 2026-12-26. That one's waiting to see if the next playthrough still needs it.

### 1. Let him see a new dungeon before Idle finishes it

Four in a row went by in one press. "I never saw a single floor of it." His play tool makes this worse, because it only shows him the end of an Idle run, and a real player would at least watch it go past. They still wouldn't have done anything.

- **Done, in every dungeon:** the first time, Idle stops at the boss's floor and hands over. It already did that for the last dungeon (`bossIsYours` in `js/auto.js`).
- **Done as well:** the Next: line mentions the Showground. The Marshal, the Mire Mother and the Warden each have an act there that opens when you clear their dungeon. He called the Showground the best thing in the game at 2 hours, then never went back.
- **Harder late dungeons** are the other way to do it, but builds vary too much. At five levels under the top of the Fen, ten kinds of bot build cleared it on Idle anywhere from 0% to 100% of the time (`LV=-5 node tools/walls.mjs 6 fen`, only six runs each).

### 2. Tell people to get the Signal bell before the roads start

It wants 30 Heartwood, 10 Planks and 1,800 gold. He had 53 Heartwood at 3.9 hours and spent 50 on the Card den. From then until 12 hours he had 3, and set out by hand for about 100 runs. Three trips to the Grove fixed it. The Biscuit who already knew the game had his bell at 2.1 hours (`playthroughs/2`).

- **Why nobody told him:** the Next: line has no entry for the bell. It asks for a Sawmill because "Tobin's next few jobs all want its Planks", and never says what for.
- **Done:** once the Grove's cleared and there's no bell, the Next: line says what the bell does and how much Heartwood it's short. Same price, so it's only words.

### 3. Give the road bills something in the middle

The long bills are on purpose, and he didn't mind the Siege ladders much, because he was building workshops and diving the Delve while he paid. The Causeway was one number going up: "nothing new happens in the run until the number is big enough." If that were all there was, he'd "probably not" have opened it tomorrow.

- **Suggested:** pay Tobin in three or four parts, with the same total, and have something small happen at each one. That's his "smaller first goal".
- **Do 1 and 2 first,** then see if this one's still needed. It's the biggest job on the list.

### 4. A raid freezes if you walk away from it (bug)

Leave the Old Ridge while goblins are coming up the hill, and when you come back the raid's stuck where it was for good. There's no button to restart it. Pressing the Maps tab gets you out, and nothing says so. It cost him his first ever raid (annoyed, 2).

- **Checked in a browser** on the current game, and it does it. Leaving stops the raid's timer (`closePlace` in `js/ui.js`) and nothing starts it again.
- **Done:** it carries on when you walk back in.

### 5. Say when the stash is full

It hit 500 on the second evening, and again on the third and fifth. "Nothing told me until I looked." The end-of-run card does say Peg bought the extras, but it's one line among a dozen.

- **Done:** it's on the Next: line, with the Loot bucket.

### 6. Two bits of wording (done)

- **The Smith:** the tab says "Order one made" for eight times the price, and you have to open it to find out you'd get a rare with a bonus you pick. Say so on the first tab.
- **The job board** had Cinderdeep as "Underway" while it was still locked behind the Underways. Say what opens it.

## What he loved

- **The Showground:** "the floor lights up with a red cone I can walk out of, this is the best thing I've seen in the game". He'd have liked it an hour sooner.
- **The Practical:** "7 turns, won on the last with 1 Health, I felt clever".
- **Wren:** "picked my pocket and dared me to take it back, brilliant".
- **Being mayor,** above all checking settlers' stories with Widow Fenwick: "a little lie detector for settlers, love it".
- **His first trip down the Delve:** 106 floors in one press.
- **The trophy wall:** "Hanging a 34 pound drowned knight fish on my wall for extra health is the best thing that happened tonight."
- **The Next: line,** the morning after: "the bottom line told me what to do next, which was a nice welcome back".

## Keep an eye on

- **The Delve might open too early.** One dive at 4.1 hours took him from about 6,000 gold to 15,000, just before he started idling everything first try. That's only timing, so it doesn't prove the Delve did it.
- **Playing by hand dries up.** He fought by hand on the first two evenings, and hardly at all after that. The things he loved most were nearly all by hand.
- **Workshops run dry** partway through ten runs on the bell, even with a Handcart, because the supplies run out too.
- **The War drum** came up beside every bill and he never built it. It costs 120 of the same Steel the Causeway wants.
- **Swapping the Warrior for a level 1 Druid** made him fall three times in the Grove. Putting the Warrior back fixed it, and he thought that was fair.
- **Greyvein's boss** died without him noticing. He was playing a floor at a time, so that may just be his tool.

## His play tool, not the game

The build cursor he couldn't see, Hand in buttons that all looked alike, button numbers that changed while he placed towers, having to guess a direction for Payback, and a Storehouse that wouldn't go beside the Sawmill.

## How he finished

| Dungeon | First clear | Level | How |
|---|---|---|---|
| Frostfang Pass (77 to 87) | 20.5 h | 88 | Idle, first try. "I never got hit" |
| The Deepvault (85 to 95) | 25.6 h | 92 | By hand, first try, home with about 100 of 261 Health and no potions |
| The Hollow Gate (92 to 100) | 32.0 h | 99 | By hand, first try, never under 114 of 299 |

**He never wanted to quit again.** No annoyed 3 after 9.6 hours, and only one 2 once he had the bell. He said he'd open it again tomorrow every night.

- **The bills were most of the game.** Of the 20 hours after the Spire, 17.7 were paying for three roads. The one 2 was the Vault lift: "it took me all evening of moving buildings about". Once the Handcart and a Storehouse were in the right places, he called it the best part of the night.
- **Frostfang was a letdown after that wait:** "more of the same", and on the tenth clear, "like watching a screensaver".
- **By hand was better again.** The bottom of the Deepvault with no potions was an excited 3. Nothing in the game asked him to play it that way.
- **The Hollow Gate was too easy:** "a great payoff to build up to, but it fell without ever threatening my health, I wanted a scare". He was level 99 by then, because ten Deepvault runs at a time pay levels along with the Relics.
- **What would keep him:** the War drum, and the Guild Hall, which he didn't build until after the last boss. "The Guild Hall suddenly filled with a dozen new class teachers." That's a lot of the game to meet once it's over.
- **The Kennel and the Ranger** were his favourite thing in the late game, though the class went from level 1 to 76 in ten Idle runs and he "barely got to use it".
- **Ilse's climb** was on his list every night from 12.8 hours, and he never did it.
- **The full stash** got him again at 25.7 hours. That's fix number 5.

His save from the end is [finished.save.json](finished.save.json), and [milestones.json](milestones.json) has every time.
