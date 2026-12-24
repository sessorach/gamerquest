# Balance baseline (2026-12-09)

The designer, 2026-12-09: use a Warrior, Mage and Priest build as the
default, test it against every dungeon, tune to it, then balance other
classes and combinations against that baseline.

## How to run it

One character plays every dungeon in order, Warren to Hollow Gate, and
retries each until its first clear (up to 30 runs, then it's counted as
stuck and skipped):

```
CAREER=1 node tools/bot.mjs 30
CAREER=1 BUILD=pyromancer,mage,priest node tools/bot.mjs 30
```

- `BUILD` is the classes in the order they take slots (one slot per
  dungeon cleared, up to three). Default: warrior,mage,priest.
- Talent points go into the class trees first, top of the tree down,
  then the Adventurer's.
- The bot buys up to 4 Health Potions before each run and takes every
  job on the board.
- 30 characters take about 4 minutes. Results move around by about half
  a run between batches, so compare like with like.
- Columns: `arrive` is the character level on the first run there,
  `runs` the average runs to first clear, `first-run wins` how often the
  first try clears it, `potions/run` Health Potions drunk per run.

## Targets

- 2-3 runs to clear each dungeon for the first time.
- Arrive at each dungeon about a level into its range.
- Each class reaches every ability by class level 12, a few runs into
  owning it, then keeps levelling for its deeper talent tiers (to class
  level 22).

## Tuning done for the baseline

- **XP per dungeon** (`xp` in data/dungeons.json, scales kills and job
  XP): Thornwick Grove 0.35, Underways 0.55, Cinderdeep 0.65, Bastion
  0.33, Fen 0.42, Spire 0.3, Frostfang 0.28, Deepvault 0.3, Hollow Gate
  0.35. The first three dungeons are untouched. Without this the
  character arrived at the Bastion at level 28 and everything after it
  fell in one run.
- **Monster ramp** (`monsterRamp` in data/tuning.json): monsters gain
  2.5% Health and damage per level past 11, so they keep pace with
  talents and class abilities. Nothing changes in the first three
  dungeons.
