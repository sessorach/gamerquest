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
- The main quest line past Greyvein Mine: who was paying for the dig, and
  why they wanted the abbey opened. (The fire-mine ideas, fire vents,
  fire beetles and fire-throwing cultists, could come back for the
  Pyromancer's dungeon later.)
- The Druid's kit (drafted 2026-12-08, for review). Utility; mana costs
  in the middle. Passive: rooted enemies take 15% more damage from you.
  Entangle (L1, cheap): root the first enemy in a line, up to 5 tiles,
  for 3 turns; it can't move but still hits you if it's next to you.
  Call Wolf (L3, long cooldown): a wolf appears next to you and fights
  for 10 turns or until it dies; the first summon. Thornskin (L6): for 6
  turns, anything that hits you in melee takes 3 damage, plus spell
  damage. Overgrowth (L10): bushes grow over the open ground in a 5x5
  area; they block sight for everyone (archers included) but you can
  walk through, so you can break line of sight on purpose, e.g. to read
  an Escape Scroll. Quest ability: Grove Guardian, a slow treant that
  draws enemies to it for 8 turns. New tech it needs: allies (a summon's
  own turns, and monsters that attack it), a rooted status, and bushes
  drawn in non-forest dungeons.
- Where the Druid unlocks: answered 2026-12-08, the fourth dungeon. The
  third dungeon, Greyvein Mine, unlocks the Priest (built 2026-12-08).
- Which archetype each planned class is (engine, damage, healer,
  utility). A first guess: Rogue engine, Ranger and Necromancer utility,
  Stormcaller damage, Paladin healer. Update 2026-12-09 from the designer:
  the Paladin is healer/sustain (healing turning into Guard), the
  Necromancer is the fourth specialist/summoner, the Rogue is the second
  engine, and another engine should come after the Necromancer
  (class #9: the Esotericist, picked 2026-12-09; kit drafted in
  design/DUNGEON_DRAFTS.md).
- Dungeon length and level spread later in the game: the 12-dungeon plan
  is penciled in (drafted in design/DUNGEON_DRAFTS.md, 2026-12-09), but later dungeons may get more floors and/or a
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
- With one class per dungeon: which dungeon the Pyromancer goes in (the
  Priest went to Greyvein Mine on 2026-12-08). For now the Emberwood Staff
  quest in the mine unlocks it, and the Hooded Pyromancer in town is the
  start of a proper quest giver later.
- The arena (the path south from the market): what it is, and which classes it unlocks.
- Playing on forever (designer, 2026-12-09: no set ending): how a
  character keeps growing past level 40, and what an endlessly scaling
  delve pays that's worth chasing.
