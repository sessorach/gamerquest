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

## Results, 30 characters each

### warrior,mage,priest

```
dungeon      levels  arrive  runs   first-run wins  stuck  potions/run  cla
warren       1-3     1.00    1.80   53%             0      4.63         1 1
briarwood    3-7     3.23    1.90   43%             0      6.72         4/3
mine         7-11    7.90    1.80   60%             0      7.15         8/8
grove        11-15   12.07   3.43   37%             0      2.17         14/
underways    14-18   15.87   1.57   53%             0      0.11         17/
cinderdeep   17-22   18.60   1.57   63%             0      0.00         19/
bastion      21-25   22.57   1.70   67%             0      0.12         23/
fen          24-29   25.57   2.10   57%             0      0.00         24/
spire        28-32   29.43   2.43   50%             0      0.05         32/
frostfang    31-35   32.87   3.67   40%             0      0.09         34/
deepvault    34-38   36.03   2.45   50%             1      0.05         36/
gate         37-40   38.37   1.33   80%             0      0.20         39/
final character level 38.37 (on arriving at the last dungeon)
```

### pyromancer,mage,priest

```
dungeon      levels  arrive  runs   first-run wins  stuck  potions/run  cla
warren       1-3     1.00    1.77   60%             0      4.30         1 1
briarwood    3-7     2.97    6.13   20%             0      5.57         4/3
mine         7-11    11.53   3.33   37%             0      7.19         12/
grove        11-15   16.10   5.83   27%             0      9.27         17/
underways    14-18   20.40   2.97   33%             0      8.13         22/
cinderdeep   17-22   24.07   2.97   37%             0      9.63         24/
bastion      21-25   29.20   1.70   63%             0      8.08         32/
fen          24-29   31.70   2.57   40%             0      7.08         35/
spire        28-32   35.13   4.63   40%             0      7.88         39/
frostfang    31-35   38.07   1.47   77%             0      4.34         40/
deepvault    34-38   39.13   3.14   47%             2      9.16         40/
gate         37-40   39.70   1.93   67%             0      8.71         40/
final character level 39.70 (on arriving at the last dungeon)
```

### warrior,pyromancer,priest

```
dungeon      levels  arrive  runs   first-run wins  stuck  potions/run  cla
warren       1-3     1.00    1.57   70%             0      4.45         1 1
briarwood    3-7     2.80    2.10   40%             0      6.00         4/3
mine         7-11    8.03    2.07   50%             0      7.63         7/6
grove        11-15   12.63   3.27   30%             0      2.37         14/
underways    14-18   16.17   1.60   63%             0      0.46         16/
cinderdeep   17-22   18.77   2.07   57%             0      0.08         20/
bastion      21-25   23.43   1.83   60%             0      0.04         23/
fen          24-29   26.37   2.67   30%             0      0.00         27/
spire        28-32   30.90   4.40   40%             0      0.05         35/
frostfang    31-35   35.13   2.97   33%             0      0.04         36/
deepvault    34-38   37.50   3.07   57%             2      0.66         40/
gate         37-40   38.87   2.13   73%             0      0.11         40/
final character level 38.87 (on arriving at the last dungeon)
```

### warrior,mage,pyromancer

```
dungeon      levels  arrive  runs   first-run wins  stuck  potions/run  cla
warren       1-3     1.00    1.57   73%             0      4.79         1 1
briarwood    3-7     2.73    2.23   27%             0      6.79         5/3
mine         7-11    8.23    1.77   53%             0      7.08         8/7
grove        11-15   12.37   1.20   83%             0      6.19         15/
underways    14-18   14.43   1.10   90%             0      2.73         16/
cinderdeep   17-22   16.63   1.10   90%             0      5.33         18/
bastion      21-25   20.27   1.23   87%             0      4.73         22/
fen          24-29   22.97   2.07   60%             0      3.65         24/
spire        28-32   27.10   1.97   57%             0      8.36         27/
frostfang    31-35   30.47   1.77   57%             0      4.83         32/
deepvault    34-38   33.37   1.60   77%             0      6.35         34/
gate         37-40   36.03   1.10   90%             0      4.18         37/
final character level 36.03 (on arriving at the last dungeon)
```

## What the swaps show

- **Baseline (Warrior, Mage, Priest):** 1.3 to 3.7 runs per dungeon.
  Thornwick Grove (3.4) and Frostfang Pass (3.7) are a little over the
  target, and the Hollow Gate (1.3) under it. The Priest's heals mean it
  drinks almost no potions after Greyvein.
- **Pyromancer instead of the Warrior (no engine):** much harder early.
  The Briarwood takes 6 runs and Thornwick Grove almost 6, and it drinks
  7-9 potions a run all game. Without an engine, mana runs out. That's
  the engine working as intended, maybe a bit too strongly in the
  Briarwood.
- **Pyromancer instead of the Mage:** about the same as the baseline.
  The two damage classes are in line with each other.
- **Pyromancer instead of the Priest:** much easier from Thornwick Grove
  to the Bastion (1.1-1.2 runs, 83-90% first-run wins), even though it
  arrives a level or two lower, because it drinks 4-8 potions a run
  instead of healing. A damage class plus potions beats the Priest's
  healing. Either the Priest is too weak or potions are too strong in
  the middle of the game.
- The Pyromancer's kit hasn't been fleshed out like the other three yet
  (abilities to class level 10, talents to 15), so it will get stronger
  once it is.
