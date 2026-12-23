# The Showground

A place to play by hand. Dungeons are long and built to be idled, so this is the other half: short fights where a boss does something
on purpose, you see it coming, and what you do about it decides the fight. The designer asked for it as another way to earn materials,
"rather than idling a dungeon for a bunch of materials".

A prototype, so every number here is a first guess that a bot and then Biscuit have had a go at.

## What it is

Ambrose Pike's travelling show is camped west of town. He's heard what you did in the dungeons and he's putting it on, with you in it,
and everything's bigger the way he tells it. That's why his Goblin Chief is twelve feet tall and has tricks the real one never did, and
why nobody dies.

- A road runs out of the **west side of town**, like the ones to the dungeons and the ridge. It opens once you've cleared **Thornwick
  Grove**, which is about when Repeat arrives and the dungeons start playing themselves.
- One **act** for each dungeon, open once you've cleared it.
- One **short version** of each dungeon: a single packed floor with three ringleaders to beat.
- By hand only. No Auto, no Idle, no potions, no scrolls. You start each one with full Health and mana.
- Losing costs nothing, and there's a button to go again.

## The two rules every act follows

1. **It tells you.** Anything big marks the floor a turn or two before it lands, or shows a line, or stands still for a moment. What's
   coming next is written over its head.
2. **There's a trick, and any class can do it.** The trick uses the ring: a wagon to stand behind, a pillar to stand in front of. A
   class can have a shortcut (a stun stops a wind-up, Root stops a charge, Burning shows through smoke), but nobody needs one.

At its own level, swinging away and ignoring the floor should lose. Working out the trick should win, for any sensible build. Well
above its level you can do as you like.

Acts have their own levels. The road opens after the Grove, when you're about 36, so the first four go up from 32 to 38 instead of starting
at the Warren's 6. From the Underways on, an act is the level of the dungeon's last floor.

### What holds it together

| Thing | How it works |
|---|---|
| Marked tiles | They go off at the start of the monsters' turn, so you get one action (or two) after they appear. Your dodge chance doesn't help. Guard and armor do. |
| Cheers | Get out of a marked spot before it goes off, and the crowd cheers: a tenth of your mana, a little Health, and it counts as a kill for anything that recharges on kills. It's the mana supply, since there are no potions and often nothing to kill. Pulling off the trick gets a roar, which is worth more. |
| On guard | Only 40% of what you do to a boss gets through (15% for the Heart), until it's off balance. Without this, a strong enough build could skip the trick. |
| Off balance | The trick leaves the boss open for a few turns, when it can't act and everything you do counts for 150 to 175%. It ends early once that's cost it about a fifth of its Health, so nobody gets killed in one opening. |
| Stuns and Root | They work, and they stop a wind-up. After one, the boss shrugs them off for five turns, so nobody gets held still for a whole fight. |
| Second half | Something changes at half Health. It's always the same trick, faster or with company. |

## The acts

| Dungeon | Act | The trick |
|---|---|---|
| Goblin Warren | The Goblin Chief, Twelve Feet Tall | One huge swing at whatever's in front of him. Step round his side, not back. |
| The Briarwood | The Bandit Captain's Last Arrow | He draws for two turns and doesn't miss. Get a wagon between you, and he has to come over and pull his arrow out of it. |
| Greyvein Mine | The Abbot Who Wouldn't Stay Buried | He walks over to whoever you've put down and kneels, for four turns. Three hits break it. If he finishes, they all get up and he heals. |
| Thornwick Grove | The Heart of the Grove | It can't be hurt much until all four of its roots are cut. |
| The Underways | The Fence and the Three Hoods | The old shell game. Keep your eye on him while they swap, and hit the right hood. |
| Cinderdeep | The Forgemaster's Floor | Four vents go off in order round the ring. He follows you without looking down, so lead him onto one. |
| Ashen Bastion | The Marshal's Last Parade | His company marches across the ring in ranks. There's always a gap in the line, and he stops to salute if they go past him without going over you. |
| Sallow Fen | Mother of the Mire | The drowned aren't coming for you, they're going to her, and each one that gets there heals her. Stop them all and she's wide open. |
| Galecrown Spire | The Warden in the Storm | Nothing gets through the storm around it but its own lightning, and that comes down where you're standing. It stays put while it calls it, so be next to it, then get out from under. |
| Frostfang Pass | The White Stag | Too quick to hit, and it charges straight through you. Get a pillar of ice behind you and step out of the way. |
| The Deepvault | The Keeper of the Keys | He's ready for whatever hit him last. Five surprises running and he drops his keys. He locks your abilities, and the doors close in. |
| The Hollow Gate | The Patron, and Everyone Else | He's the Chief, the Warden, the Fence and the Stag, a quarter of his Health each. |

