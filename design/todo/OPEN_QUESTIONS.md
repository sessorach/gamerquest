# Open questions

Still to settle, roughly in the order they'll come up. Move each into
DESIGNER_NOTES.md once it's decided and delete it here.

- What exactly you lose on a failed run (all run loot? some gold too?
  can you escape mid-run with an item, Mystery Dungeon style?).
- XP catch-up for a newly unlocked or long-benched class: is the tree-depth
  gate enough, or does it also need bonus XP until it reaches your average?
- When each class slot opens (which dungeon clears).
- Talent numbers: points per character level, row size, row level gates,
  max level. Sim them once classes have a draft.
- Each class's abilities and talent tree (Fighter, Pyromancer, Priest first).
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
- Are builds with no engine (Pyromancer alone, Pyromancer + Priest)
  meant to be this much harder, or should casters get some way to make
  their own mana?
- Review the drafted Pyromancer and Priest abilities and numbers.
- Equip gear mid-run, or only in town? Town-only for now (simpler, and
  makes getting home matter), but finding a better sword on floor 2 and
  not using it may feel bad.
- Review the gear draft: bases, bonus pool, rarity odds, uniques.
