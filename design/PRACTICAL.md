# The Practical

Hobnob's idea, from round five of the Biscuits (design/todo/BISCUIT_IDEAS.md). The designer liked it, and made it how you earn each class's last ability, in place of the 23 ability quests.

**What it is:** three short lessons for every class, in the Training hall. Each is one small room with a goal and a turn limit, like Into the Breach.

## The rules

- **Everything's lent.** The class, the level, the bar, 40 Health and a weapon that always hits for 10. Your own gear, talents and other classes stay outside, and so does Auto.
- **There's no luck.** Damage is the middle of its range, there are no crits or dodges, and the Gambler's dice are decided in advance.
- **You see what's coming.** White arrows are where everyone goes if you wait, red ones are who they hit, and the card says what it'll cost you. Above each enemy, red is Health and yellow is how hard it hits.
- **Undo goes back as far as you like,** even after a fall. Restart is instant.
- **The first is open as soon as you have the class,** the second at class level 10 and the third at 20.
- **They build up.** The first is about the passive, the second about two abilities together, and the third needs most of the bar.

## What you get

- A star on the class's card for each one.
- All three: the class's last ability, and a certificate on the cottage wall.
- No XP, gold or supplies, so there's nothing to farm. You can do them again for fun.
- **The Apothecary** never had a fifth ability, so theirs is only for the certificate.

A save that had finished an ability quest keeps the ability. One that was half done comes off the list, and the lessons are there instead. The capstone quests are separate and haven't changed.

## Making the rooms

- `data/practical.json` has every room. In `room`, `@` is you, `#` is wall, `X` is the cross to stand on, and the letters are whoever's in `who`.
- `node tools/practical.mjs [class] [lesson]` tries everything a player could do. A lesson's no good if it can't be done, can be done without using any abilities, or falls to somebody pressing buttons at random 15% of the time. `SHOW=1` prints an answer.
- The rooms came from a search: random layouts, kept if the abilities the lesson's about are really needed, and the longest answer wins.
- **If you change a class, run it on that class.** `tests/unit/practical.mjs` plays a saved answer for all 72, so it'll fail if an answer stops working. There may be another one: `WAYS=1` saves the new answers.
- The rules are in `js/practical.js`, the pages in `js/practicalui.js`, and `fairDice` in `js/rng.js` takes the luck out.
