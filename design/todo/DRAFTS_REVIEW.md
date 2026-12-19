# Drafts for review

Short drafts of the features suggested along the way, plus an audit of what
happens to each town system over a long stretch of Idle. Nothing here is built.

## 1. Idle audit: what changes while you're away

The rule we're aiming for: idling never quietly costs you. Systems either wait
for you, or run out harmlessly. Trade-offs come from the choices you make.

| System | Over many idle runs | Verdict |
|---|---|---|
| Town business | Waits in the queue (up to 5). New business stops while it's full. | OK |
| Notice board | Now waits like business (fixed in this change). Notices fade; nothing costs goodwill. | OK |
| Hilde's order board | Unfilled orders come down; new ones come in. No cost. | OK |
| Hilde's special | Rotates every 3 trips; you just miss one. | OK |
| Meals | Run out after their runs. The dumbwaiter can keep one going. | OK |
| Crops, workshops | Crops wait ripe; workshops stop when full. | OK |
| Stash | At 500 pieces Peg buys the cheapest. | OK |
| Mayor opinions | No longer drift; they only move through your choices (fixed). | OK |
| Pets | Happiness falls as you clear floors but stops at 25% (fixed); the muck rake and toy box automate care. | OK |

Both issues above are fixed: opinions don't drift, Fenwick's perk is now word of mouth, and pets stop at 25%.

## 2. Board warden (gadget): BUILT
- **What:** moderates the notice board on Idle, like the deputy does business.
- **Presets:** Leave it all to me; Tidy (takes junk and grumbles down, tells both sides of a row off); Keep my friends (uses the deputy's friend list: sides with friends in rows, never takes down a friend's post).
- **Cost:** after the deputy. 20 Steel, 10 Fittings, 4,000 gold.
- **Where:** a tab on the Switchboard, next to Deputy.

## 3. Order runner (gadget): BUILT as the order spike
- **What:** sends out Hilde's orders you have the ingredients for, each trip home.
- **Settings:** only orders paying at least X gold; respects the deputy's stores reserves, so it never cooks your last Bread.
- **Cost:** after the dumbwaiter. 15 Planks, 10 Bread, 2,500 gold.

## 4. Settler dossiers (BUILT)
- **What:** Millbrook starts with fewer people; newcomers apply to move in, each with a short dossier (trade, what they'd bring, a quirk, sometimes a claim you can check).
- **Choices:** let them in or turn them away. Residents get an opinion meter, a small perk and a few board posts and business events of their own.
- **Roster:** lists residents and applicants; you can ask someone to leave. Anyone turned away or sent off can apply again later.
- **Idle-safe:** applicants wait in a queue like business (up to 3); nothing expires.
- **First pass:** 12 new applicants, plus 4 current townsfolk who'd arrive this way on a new save (Sabine, Pip, Widow Fenwick, Agnes).

## 5. Chute splitter (BUILT)
- **What:** a Wooden Chute piece that sends goods alternately left and right. With the Hopper's carry filter, enough for sorting lines without new rules.
- **Cost:** 4 Planks, 2 Ingots.

## 6. Hand-play bonus in the run summary (BUILT)
- **What:** the summary says "Played by hand: monsters dropped 15% more supplies", so the bonus is visible.

## Not drafted
- Valet's eye second stat: on hold, as agreed.
- Arena and endless delve: still on the backlog.
