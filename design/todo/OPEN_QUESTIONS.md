# Open questions

Still to settle, roughly in the order they'll come up. Move each into
DESIGNER_NOTES.md once it's decided and delete it here.

- Job buckets (proposed 2026-12-07, in discussion): per dungeon, one
  simple bounty (likely done even on a lost run), one big bounty (needs
  the whole dungeon), and one job found inside (paid only if you get
  out); one at a time from each bucket. The board sorted by dungeon, with
  a special section for story and unlock quests.

- What else a failed run should cost. Decided so far: you keep XP and
  quest progress, lose what you carry and the run's objective, and an
  Escape Scroll gets you home, but only with no enemies in sight. Still open:
  gear swaps (below), and whether escaping should cost more than the
  scroll.
- XP catch-up for a newly unlocked or long-benched class: are the
  front-loaded unlocks (1/3/6/10) and the tree-depth gate enough, or does
  it also need bonus XP until it reaches your average?
- Class slots open one per different dungeon cleared (Warren, Briarwood,
  then a third). Confirm once there are more dungeons.
- Talent trees (parked): class-level gates per tier, then each class's
  tree. Layout, budget and levels are decided; all four kits are settled.
- What the Bandit Captain quest opens (the third dungeon), and the main
  quest line beyond it.
- Combat basics still open: the stat list, damage formula, armor.
- Town: a bank and other buildings, and the wider economy (the smithy's
  prices and gold per run are placeholders).
- A floor timer as a backstop against stalling: probably not needed now
  that neither Health nor mana regenerates by waiting. Only cooldowns
  still tick while you wait; revisit if that gets abused in play.
- Controls beyond the ability bar: diagonal moves, waiting a turn,
  mouse/touch support, phone play.
- Saving: localStorage per browser, export/import?
- Tech: plain canvas, single HTML file plus data files, no build step?
- What dying costs for gear you swapped mid-run (decided: swapping
  mid-run is allowed). Placeholder: a death undoes every swap and loses
  the bag.
- Review the gear draft: bases, bonus pool, rarity odds, uniques.
- Saved builds: should a build also remember (and re-equip) gear, or just
  classes, talents and the ability bar?
- Bounties and the run objective are built with defaults (see
  DESIGNER_NOTES): check the reward split (now ~40% of XP, ~60% of gold
  from finishing things), the bounty kinds, and whether death should
  void anything.
- What the gold-sink abilities and per-class purchases are.
- With one class per dungeon: where the Priest unlocks (today the
  Pilgrim shrine in the Briarwood) and where the Pyromancer goes.
- The arena (the path south from the market): what it is, and which classes it unlocks.
