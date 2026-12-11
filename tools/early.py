#!/usr/bin/env python3
"""Early-game unlock schedule: replays a fresh save's first ~2 hours.

Reads costs from data/town.json, data/buildings.json and supply rates from data/dungeons.json,
and per-clear yields measured by the bot (see design/BALANCE_BASELINE.md). Prints when each
thing gets bought, and the longest stretches of runs with nothing new.
  python3 tools/early.py [trials]
"""
import json, random, sys, os
R = os.path.join(os.path.dirname(__file__), '..')
J = lambda f: json.load(open(os.path.join(R, 'data', f)))
town, bld, dun = J('town.json'), J('buildings.json'), J('dungeons.json')
U = town['carpenter']['upgrades']
# Supply per clear at supplyRate 1, minutes per run (by hand / Idle), gold per clear, win chance by hand.
# Measured from bot ledgers; a person wins more often than the bot does, so wins are set a bit higher.
BASE = {
  'warren':    dict(sup=2.6, hand=3.0, idle=0.9, gold=90,  win=0.75, clears=3),
  'briarwood': dict(sup=10.0, hand=4.2, idle=1.3, gold=240, win=0.7,  clears=4),
  'mine':      dict(sup=14.0, hand=4.0, idle=1.3, gold=400, win=0.8,  clears=3),
  'grove':     dict(sup=31.0, hand=12.3, idle=4.1, gold=620, win=0.6, clears=5),
}
SUP = {'warren': 'scrap', 'briarwood': 'timber', 'mine': 'ore', 'grove': 'heartwood'}
ORDER = ['warren', 'briarwood', 'mine', 'grove']
# Class unlocks that come from playing: (dungeon, clears there) -> name
CLASS = {('warren', 1): 'Warrior', ('briarwood', 2): 'Mage', ('mine', 2): 'Priest'}

def cost_of(k):
    if k in U: return dict(U[k]['cost'])
    if k in bld['buildings']: return dict(bld['buildings'][k]['cost'])
    return dict(Q[k])
Q = {'workshop': {'scrap': 6}, 'jobboard': {'timber': 15}}
q0 = J('quests.json')
Q['workshop'] = {q0['workshop']['goal']['supply']: q0['workshop']['goal']['count']}
Q['jobboard'] = {q0['jobboard']['goal']['supply']: q0['jobboard']['goal']['count']}
# What a player goes for, in order. 'garden' etc are field buildings (first one of each).
WANT = ['workshop', 'jobboard', 'auto', 'dummy', 'forge', 'shed', 'autoab', 'changer', 'potrules', 'garden', 'idle', 'charms', 'bait', 'trophies', 'lantern',
        'journal', 'library', 'chapel', 'herbalist', 'repeat', 'autocond', 'grove', 'well', 'chest', 'ledger']
NEEDS = {'jobboard': 'workshop', 'journal': 'workshop', 'autoab': 'auto', 'potrules': 'auto', 'idle': 'auto',
         'repeat': 'idle', 'autocond': 'autoab'}
for k in WANT:
    if k in U and U[k].get('requires'): NEEDS[k] = U[k]['requires']

def trial(rng, verbose=False):
    have = {'gold': 0}; got = []; log = []; t = 0; run = 0; clears = {d: 0 for d in ORDER}
    def buy():
        bought = []; held = {}
        for k in WANT:
            if k in got or (NEEDS.get(k) and NEEDS[k] not in got) or (k not in ('workshop', 'auto') and 'workshop' not in got and k in U): continue
            if k == 'workshop' and clears['warren'] < 1: continue
            c = cost_of(k)
            if all(have.get(r, 0) - held.get(r, 0) >= n for r, n in c.items()):
                for r, n in c.items(): have[r] -= n
                got.append(k); bought.append(k)
            else:
                # Saving up: what this one needs is set aside from cheaper wants further down the list.
                for r, n in c.items(): held[r] = held.get(r, 0) + min(n, max(0, have.get(r, 0) - held.get(r, 0)))
        return bought
    for di, here in enumerate(ORDER):
        d = here; b = BASE[d]
        while clears[here] < BASE[here]['clears'] or (here == ORDER[-1] and t < 150):
            run += 1
            d = here
            if 'idle' in got and di == len(ORDER) - 1:
                # Farming phase: the first thing still wanted that needs an earlier dungeon's supply sends you back there.
                for k in WANT:
                    if k in got or (NEEDS.get(k) and NEEDS[k] not in got): continue
                    short = [r for r, n in cost_of(k).items() if r != 'gold' and have.get(r, 0) < n]
                    back = [x for x in ORDER if SUP[x] in short]
                    if back: d = back[0]
                    break
            b = BASE[d]; rate = dun[d].get('supplyRate', 1)
            idle = 'idle' in got and clears[d] >= 1
            t += b['idle'] if idle else b['hand']
            won = idle or rng.random() < b['win']
            if won:
                clears[d] += 1
                crowd = 1 + 0.03 * ('bait' in got)
                s = max(0, round(rng.gauss(b['sup'] * rate, b['sup'] * rate * 0.35) * (1 + 0.02 * ('shed' in got)) * crowd))
                have[SUP[d]] = have.get(SUP[d], 0) + s
                have['gold'] += round(b['gold'] * rng.uniform(0.8, 1.2) * (1 + 0.01 * ('changer' in got)) * crowd)
            else:
                have['gold'] += round(b['gold'] * 0.3)
            new = buy()
            if won and (d, clears[d]) in CLASS: new.append(CLASS[(d, clears[d])])
            log.append((run, round(t), d, 'Idle' if idle else ('clear' if won else 'died'), new))
            if here == ORDER[-1] and t >= 150: break
    return log, got

if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 300
    rng = random.Random(7)
    log, _ = trial(rng)
    for run, t, d, how, new in log:
        if run > 40 and not new: continue
        print(f"run {run:3} {t:4}m {d:10} {how:5}  {', '.join(new)}")
    # Stats over many trials: the run and minute each thing arrives, longest dry spell in the first 90 minutes
    at = {}; dry = []; gaps = []
    for _ in range(n):
        log, got = trial(rng); last = 0; worst = 0; lastt = 0; worstm = (0, '')
        for run, t, d, how, new in log:
            for k in new: at.setdefault(k, []).append((run, t))
            if new:
                if t <= 90:
                    worst = max(worst, run - last - 1)
                    if t - lastt > worstm[0]: worstm = (t - lastt, f"{lastt}-{t}m")
                last = run; lastt = t
        gaps.append(worstm)
        dry.append(worst)
    print('\nmedian arrival (run, minutes):')
    for k, v in sorted(at.items(), key=lambda kv: sorted(kv[1])[len(kv[1]) // 2]):
        v = sorted(v); m = v[len(v) // 2]
        print(f"  {k:10} run {m[0]:3}  {m[1]:4}m   ({100 * len(v) // n}% of saves by 150m)")
    gaps.sort(); print(f"longest wait between unlocks in the first 90 min: median {gaps[n // 2]}, worst 10% {gaps[n * 9 // 10]}")
    dry.sort(); print(f"\nlongest run of nothing-new in the first 90 min: median {dry[n // 2]}, worst 10% {dry[n * 9 // 10]}")
