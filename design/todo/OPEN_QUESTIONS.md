# Open questions

Still to settle, roughly in the order they'll come up. Move each into
DESIGNER_NOTES.md once it's decided and delete it here.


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
  quest line beyond it. Proposed 2026-12-08, not yet answered: an old
  copper mine in the hills, levels 8-13, 6 floors. The Captain's papers
  show her tolls were paying whoever's digging there. It unlocks the
  Pyromancer (a singed teacher down there, item-fetch quest like the
  Mage's). New map feature: fire vents that glow a turn, then flare and
  burn whoever stands on them, monsters included. Kobold miners, fire
  beetles that burst on death (the only fire-resistant enemy), cultists
  who throw fire. Boss: whoever the Captain was paying.
- Dungeon length and level spread later in the game: the 12-dungeon plan
  is penciled in, but later dungeons may get more floors and/or a
  narrower level range each (see "Max level 40" in DESIGNER_NOTES).
- Combat basics still open: the stat list, damage formula, armor.
- Town: a bank and other buildings, and the wider economy (the smithy's
  prices and gold per run are placeholders).
- A floor timer as a backstop against stalling: probably not needed now
  that neither Health nor mana regenerates by waiting. Only cooldowns
  still tick while you wait; revisit if that gets abused in play.
- Controls beyond the ability bar: diagonal moves, waiting a turn,
  mouse/touch support, phone play.
- Saving: three slots in localStorage per browser (decided), and a run in progress is saved every turn (decided). Export/import still open.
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