- **Levels cap at 40** (they didn't before).

## Results, 30 characters each (2026-12-09, second pass)

After the Priest rework and the potion cap (3 Health Potions, 2 Mana
Potions and 1 Escape Scroll carried in; the rest wait in the cottage),
with the monster ramp at 3% a level.

### warrior,mage,priest (the baseline)

```
dungeon      levels  arrive  runs   first-run wins  stuck  potions/run  cla
warren       1-3     1.00    1.90   50%             0      4.14         1 1
briarwood    3-7     3.23    2.13   37%             0      6.23         4/3
mine         7-11    8.33    2.23   30%             0      6.72         9/8
grove        11-15   13.23   2.93   37%             0      0.73         14/
underways    14-18   16.40   2.03   43%             0      0.02         18/
cinderdeep   17-22   19.60   2.00   53%             0      0.03         22/
bastion      21-25   23.93   1.97   53%             0      0.00         26/
fen          24-29   27.23   1.57   63%             0      0.00         28/
spire        28-32   30.17   2.93   33%             0      0.16         31/
frostfang    31-35   33.67   2.80   53%             0      0.05         39/
deepvault    34-38   36.33   2.77   50%             0      0.17         40/
gate         37-40   38.33   1.33   73%             0      0.40         40/
final character level 38.33 (on arriving at the last dungeon)
```

### warrior,mage,pyromancer (Pyromancer in place of the Priest)

```
dungeon      levels  arrive  runs   first-run wins  stuck  potions/run  cla
warren       1-3     1.00    1.67   63%             0      4.22         1 1
briarwood    3-7     2.90    2.33   27%             0      5.81         5/3
mine         7-11    8.43    1.90   47%             0      6.35         12/
grove        11-15   12.73   1.50   73%             0      5.53         14/
underways    14-18   15.13   1.03   97%             0      2.35         16/
cinderdeep   17-22   17.13   1.23   77%             0      3.68         18/
bastion      21-25   20.63   1.50   73%             0      5.27         22/
fen          24-29   23.97   2.07   50%             0      4.90         24/
spire        28-32   27.80   2.73   33%             0      7.59         26/
frostfang    31-35   31.70   2.27   53%             0      5.19         28/
deepvault    34-38   34.53   2.10   63%             0      8.14         31/
gate         37-40   37.03   1.20   83%             0      6.11         34/
final character level 37.03 (on arriving at the last dungeon)
```

### pyromancer,mage,priest (Pyromancer in place of the Warrior; ramp 2.5%)

```
dungeon      levels  arrive  runs   first-run wins  stuck  potions/run  cla
warren       1-3     1.00    1.57   70%             0      4.45         1 1
briarwood    3-7     2.87    5.53   27%             0      5.30         6/3
mine         7-11    10.63   4.00   37%             0      6.37         11/
grove        11-15   16.17   5.87   27%             0      8.31         16/
underways    14-18   20.67   2.83   30%             0      7.65         22/
cinderdeep   17-22   23.97   2.10   60%             0      7.51         26/
bastion      21-25   27.87   1.57   63%             0      5.91         30/
fen          24-29   30.23   1.87   57%             0      6.43         33/
spire        28-32   33.30   3.37   43%             0      7.10         38/
frostfang    31-35   36.77   1.33   80%             0      1.68         39/
deepvault    34-38   38.30   1.97   57%             1      6.87         40/
gate         37-40   39.60   1.70   67%             0      5.96         40/
final character level 39.60 (on arriving at the last dungeon)
```

### warrior,pyromancer,priest (Pyromancer in place of the Mage; ramp 2.5%)

```
dungeon      levels  arrive  runs   first-run wins  stuck  potions/run  cla
warren       1-3     1.00    1.77   60%             0      4.34         1 1
briarwood    3-7     3.00    2.33   20%             0      5.97         4/3
mine         7-11    8.30    2.13   33%             0      6.80         9/8
grove        11-15   13.03   3.20   37%             0      1.46         14/
underways    14-18   16.53   1.93   73%             0      0.00         15/
cinderdeep   17-22   19.37   1.47   77%             0      0.00         18/
bastion      21-25   22.93   1.87   60%             0      0.00         21/
fen          24-29   26.10   1.60   57%             0      0.02         23/
spire        28-32   29.33   2.27   43%             0      0.01         30/
frostfang    31-35   32.63   2.77   37%             0      0.05         32/
deepvault    34-38   35.63   3.03   43%             0      0.22         35/
gate         37-40   38.23   1.33   80%             0      0.05         37/
final character level 38.23 (on arriving at the last dungeon)
```

## What the swaps show

- **Baseline (Warrior, Mage, Priest):** 1.3 to 2.9 runs per dungeon,
  arriving about a level into each one. The Priest heals well enough
  that it drinks almost nothing after Greyvein. The Hollow Gate (1.3) is
  the easiest; it's at the level cap, and the character arrives at 38.
- **Pyromancer in place of the Warrior (no engine):** much harder early.
  The Briarwood and Thornwick Grove take about 6 runs each, and it
  drinks 6-8 potions a run all game. Without an engine, mana runs out.
- **Pyromancer in place of the Mage:** close to the baseline. The two
  damage classes are in line.
- **Pyromancer in place of the Priest:** still easier from Thornwick
  Grove to the Bastion (1.0-1.5 runs), and it drinks 2-8 potions a run.
  The cap only limits what you bring in. Most of those potions are
  found on the floors, so two damage classes plus found potions still
  out-heal the Priest in the middle of the game.
- The Pyromancer's kit hasn't been fleshed out like the other three yet
  (abilities to class level 10, talents to 15), so these comparisons
  will move once it is.

## Fewer potions on the floors (2026-12-09, third pass)

Designer: "just have them show up less frequently in runs, no cap during
run". Each later dungeon now has `potionRate` 0.3 in data/dungeons.json:
each floor's potions and scrolls appear 30% as often, and monsters drop
them 30% as often. The first three dungeons are unchanged, since they're
played before the Priest.

### warrior,mage,priest

```
dungeon      levels  arrive  runs   first-run wins  stuck  potions/run  cla
warren       1-3     1.00    1.77   70%             0      4.92         1 1
briarwood    3-7     3.00    2.83   30%             0      6.16         4/3
mine         7-11    8.97    1.87   50%             0      6.95         12/
grove        11-15   13.37   3.37   23%             0      0.87         15/
underways    14-18   16.77   2.00   47%             0      0.02         18/
cinderdeep   17-22   19.80   2.27   37%             0      0.01         20/
bastion      21-25   24.73   1.40   70%             0      0.00         26/
fen          24-29   27.43   1.50   73%             0      0.02         27/
spire        28-32   30.30   2.10   47%             0      0.14         30/
frostfang    31-35   33.33   2.23   43%             0      0.25         32/
deepvault    34-38   36.07   4.11   30%             2      0.20         36/
gate         37-40   38.83   2.23   47%             0      0.12         38/
final character level 38.83 (on arriving at the last dungeon)
```

### warrior,mage,pyromancer

```
dungeon      levels  arrive  runs   first-run wins  stuck  potions/run  cla
warren       1-3     1.00    1.90   50%             0      4.30         1 1
briarwood    3-7     3.17    2.43   23%             0      5.70         4/3
mine         7-11    8.53    1.53   67%             0      6.46         7/6
grove        11-15   12.57   1.93   50%             0      3.88         16/
underways    14-18   14.97   1.23   80%             0      2.59         17/
cinderdeep   17-22   17.27   1.17   83%             0      2.94         22/
bastion      21-25   20.70   2.00   57%             0      3.83         25/
fen          24-29   24.40   2.33   30%             0      3.37         27/
spire        28-32   28.80   3.57   27%             0      4.67         29/
frostfang    31-35   33.47   2.13   43%             0      4.39         34/
deepvault    34-38   36.17   5.27   30%             0      4.79         37/
gate         37-40   38.77   1.70   67%             0      4.80         40/
final character level 38.77 (on arriving at the last dungeon)
```

- With the Priest in, nothing changes: it barely drinks potions anyway.
  Its runs move around by about half a run between batches (the
  Deepvault's 4.1 is that noise, with 2 characters stuck there).
- With a Pyromancer in place of the Priest, it now drinks 3-5 potions a
  run instead of 4-8, and averages about the same runs as the baseline.
  It's still quicker in the Underways and Cinderdeep (1.2 runs) and
  slower in the Spire and the Deepvault (3.6 and 5.3). Two damage
  classes clear the middle fast and run out of healing at the end.

## Fourth pass: 33-point talent pool (December 2026)

Talent tiers now open on points spent in the tree, every tier past the first has a free milestone, and the pool is 33 points (one capstone plus a second tree to tier 6). Galecrown Spire was the one outlier for every build, so its normal floors have one monster fewer and Initiates hit for 2–4.5 instead of 2.5–5. The global monster ramp is unchanged.

### Warrior, Mage, Priest (the baseline)

| Dungeon | Arrive at level | Runs to first clear | First-run wins | Potions per run |
|---|---|---|---|---|
| warren | 1.00 | 2.23 | 37% | 4.46 |
| briarwood | 3.70 | 1.67 | 43% | 5.08 |
| mine | 7.80 | 1.33 | 70% | 5.65 |
| grove | 11.50 | 2.50 | 47% | 0.83 |
| underways | 14.83 | 1.97 | 47% | 0.07 |
| cinderdeep | 18.17 | 2.53 | 47% | 0.37 |
| bastion | 23.47 | 1.60 | 53% | 0.48 |
| fen | 26.43 | 1.77 | 50% | 0.34 |
| spire | 29.67 | 2.67 | 40% | 0.93 |
| frostfang | 32.97 | 2.80 | 57% | 0.26 |
| deepvault | 36.17 | 2.17 | 53% | 0.54 |
| gate | 38.23 | 1.57 | 63% | 0.30 |

### Warrior, Mage, Pyromancer (before the Spire change)

| Dungeon | Arrive at level | Runs to first clear | First-run wins | Potions per run |
|---|---|---|---|---|
| warren | 1.00 | 2.17 | 43% | 4.06 |
| briarwood | 3.47 | 1.60 | 57% | 5.50 |
| mine | 7.50 | 1.43 | 63% | 5.98 |
| grove | 11.53 | 1.53 | 63% | 3.78 |
| underways | 14.17 | 1.50 | 67% | 3.49 |
| cinderdeep | 16.93 | 1.63 | 60% | 3.84 |
| bastion | 21.17 | 1.57 | 77% | 3.91 |
| fen | 24.37 | 1.90 | 43% | 4.39 |
| spire | 28.10 | 2.33 | 37% | 4.37 |
| frostfang | 31.60 | 1.50 | 60% | 3.07 |
| deepvault | 34.13 | 1.67 | 67% | 4.94 |
| gate | 36.87 | 1.13 | 90% | 2.76 |

### Priest, Mage, Warrior (before the Spire change)

| Dungeon | Arrive at level | Runs to first clear | First-run wins | Potions per run |
|---|---|---|---|---|
| warren | 1.00 | 2.00 | 47% | 4.27 |
| briarwood | 3.27 | 5.80 | 10% | 5.47 |
| mine | 11.27 | 3.77 | 33% | 6.42 |
| grove | 16.23 | 1.03 | 97% | 1.16 |
| underways | 17.83 | 1.03 | 97% | 0.29 |
| cinderdeep | 19.63 | 1.27 | 87% | 2.13 |
| bastion | 22.73 | 1.57 | 73% | 3.68 |
| fen | 25.67 | 2.20 | 50% | 3.47 |
| spire | 29.57 | 4.97 | 30% | 3.98 |
| frostfang | 33.47 | 3.13 | 37% | 3.06 |
| deepvault | 36.77 | 4.39 | 23% | 4.25 |
| gate | 39.03 | 3.14 | 47% | 5.46 |

A Priest in the first slot has no damage of its own, so the Briarwood takes about 6 runs. That order can't happen in play, since the Priest is the third class you unlock.

### Pyromancer, Mage, Priest (before the Spire change)

| Dungeon | Arrive at level | Runs to first clear | First-run wins | Potions per run |
|---|---|---|---|---|
| warren | 1.00 | 1.77 | 67% | 4.49 |
| briarwood | 3.00 | 4.93 | 10% | 5.49 |
| mine | 10.60 | 1.53 | 63% | 3.72 |
| grove | 13.80 | 7.00 | 7% | 4.30 |
| underways | 19.33 | 2.73 | 50% | 3.57 |
| cinderdeep | 22.60 | 4.83 | 17% | 4.05 |
| bastion | 29.77 | 4.87 | 27% | 4.25 |
| fen | 34.30 | 5.21 | 23% | 5.17 |
| spire | 38.43 | 14.22 | 3% | 4.38 |
| frostfang | 39.90 | 3.93 | 30% | 4.41 |
| deepvault | 40.00 | 21.75 | 0% | 4.19 |
| gate | 40.00 | 10.83 | 3% | 5.51 |

With no engine class the bot runs out of mana: 4–10 runs from the Grove on, and it gets stuck in the Spire, the Deepvault and the Gate. An engine (Warrior, Rogue, Esotericist) or Mage's mana return is close to required, which is the intended design.

## Fifth pass: splash builds (December 2026)

The bot now earns each class with the dungeon whose quest gives it, instead of slotting classes it doesn't have yet. That makes earlier Pyromancer comparisons, and anything with a class out of unlock order, unreliable. It also follows a talent plan, respecs before each run, and puts any points its plan can't use yet in the Adventurer's tree. 30 characters per build. Each cell is runs to first clear; a number in brackets is characters stuck there (30 runs without a clear).

| Build | Warren | Briarwood | Mine | Grove | Underways | Cinderdeep | Bastion | Fen | Spire | Frostfang | Deepvault | Gate |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A: Warrior 18, Mage 15 (deep, the old baseline) | 2.33 | 1.67 | 1.67 | 2.27 | 1.93 | 3.00 | 1.67 | 2.70 | 3.93 (1) | 2.80 | 4.00 (4) | 3.73 |
| B: Warrior 18, Mage 12, Priest 3 | 2.00 | 1.90 | 1.53 | 2.47 | 1.73 | 2.57 | 1.97 | 2.33 | 3.87 | 2.27 | 6.93 (1) | 3.10 |
| C: Mage 18, Warrior 12, Priest 3 | 1.57 | 1.53 | 1.60 | 2.97 | 1.67 | 3.20 | 3.47 | 2.43 | 2.27 | 2.67 | 4.45 (1) | 2.53 |
| D: Priest 18, Warrior 12, Mage 3 | 1.77 | 1.83 | 1.53 | 1.60 | 1.23 | 1.03 | 1.13 | 2.63 | 2.90 | 1.63 | 2.83 | 1.73 |
| E: Warrior 18, Pyromancer 12, Priest 3 (Pyromancer slotted instead of Mage) | 1.73 | 2.00 | 1.70 | 2.40 | 1.73 | 2.17 | 2.53 | 3.83 | 6.13 | 7.46 (2) | 9.13 (7) | 4.92 (4) |
| F: Warrior 9, Mage 9, Priest 9, Adventurer 6 | 1.67 | 2.03 | 1.27 | 2.27 | 1.80 | 2.13 | 1.60 | 2.07 | 1.70 | 1.93 | 2.10 | 2.10 |
| G: Warrior 15, Mage 3, Priest 3, Adventurer 12 | 1.90 | 1.93 | 1.80 | 2.37 | 2.07 | 2.13 | 2.47 | 3.27 | 3.47 | 6.45 (1) | 4.62 (9) | 5.92 (4) |
| H: Warrior 18, Mage 12, Pyromancer 3 (Pyromancer slotted instead of Priest) | 1.83 | 1.60 | 1.53 | 2.20 | 1.73 | 2.57 | 1.23 | 1.70 | 2.83 | 2.10 | 7.20 | 2.73 |

What it shows:
- **Spreading wins.** Nine points in each class tree (F) is the strongest build here, 1.3–2.3 runs everywhere. Each tree's first three tiers give two milestones and the cheap tier 1 talents, and that adds up to more than one capstone.
- **Going deep in the Priest (D)** is second best. Deep Warrior (A) and deep Mage (C) are behind it.
- **The Pyromancer falls off late.** Slotted instead of the Mage (E), it struggles from the Fen on and gets stuck in the Deepvault. As a 3-point splash (H) it's fine.
- **The Adventurer's tree is utility.** Putting 12 points in it (G) makes the late dungeons hard, as you'd expect.
- **The Deepvault** is the hardest dungeon for most builds.
- The bot plays simply: it picks the first talent in a tier and doesn't plan around a capstone, so deep builds may be undersold a little.

## Sixth pass: mid-tier milestones, 6-point tiers (December 2026)

Tiers 4 and 5 got milestones that change how you play, capstones got stronger, and every tier has 6 points of ranked talents. That made everything easier (late dungeons 1.0–1.6 runs), so the monster ramp moved from 3% a level past 11 to 4.5% a level past 14. Starting it at 14 keeps Thornwick Grove where it was.

| Build | Warren | Briarwood | Mine | Grove | Underways | Cinderdeep | Bastion | Fen | Spire | Frostfang | Deepvault | Gate |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Warrior 18, Mage 15 | 1.63 | 1.60 | 2.47 | 2.77 | 2.07 | 2.10 | 1.70 | 1.40 | 2.43 | 3.00 | 1.80 | 1.17 |
| Priest 18, Warrior 12, Mage 3 | 1.60 | 1.67 | 2.30 | 1.47 | 1.33 | 1.10 | 1.50 | 1.67 | 3.87 | 1.77 | 1.60 | 1.30 |
| Warrior 9, Mage 9, Priest 9, Adventurer 6 | 1.83 | 1.97 | 2.53 | 2.93 | 1.47 | 1.87 | 1.47 | 1.87 | 2.40 | 2.50 | 3.83 | 2.10 |
| Warrior 12, Mage 12, Priest 9 | 1.73 | 1.97 | 2.30 | 3.57 | 1.60 | 1.67 | 1.37 | 1.50 | 1.70 | 1.67 | 2.13 | 1.27 |

Deep, spread and three-way builds now land close together, 1.1–3.9 runs, mostly 1.5–2.5. Going deep in the Priest is still a little ahead. These ran before the 6-point tiers were added.

## Seventh pass: tier 7 capstone-only, class trials

Warrior/Mage/Priest career, 24 characters, monster ramp [14, 0.04]. Runs to first clear:
Warren 2.0, Briarwood 1.6, Greyvein 2.1, Grove 3.4, Underways 1.6, Cinderdeep 2.9, Bastion 1.4,
Fen 1.8, Spire 2.6, Frostfang 3.8, Deepvault 2.8 (1 stuck), Gate 2.1. At ramp 0.045 the
Spire was 3.6 and the Deepvault 4.8. With 24 characters each number moves by about half a run.

Class trials (TRIALS=1, trial class at level 8; % clears, averaged over the clear point
and the next three arrivals). With one empty slot almost everything up to the Spire is
80–100%. With the trial class alone:
- Warrior: 85–100% to the Bastion, 79% Fen, 62% Spire.
- Mage: 80–100% everywhere to the Fen, 56% Spire.
- Priest: 85% Grove, 77% Underways, 56% Cinderdeep.
- Pyromancer: 100% Grove, 75% Underways, about 40% Cinderdeep and Bastion.

## Eighth pass: Mage mana-back removed, flat staff mana

Mage 18 / Priest 12 / Warrior 3, 10 characters: short of mana on 6.3–7.3% of turns
(4.6% before the Mage changes). Runs to first clear 1.0–2.9, except Sallow Fen at 4.7. The
Warrior in the third slot is an engine, so this build is still covered. A build with no
engine at all isn't measured yet.

## Ninth pass: the Druid as a third class

Career runs, 8 characters per build, talents first 18 / second 12 / third 3. The
nova fix (Radiance now costs a turn, mana and cooldown) is in all of them. Runs to
first clear; "stuck" is characters that didn't clear it in 30 runs.

| Build | Warren | Briar | Mine | Grove | Underways | Cinder | Bastion | Fen | Spire | Frostfang | Deepvault | Gate | Mana short |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Warrior / Mage / Priest | 1.6 | 2.0 | 2.2 | 4.1 | 2.5 | 3.8 | 1.4 | 2.2 | 1.2 | 2.1 | 2.4 | 2.2 | 4-6% |
| Warrior / Mage / Pyromancer | 1.5 | 1.9 | 3.0 | 4.5 | 2.5 | 4.1 | 1.9 | 3.5 | 2.9 | 2.1 | 2.2 | 1.1 | 8.5-9% |
| Warrior / Mage / Druid | 1.8 | 2.4 | 2.1 | 3.2 | 3.9 | 5.1 | 2.9 | 3.5 | 4.6 (1) | 10.8 (3) | 13.8 (5) | 8.0 (5) | 12-14.5% |
| Warrior / Druid / Mage | 2.0 | 2.4 | 2.5 | 2.8 | 3.6 | 4.5 | 2.2 | 3.2 | 9.5 (1) | 8.0 (2) | 6.8 (6) | all 8 stuck | |

Potions drunk per run, late dungeons: Priest builds 1.2-2.5, Pyromancer and
Druid builds 4.4-6.

Warrior / Mage / Druid with the bot told to skip abilities, 8 characters each:
- Skip Entangle: Frostfang 7.9 (4 stuck), Deepvault 10.0 (6 stuck).
- Skip Entangle, Thornskin and Overgrowth: Frostfang 8.7 (1), Deepvault 8.8 (3).
- Skip Call Wolf: Frostfang 5.6 (1), Deepvault 7.7 (2).
- A tougher wolf (Health 6, bite 1.6), with or without more Druid spell damage
  per level: Frostfang 6.3-6.9, Deepvault 5.9-6.3, 2-4 stuck in each.

None of these moves the needle much: the Druid as the bot plays it adds tools but
almost no damage. The Pyromancer in the same slot carries the late dungeons with
burn and spell damage; the Priest with healing. Kept: wolf Health 5, bite 1.4,
as strong as the floor's monsters or the Druid's level, whichever is higher.
The bot is also a poor Druid player: it doesn't pull enemies onto the wolf,
fight from inside brush or root a charging pack on purpose.

## Tenth pass: the five new classes

Career runs, 16 characters per build. "Stuck" (in brackets) is characters
that didn't clear a dungeon in 30 runs. With 16 characters, each number
moves by about half a run between tests.

### With the class from the start (EARLY)

The new class is in its slot from the first dungeon it can be. This
tests it at every level, but it also puts it alone in the Briarwood,
which never happens in play.

| Build | Warren | Briar | Mine | Grove | Underways | Cinder | Bastion | Fen | Spire | Frostfang | Deepvault | Gate | Potions a run, late | Mana short |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Warrior 18 / Mage 12 / Priest 3 | 2.63 | 1.56 | 1.88 | 3.19 | 1.75 | 3.44 | 1.63 | 2.31 | 2.88 | 1.94 | 1.63 | 1.06 | 2.0 | 4.5% |
| Esotericist 18 / Mage 12 / Priest 3 | 1.81 | 1.19 | 1.06 | 1.38 | 1.13 | 2.06 | 2.69 | 1.88 | 4.94 | 1.94 | 3.56 | 2.06 | 1.7 | 0.5% |
| Warrior 18 / Mage 12 / Paladin 3 | 1.81 | 1.75 | 2.63 | 2.13 | 1.56 | 1.75 | 1.50 | 2.69 | 3.88 | 1.75 | 2.25 | 1.31 | 4.5 | 7.8% |
| Warrior 18 / Necromancer 12 / Priest 3, first draft | 1.25 | 2.56 | 2.44 | 3.88 | 2.69 | 3.19 | 2.00 | 1.94 | 2.80 (1) | 3.29 (2) | 6.07 (2) | 4.43 (2) | 1.9 | 3.3% |
| same, after the buff | 2.19 | 2.06 | 2.13 | 3.88 | 2.00 | 4.19 | 1.56 | 1.19 | 2.94 | 3.13 | 9.69 | 4.19 | 1.6 | 2.8% |
| Rogue 18 / Mage 12 / Priest 3, first draft | 1.75 | 6.63 | 7.38 | 5.38 | 4.13 | 8.56 | 3.56 | 6.25 | 9.46 (3) | 14.50 (12) | 7.00 (14) | 12.67 (10) | 3.3 | 2.9% |

The Necromancer buff kept: spell damage 0.1 a level (was 0.08), Bone
Spear 4-6 (was 3-5), Skeleton bite 1 (was 0.8). The Esotericist's Fresh
Mind went from 3 mana to 2, with no real change in results; its mana is
close to unlimited either way.

### At equal investment (SWAP)

A new bot option, `SWAP=mine:warrior>rogue`: the character plays
Warrior/Mage/Priest through Greyvein, then the new class takes the
slot of the class it would replace, with that class's XP, as if you'd
levelled it just as much. Each class is compared where it'd be used,
from Thornwick Grove on. The rows before the Grove are the baseline
build every time, so they show the noise.

| Build | Warren | Briar | Mine | Grove | Underways | Cinder | Bastion | Fen | Spire | Frostfang | Deepvault | Gate | Potions a run, late | Mana short |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Warrior / Mage / Priest (no swap) | 2.63 | 1.56 | 1.88 | 3.19 | 1.75 | 3.44 | 1.63 | 2.31 | 2.88 | 1.94 | 1.63 | 1.06 | 2.0 | 4.5% |
| Rogue for the Warrior, first draft | 1.75 | 1.94 | 1.81 | 9.75 | 4.44 | 8.81 | 1.75 | 2.88 | 7.19 | 12.40 (6) | 8.00 (8) | 7.18 (5) | 3.6 | 3.8% |
| Rogue for the Warrior, with Falter | 2.56 | 1.94 | 1.63 | 6.31 | 4.19 | 7.06 | 1.81 | 2.63 | 7.07 (1) | 4.33 (10) | 6.50 (10) | 9.73 (5) | 3.4 | 3.1% |
| Esotericist for the Warrior | 1.13 | 2.00 | 2.81 | 1.50 | 1.31 | 2.25 | 2.19 | 2.06 | 2.81 | 1.38 | 4.27 (1) | 4.06 | 1.5 | 1.2% |
| Paladin for the Priest (3-point dip) | 1.50 | 1.63 | 3.13 | 1.50 | 1.06 | 1.56 | 2.69 | 3.00 | 3.25 | 2.19 | 3.50 | 1.44 | 4.4 | 7.4% |
| Necromancer for the Mage | 1.81 | 1.50 | 2.38 | 3.19 | 2.00 | 3.63 | 2.56 | 1.81 | 3.44 | 5.87 (1) | 8.21 (2) | 7.19 | 1.8 | 2.5% |
| Ranger for the Mage, bot dropping its bow | 1.50 | 1.94 | 1.69 | 5.00 | 2.88 | 2.75 | 3.25 | 3.25 | 4.40 (1) | 7.20 (1) | 8.00 (6) | 7.07 (2) | 3.6 | 4.8% |
| Ranger for the Mage, keeping a bow | 2.06 | 1.81 | 2.06 | 3.88 | 2.63 | 3.88 | 1.75 | 2.19 | 6.38 | 5.64 (2) | 5.50 (10) | 9.67 (1) | 3.4 | 4.3% |
| same, Volley every 3 turns at 100% (not kept) | 2.50 | 1.25 | 3.06 | 2.63 | 2.38 | 4.38 | 2.69 | 3.19 | 7.71 (2) | 6.07 (1) | 11.71 (9) | 5.75 (4) | 3.7 | 5.4% |

- **Esotericist and Paladin** are in line with the baseline. The
  Esotericist runs out of mana on 1% of turns against the Warrior's
  4.5%, and is a little harder in the Deepvault and the Hollow Gate.
- **Necromancer** is in line up to Galecrown Spire, then takes 6-8
  runs for each of the last three dungeons.
- **Ranger** is in line through Sallow Fen once the bot keeps a bow,
  then 5.5-9.7 runs from the Spire on. A faster, harder Volley didn't
  help, so it wasn't kept.
- **Rogue** is the weakest by far. The bot's logs show it dying in
  melee trades: the Warrior blunts every fight with War Cry and Brace
  (about 300 uses in six Grove careers), the Rogue has nothing like
  them. More damage didn't help (Backstab 170%, ignoring armor, more
  damage and crit a level: no change), a little dodge helped a little.
  Falter (a kill up close dazes the enemies next to you for a turn and
  leaves them open to a double Backstab) helped most and fits "no
  survival tools", so it's in. It's still 4-10 runs a dungeon from the
  Grove on.
- **The last three dungeons favour Warrior/Mage/Priest.** The baseline
  clears Frostfang, the Deepvault and the Gate in 1.1-1.9 runs; every
  other build takes 4-10 there, or gets stuck. Losing the Mage hurts
  late (the Necromancer and Ranger), losing the Warrior hurts all the
  way (the Rogue). Stats on arrival are similar across builds (Health
  85-230, weapon 23-41, spell damage 9-30), so it's the kits: the
  Mage's area spells every other turn, and the Warrior's damage cuts.

Bot changes in this pass: Shadowstep only to finish a lone enemy a
Backstab can kill; no Mark for Death on a far enemy while something is
hitting you; a Ranger keeps a bow (and gets a plain one when it's
swapped in); a Rogue never takes one.

## Eleventh pass: what if you just run it on Idle

New bot option IDLE=iron plays a run the way Idle does in the game, with
the same code (js/auto.js): potions under 40% Health, the abilities on the
Auto list in order (here Iron Strike alone), else a bow shot, else a step.
IDLECMP=3 keeps the career itself played normally, but on arriving at each
dungeon the same character, from the same save, tries it 3 times played
normally, 3 times on Idle, and tries the dungeon before it 3 times on Idle
(farming what you just cleared). 12 characters, Warrior/Mage/Priest.

| Dungeon | Played normally | Idle, Iron Strike | Idle, the one before | Idle, no abilities |
|---|---|---|---|---|
| warren | 58% | 8% | - | 14% |
| briarwood | 67% | 19% | 94% | 0% |
| mine | 47% | 17% | 92% | 0% |
| grove | 31% | 31% | 94% | 0% |
| underways | 56% | 19% | 92% | 0% |
| cinderdeep | 25% | 0% | 69% | 0% |
| bastion | 50% | 25% | 53% | 3% |
| fen | 44% | 28% | 61% | 0% |
| spire | 28% | 0% | 72% | 0% |
| frostfang | 28% | 3% | 11% | 0% |
| deepvault | 31% | 0% | 3% | 0% |
| gate | 47% | 0% | 3% | 0% |

(The last column is a separate run with IDLE=none: Idle swinging the
weapon only. It farms the dungeon before 92% of the time in the Briarwood,
then 25%, 39% and under 10% from the Underways on.)

- Idle with Iron Strike clears a new dungeon about half as often as
  playing it, and never in the hardest ones. Iron Strike carries it: its
  Guard soaks most hits, and with no abilities Idle almost never clears.
- Farming the dungeon you just cleared works through the Underways (over
  90%), gets shaky from Cinderdeep to the Spire (53-72%), and fails from
  Frostfang on. The late dungeons punish a fixed one-button plan: ranged
  casters, elites and long floors.
- Nothing here is tuned yet. Whether Idle should farm the late dungeons
  reliably depends on the pacing change under discussion (many runs per
  dungeon, much less XP), where Idle becomes the main way to grind.

Stalls: across about 1.9 million Idle turns Idle stopped 216 times with
the run still going. All were loot under your feet: an elite's or boss's
stash spread onto your own tile, and Idle took "the loot here" for
"nothing left to reach" and gave up when the stairs couldn't be reached
yet. Fixed (see DESIGNER_NOTES); after the fix, no stops in 113,000 turns.

## Twelfth pass: pacing, about 6-8 runs a dungeon (2026-12-10)

Goal from the designer: each dungeon takes several runs before you're the
level for the next one, a try or two by hand and then a handful on Idle.

Changes:
- The XP curve is 5.5 times as steep (`xpCurve` [44, 66], was [8, 12]).
  Saves are migrated on load, so a character keeps its levels.
- Each dungeon has its own XP scale (`xp` in data/dungeons.json), set so
  the runs come out even: Warren 1.8, Briarwood 2.1, Greyvein 1.9, Grove
  0.2, Underways 0.42, Cinderdeep 0.4, Bastion 0.27, Fen 0.36, Spire
  0.26, Frostfang 0.28, Deepvault 0.21, Gate 0.35.
- Job rewards are scaled by the dungeon's XP scale in every dungeon now
  (they weren't in the first three).

Test: `CAREER=1 PACE=1 IDLE=... node tools/bot.mjs 16`. Per dungeon, the
bot tries it by hand. After a failed try it farms the dungeon before on
Idle twice. Once it clears, it farms the dungeon on Idle until it reaches
the next dungeon's first level. Warrior/Mage/Priest, Idle list Iron
Strike, Cleave, Arcane Blast, War Cry, Mend, Guardian Spirit, Catch
Breath, with Mend and Guardian Spirit only under 50% Health.

| dungeon | levels | arrive | leave | runs | by hand | farm before | farm here | Idle deaths |
|---|---|---|---|---|---|---|---|---|
| warren | 1-3 | 1.0 | 3.0 | 2.5 | 1.3 | 0.0 | 1.2 | 0% |
| briarwood | 3-7 | 3.0 | 7.6 | 3.3 | 1.1 | 0.3 | 1.9 | 0% |
| mine | 7-11 | 7.6 | 11.8 | 2.9 | 1.1 | 0.1 | 1.7 | 0% |
| grove | 11-15 | 11.8 | 14.2 | 5.2 | 1.1 | 0.3 | 3.8 | 2% |
| underways | 14-18 | 14.2 | 17.0 | 6.1 | 1.0 | 0.0 | 5.1 | 1% |
| cinderdeep | 17-22 | 17.0 | 21.0 | 7.3 | 1.1 | 0.1 | 6.1 | 1% |
| bastion | 21-25 | 21.0 | 24.0 | 7.1 | 1.0 | 0.0 | 6.1 | 0% |
| fen | 24-29 | 24.0 | 28.0 | 7.4 | 1.3 | 0.5 | 5.7 | 2% |
| spire | 28-32 | 28.0 | 31.0 | 7.5 | 1.2 | 0.4 | 5.9 | 27% |
| frostfang | 31-35 | 31.0 | 34.0 | 6.9 | 1.1 | 0.3 | 5.6 | 24% |
| deepvault | 34-38 | 34.0 | 37.0 | 7.9 | 1.3 | 0.6 | 5.9 | 16% |
| gate | 37-40 | 37.0 | 37.5 | 1.9 | 1.3 | 0.6 | 0.0 | 10% |

66 runs in all, against about 25 before.

- The first three dungeons stay quick (2.5-3.3 runs), on purpose: they fill
  the three class slots.
- From the Grove to the Deepvault it's 5-8 runs, about one by hand and the
  rest on Idle.
- Idle dies 16-27% of the time from the Spire on, which ends a Repeat chain.
- The Idle list matters a lot. Iron Strike alone took 115 runs, dying on
  Idle 84-99% of the time from Frostfang on and 43 runs for the Deepvault.
  A Pyromancer build with a fuller list took 74 runs, 14 for the Deepvault.
- These scales fit the current 12 dungeons. The planned 20-dungeon layout,
  two levels apiece, will need them set again.

## Thirteenth pass: Idle is only safe when you out-level the dungeon (2026-12-10)

Designer: "idle should only be safe when you're a higher level than the
dungeon by a decent margin, or have a particularly good build".

Before this pass, Idle was safe at a dungeon's own level: farming the
dungeon you'd just cleared died 1-7% of the time from the Grove to the
Fen, and even a brand-new dungeon on Idle often got through.

Change: `levelGap` [0.08, 0.12] in tuning. Monsters gain 8% Health and 12%
damage for each level they're above your character, and lose the same
for each level below (never under half, capped at 8 levels either way).

Same PACE test as the twelfth pass, 18 characters, with `PROBE=3`. From
the same save, Idle tries a dungeon 3 times without the runs counting:
- on arriving at the dungeon (new);
- right after your first clear (just cleared);
- on leaving the next dungeon (one later);
- on leaving the one after (two later).

Idle deaths, with levels over the dungeon's top level in brackets:

| dungeon | new | just cleared | one later | two later |
|---|---|---|---|---|
| warren | 100% (-2.0) | 4% (-0.8) | 0% (+4.1) | 0% (+8.7) |
| briarwood | 89% (-3.8) | 9% (-1.3) | 0% (+4.7) | 0% (+7.4) |
| mine | 61% (-3.9) | 0% (-0.8) | 0% (+3.4) | 0% (+6.0) |
| grove | 87% (-3.3) | 13% (-1.2) | 0% (+2.0) | 0% (+6.0) |
| underways | 78% (-3.6) | 46% (-3.0) | 0% (+3.0) | 0% (+6.2) |
| cinderdeep | 96% (-5.0) | 32% (-2.8) | 0% (+2.2) | 0% (+6.2) |
| bastion | 82% (-4.0) | 31% (-2.3) | 0% (+3.2) | 0% (+6.0) |
| fen | 100% (-4.8) | 35% (-2.7) | 0% (+2.0) | 0% (+5.1) |
| spire | 100% (-3.8) | 44% (-1.8) | 0% (+2.1) | 0% (+5.1) |
| frostfang | 91% (-4.0) | 39% (-2.1) | 0% (+2.1) | 0% (+2.9) |
| deepvault | 100% (-3.9) | 61% (-2.4) | 2% (-0.1) | - |
| gate | 72% (-2.9) | 24% (-2.1) | - | - |

Runs to move on, by hand and on Idle, after the change (XP scales for the
Underways to the Deepvault raised about 10% to make up for deaths):

| dungeon | runs | by hand | farm before | farm here |
|---|---|---|---|---|
| warren | 3.5 | 2.9 | 0.0 | 0.7 |
| briarwood | 3.9 | 1.6 | 1.2 | 1.1 |
| mine | 3.5 | 1.5 | 1.0 | 1.0 |
| grove | 4.9 | 1.6 | 1.1 | 2.2 |
| underways | 7.1 | 1.5 | 1.0 | 4.6 |
| cinderdeep | 8.8 | 2.4 | 2.8 | 3.6 |
| bastion | 7.7 | 1.9 | 1.9 | 3.8 |
| fen | 8.6 | 2.5 | 2.9 | 3.3 |
| spire | 6.8 | 2.1 | 2.4 | 2.3 |
| frostfang | 7.7 | 2.5 | 2.9 | 2.4 |
| deepvault | 9.8 | 1.9 | 1.9 | 5.9 |
| gate | 2.5 | 1.5 | 1.0 | 0.0 |

75 runs in all. The shape:
- A new dungeon takes about two tries by hand, the "couple of stabs".
- Farming a dungeon at its own level is a gamble, a third to a half of
  Idle runs dying in the mid and late game.
- Two levels past a dungeon's top, Idle is safe.

The bot's build is plain; a strong build should be safe a little sooner,
which is the designer's "or have a particularly good build".

## Fourteenth pass: level cap 100 (2026-12-10)

Designer: "let's just make all the numbers bigger to pad it out, levels I
mean. keep the player numbers roughly the same from early on to max level,
but change max level to 100."

Every level number is stretched the same way: old level L becomes
1 + (L - 1) x 99/39, so 1 stays 1, 5 becomes 11, 8 becomes 19, 12 becomes
29, 20 becomes 49 and 40 becomes 100. The curves are re-expressed in the
new levels, so a character at a stretched level is exactly as strong as
before: power [19.3, 30.5] (was [7, 12]), XP curve [6.83, 26] (was [44, 66]),
per-level class stats divided by 2.54, monster ramp from level 34 at 1.6%
a level, level gap 3.2% Health and 4.7% damage a level counted up to 20
levels. Idle is safe five levels past a dungeon's top (was two).

Same PACE test, 10 characters:

| dungeon | levels | arrive | runs | Idle deaths just cleared | one dungeon later |
|---|---|---|---|---|---|
| warren | 1-6 | 1.0 | 3.1 | 0% | 0% (+11.5) |
| briarwood | 6-16 | 6.7 | 4.2 | 6% | 0% (+11.6) |
| mine | 16-26 | 17.5 | 3.0 | 0% | 0% (+9.8) |
| grove | 26-37 | 27.6 | 5.3 | 14% | 0% (+5.1) |
| underways | 34-44 | 35.8 | 6.4 | 46% | 0% (+8.8) |
| cinderdeep | 42-54 | 42.1 | 8.6 | 50% | 0% (+5.2) |
| bastion | 52-62 | 52.8 | 6.1 | 30% | 0% (+8.5) |
| fen | 59-72 | 59.2 | 9.9 | 30% | 0% (+7.4) |
| spire | 70-80 | 70.5 | 7.5 | 30% | 0% (+6.0) |
| frostfang | 77-87 | 79.4 | 6.4 | 24% | 0% (+6.1) |
| deepvault | 85-95 | 86.0 | 7.9 | 30% | 4% (+0.2) |
| gate | 92-100 | 93.1 | 1.9 | 24% | - |

70 runs in all (75 before, within noise). The game plays the same; the
numbers are bigger.

## Fifteenth pass: the Apothecary (2026-12-10)

`CAREER=1 node tools/bot.mjs 10` against `CAREER=1 SWAP="underways:priest>apothecary"`
(the Apothecary takes the Priest's slot, at the Priest's XP, from the Underways
on, where its payment first comes in). No Idle farming in either, so run counts
include every retry.

| dungeon | Warrior/Mage/Priest runs | with the Apothecary | potions a run (Priest / Apothecary) |
|---|---|---|---|
| Underways | 21.2 | 9.6 | 3.7 / 3.6 |
| Cinderdeep | 18.7 | 18.0 | 3.3 / 4.4 |
| Bastion | 17.4 | 13.1 | 3.5 / 4.1 |
| Fen | 15.5 | 16.2 | 3.4 / 4.4 |
| Spire | 16.2 | 19.0 | 2.4 / 4.1 |
| Frostfang | 15.1 | 13.0 | 1.7 / 3.6 |
| Deepvault | 18.3 | 19.0 | 1.9 / 3.7 |
| Gate | 13.4 | 11.3 | 1.4 / 3.6 |

About level with the Priest, drinking twice the potions late on, which is its
whole idea. Ten characters each, so a few runs either way is noise. The bot
uses its abilities generically (Field Brew whenever it's up); no tuning yet.

## Class levels to 100 (Warrior/Mage/Priest, 4 characters, PACE)

A class kept in a slot the whole way reaches about class 16 at character 20,
48 at 60, 75 at the Gate and 81 at the character cap. Its last talent tier
(class 100) takes about 1.5 times a full career's XP.

| dungeon | runs | idle deaths farming it |
|---|---|---|
| Warren to Grove | 2.8–4.8 | 0% |
| Underways | 7.8 | 50% |
| Cinderdeep | 9.8 | 38% |
| Bastion | 8.5 | 63% |
| Fen | 11.0 | 10% |
| Spire / Frostfang / Deepvault | 6.0–9.0 | 14–58% |

Total 76 runs (66 before). Abilities and tiers now open later in character
levels, so the mid-game is harder and farming the dungeon you just cleared
is risky; farming the one before it stays safe.

## After the 4-ability trim, with a 5-slot bar (2026-12-11)

Career pacing, Warrior/Mage/Priest, 8 characters, bar = Iron Strike, Arcane Blast,
Mend, Cleave, Guardian Spirit (topped up from the default fill early on).
Runs per dungeon, before the trim (all abilities, 7 on the Idle list) → after:

| Dungeon | Before | After |
|---|---|---|
| Warren | 2.8 | 2.3-3.0 |
| Briarwood | 5.0 | 3.3-4.5 |
| Greyvein | 3.3 | 2.5-3.0 |
| Grove | 5.0 | 4.0-5.3 |
| Underways | 6.5 | 5.8-8.3 |
| Cinderdeep | 9.8 | 9.5 |
| Bastion | 6.0 | 5.8-7.0 |
| Fen | 11.0 | 10.5-14.5 |
| Spire | 6.5 | 8.5-10.8 |
| Frostfang | 7.8 | 3.3-7.8 |
| Deepvault | 7.5 | 7.0-7.8 |
| Gate | 2.5 | 6.3-8.5 |
| Total | 74 | 77-82 |

The trim costs little overall. Cinderdeep, Sallow Fen and now Galecrown Spire
run over the 6-8 target; the Hollow Gate went from too quick to on target.

## Gold income (bot, full career, Idle after the first clears)

Gold per hour, found plus every item sold, two characters:

| Dungeon | A | B |
|---|---|---|
| Warren | 3,860 | 3,402 |
| Briarwood | 7,643 | 8,670 |
| Greyvein | 13,367 | 17,775 |
| Grove | 6,411 | 6,561 |
| Underways | 8,341 | 8,453 |
| Cinderdeep | 11,206 | 10,419 |
| Bastion | 9,831 | 9,821 |
| Fen | 7,117 | 6,877 |
| Spire | 10,523 | 9,381 |
| Frostfang | 12,795 | 12,401 |
| Deepvault | 11,826 | 11,933 |
| Gate | 10,756 | 10,070 |

Careers took 21.9 and 16.9 hours. Gold found per clearing run (no selling):
Warren 78, Briarwood 168, Greyvein 280, Grove 338, Underways 693, Cinderdeep
572, Bastion 604, Fen 744, Spire 828, Frostfang 1,161, Deepvault 1,513, Gate
1,195. Selling is about 60% of income late on.

## Economy: what a new save earns on the main path (Dec 2026)

Four bot careers (Warrior, Mage, Priest), `PACE` with `LEDGER` logging every
run; `tools/econ.py "ledger_*.jsonl"` replays the income against Tobin's
upgrades, the field buildings, the lots and the Guild Hall under four spending
orders (Idle first, town first, gear first, classes first). Careers took 16–18
hours and 95–110 runs. The bot only farms a dungeon until it reaches the next
one's level, so this is a player who never goes back.

Supplies and gold per run (all four careers):

| Dungeon | Runs | Supplies/run | Gold found + sold/run |
|---|---|---|---|
| Warren | 18 | 1.7 Scrap | 64 + 34 |
| Briarwood | 12 | 8.2 Timber | 148 + 82 |
| Greyvein | 18 | 10.2 Ore | 309 + 202 |
| Grove | 24 | 14.9 Heartwood | 436 + 256 |
| Underways | 51 | 14.3 Contraband | 779 + 300 |
| Cinderdeep | 51 | 16.6 Cinderstone | 576 + 292 |
| Bastion | 56 | 14.3 Steel | 847 + 421 |
| Fen | 65 | 16.0 Peat | 997 + 544 |
| Spire | 54 | 11.5 Stormglass | 1,105 + 457 |
| Frostfang | 29 | 12.6 Rime | 972 + 538 |
| Deepvault | 25 | 14.4 Relics | 1,857 + 800 |
| Gate | 12 | 9.8 Void Shards | 752 + 398 |

Earned over a whole career against what everything costs:

| | Earned | Everything costs |
|---|---|---|
| Scrap | 4–15 | 407 |
| Timber | 10–42 | 472 |
| Ore | 32–78 | 581 |
| Heartwood | 58–110 | 480 |
| Contraband, Cinderstone, Steel, Peat, Stormglass | 120–330 each | 325–365 each |
| Rime | 33–189 | 230 |
| Relics | 52–189 | 410 |
| Void Shards | 26–37 | 330 |
| Gold | 113,000–146,000 | 170,000 (deeds 76,000 of it) |

Findings:
- The first three dungeons' supplies are the bottleneck by a factor of ten or
  more. Two of four careers never had the 6 Scrap for Tobin's first job on
  the main path, because the Warren pays 1.7 Scrap a run (none on a death).
  Everything Scrap, Timber or Ore buys needs going back.
- The middle supplies (Contraband to Stormglass) arrive at roughly what they're
  needed for, mostly in the second half, and pile up mid-game until the
  second-level lots (80 plus 1,500 gold) come into reach.
- Void Shards and Relics fall far short of the third-level lots (30 of each
  per lot, twelve lots): those are end-game farming.
- Gold comes to about 70–85% of every fixed gold cost, with gambling and the
  enchanter on top. Spending order barely changes this; supplies decide.

## Early unlock schedule (tools/early.py, 300 simulated fresh saves)

Uses per-clear yields and run times from the bot ledgers, a by-hand win rate of
70–80% in the first three dungeons, and a player who saves up for the next
thing on their list. After Idle, they go back on Idle for whatever supply
they're short of.

| Unlock | Median run | Median minutes |
|---|---|---|
| Warrior | 1 | 3 |
| Workshop | 2 | 6 |
| Auto | 3 | 9 |
| Job board | 6 | 20 |
| Mage | 6 | 22 |
| Forge (smith) | 7 | 25 |
| Auto abilities | 8 | 30 |
| Potion rules | 9 | 33 |
| Garden | 11 | 43 |
| Idle | 12 | 44 |
| Priest | 12 | 44 |
| Journal | 13 | 46 |
| Library, Chapel, Herbalist | 19–28 | 54–64 |
| Conditions, Repeat (Grove) | 30–31 | 81–84 |
| Old oak (Druid), chest, Saved builds | 37–42 | 98–120 |

Before: the workshop came in 42% of saves before the Grove, and Idle in none
without going back to the Warren for Scrap.

## Late dungeons: `tough` (2026-12-22)

How often Idle clears a dungeon at the top of its level range. "Ordinary" is six bot characters (Warrior/Mage/Priest,
Warrior/Rogue/Priest and Warrior/Mage/Rogue, two of each, no smith orders and no town bonuses), 6 to 8 runs each, with
the gear they had on leaving that dungeon (arriving, for the Gate). Biscuit's are real saves from both playthroughs, 24 to 40 runs each.

| dungeon | Health, damage | ordinary before | ordinary now | five levels up | Biscuit before | Biscuit now |
|---|---|---|---|---|---|---|
| Sallow Fen (72) | x1.1, x1.2 | 94% | 83% | 100% | 80-83% | 46-63% |
| Frostfang Pass (87) | x1.05, x1.15 | 94% | 83% | 91% | 100% | 100%, lowest Health 76% to 71% |
| The Deepvault (95) | x1.1, x1.3 | 98% | 81% | 100% | 98-100% | 42% at 93, 100% at 95 |
| The Hollow Gate (100) | x1.1, x1.25 | 87% | 52% | - | 98-100% | 100%, lowest Health about 65% to 36% |

- With the gear they arrive with, ordinary characters clear the Deepvault at level 92 16% of the time (64% before).
- Rejected: Deepvault x1.1, x1.45 and Gate x1.15, x1.5. Ordinary builds cleared that Gate 14% of the time at the
  level cap, and the career bot couldn't get past it in 30 tries.
- Strong builds are the ones whose Guard and healing keep coming back. One rank of Martyr moved one of Biscuit's
  characters from 4% to 63% in the Spire at level 80.
- **The Gate is a build problem, not a wall.** The career bot puts every talent point in Warrior, and plays the first
  tries by hand, badly. Three of its four characters with a Priest never got past the Gate in 34 tries (one of four
  before). Moving 13 of two of those characters' 31 points to Priest (Greater Mend, Renewal, Devotion, Deep Mend, Martyr) took them
  from 0-10% to 96-100% on Idle, same gear, same level. Resetting talents is free.
- Whole careers got about 20% longer in runs for the bot (248 to 301, 303 to 341, 171 to 204).
- `DUMP=path/name` in tools/bot.mjs saves each character as they arrive at each dungeon, to replay a fight from there.

## Late dungeons as walls (2026-12-22)

`node tools/walls.mjs` runs nine builds (ten since the Priest check below), each with gear and talents that suit it, on Idle at the top of a dungeon's level range. Clears out of
32 runs. Bold is where a build gets stopped.

| dungeon | its trick | grinder (Iron Strike) | brawler (Cleave) | knives (Rogue) | blaster (Pyromancer) | sniper (Mage) | nightblade (Mage, Rogue) | scholar (Mage, Esotericist) | archer (bow) | summoner |
|---|---|---|---|---|---|---|---|---|---|---|
| Ashen Bastion (62) | knights lose 65% of weapon damage to plate | **13%** | 60% | **32%** | 100% | 97% | 100% | 100% | 100% | 38% |
| Sallow Fen (72) | Cursed: healing does 70% less for 6 turns | 81% | 41% | 54% | **6%** | 79% | 100% | 100% | 100% | 100% |
| Galecrown Spire (80) | casters blink 3-4 tiles off, every 5 turns | 41% | **7%** | 54% | 91% | 91% | 72% | 91% | 100% | 94% |
| Frostfang Pass (87) | packs of 7 small wolves, 1,650 kills a run | 41% | 56% | **6%** | 85% | 38% | 97% | 57% | 97% | 79% |
| The Deepvault (95) | 40% as many, 2.3x Health, heal 8% a turn | 56% | 56% | 63% | 81% | 79% | **32%** | 79% | 44% | **28%** |
| The Hollow Gate (100) | some of each, by floor | **10%** | **16%** | **7%** | 79% | 94% | 100% | 91% | 91% | 97% |
| average | | 40% | 39% | 36% | 73% | 79% | 83% | 86% | 89% | 73% |

This is after Battle Rhythm was trimmed and the Rogue and Esotericist were lifted (both below). Two rounds of 16 runs came out up to 25 points
apart, so don't read much into anything smaller from one round. Before the dungeons were turned into walls, the first six kinds of build cleared
63-100% nearly everywhere (Frostfang was the exception, at 13-88%). The archer and summoner use a Warrior/Druid/Priest and a Mage/Druid/Priest until
the Ranger and Necromancer are unlocked. The scholar can't be had before Frostfang.

- **Five levels up:** grinder 86% in the Bastion and 64% in the Spire, brawler 71% in the Spire, and 100% for blaster in the Fen, sniper and grinder in Frostfang, and
  summoner and grinder in the Deepvault.
- **Biscuit's real characters**, at the top of the range: Warrior/Priest/Mage went from 50% to 0% in the Bastion (with a hammer), and
  80% as a Pyromancer. Warrior/Priest/Rogue went from 50% to 0% in the Spire, and 90% as a Pyromancer or 70% as a Necromancer. His
  Warrior/Priest/Pyromancer still clears Frostfang every time.
- **What a clear pays** (nobody can be hurt, 10 to 24 runs, against before): XP 95-105%, supplies 84-108%, gold 80-109%, gear 87-106%. The low ones are
  all the Spire over 10 runs. Over 24 runs, before the last tuning, it had XP 99%, supplies 93%, gold 95% and gear 103%.
- One run in about 2,000 never finished. Found and fixed: with an errand left on the floor and an awake enemy across a chasm, Idle skipped the errand wherever it
  could see the enemy and turned back for it wherever it couldn't, two tiles apart, for ever. About 5,000 runs since, and none stuck. `tools/idlerun.mjs` prints the last few turns if one ever does.

**Who carries whom.** The same builds with the Warrior or the Priest swapped for another class, with that class's own abilities on the bar and its own
talents, 8 runs each, averaged over the builds that use them:

| in the Warrior's place | Bastion | Spire | Deepvault |
|---|---|---|---|
| Warrior | 80% | 60% | 78% |
| Warrior, after the Battle Rhythm trim (12 runs) | 72% | 60% | 58% |
| Esotericist | 48% | 5% | 3% |
| Paladin | 31% | 6% | 28% |
| Rogue | 25% | 3% | 10% |
| Druid | 15% | 0% | 3% |

| in the Priest's place | Bastion | Spire | Deepvault |
|---|---|---|---|
| Priest | 78% | 58% | 50% |
| Paladin | 75% | 88% | 16% |
| Necromancer (and Bandage) | 82% | 60% | 13% |
| Druid (and Bandage) | 78% | 50% | 8% |

(The Rogue and the Esotericist were lifted after this. See below.)

The Priest is one good choice of several. The Warrior isn't: three of the five builds hardly use a Warrior ability, and still fall apart
without the class, because its passive (mana when you're hit) pays for everyone else's.

**Battle Rhythm (2026-12-22).** The designer: it "seems kinda busted". It was. Three ranks made every hit you took worth 5 mana. Per turn of fighting:

| build | dungeon | mana spent | gained, on every hit | time spent full | gained, on every other hit | time spent full |
|---|---|---|---|---|---|---|
| grinder | Bastion | 2.2 | 3.5 | 56% | 2.4 | 36% |
| brawler | Bastion | 2.6 | 3.4 | 42% | 2.3 | 17% |
| grinder | Deepvault | 2.1 | 3.5 | 60% | 2.4 | 42% |
| brawler | Deepvault | 3.1 | 3.6 | 31% | 2.6 | 9% |

- In a crowd it could be far more: up to 10 mana a turn with three enemies next to you, and up to 18 with five or more, when the whole pool is 22 to 62.
- **Every other hit** is what it does now. It's still worth the points: without it, the brawler goes from 43% to 7% in the Fen and 71% to 21% in the Deepvault (14 runs each).
- **Only the first hit each turn** was the other idea. It hardly changed anything (still full 56-62% of the time as a grinder), because most turns you only get hit once. Every third hit worked too, but left 3 ranks worth 1 mana a hit.
- Early on it makes little difference. Eight characters idling from the Warren to the end of the Underways took 21 runs each instead of 19.
- The archer leaned on it, and fell to 13% in both the Deepvault and the Hollow Gate. That's why Aimed Shot costs 2 mana now. At 95 it does 114 for 2 mana, against 92 for 3 from Magic Missile, both with full talents. The Ranger is meant to be the thrifty one, but keep an eye on it: this build clears four of the six every time.
- **The passive is where the strength is,** not the talent. The five Warrior builds, in the Bastion, Spire and Deepvault: 72/60/58% as they are, 38/30/28% with 1 mana a hit instead of 2, and 10/0/5% with none. Taking away the Warrior's extra Health and armor changes nothing.

**The Rogue and the Esotericist (2026-12-22).** The designer: "yeah buff the rogue and esotericist". The Rogue's critical hits give 3 mana from any
distance and Backstab does 160% (it was 140%). The Esotericist remembers 2 abilities, not 3. A kill from full mana isn't wasted, for anyone. Auto finishes
something off before it heals with a Rogue, stays out of packs with Shadowstep, and goes for fresh attacks first with an Esotericist.

Over the six late dungeons, with gear and talents to suit:

| build | before | after | the Warrior's version |
|---|---|---|---|
| Rogue, two blades | 7% | 36% | grinder 40%, brawler 39% |
| Mage and Rogue | 76% | 83% | sniper 79% |
| Mage and Esotericist | 80% | 86% | sniper 79% |

The same three partners with each engine, 72 runs a number:

| partner | Rogue, before | after | Esotericist, before | after | Warrior |
|---|---|---|---|---|---|
| Mage | 76% | 81% | 90% | 86% | 89% |
| Pyromancer | 47% | 57% | 67% | 90% | 84% |
| Necromancer | 26% | 43% | 57% | 58% | 74% |

- **The melee Rogue used to die with a full mana bar.** Auto went down the list from the top, so it stood in a pack healing, or used Shadowstep to get into one.
  Killing something dazes the rest for a turn, which beats a heal. That order is most of the gain. It still has walls: Frostfang and the Hollow Gate (6% each).
- **The Esotericist was running dry.** With a Pyromancer or a Necromancer it was hurt and couldn't afford a heal a quarter to half of the time. Now it never is, so what stops it is Health.
- **They still don't drop into a build made for a Warrior.** The first table above again, with the Rogue (38/4/17%) and the Esotericist (70/13/10%) after all this,
  against 67/67/57% for the Warrior in the same 6 runs. Build around them and they're level.
- **Critical hits aren't the next Battle Rhythm.** At 1, 2 or 3 mana each, a Rogue spends the same share of a fight at full mana: 12-17% with a Pyromancer, 33-34% with a Mage. The most
  from one turn was 45, an Arcane Blast on a wolf pack during Killing Spree, and that was 48 before.
- **What made no difference:** Backstab at 180%, a daze that lasts longer or reaches further, 6 mana for a kill or 4 for a critical hit, Fresh Mind at 3 mana. Kills counting from
  2 tiles away was a bit better, but that's mana per kill, which the Rogue isn't meant to be.
- **Early on:** the two-blade Rogue clears the Underways 100% and Cinderdeep 70% of the time at the top of their levels (10 runs each).

## What a point of each stat is worth (2026-12-22)

For the "better gear" marks. Take one of Biscuit's saves, add a quarter to one stat, run the dungeon on Idle 60 times, and see how much further it gets than the
same character with a quarter more Health. In points of Health:

| build | where | Health | damage | spell power | armor | +1 spell | +1 damage | +1 armor | +1% crit | +1% dodge | +1 mana |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Mage, little spell power | Fen, 71 | 162 | 14.5 | 8 | 12 | 6.7 | 2.3 | 6.5 | 2.7 | 2.9 | about 0 |
| the same | Spire, 82 | 164 | 14.5 | 8 | 12 | 12.7 | 4.4 | 5.4 | 1.2 | 3.6 | 1.4 |
| Mage, a lot of spell power | Spire, 78 | 113 | 17 | 24 | 9 | 1.8 | 1.5 | 4.9 | 0.6 | 1.2 | about 0 |
| weapon and spells | Bastion, 57 | 166 | 18 | 2 | 18 | 16.8 | 5.0 | 6.6 | 1.5 | 4.5 | 1.0 |
| weapon and spells | Fen, 72 | 170 | 18 | 2 | 18 | 7.3 | 10.2 | 8.2 | about 0 | 4.9 | 0.4 |
| weapon | Frostfang, 80 | 160 | 17 | 10 | 24 | 3.7 | 4.9 | 6.3 | 0.1 | 3.7 | about 0 |
| weapon and spells | Grove, 30 | 98 | 11 | 6 | 5 | 10.7 | about 0 | 5.7 | 1.1 | 0.4 | 0.4 |
| weapon and spells | Underways, 38 | 100 | 11 | 6 | 5 | 9.5 | 0.6 | 5.8 | 0.1 | 0.2 | 0.5 |

Four more rows said nothing, because those characters won or lost no matter what they had on.

- **More of the same is worth less.** The first point of spell power is worth 7 to 17 Health, and by 24 it's worth 2.
- **Armor is worth 5 to 8 Health a point,** early and late.
- **Mana on gear does next to nothing** for anyone here. They all have a Warrior.
- `gearWorth` in js/game.js works these out from your own stats, and lands close to the table. It scores your whole set of stats before and after a swap. A straight
  sum of the points was simpler and just as strong, but it overrates a big change from either side: 40 of 201 characters would have swapped the same two pieces for ever.

Equip everything the marks point at, then run it. 80 to 100 Idle runs a number, so anything under 10 points apart could be luck:

| save | dungeon | as it was | the old marks | the new marks |
|---|---|---|---|---|
| Mage, third game | Bastion, 60 | 71% | 62% | 81% |
| | Fen, 70 | 20% | 12% | 14% |
| | Fen, 74 | 21% | 17% | 23% |
| | Spire, 78 | 1% | 5% | 38% |
| weapon, first game | Underways, 37 | 45% | 63% | 96% |
| | Cinderdeep, 44 | 0% | 0% | 4% |
| weapon and spells, second game | Bastion, 58 | 6% | 73% | 100% |
| | Fen, 70 | 9% | 24% | 34% |

His first-game Fen save loses in the Fen and Frostfang whatever it has on, and his second-game Pyromancer wins the Spire and Frostfang whatever it has on.

## The Priest in the late dungeons (2026-12-22)

**A Priest with its talents filled in first gets nearly any build through nearly any late dungeon.** `tools/walls.mjs` missed it, because every build in it spent its
damage points first and none of them carried a shield. There's a tenth build now, `shield`, and `FIRST=priest` spends the Priest's 15 points before the others.

Same classes, gear and bar, with only the order of the talent points changed. Clears out of 16 Idle runs at the top of each level range, Priest last and then Priest first:

| build | Bastion | Fen | Spire | Frostfang |
|---|---|---|---|---|
| brawler (Cleave) | 75% to 100% | 38% to 100% | 13% to 100% | 31% to 100% |
| knives (Rogue) | 44% to 100% | 38% to 100% | 44% to 100% | 13% to 38% |
| blaster (Pyromancer) | 100% to 94% | 0% to 100% | 94% to 94% | 88% to 100% |
| sniper (Mage) | 100% to 100% | 88% to 94% | 94% to 100% | 44% to 100% |

**Three things do it.** Leave one out at a time, eight levels under the top (16 runs each, and in brackets how far down it got on average):

| Priest first, but | Iron Strike, Spire | Cleave, Spire | Iron Strike, Frostfang | Cleave, Frostfang |
|---|---|---|---|---|
| with everything | 88% (99) | 94% (100) | 69% (95) | 69% (94) |
| no Martyr | 25% (84) | 19% (88) | 19% (89) | 6% (80) |
| no Judgment | 25% (96) | 31% (97) | 25% (89) | 13% (81) |
| no Greater Mend or Deep Mend | 19% (95) | 13% (85) | 13% (83) | 19% (77) |
| no Devotion | 94% (100) | 100% (100) | 63% (96) | 50% (94) |
| no Renewal | 94% (99) | 94% (99) | 38% (90) | 75% (95) |
| no Lifebond | 75% (99) | 94% (100) | 38% (83) | 50% (91) |
| no Serenity | 88% (100) | 94% (100) | 75% (95) | 75% (98) |

- **Martyr** pays every time you're hit with no Guard up, so the more things are hitting you, the more it gives. That's the wrong way round for a dungeon full of wolves.
- **Judgment** makes Mend an attack as well. It reaches anything in sight and ignores plate, which answers the Bastion, the Spire and the swarm all at once.
- **The two Mend talents** are the Priest doing its job.

**The trim, in the game since 2026-12-23:** Martyr works once a turn, and Judgment does half of what you healed. 40 runs each:

| build | Bastion | Fen | Spire | Frostfang | Deepvault | Gate | Spire, 8 levels under | Frostfang, 8 levels under |
|---|---|---|---|---|---|---|---|---|
| Iron Strike, Priest last | 13% | 90% | 50% | 78% | 65% | 20% | 0% | 0% |
| Iron Strike, Priest first | 100% | 100% | 100% | 95% | 75% | 10% | 85% | 70% |
| the same, trimmed | 100% | 90% | 100% | 75% | 40% | 0% | 15% | 25% |
| shield and prayers | 100% | 100% | 100% | 100% | 78% | 95% | 98% | 93% |
| the same, trimmed | 100% | 98% | 100% | 95% | 55% | 60% | 55% | 48% |

- A Priest is still well worth having after it. It just doesn't replace levels and a plan.
- In the Underways and Cinderdeep, eight of ten builds clear 94 to 100% with or without it. In the Underways, spells that crit go from 94% to 75%, and the summoner from 38% to 6%.
- **A longer Mend cooldown** (2 or 3 turns) hardly changed anything on its own. **One less Mend per rank** hit the melee builds hardest, and they need it most.
- **Tougher monsters in the Spire and Frostfang** were the wrong answer. Seven of the nine builds that put the Priest last fell under 40% in the Spire, and the ones that put it first
  stayed at 50 to 100%, even trimmed. It'd only make everyone need a Priest more.

## The Paladin and the Druid, late (2026-12-23)

After Biscuit's two games without a Warrior, Priest or Mage. Top of each dungeon's levels, on Idle, 8 runs each, with Zealot making Holy Strike free (as it was):

| build | Bastion | Fen | Spire | Frostfang | Deepvault | Gate |
|---|---|---|---|---|---|---|
| Paladin, Rogue, Pyromancer | 0% | 75% | 50 to 75% | 63 to 75% | 75% | 0% |
| Paladin, Warrior, Rogue | 0% | 75 to 100% | 88 to 100% | 100% | 100% | 0% |
| Paladin, Warrior, Priest | 100% | 50 to 63% | 13 to 25% | 63 to 75% | 63 to 88% | 0% |

Holy Strike's cost, everywhere but the walls:

| Zealot | Paladin, Rogue, Pyromancer (Fen, Spire, Frostfang, Deepvault) | Paladin, Warrior, Rogue | Paladin, Warrior, Priest |
|---|---|---|---|
| free | 75, 63, 69, 75% | 88, 94, 100, 100% | 56, 19, 69, 75% |
| **1 mana (in the game)** | 75, 38, 88, 63% | 100, 100, 100, 100% | 38, 25, 63, 88% |
| 2 mana | -, 50, 88, 13% | -, 88, 100, 100% | -, 38, 38, 50% |

- Free was too good for what it is, but it isn't what makes a Paladin strong. Healing past full turns into Guard, and that's the class.
- The Bastion and the Gate stop two of the three either way, so it isn't a way round the walls.

The Druid, 6 runs each:

| build | Fen | Spire | Frostfang |
|---|---|---|---|
| Paladin, Pyromancer, Rogue | 83% | 17% | 100% |
| Paladin, Pyromancer, Druid, with the wolf | 17% | 17% | 33% |
| Mage, Priest, Druid, with the wolf and the treant | 100% | 67% | 0% |

- A cheaper wolf (4 mana, not 6), a tougher one and one that stays till it dies made no real difference beside the Paladin.

Short Memory at tier 2, as it was, and at tier 6, as it is. 6 runs each, 12 points in the Esotericist, so none of these have it any more:

| build | Fen | Frostfang | Deepvault | Gate |
|---|---|---|---|---|
| Necromancer, Esotericist, Ranger | 100% to 83% | 100% to 83% | 0% to 0% | 17% to 17% |
| Druid, Esotericist, Ranger | 100% to 83% | 67% to 83% | 0% to 50% | 17% to 83% |
| Esotericist, Warrior, Priest | 83% to 67% | 17% to 33% | 33% to 50% | 100% to 83% |
| Mage, Esotericist, Priest | 100% to 100% | 67% to 50% | 67% to 83% | 100% to 100% |

## Uniques (2026-12-23)

How often the ten builds clear two late dungeons in good rares, and with uniques in place of some of them (`UNIQ=3 node tools/walls.mjs 2 bastion,gate`; `UNIQ=3r` is
three random ones the build has a use for):

| gear | Ashen Bastion | Hollow Gate |
|---|---|---|
| good rares | 65% | 45% |
| one unique, whichever turned up | 80% | 60% |
| three, whichever turned up | 80% | 60% |
| the best three there are for the build | 100% | 65% |
| rares six levels better | 90% | 40% |

- **They used to lose because of a bug as much as their numbers.** A unique's stats replaced what a plain item of its kind has, where a rare's go on top. They go on top now.
- Each has about a rare's worth of bonuses and a power of its own. tests/unit/uniqpowers.mjs checks both, and that every build has one worth having in every slot.
- The first try was too strong: three of them cleared nearly everything. Health on them came down by a quarter, and Ram's Brow by more.
- The builds the Hollow Gate's meant to stop still get stopped with the best three.

## The Delve (2026-12-23)

Measured again after it went to two floors a level, bigger floors and a boss every five. The level each build falls at on Idle, starting from the ladder ten or so
levels under its own: the lowest, middle and highest of three trips (`QUICK=1 node tools/delve.mjs 3 50,75,100`).

| build | level 50, from 41 | level 75, from 61 | level 100, from 91 |
|---|---|---|---|
| grinder | 55 58 60 | 73 75 80 | 94 100 102 |
| brawler | 61 62 65 | 69 70 75 | 100 100 104 |
| blaster | 58 60 62 | 73 75 76 | 100 102 104 |
| sniper | 55 56 57 | 76 78 79 | 98 100 100 |
| archer | 58 67 68 | 80 81 82 | 98 98 101 |
| shield | 66 68 68 | 83 83 83 | 100 100 102 |
| knives | 58 59 60 | 68 75 85 | 98 98 103 |
| nightblade | 65 68 70 | 80 80 83 | 108 110 113 |
| scholar | 69 73 73 | 80 83 86 | 98 102 103 |
| summoner | 49 50 50 | 76 77 77 | 98 101 103 |
| **average of the middles** | 62 | 78 | 101 |

A trip's 10,000 or so turns at 50 and 75, 5,000 to 7,000 at 100, against 2,000 to 3,600 before and 6,000 to 7,000 for clearing a late dungeon. About 260 turns a floor.

What it pays for the same time, as a share of the dungeon of that level with its jobs handed in every run (`node tools/delve.mjs pay 1`, four builds at the
dungeon's top level, so give or take a fifth). The aim's two thirds:

| levels of | XP | gold | gear |
|---|---|---|---|
| Greyvein Mine | 66% | 56% | 54% |
| Thornwick Grove | 68% | 64% | 43% |
| Underways | 60% | 64% | 80% |
| Cinderdeep | 66% | 66% | 57% |
| Ashen Bastion | 63% | 67% | 74% |
| Sallow Fen | 65% | 62% | 44% |
| Galecrown Spire | 60% | 69% | 72% |
| Frostfang | 71% | 64% | 53% |
| Deepvault | 57% | 58% | 73% |
| Hollow Gate | 61% | 65% | 58% |
| **average** | 64% | 64% | 61% |

- **It used to be measured four levels over the dungeon,** where the dungeon's own kills have started paying less and the Delve's haven't. That said 73% XP. At the dungeon's own
  level it was 94%, and 140% at Frostfang's.
- **Next to the best dungeon you can idle at your level** (four builds, a trip each), it pays 54% of the XP at 45, 79% at 53, 103% at 60, 70% at 68, 99% at 75, 72% at 82, 65% at 90 and 48% at 97.
- Gear includes the rare waiting at each landing the first time, so it settles lower than that.
- Uniques come to 1.8 for every 10,000 turns, and 2.0 in the dungeons, with a boss's own at 10%. It went to 8% after.
- **The first version of these tables was wrong.** The bots didn't have the roads to the last six dungeons, so they were only ever dealt floors from the first
  six, and the late dungeons they were compared to had no jobs on the board. tools/walls.mjs builds the roads now, and a test checks it.
- **A boss used to pay up to 30 times what it should in XP,** and so did the elites. What drops is thinned out down there, the XP was raised to make up for it, and
  bosses and elites skip the thinning.
- **XP goes by the floor's depth now, not by which dungeon it's from.** Each dungeon has its own XP rate so the whole game levels smoothly, and those rates made one
  floor pay six times another at the same depth. `even` in data/delve.json takes them out.

Why gear stops ten levels over yours, and doesn't go on forever: the Ashen Bastion at level 56, three runs each, with gear three levels under you, and with gear twelve over, the kind a deep trip
used to bring home. (With gear six levels better, the ten builds went from clearing it 65% of the time to 90%, and the Hollow Gate from 45% to 40%, which is to say no different.)

| build | usual gear | 15 levels better |
|---|---|---|
| grinder | 0% | 0% |
| brawler | 0% | 67% |
| blaster | 100% | 100% |
| sniper | 33% | 100% |
| archer | 0% | 100% |
| shield | 67% | 67% |
| knives | 0% | 0% |
| nightblade | 67% | 100% |
| scholar | 100% | 100% |
| summoner | 0% | 67% |

## Every set of three classes (2026-12-23)

All 165 sets, down the Delve on Idle at level 75 from floor 141 (`node tools/classes.mjs run <file> 75`, then `report <file>`). Each set gets 14 builds worked out at random, a trip each,
the best four get two more, and the one that did best goes down four times fresh, which is what counts. They fell at level 79.4 on average, from 71 to 91. A class's number is how much deeper a set gets for having it, with the other two evened out.

The middle column is from the second time round, after the Druid was rebuilt. The first time of all, the ten quest abilities were locked for the bots, so a build with one on its bar was a slot short. Now they have the ones
they'd have earned by their level, which at 75 is Starfall, Bloodlust, Firestorm, Consecrate and Grove Guardian.

| class | levels it adds | before the Ranger was fixed | its deepest set |
|---|---|---|---|
| Esotericist | +2.8 | +3.5 | 91.3 with Mage and Druid |
| Apothecary | +1.5 | +1.4 | 89.8 with Warrior and Ranger |
| Warrior | +1.5 | +1.5 | 89.8 with Ranger and Apothecary |
| Mage | +1.4 | +0.9 | 91.3 with Druid and Esotericist |
| **Ranger** | +0.6 | -2.3 | 89.8 with Warrior and Apothecary |
| Druid | 0.0 | +0.2 | 91.3 with Mage and Esotericist |
| Pyromancer | -0.4 | -0.8 | 87.9 with Warrior and Apothecary |
| Rogue | -0.6 | +0.2 | 89.4 with Ranger and Apothecary |
| Paladin | -2.0 | -1.8 | 86.1 with Mage and Esotericist |
| Priest | -2.4 | -1.9 | 87.1 with Warrior and Esotericist |
| Necromancer | -2.4 | -0.8 | 86.4 with Druid and Rogue |

Only the 81 sets with a Ranger or a Necromancer were played again for the first column; the rest are the same runs. The Necromancer's drop is the draw: 31 of its builds, played the same under the old code and the new, came out 0.4 levels
apart, give or take 0.35. The points below are from before the Ranger was fixed.

- **Better together:** Priest and Esotericist, by 3.4 levels more than the two are worth apart, then Rogue and Apothecary (+2.3).
- **Worse together:** Warrior and Esotericist (-3.2), Priest and Druid (-1.8), Warrior and Rogue (-1.7). Two engines, or two healers, is one too many.
- **Warrior, Mage and Priest** gets to 81.6, two levels over the average. It's still a fair thing to measure by.
- **It's closer than it felt.** The best and worst class are about six levels apart, and the same build swings by about five from one trip to the next. Anything under a level and a half between the two columns is that.
- **An engine matters more than any one class.** The 109 sets with a Warrior, a Rogue or an Esotericist fell at 80.8, the 56 without one at 76.5, and only two of the 14 shallowest sets had one. That's
  how it's meant to be, and the Ability bar tab warns you now.
- **No quest ability stands out.** Builds that chose one fell between 77.8 (Consecrate) and 81.1 (Bloodlust), next to 79.4 for everybody. The other five come later, so
  four good builds each went down at level 100 with one of them swapped in for something else: Divine Shield +0.6, Perfect Recall +0.2, Bone Golem -1.0, Execute -1.4, Call the Hounds -2.9.
  Execute did 0 to 1% of the damage and the hounds 0 to 7%, so those two could do with a look.
- Bots don't pick gear for its uniques and can't be clever with traps, so a class that wants looking after does better in good hands. Biscuit rated the Paladin best and the bots have it third from bottom. What
  he made of each class is in `tools/petgamer/FEEDBACK.md`.

**The three from the Guild Hall (2026-12-23).** Every set of three out of fourteen classes is 364, so the new ones each went down with the same 18 pairs of older classes instead, 12 builds a set (the old sets had 14). The number is how
much deeper the pair got than with its average older partner. The older classes are worked out on the same pairs, which is why they aren't quite the same as above.

| class | level 75, 18 pairs | level 100, 7 pairs |
|---|---|---|
| Cartographer | -0.6 | -1.4, then about +0.3 |
| Publican | -0.6, then about 0 | -1.0, then about +0.2 |
| Goose Herder | -1.1 | -1.7 at every 3 turns, +1.0 at every 2 |
| to compare: Apothecary, best of the old ones here | +2.9 | |
| to compare: Druid | -0.6 | |
| to compare: Priest, last of the old ones here | -3.0 | |

- **The goose every 3 turns** was -1.9. On the same 18 builds: more Health for the class did nothing, a reach of 5 or 8 tiles instead of 3 was worth 0.1 or 0.2, and every 2 turns was worth 1.2.
- **The goose does 1 to 5% of the damage** without its talents. What it's for is the turns it wastes: about 200 in a trip through the Deepvault with Honk on the bar. Biscuit went all the way down the tree and it did 44 to 58% of his, so keep
  an eye on it. The class as a whole is still about average.
- **The numbers after "then"** are after Biscuit's go: a quarter off the tab with A Round, a cheaper Stew Pot, Put It on His, and Auto's order counting classes on the bench. Seven sets at level 100, 8 builds each, so a level either way is luck.
- **Guard for new ground,** 2% or 3% of max Health each time Uncharted pays: 79.5 and 79.5 on 18 Cartographer builds at level 75, against 79.8 without. Left out.
- **Shortcut on Idle** saves about 17 turns a floor (113 against 130, over 305 floors of Greyvein, the Fen and the Spire). It didn't get stuck once.
- **Best sets:** Mage, Apothecary and Goose Herder (88.6), Necromancer, Esotericist and Publican (87.1), Paladin, Apothecary and Cartographer (84.9).
- **X Marks the Spot** is worth about half as much again in gold off the floor in a dungeon, a fifth more in the Delve, and a piece of gear every several floors. Most of what a run pays is in the gear you sell, so that's fine.

**The Ranger.** What it was short of, tried one thing at a time on all 45 Ranger sets at level 75, each playing the same build throughout. Half a level either way is luck.

| | average level it fell at |
|---|---|
| as it was, with Auto's order fixed | 77.7 to 78.1 |
| each hit on an enemy makes the next one 5% stronger, up to 50% | 78.4 |
| the first hit on anything dazes it | 78.1 |
| anything you've hit does 15% less to you, or 25% | 78.1, 78.7 |
| Aimed Shot for 1 mana | 78.3 |
| the Druid's 1% a turn, to compare | 78.5 |
| **30% less from anything not next to you** | 79.0 |
| **30% less from three tiles or more, and a bow that does 4 to 8 (in the game)** | 79.6 |

- **Damage hardly shows.** Twice the bonus from far off, or half as much again on a boss, was worth nothing you could measure. Most of these builds were falling to bosses, and on Auto a boss walks right up to you, so a bonus from range had stopped counting.
- **Everything likes the new passive:** bows, casters and blades all gained about the same.
- **The bow** does 4 to 8, up from 3 to 6. A bow averaged 23 at level 100 next to 39 for a two-hander. Bow builds fall at 80.4 now, up from about 77.5.
- **Volley** at 120% and at 80% get equally deep. It's 120% so that two targets beats one Aimed Shot.
- **Call the Hounds** at 6 mana (2026-12-23, it was 10): 15 builds with it at level 100 went from 100.9 to 101.8. At 5 mana it's the same again.
- **Keen Edge** at +2 a rank (it was +1), bow build, 24 runs each at the top of the range: Deepvault 63% to 75%, Frostfang 79% to 71%, Gate 71% to 63%. That's luck in both directions.
- **Call the Hounds** in place of another button at level 100 costs 0.6 of a level. It was 2.9. Making them bite half as hard again, or Root what they bite, did nothing for the depth.
- **The walls still stand.** The bow build in the six late dungeons, 14 runs each: only the Deepvault changed by much at the top of its levels, 36% to 71%, and big single hits are what it's asking for. Three levels under, it clears that 14% of the time.

**The Druid.** Three times the damage on the wolf only got four fixed Druid builds 0.7 of a level deeper, so it isn't that. What those builds didn't have was healing. Overgrowth heals now while you're
standing in it, 2 Health a turn with your spell power spread over the ten, about what Bandage gives you:

| Overgrowth heals | average of four builds that use it, four trips each |
|---|---|
| nothing | 73.4 |
| **2 a turn (in the game)** | 76.8 |
| 4 a turn | 77.1 |

**It didn't move the class, though.** All 45 sets with a Druid went again with the healing in. Overgrowth was on 34 of the best bars, up from 7, and they fell at 77.4, the same as before. When a build
can pick anything, it already had its healing from somewhere. So it's a real button now, and one more way to put a set together, but the Druid's still the shallowest of the eleven at -2.7.

**The Druid as a summoner (later the same day).** New kit, new passive, new talents (DESIGNER_NOTES, "The Druid's a summoner"). The same 45 sets, builds worked out afresh for the old kit and the new:

| | the old Druid | the summoner |
|---|---|---|
| average of its 45 sets | 77.0 | 79.0 |
| what the class adds, out of all 165 sets | -3.1 (last) | -1.3 (eighth of eleven, level with the Ranger) |
| on the best bars | Overgrowth 31, Wolf 12, Thornskin 7, Guardian 4, Entangle 1 | Crow 13, Wolf 13, Guardian 7, Thornskin 5, Entangle 2 |

- **31 of the 45 got deeper.** Beside the Necromancer it's four levels better, beside the Priest about the same.
- **The crow's pecks don't matter much.** Eight builds with it: 83.6 with a whole crow's damage, 81.7 with half, 82.6 with a third, which is all inside the wobble. Half's in the game.
- **The wolf bites two to three times as much** for running two tiles a turn.
- **The capstone was far too good on crows.** At level 100 it got three builds ten levels deeper (104.8 to 114.6), with the crow doing up to 69% of the damage, since a pair of them never misses a turn. A crow
  gets a quarter of your spell power now, and it's worth about three levels (107.5).

- **Then Biscuit had it,** and the crow went down to three tenths while the treant started doing its job. Four mixes at level 100 with a crow and a wolf:

| | how deep, four mixes | crow's share | wolf's share |
|---|---|---|---|
| crow at half | 106.7 | 24 to 48% | 7 to 31% |
| **three tenths (in the game)** | 105.6 | 17 to 35% | 10 to 39% |
| a fifth | 103.7 | 10 to 25% | 11 to 43% |

- **Grove Guardian** was next to an enemy on 3% of its turns. Drawing them in the whole time, and planted for a crowd, it does 2 to 12% of the damage. One fixed build, where it took about a third of the hits, went from
  floors 14, 19 and 19 to 41, 33 and 24, but across eleven builds that had it, they're as deep as without. It's worth its 12 mana now, and no more than that.
- **It's no worse off early,** with the wolf at 25 instead of 10. Six sets at level 24 average 45.4, up from 43.8.

To play the best builds from a file again with one number changed: `SET='...' node tools/classes.mjs again <file> 75 callcrow`.

## What each unique's worth (2026-12-23)

Biscuit's Hedgehog Hauberk did about 30% of the damage in three different builds, so all the armor and jewelry ones got measured: the ten builds at level 80, three trips each down the Delve with that one
unique on over their usual rare (`node tools/uniques.mjs 80 3 hedgehog`). With only rares they fall at 81.3. It's good to about a level either way.

- **The Hauberk's fine.** 84.2 (two trips each). Thorns do a lot of damage because they're always doing it, and it gets you as far as the Ossuary Coat does (84.0). All three thorns pieces at once get to 87.3.
- **They all hold their own.** 37 of the 38 that anybody can put on landed between 80.5 and 84.5, and the seven offhands between 81.8 and 85.3, next to 83.6 for the two builds that carry one.
  The least of them is the Fisher's Hat, which is for finding gold and gear, and you give nothing up for it.
- **Martyr's Shroud was the odd one out** at 86.9. Biscuit had said it too: "the armor uniques do not beat the Guard from Martyr's Shroud." The Guard it gives you is down by a third, for 84.8.
- **Hedge Knight's Buckler** came out no better than a rare in its first go at stunning (83.9 with a 10% chance, next to 83.6, on the two builds that carry one). It's 15% now, for 84.3.

## The Warrior without Iron Strike, and the Angler (2026-12-23)

**Runs to a first clear,** 20 campaigns each (`tools/bot.mjs`), Iron Strike and then Payback at 20% a hit. It's 25% now.

| | Iron Strike | Payback |
|---|---|---|
| Briarwood, Warrior | 2.90 | 2.85 |
| Briarwood, Warrior and Mage | 2.65 | 3.40 |
| Greyvein, Warrior and Mage | 4.90 | 5.10 |
| Greyvein, Warrior, Mage and Priest | 5.80 | 5.25 |
| Thornwick, Warrior, Mage and Priest | 10.7 | 13.6 |

**On Idle,** 16 campaigns each. What we were after is that Bandage helps, and now it does.

| | Iron Strike | Payback |
|---|---|---|
| Briarwood, that and nothing else | 1.50 | 3.81 |
| Briarwood, with Bandage | 2.00 | 2.19 |
| Greyvein with a Mage, that and nothing else | 4.38 | 5.88 |
| Greyvein with a Mage, Bandage and Magic Missile | 4.88 | 5.00 |

**In the Delve at 75,** 24 sets with a Warrior or a Paladin: Warrior sets 80.0 → 80.4, Paladin sets 77.9 → 81.1.

**At the Showground,** eight builds playing the tricks, 16 fights each: Warden 86% → 70%, Heartrot 73% → 73%, Forgemaster 88% → 88%, the Abbot 54% → 37%. That was before the last bit of Payback's damage went on.

**The Angler,** in the 18 pairs the other Guild Hall classes were tried with, at 75: 78.0 with On the Hook at 3 mana, where the Cartographer gets 78.8, the Publican 78.7 and the Goose Herder 78.3. The same builds again with only that
number changed: nothing 75.8, 3 mana 77.3, **4 mana 77.7**, 6 mana 78.6. Cast did 40 to 75% of the damage in most of them.

**The Gambler, Hexbow, Mason and Fieldhand,** same 18 pairs at 75, then the same builds with one number changed:

| | As built | Without the passive | Tried |
|---|---|---|---|
| Gambler | 79.4 | 76.7 | One in three free 80.0, Loaded Dice at 90% 79.3 |
| Hexbow | 77.7 | 74.7 | 15% of the other 77.5, 25% 78.3, Spark Arrow at 150% 77.4 |
| Mason | 78 | 75.3 | 2.5% a turn 77.6, 4% 78.4, a cap of 60% 77.0 |
| Fieldhand | 77.4 | 75.2 | Tougher scarecrows 77.2, one every 9 turns 77.5 |

Enemies walking straight at you made no difference to speak of (Angler builds 77.7 → 77.2).

**The Paymaster, Beekeeper, Bard, Beastmaster and Clockmaker,** same 18 pairs at 75, then the same builds with the passive taken off:

| | As built | Without the passive | What changed after the first go |
|---|---|---|---|
| Paymaster | 80.0 | (it's the purse, so there's no class without it) | Small Change went from 130% to 120% after this |
| Beekeeper | 77.5 | 75.2 | Stings went from 2% of max Health to 2.5% |
| Bard | 78.1 | 77.4 | More Health, and Drinking Song heals 10% instead of 8% |
| Beastmaster | 79.0 | 75.7 | Nothing |
| Clockmaker | 76.9 | 75.9 | Every sixth turn instead of every eighth, and Spring Shot at 120% |

**All 24 at once.** 176 sets of three, picked so that every class turns up 21 to 23 times and every pair at least once, eight builds tried for each. The number is how many levels deeper a class gets you than the average one, give or take 0.7 or so
(0.5 at 100). Five classes changed, and only level 75 was played again afterwards, with new builds.

| Class | 75, before | 75, after | 100, before | |
|---|---|---|---|---|
| Esotericist | +2.5 | +2.4 | +1.4 | |
| Paymaster | +4.8 | +1.9 | +2.4 | Small Change costs 6 coins, up from 4, and doesn't ignore armor |
| Gambler | +1.4 | +1.5 | +1.4 | |
| Apothecary | +1.3 | +1.5 | +1.0 | |
| Beekeeper | +1.6 | +1.4 | +0.6 | |
| Warrior | +0.7 | +1.1 | +0.4 | |
| Pyromancer | +0.5 | +0.9 | -0.7 | |
| Rogue | +0.6 | +0.9 | 0.0 | |
| Mage | +1.2 | +0.7 | +0.6 | |
| Publican | -0.3 | +0.7 | -0.1 | |
| Beastmaster | -0.1 | +0.3 | -0.1 | |
| Ranger | +0.5 | +0.3 | -0.6 | |
| Fieldhand | +0.5 | +0.2 | +0.2 | |
| Mason | -0.5 | +0.1 | +0.4 | |
| Clockmaker | +0.7 | -0.1 | +0.2 | |
| Druid | -1.2 | -0.3 | -0.2 | |
| Goose Herder | +0.6 | -0.4 | +1.9 | |
| Hexbow | -2.4 | -0.9 | -1.0 | 30% of the other one, up from 20% |
| Cartographer | -1.3 | -1.8 | -0.7 | |
| Paladin | -1.7 | -1.8 | -0.7 | |
| Angler | -1.6 | -2.0 | -1.7 | Nothing I tried on it made any difference |
| Necromancer | -1.9 | -2.0 | -1.7 | Corpses last 25 turns, up from 15 |
| Bard | -2.7 | -2.1 | -1.8 | The Marching Song's worth 15%, up from 10% |
| Priest | -3.2 | -2.5 | -1.4 | Your abilities heal 35% more, up from 20% |

By what's in the set: one engine, one resilient and one utility class did best at 75 (82.4), then one engine, one damage and one resilient (81.6). A damage, a resilient and a utility class with no engine got to 78.4, and two engines and a utility class to 77.4. At 100, before the changes, an engine with two utility classes (103.8, only 7 sets) and with one resilient and one utility (103.3) were in front.

At 75 the bots only have the quest abilities from the Fen and earlier, so 17 of the 24 classes are playing with four.

**All 24 again, after Biscuit's round one** (2026-12-24, level 75, the same 176 sets, give or take 0.8). "Auto" is with area attacks waiting for two and the big spells doing more. "Now" is after the lifts, but before the last three tweaks: Mend at 4 mana, the Marching Song at 25% and Recollection at 3 mana. The average went from 79.8 to 80.6.

| Class | Before | Auto | Now | What changed |
|---|---|---|---|---|
| Esotericist | +2.4 | +2.9 | +3.0 | Less spell power a level, and Recollection's extra damage stops at 6 |
| Paymaster | +1.9 | +1.2 | +1.8 | |
| Gambler | +1.5 | +1.8 | +1.6 | |
| Mage | +0.7 | +1.9 | +1.4 | |
| Pyromancer | +0.9 | +1.5 | +1.1 | Wildfire doubles the Burn that's left |
| Beekeeper | +1.4 | +1.9 | +0.8 | |
| Rogue | +0.9 | -0.2 | +0.8 | |
| Warrior | +1.1 | +1.4 | +0.7 | |
| Ranger | +0.3 | -0.3 | +0.2 | |
| Fieldhand | +0.2 | -0.1 | 0.0 | |
| Cartographer | -1.8 | -1.8 | 0.0 | 3 mana for every 30 tiles, Here Be Monsters at 170%, more damage a level |
| Clockmaker | -0.1 | +0.5 | -0.1 | |
| Publican | +0.7 | +0.7 | -0.2 | |
| Apothecary | +1.5 | +0.4 | -0.3 | Field Brew works every other floor |
| Beastmaster | +0.3 | +0.2 | -0.5 | |
| Necromancer | -2.0 | -1.9 | -0.6 | Three Skeletons, tougher, for 30 turns and 3 mana. More spell power a level |
| Druid | -0.3 | -0.7 | -0.6 | |
| Angler | -2.0 | -2.9 | -0.6 | 6 mana for company, Cast at 120%, more damage a level |
| Paladin | -1.8 | -1.1 | -0.7 | A little weapon damage and spell power a level |
| Goose Herder | -0.4 | -0.2 | -0.9 | |
| Mason | +0.1 | +0.3 | -0.9 | |
| Hexbow | -0.9 | -1.1 | -1.1 | More damage a level |
| Priest | -2.5 | -2.3 | -2.4 | Health and more spell power a level |
| Bard | -2.1 | -1.9 | -2.4 | More damage a level, and cheaper songs |

**All 24 again, after Biscuit's round two** (2026-12-24, level 75, the same 176 sets, give or take 0.8). The average's about the same (80.6, now 80.4), and nobody's more than two levels from it. The best and the worst class were 5.4 levels apart and now they're 3.9.

| Class | Round one | Now | What changed |
|---|---|---|---|
| Paymaster | +1.8 | +2.0 |  |
| Gambler | +1.6 | +1.9 |  |
| Beekeeper | +0.8 | +1.7 | Royal Jelly and Kick the Hive cost less |
| Esotericist | +3.0 | +1.5 | Fresh Mind goes by your last three, not two. Litany takes 5 turns, and a bit less spell power a level |
| Mage | +1.4 | +1.4 | Arcane Blast and Starfall cost less |
| Pyromancer | +1.1 | +0.9 | Fireball, Flashfire and Firestorm cost less |
| Publican | -0.2 | +0.9 | A Round costs 4 |
| Clockmaker | -0.1 | +0.5 |  |
| Apothecary | -0.3 | +0.4 | Acid Flask costs 5 |
| Warrior | +0.7 | +0.3 | Cleave costs 3 |
| Fieldhand | 0.0 | +0.1 |  |
| Ranger | +0.2 | -0.1 | Aimed Shot takes 2 turns to recharge, at 220% |
| Rogue | +0.8 | -0.2 | Execute at 400% for 3 mana |
| Hexbow | -1.1 | -0.4 | Spark Arrow jumps to two |
| Cartographer | 0.0 | -0.5 |  |
| Druid | -0.6 | -0.6 |  |
| Goose Herder | -0.9 | -0.7 |  |
| Mason | -0.9 | -0.8 | Buttress is real wall |
| Necromancer | -0.6 | -1.0 |  |
| Beastmaster | -0.5 | -1.0 | Starts with a rat |
| Angler | -0.6 | -1.0 | The Big One costs 8 |
| Paladin | -0.7 | -1.6 | Holy Strike takes 2 turns to recharge, at 180% |
| Bard | -2.4 | -1.8 | The Marching Song is 30%, and more damage a level |
| Priest | -2.4 | -1.9 |  |

**What was tried on the way** (the builds that use it, so compare within a row):

| Change | Before | After |
|---|---|---|
| Aimed Shot, 2 turns to recharge, 220% (16 builds) | 80.6 | 80.5 |
| Holy Strike, 3 mana, 2 turns, 180% (9 builds). It went in at 2 mana | 77.9 | 77.7 |
| Auto saving up from nothing, for 10 turns, not from half for 5 (48 builds). It went in at 8 | 81.1 | 81.3 |
| Marching Song at 35% (22 builds) | 78.5 | 79.1 |
| Holy Strike at 220% (8 builds) | 80.2 | 80.2 |
| Fresh Mind going by three abilities, bars picked again (22 sets) | 83.1 | 81.8 |
| Recollection building up to 3, bars picked again (22 sets) | 83.1 | 83.2 |

A trim that looks like two levels on the same bars can come to nothing once the bots pick new ones. That happened with the Esotericist's damage, so the last two rows let them.

**And after round three** (2026-12-24, level 75, the same 176 sets, before Execute got its free kill). The average's about the same (80.4, now 80.5), and the best and worst are 4.5 levels apart. Everybody's within two and a half levels of average, both times. Anything that moved less than a level or so is luck.

| Class | Round two | Now | Both, averaged | What changed |
|---|---|---|---|---|
| Beekeeper | +1.7 | +2.2 | +2.0 |  |
| Paymaster | +2.0 | +2.1 | +2.0 |  |
| Mage | +1.4 | +2.0 | +1.7 |  |
| Esotericist | +1.5 | +1.8 | +1.6 |  |
| Gambler | +1.9 | +1.0 | +1.4 |  |
| Publican | +0.9 | +1.0 | +0.9 |  |
| Pyromancer | +0.9 | +1.0 | +0.9 |  |
| Fieldhand | +0.1 | +0.5 | +0.3 |  |
| Apothecary | +0.4 | +0.4 | +0.4 |  |
| Clockmaker | +0.5 | +0.3 | +0.4 |  |
| Rogue | -0.2 | +0.1 | -0.1 | Backstab at 200%, 2 turns to recharge |
| Cartographer | -0.5 | -0.1 | -0.3 |  |
| Warrior | +0.3 | -0.2 | +0.0 |  |
| Hexbow | -0.4 | -0.4 | -0.4 |  |
| Beastmaster | -1.0 | -0.5 | -0.8 | Weak things can be tamed at full Health (bots don't tame) |
| Paladin | -1.6 | -0.5 | -1.1 |  |
| Mason | -0.8 | -0.6 | -0.7 |  |
| Necromancer | -1.0 | -0.6 | -0.8 |  |
| Druid | -0.6 | -1.1 | -0.9 |  |
| Ranger | -0.1 | -1.1 | -0.6 | Loose Everything does 25% a point of mana |
| Angler | -1.0 | -1.4 | -1.2 |  |
| Bard | -1.8 | -1.6 | -1.7 |  |
| Priest | -1.9 | -2.2 | -2.0 | Auto keeps Guardian Spirit for under 60% Health |
| Goose Herder | -0.7 | -2.3 | -1.5 |  |

About a third of the Goose Herder's drop is one set. With the Druid and the Rogue it picked a bar without Backstab and came up 11 levels short of last time. The same 23 sets averaged 78.4 in this round and 80.8 when they were run again with nothing changed for the class, so most of it was luck.

**What was tried for the two at the bottom** (every set with that class, bars picked again):

| Change | Average depth |
|---|---|
| Priest, as it is (22 sets) | 78.2 |
| Heals 50% more, up from 35% | 78.2 |
| Mend costs 3 | 78.2 |
| Heals 45% more, and Blessing costs 3 | 78.2 |
| Goose Herder, as it is (23 sets) | 80.8 |
| Throw Goose does 250% | 81.9 |
| **Throw Goose costs 4, from 5.** This one went in | 81.8 |
| Throw Goose costs 4 and Honk costs 2 | 81.7 |
| Execute that's free if it kills (10 Rogue builds at level 82) | 85.5, from 85.1. Without Execute at all, 85.1 |

More healing doesn't get the Priest any deeper. My guess is that those sets run out of damage, not Health, and the Priest having no damage of its own is the point of it. It's two levels behind in eighty, so it stays as it is.
