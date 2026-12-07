# Open questions

Still to settle, roughly in the order they'll come up. Move each into
DESIGNER_NOTES.md once it's decided and delete it here.

- What exactly you lose on a failed run (all run loot? some gold too?
  can you escape mid-run with an item, Mystery Dungeon style?).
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
- Keep `splitClassStats` (classes share their Health and mana growth)?
  It stops extra classes being pure bulk. See DESIGNER_NOTES, bot findings.
- What dying costs for gear you swapped mid-run (decided: swapping
  mid-run is allowed). Placeholder: a death undoes every swap and loses
  the bag.
- Review the gear draft: bases, bonus pool, rarity odds, uniques.
- Saved builds: should a build also remember (and re-equip) gear, or just
  classes, talents and the ability bar?
- Monster growth vs player growth at low levels: P outpaces a player whose Health is mostly the flat base, so Briarwood monsters were set ~40% under the curve. Fine to tune per dungeon, or should monsters follow a gentler curve early on?