## The short versions

A dungeon cut down to one floor, with a lot more on it than a floor usually has. Three **ringleaders** hold it between them, and each one
gives everything on the floor an edge for as long as they're up. Put all three down and you're done. You don't have to clear the rest.

| Ringleader | While they're up |
|---|---|
| The Drummer | Everything hits a quarter harder |
| The Armorer | Everything takes a quarter less damage |
| The Cook | Anything you've hurt heals a bit every turn |
| The Hexer | Healing only does half as much for you |
| The Lookout | Wake one pack and the ones near it come too |
| The Crier | Another pack turns up every 25 turns |
| The Miser | Finishing off a pack doesn't get you a cheer, so no mana back |

Each dungeon has its own three, and the poster says which.

- **Who goes first is the puzzle.** The Drummer might be next door and the Hexer behind two packs, and which one hurts you more depends on
  your build. You see the whole layout and all three ringleaders on the minimap from the first turn. What's in between is the surprise.
- **Nothing notices you until you're within 4 squares**, or you hit it. In a dungeon everything comes the moment it sees you. Here the floor's
  too full for that, so you get to look, and pick your fights one pack at a time. Anything asleep has a "zz" over it.
- **Finishing off a pack gets you a roar**: a fifth of your mana, some Health, and a kill's worth of recharge. So does a ringleader.
- The dungeon's own map shapes and monsters, so Frostfang is still a lot of wolves and the Deepvault is still a few enormous guards.
- It pays a half to three quarters more than the act does, out of its own purse. (The late ones started at up to three clears. With the first-win double and
  the speed bonus, one win in the Vault's was nine clears' worth of Relics, by Biscuit's count, which takes the point out of a long bill.) A quarter more if you're quick (every one has its own
  number of turns).


The crowd pays in whatever the matching dungeon drops, and a little gold.

- A **full purse** is about a clear of that dungeon for an act, and a bit under two for a short version. An empty one still pays a quarter of that, so a win is never for nothing.
- The purse fills back up over your next **30 floors**, in any dungeon. So Idle fills it and you empty it, and a player who does both is
  roughly twice as fast as one who only idles.
- The first win of an act pays double.
- Not getting caught by anything marked pays a quarter more.
- No XP and no gear. The dungeons stay the place for those.

**The tall story.** Once you're well above an act's level, he'll tell it bigger: a few levels above you, for double the pay. An act's tall story
starts in the second half, with a quarter less Health, so it's the hard bit and not the whole thing over again. It keeps the
old acts worth doing, and gives you somewhere to get old materials without going back to idle for them.

## If you're stuck

The poster has a clue on it from the start. Lose an act once and Ambrose tells you how he'd do it, in plain words, on the end screen and on
the poster from then on. Nobody should have to look it up.

## How it's checked

`tools/arena.mjs` sends the ten builds from `tools/walls.mjs` in at each act's level, four ways: standing there swinging, dodging marks but
missing the trick, knowing the trick, and thinking a few turns ahead (about what somebody paying attention manages). Standing there should
lose nearly always, dodging should be touch and go, and paying attention should win nine times in ten, in 20 to 50 turns.

`tools/short.mjs` does the short versions, with a bot that heads for the nearest ringleader and fights whatever wakes up. It should win
about a third of the time, with the builds that suit the dungeon doing much better than the ones that don't.

## Still to decide

- Whether an act should ever gate something (a capstone, a building level, a class). It was in the first note about the arena. Nothing
  depends on it now.
- Whether it should pay any XP.
- A ladder of taller and taller stories, which would be a start on the endless delve.
