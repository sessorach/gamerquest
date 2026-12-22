# Progression and automation schedule (2026-12-12)

> Naming: the chore wheel was renamed to **Tobin's gadgets** in a **gadget cabinet**. Each automation is a named gadget (order bell, clockwork harvester, seed drill, pot winch, clockwork rod, pigeon post, clockwork valet, sorting hatches, dumbwaiter, curio cart, route board, wager box). Save and data ids still say `chore…`.

How a fresh save is meant to unfold: when each automation tool arrives, how
deep you are, how many runs you've played by hand, and how XP holds it together.
Numbers come from `tools/career.py`, a career simulator fed by bot measurements
(`tools/calib.json`), and were checked against full bot careers (`tools/bot.mjs`
with CAREER=1 PACE=1).

## The XP curve

Each level needs 10% more XP than the one before (`tuning.xpGrowth.need`), and a
monster's XP grows 5% per level (`monster`). So the deepest dungeon you can handle
is always the fastest way to level, and every level takes a little longer than
the last: early levels come in a run or two, and the last few take an evening.

Kills of monsters more than 4 levels below you (`grace`) pay 15% less for each
extra level (`gap`). That's what stops back-farming: idling the Briarwood past
its top level gets you a few more levels and then almost nothing. The road out
of town shows the cut as "kills pay N% XP".

Every dungeon pays the same number of kill units per Idle minute
(`perMinute`), so a long dungeon doesn't pay more just for being long.
`tools/xpcal.py` sets each dungeon's `xp`, `questXp` and `jobXp` from that.

| Level | Total XP |
|---|---|
| 10 | 680 |
| 26 | 4,900 |
| 50 | 53,000 |
| 70 | 360,000 |
| 100 | 6,260,000 |

Back-farming, idling a dungeon from its top level (simulated):

| Dungeon | 10 runs | 25 runs | 50 runs | 100 runs |
|---|---|---|---|---|
| Briarwood (from 16) | 23 | 26 | 29 | 31 |
| Greyvein Mine (from 26) | 31 | 34 | 37 | 39 |
| Thornwick Grove (from 37) | 42 | 45 | 47 | 50 |
| Cinderdeep (from 54) | 58 | 61 | 63 | 66 |

On the old quadratic curve, 100 Briarwood runs (about 2.4 hours on Idle) reached
level 94.

## The schedule (median of 30 simulated players)

The simulated player chases automation first: anything Tobin can build gets bought
as soon as it's affordable, in this order: Auto tools, then Idle, Repeat, the chore
gadget cabinet and its gadgets, then town and class buildings.

| Hour | Level | Runs (by hand) | What arrives | Paid with |
|---|---|---|---|---|
| 0.3 | 7 | 2 (2) | Warren cleared; Tobin's workshop | Scrap |
| 0.7 | 13 | 5 (5) | Job board, **Auto** | Scrap, Timber |
| 0.9 | 17 | 7 (7) | Forge (the smith comes back) | Timber, gold |
| 1.2 | 23 | 10 (10) | **Idle**, Auto ability list | Ore |
| 1.7 | 31 | 21 (12) | Thornwick Grove cleared | |
| 2.3 | 39 | 26 (13) | **Repeat** | Heartwood |
| 2.5–2.9 | 39–42 | 31–40 | Hoe (crop plots), **gadget cabinet**, Auto conditions | Heartwood, Ore |
| 4.0–4.9 | 47–51 | 56–78 (16) | Gadget: harvest, crab pots, replant | Heartwood, Contraband |
| 4.2 | 50 | 59 | Gadget: sell plain gear | Cinderstone |
| 4.5 | 50 | 71 | Museum, tavern | |
| 6.8 | 63 | 87 (21) | Gadget: sell magic gear | Steel |
| 7.7 | 66 | 89 (21) | Gadget: sell old gear | Peat |
| 14.8 | 87 | 152 (29) | Deepvault cleared | |
| 17.5 | 95 | 162 (32) | Hollow Gate cleared | |
| 19.6 | 100 | 168 (32) | Level 100 | |

**Update (2026-12-13, roads):** the late dungeons now need a road from Tobin; the Hollow Gate is cleared at about 25.5 h. See `PROGRESSION_GATES.md`.

**Update (2026-12-13, farm required):** Tobin's work from the Grove on also
asks for farm goods. New timings: Repeat 2.6 h, gadget cabinet 3.8 h, valet 4.8 h,
sorting hatch 4.8 h, finer hatch 7.7 h, old gear hatch 8.0 h, dumbwaiter 10.0 h,
curio cart 12.6 h, route board 16.5 h, wager box 17.8 h (moved to Restored Relics).
Hollow Gate cleared at 19.1 h, level 100 at 20.9 h. Details in
`PROGRESSION_GATES.md`.

About 32 runs are played by hand over a whole career: all of the first hour,
then one to three tries at each new dungeon. Everything else is Idle.

