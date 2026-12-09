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
