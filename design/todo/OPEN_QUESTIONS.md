# Open questions

Still to settle, roughly in the order they'll come up. Move each into
DESIGNER_NOTES.md once it's decided and delete it here.

- What exactly you lose on a failed run (all run loot? some gold too?
  can you escape mid-run with an item, Mystery Dungeon style?).
- XP catch-up for a newly unlocked or long-benched class: is the tree-depth
  gate enough, or does it also need bonus XP until it reaches your average?
- When each class slot opens (which dungeon clears).
- Talent numbers: class-level gates per tier. Layout, budget and
  levels are decided.
- Each class's abilities and talent tree (Warrior, Pyromancer, Priest first).
- The forest's quest (the Bandit Captain is its target), and the main quest
  line and side quests that unlock classes. For now a second Warren clear
  unlocks Pyromancer and Priest as a stand-in.
- Combat basics still open: the stat list, damage formula, armor.
- Town: what's in it (bank, shops, quest board, trainer...).
- A floor timer as a backstop against stalling: probably not needed now
  that neither Health nor mana regenerates by waiting. Only cooldowns
  still tick while you wait; revisit if that gets abused in play.
- Controls beyond the ability bar: diagonal moves, waiting a turn,
  mouse/touch support, phone play.
- Saving: localStorage per browser, export/import?
- Tech: plain canvas, single HTML file plus data files, no build step?
- Keep `splitClassStats` (classes share their Health and mana growth)?
  It stops extra classes being pure bulk. See DESIGNER_NOTES, bot findings.
- What each class's own mana recovery is (decided: every class has one,
  engines have the best).
- Review the drafted Pyromancer and Priest abilities and numbers.
- What dying costs for gear you swapped mid-run (decided: swapping
  mid-run is allowed). Placeholder: a death undoes every swap and loses
  the bag.
- Review the gear draft: bases, bonus pool, rarity odds, uniques.