The bot plays the same curve slower (it loses most late dungeons by hand and
farms between tries): Deepvault cleared at 16–25 hours. It rarely beats the
Hollow Gate by hand at all, which is a bot or Gate-difficulty problem to look at
separately.

## Proposal: an automation tier per dungeon

Every automation tool is its own unlock, paid for in the supply of the dungeon
you're working on when it's due. You do each job by hand first, then buy the
gadget that does it for you.

| Tier | Dungeon | Theme | Unlocks | Built? |
|---|---|---|---|---|
| A | Warren, Briarwood | Hold the button | Auto, ability list, potion rules | yes |
| B | Greyvein Mine | Walk away | Idle | yes |
| C | Thornwick Grove | Leave it running | Repeat, conditions, gadget cabinet + harvest | yes |
| D | Underways | The farm runs itself | Gadget: crab pots, replant | yes |
| E | Cinderdeep | Sorting | Gadget: sell plain gear | yes |
| F | Bastion, Fen | Better sorting | Gadget: sell magic, sell old gear | yes |
| G | Spire | Kitchen | Gadget: cook (Hilde's "Keep it coming" now needs this gadget) | yes, ~10 h |
| H | Frostfang | Curator | Gadget: donate fish, junk and beast trophies to the museum | yes, ~12 h |
| I | Deepvault | Rotation | Route board: Repeat works through a list of cleared dungeons in turn | yes, ~15.5 h |
| J | Hollow Gate | Shopping | Gadget: gamble at the smith above a gold floor, on chosen slots, keeping upgrades and selling the rest (up to 10 tries a trip) | yes, ~18 h |

Tiers G to J give the second half of the game its own automation goals. Costs:
60 Stormglass and 10,000 gold, 60 Rime and 15,000, 60 Relics and 25,000, and
60 Void Shards and 40,000. In the simulator each is bought within an hour of
its dungeon's first clear.

### More gadgets (built)

Three gadgets that fill in the early and middle tiers. Each one automates a chore
you already do by hand every trip home.

| Gadget | Tier | Cost | What it does | Bought (sim) |
|---|---|---|---|---|
| Restock | C | 25 Ore, 600 gold | Peg tops your potions and scrolls back up to your carry caps, out of your gold. Never buys past the cap | ~2.8 h |
| Job clerk | D | 30 Contraband, 2,000 gold | Takes every job on the board and cashes in finished ones as you get home, in one summary line plus any level-ups | ~4.0 h |
| Valet | D | 25 Contraband, 1,500 gold | Fills any empty gear slot with the best piece in your stash (whatever does the most for your build). Never takes anything off, and leaves the offhand empty under a two-handed weapon | ~4.1 h |
| Valet's slot tags | D | 30 Contraband, 2,500 gold | Tag slots for the valet to skip; optionally leave a saved gear set alone | after the Valet |
| Valet's ledger | E | 40 Cinderstone, 4,000 gold | The valet swaps in upgrades too, by what they do for your build (the same as the ▲ marks), for any gain or at least 5/10/20% of your Health. Uniques stay on unless you allow it | Cinderdeep |
| Valet's eye | F | 40 Steel, 6,000 gold | Pick one stat; the valet ranks by it first, ahead of everything else | Bastion |
| Pond line | D | 40 Fish, 20 Timber, 1,200 gold | Three casts in the town pond per trip, always on worms so it never eats your bait, and hands in the Fisher's challenge when it's done. Needs the rod | ~4.6 h |

### Drafts (not built)

Ideas that fit the cabinet, roughly in the order I'd build them:

- **Wardrobe (with the route board).** Each stop on the route can name a gear
  set, so Repeat swaps into your gold-find set for the dungeon you farm for gold
  and back into your fighting set for the next one.
- **Hilde's special (with cooking).** Orders her rotating special whenever you
  have its rare ingredient, instead of you having to catch it while it's on.
- **Bait keeper (with the pond line).** Sets your bait to whichever dungeon
  ingredient you have most of before you head out, and back to worms when it
  runs low.
- **Token spender (late).** Spends the Fisher's tokens on bait crates and
  Fish crates once the one-off items are bought.
- **Supply broker (late).** Trades surplus early supplies (Scrap, Timber, Ore)
  for a trickle of the current dungeon's, at a poor rate such as 10 to 1. It
  gives old dungeons a use late on without replacing farming the new one.
- **Night watch (late).** If a Repeat chain falls, starts it again once instead
  of stopping, at the cost of the run's finds as usual.
- **Seed shed (with replant).** Replant picks the crop you're shortest of for
  your meals, not just the same crop again.

> **Retired (designer decision):** the Clockwork harvester, Seed drill and Pot winch
> are gone. The farm is automated by buildings in the fields instead: Threshers
> pick and replant crops, Hoppers empty crab pots and carry goods between
> workshops, and Storage Crates and the Shipping Bin end a chain. Saves that had
> bought them get their price back.
