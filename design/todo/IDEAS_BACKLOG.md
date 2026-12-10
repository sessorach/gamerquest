# Ideas backlog

Loose ideas, not commitments. Move an idea out once it's drafted into real
data or DESIGNER_NOTES; log ones we turn down under "Reviewed and
declined" with a line on why.

- A Warrior talent that gives back mana when you take damage.
- Pyromancer talent "Kindling": a Burning enemy that dies gives 2 mana.
- Dungeons themed around a class unlock (druid grove, burning mine with a
  Pyromancer shrine).
- Rogue passive or talent that improves dual wielding (a bigger offhand
  share, or offhand crits).
- Two-handed weapons: big damage, no offhand item.
- Themed bonus bundles on gear, for flavor without attributes: "of the
  Bear" (Health + armor), "of the Sage" (mana + spell damage). The item
  still lists each stat.
- Inactive or new classes earn bonus XP until they reach your average.
- Generic Adventurer abilities bought with gold; per-class purchases as gold sinks.
- Tech tidy-up, not needed yet: split each save slot in two. One part for
  what changes in town (character, stash, talents, quests), written when
  it changes; one for what changes in a run (positions, health, what's
  seen), written every turn, with the floor's layout written once per
  floor. Today every turn rewrites the whole save: about 13 KB and 0.12 ms
  with 40 stash items (measured 2026-12-07), so it's tidiness for now.
  Worth doing when saves get big, e.g. hundreds of stash items, bigger
  maps, or slow phones. The thing to get right: both parts must always
  agree (write the run part last, and treat a run part that doesn't match
  its slot as unreadable).
- An "engine" class built around mana on kill (2026-12-08). Kills no
  longer give everyone 1 mana (tuning.manaPerKill is 0, kept as a knob), so
  mana on kill is free for a class passive or talents. Staves already have
  it, as the one gear source.
- Passive abilities that take a bar slot and are always on while slotted
  (designer, 2026-12-08). Catch Breath stays active for now because its
  spiky, kill-recharged form is more fun and can carry more mechanics.
- A quest ability for the Adventurer, on top of its six by level 10
  (designer, 2026-12-08).

## Reviewed and declined

- One deep Diablo-style dungeon with persistent floors and waypoints:
  went with several Mystery Dungeon-style dungeons and fresh floors per
  run instead (2026-12-06).
- Settings to consider: turn speed / animation speed; reduced motion as a game setting; whether Auto picks up items; confirm before the stairs; move the minimap and log folding from the save into settings.
- Elite powers to iron out with the designer: the first list is Mighty,
  Stoneskin, Elusive, Vampiric, Mana Burn, Regenerating, Thorns, Swift.
  Ideas not in yet: Fire Enchanted (Burning hits), Summoner, Teleporting,
  Aura (buffs its escort), Explodes on death.


## Talent idea queue

Talents taken out of the trees, to shuffle back in where they fit. Tier 7 is the capstone alone now (designer request), so the 3-rank talents that sat beside each capstone moved here.

- **Seasoned** (Adventurer, was tier 7, 3 ranks): +1 armor per rank. `per: {"armor": 1}`
- **Wayfarer** (Adventurer, was tier 7, 3 ranks): +4 max Health and +2 max mana per rank. `per: {"maxHp": 4, "maxMana": 2}`
- **Unbroken** (Warrior, was tier 7, 3 ranks): +1 armor and +5 max Health per rank. `per: {"armor": 1, "maxHp": 5}`
- **Warmonger** (Warrior, was tier 7, 3 ranks): +2% crit and +1 weapon damage per rank. `per: {"crit": 0.02, "damage": 1}`
- **Effortless** (Mage, was tier 7, 3 ranks): Arcane Blast costs 1 less mana per rank. `per: {"arcaneblast.mana": -1}`
- **Arcane Depths** (Mage, was tier 7, 3 ranks): +1 spell damage and +4 max mana per rank. `per: {"spellAll": 1, "maxMana": 4}`
- **Saint** (Priest, was tier 7, 3 ranks): Healing from any class's abilities is 6% stronger per rank. `per: {"healing": 0.06}`
- **Sanctuary** (Priest, was tier 7, 3 ranks): Guardian Spirit comes back 4 turns sooner per rank. `per: {"guardian.cooldown": -4}`
- **Pyromania** (Pyromancer, was tier 7, 3 ranks): Your hits do 5% more damage to Burning enemies per rank. `per: {"burningPct": 0.05}`
- **Ember Heart** (Pyromancer, was tier 7, 3 ranks): +5 max Health and +1 armor per rank. `per: {"maxHp": 5, "armor": 1}`

## Base building (designer, 2026-12-09)

Superseded by design/TOWN_AND_IDLE.md (2026-12-10), which makes it the main loop.

"Ways to improve the town screen." The loop the designer is after: building
up the town, adventuring in new dungeons, and idling dungeons you know you
can clear (Idle mode), with a death stopping the idle. Not designed yet.
Threads to pull on when it is:
- What the town gets: new buildings (a bank, a herbalist that brews potions,
  a kennel for the Druid's wolves), upgrades to existing ones (the smith's
  stock quality, the market's potion caps, the cottage's stash), and
  decoration.
- What it costs: gold, which needs a sink anyway, and maybe materials that
  only some dungeons drop, so idling a particular dungeon has a purpose.
- What idling feeds: a queue of idle runs on a cleared dungeon, each paying
  out materials and gold, stopping at the first death. Repeat runs aren't
  built; Idle mode stops at the end of one dungeon.
- Ties to the existing loop: town upgrades that change runs (a shrine that
  gives a blessing for the next run, a training dummy that grants class XP
  while you're away).
