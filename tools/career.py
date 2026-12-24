#!/usr/bin/env python3
"""Career pacing simulator: a fresh save to level 100 and the Hollow Gate.

Uses per-run yields measured by the bot (tools/calib.json: kill-XP units, supplies,
gold and minutes per run for each dungeon, by hand and on Idle) and the costs in
data/town.json, then plays a player who chases automation first. Everything that
decides pacing is a parameter, so curves and costs can be tried without editing data:

  python3 tools/career.py                       # the game's numbers (2026-12-12)
  python3 tools/career.py g=1.11 grace=3         # try another curve
  python3 tools/career.py curve=current norm=0   # the old quadratic curve
  python3 tools/career.py trials=50 show=1      # show=1 prints the timeline

Time model: the bot plays at 4 turns a second. A person playing by hand is slower
(hand=2.2x the bot's minutes without Auto, autohand=1.3x holding Auto). Idle runs
take the bot's Idle minutes. Town time between runs: 1 minute after a hand run,
0.3 after Idle, 0.1 with Repeat.
"""
import json, math, os, random, sys
R = os.path.join(os.path.dirname(__file__), '..')
J = lambda f: json.load(open(os.path.join(R, 'data', f)))
D, T, TOWN, Q = J('dungeons.json'), J('tuning.json'), J('town.json'), J('quests.json')
U = TOWN['carpenter']['upgrades']
CAL = json.load(open(os.path.join(R, 'tools', 'calib.json')))
ORDER = ['warren', 'briarwood', 'mine', 'grove', 'underways', 'cinderdeep', 'bastion', 'fen', 'spire', 'frostfang', 'deepvault', 'gate']
SUP = {'warren': 'scrap', 'briarwood': 'timber', 'mine': 'ore', 'grove': 'heartwood', 'underways': 'contraband', 'cinderdeep': 'cinderstone',
       'bastion': 'steel', 'fen': 'peat', 'spire': 'stormglass', 'frostfang': 'rime', 'deepvault': 'relics', 'gate': 'voidshards'}

# The farm (2026-12-13): goods made in the fields from dungeon supplies. Each opens when its
# dungeon is cleared; a player is assumed to build two of each workshop straight away. Per
# dungeon floor cleared: how many it makes, and what each one uses up. Herbs and Fish are free.
FARM = {
    'planks': ('mine', 2.0, {'timber': 4 / 3}),
    'ingots': ('mine', 0.8, {'ore': 1.5, 'timber': 0.5}),
    'tools': ('underways', 0.8, {'planks': 1, 'ingots': 0.5}),
    'fittings': ('bastion', 1.0, {'steel': 1, 'ingots': 0.5}),
    'bricks': ('fen', 1.5, {'peat': 2 / 3, 'timber': 2 / 3}),
    'lenses': ('spire', 0.8, {'stormglass': 1}),
    'coldstore': ('frostfang', 0.8, {'rime': 1}),
    'restored': ('deepvault', 0.8, {'relics': 1, 'tools': 0.5}),
    'voidingots': ('gate', 0.67, {'voidshards': 1, 'ingots': 1}),
}
FARM_CAP = 60  # a player holds a workshop's output past this (so it stops eating supplies)
A = dict(curve='exp', g=1.10, m=1.05, base=50, mbase=1.0, gap=0.85, grace=4, jobs=0.25, trials=40, show=0, seed=1,
         hand=2.2, autohand=1.3, norm=1, upm=350, winlo=0.35, winper=0.07, cap=100, hours=200, flat=0, classes=1, wayx=1, wayf=1, wayg=1, hard=0)
for kv in sys.argv[1:]:
    k, v = kv.split('='); A[k] = v if k == 'curve' else float(v)

P = lambda L: (L + T['power'][0]) / T['power'][1]

# ---- XP ----
# 'current': the game's quadratic curve and its per-dungeon XP multipliers.
# 'exp': each level needs g times the last (base XP for level 2); a monster's XP grows by m per
# level, set so a monster at level 1 is worth 'mbase' units; kills of monsters more than 'grace'
# levels below you are worth gap^(levels past grace).
def need_total(L):
    if A['curve'] == 'current':
        a, b = T['xpCurve']; n = L - 1; return a * n * n + b * n
    g = A['g']; return A['base'] * (g ** (L - 1) - 1) / (g - 1)
NEED = [0] + [need_total(L) for L in range(1, 102)]
def level_for(xp):
    L = 1
    while L < 100 and xp >= NEED[L + 1]: L += 1
    return L
def run_xp(d, lvl):
    lo, hi = D[d]['levels']; Lm = (lo + hi) / 2; units = CAL[d]['units']
    if A['curve'] == 'current':
        return units * D[d].get('xp', 1) * P(Lm) * T['killXp'] * (1 + A['jobs'])
    # 'flat' evens out how many units a run is worth, so long dungeons don't pay by length alone.
    if A['flat']: units = units ** (1 - A['flat']) * 600 ** A['flat']
    # norm=1: every dungeon pays the same kill units per minute on Idle ('upm'), so XP per
    # minute depends only on the monsters' level (this is what the per-dungeon 'xp' becomes).
    if A['norm']: units = A['upm'] * CAL[d].get('idle', CAL[d]['hand'])['min']
    pen = A['gap'] ** max(0, lvl - hi - A['grace'] + (hi - Lm))  # measured from the dungeon's middle
    return units * A['mbase'] * A['m'] ** (Lm - 1) * T['killXp'] * pen * (1 + A['jobs'])

# ---- what the player buys, in order (an automation-first player) ----
WANT = ['workshop', 'jobboard', 'auto', 'forge', 'idle', 'autoab', 'potrules', 'repeat', 'waybastion', 'wardrum', 'wayfen', 'wayspire', 'wayfrost', 'wayvault', 'waygate', 'deed1', 'barracks', 'library', 'chapel', 'hoe', 'chorewheel', 'chorerestock', 'autocond',
        'chest', 'shelves', 'journal', 'grove', 'choreclerk', 'chorevalet', 'chorepond', 'sellnormal', 'deed2', 'den', 'museum', 'tavern', 'rod', 'sellmagic',
        'selllevel', 'deed3', 'chorecook', 'choredonate', 'route', 'choregamble', 'rack', 'lens', 'ledger', 'chapterhouse', 'observatory', 'graveyard', 'kennel', 'guildhall', 'enchanter',
        ]
COST = {k: dict(v['cost']) for k, v in U.items()}
# The Guild Hall's classes ('C:' + id, data/buildings.json townClasses): classes=0 leaves them out, 1 buys
# each one before saving for the next road, 2 only once that road's paid for. The deeds they ask for aren't
# modelled (they're small, and most of them happen by themselves).
TC = J('buildings.json')['townClasses']
CLEAR = {}
for cid, tc in TC.items():
    COST['C:' + cid] = dict(tc['cost'])
    CLEAR['C:' + cid] = next((n['clear'] for n in tc['needs'] if n.get('clear')), None) or next(d for d in ORDER if SUP[d] in tc['cost'])
if A['classes']:
    WANT.remove('guildhall'); WANT.insert(WANT.index('waybastion'), 'guildhall')
    ways = {D[d]['way']: ORDER[ORDER.index(d) - 1] for d in ORDER if D[d].get('way')}
    for way, d in ways.items():
        at = WANT.index(way) + (1 if A['classes'] == 2 else 0)
        for k in sorted((k for k in CLEAR if CLEAR[k] == d or (way == 'waybastion' and ORDER.index(CLEAR[k]) < ORDER.index(d))), key=lambda k: -COST[k]['gold']): WANT.insert(at, k)
    WANT.extend(sorted((k for k in CLEAR if k not in WANT), key=lambda k: COST[k]['gold']))
COST['workshop'] = {Q['workshop']['goal']['supply']: Q['workshop']['goal']['count']}
COST['jobboard'] = {Q['jobboard']['goal']['supply']: Q['jobboard']['goal']['count']}
# Trying heavier roads: wayx scales their dungeon supplies, wayf their farm goods, wayg their gold.
for k, v in U.items():
    if v.get('way'): COST[k] = {r: round(n * (A['wayg'] if r == 'gold' else A['wayf'] if r in FARM else A['wayx'])) for r, n in COST[k].items()}
REQ = {k: v.get('requires') for k, v in U.items()}
REQ['jobboard'] = 'workshop'
REQ.update({k: 'guildhall' for k in CLEAR})
OTHER = {'wheat', 'veg', 'honey', 'bread', 'pie', 'fish', 'preserves'}  # grown or caught, and not modelled
for kv in A.get('costs', '').split(';') if isinstance(A.get('costs'), str) else []: pass
# cost overrides: cost_auto=timber:4,gold:300
for k in list(A):
    if k.startswith('cost_'): pass
for kv in sys.argv[1:]:
    if kv.startswith('cost_'):
        k, v = kv[5:].split('=', 1); COST[k] = {a: int(b) for a, b in (x.split(':') for x in v.split(','))}

# A player holds a good once they have enough for the biggest thing that wants it.
# Hard on Idle, from the bot (2026-12-13): deaths by dungeons cleared past this one, and
# supplies and gold per run against a normal run.
HARD_DEATH = {'bastion': [.79, .62, .04], 'fen': [.37, .04, 0], 'spire': [.34, .08, .04], 'frostfang': [.5, .25, .34], 'deepvault': [.33, .42], 'gate': [.34]}
HARD_SUP, HARD_GOLD = 1.35, 1.2
CAPS = {g: max([FARM_CAP] + [c[g] for c in COST.values() if g in c]) for g in FARM}
def sim(rnd, show=False):
    s = dict(lvl=1, xp=0, gold=0, sup={}, got=set(), clears={}, t=0.0, hand=0, idle=0, log=[], hardruns=0)
    def note(msg): s['log'].append((s['t'] / 60, s['lvl'], s['hand'] + s['idle'], s['hand'], msg))
    # Pond Fish aren't modelled: once you have the rod, assume you have enough of them.
    def have(r, n): return s['gold'] >= n if r == 'gold' else r in OTHER or s['sup'].get(r, 0) >= n
    def can(k):
        return (not REQ.get(k) or REQ[k] in s['got']) and (k not in CLEAR or s['clears'].get(CLEAR[k])) and all(have(r, n) for r, n in COST[k].items())
    def buy():
        # Buys in priority order. Once something is being saved for, later things are still
        # bought if they don't eat into what that saving needs.
        saving = None
        for k in WANT:
            if k in s['got'] or k not in COST: continue
            if can(k) and (not saving or all(r not in COST[saving] or (r == 'gold' and s['gold'] - n >= COST[saving]['gold']) or (r != 'gold' and r not in OTHER and s['sup'].get(r, 0) - n >= COST[saving][r]) for r, n in COST[k].items())):
                for r, n in COST[k].items():
                    if r == 'gold': s['gold'] -= n
                    elif r not in OTHER: s['sup'][r] -= n
                s['got'].add(k); note('bought ' + k)
            elif saving: continue
            elif k in CLEAR and not s['clears'].get(CLEAR[k]): continue
            elif all(r == 'gold' or r in OTHER or any(SUP[d] == r and s['clears'].get(d) for d in ORDER) or (r in FARM and s['clears'].get(FARM[r][0])) for r in COST[k]) and not (REQ.get(k) and REQ[k] not in s['got']):
                saving = k  # the first thing still wanted that's reachable: save up for it
        return saving
    def one_run(d, idle):
        c = CAL[d]['idle' if idle and 'idle' in CAL[d] else 'hand']
        mins = c['min'] if idle else c['min'] * (A['autohand'] if 'auto' in s['got'] else A['hand'])
        s['t'] += mins + (0.1 if idle and 'repeat' in s['got'] else 0.3 if idle else 1.0)
        if idle: s['idle'] += 1
        else: s['hand'] += 1
        lo, hi = D[d]['levels']
        win = 1.0 if s['clears'].get(d) and (idle and s['lvl'] >= lo or not idle) else min(0.95, A['winlo'] + A['winper'] * (s['lvl'] - lo))
        # hard=1: on Idle in a late dungeon, with the war drum, Hard is switched on when it
        # pays (more supplies after falls than a normal run). Deaths are the bot's measured
        # rates by how many dungeons past this one you've cleared.
        hmul = (1, 1)
        if A['hard'] and idle and 'wardrum' in s['got'] and D[d].get('way') and s['clears'].get(d):
            past = sum(1 for x in ORDER[ORDER.index(d) + 1:] if s['clears'].get(x))
            p = HARD_DEATH[d][min(past, len(HARD_DEATH[d]) - 1)]
            if HARD_SUP * (1 - p) > 1.05:
                s['hardruns'] += 1; win = 1 - p; hmul = (HARD_SUP, HARD_GOLD)
        won = rnd.random() < win
        frac = 1.0 if won else rnd.uniform(0.3, 0.8)
        s['xp'] += run_xp(d, s['lvl']) * frac
        if won or True:
            s['gold'] += c['gold'] * frac * hmul[1]
            sup = SUP[d]; s['sup'][sup] = s['sup'].get(sup, 0) + (c['sup'] * frac * hmul[0] if won else 0)
        # The farm works while you clear floors.
        floors = len(D[d]['floors']) * frac
        for g, (dg, rate, ins) in FARM.items():
            if not s['clears'].get(dg): continue
            n = min(rate * floors, CAPS[g] - s['sup'].get(g, 0))
            for r, per in ins.items(): n = min(n, s['sup'].get(r, 0) / per)
            if n <= 0: continue
            for r, per in ins.items(): s['sup'][r] -= n * per
            s['sup'][g] = s['sup'].get(g, 0) + n
        old = s['lvl']; s['lvl'] = level_for(s['xp'])
        if won and not s['clears'].get(d): note(f'first clear: {d}')
        if won: s['clears'][d] = s['clears'].get(d, 0) + 1
        return won
    while s['lvl'] < A['cap'] or not s['clears'].get('gate'):
        if s['t'] > A['hours'] * 60: break
        saving = buy()
        front = next((d for d in ORDER if not s['clears'].get(d)), None)
        cleared = [d for d in ORDER if s['clears'].get(d)]
        can_idle = 'idle' in s['got']
        # Try the next dungeon by hand once you're at its lowest level (or have nothing cleared).
        if front and (not cleared or s['lvl'] >= D[front]['levels'][0]) and (not D[front].get('way') or D[front]['way'] in s['got']):
            one_run(front, False); continue
        if not cleared: one_run(front, False); continue
        # Otherwise farm: for the supply you're saving for if it's short, else for XP per minute.
        target = None
        if saving:
            short = [r for r, n in COST[saving].items() if not have(r, n)]
            if short:
                r0 = short[0]
                # A farm good: farm the dungeon whose supply it's short of, else any dungeon (floors make it).
                # (follows the chain down: Fittings need Ingots, which need Ore and Timber).
                seen = set()
                while r0 in FARM and r0 not in seen:
                    seen.add(r0)
                    lack = [r for r, per in FARM[r0][2].items() if s['sup'].get(r, 0) < per * 3]
                    r0 = lack[0] if lack else None
                target = max((d for d in cleared if SUP[d] == r0), key=lambda d: ORDER.index(d), default=None) if r0 else None
        if not target:
            def rate(d):
                c = CAL[d]['idle' if can_idle and 'idle' in CAL[d] else 'hand']
                return run_xp(d, s['lvl']) / max(0.1, c['min'])
            target = max(cleared, key=rate)
        one_run(target, can_idle)
    return s

rnd = random.Random(int(A['seed']))
runs = [sim(rnd) for _ in range(int(A['trials']))]
med = lambda xs: sorted(xs)[len(xs) // 2] if xs else float('nan')
def when(s, msg):
    for h, L, n, hn, m in s['log']:
        if m == msg: return h, L, n, hn
    return None
print(f"curve={A['curve']} g={A['g']} m={A['m']} gap={A['gap']} grace={A['grace']} flat={A['flat']} · {int(A['trials'])} players · median")
print(f"{'event':26} {'hour':>5} {'level':>5} {'runs':>5} {'by hand':>7}")
for ev in ['bought wardrum', 'bought waybastion', 'bought wayfen', 'bought wayspire', 'bought wayfrost', 'bought wayvault', 'bought waygate', 'bought workshop', 'bought jobboard', 'bought auto', 'bought forge', 'bought idle', 'bought autoab', 'bought repeat', 'bought autocond', 'bought hoe', 'bought chorewheel', 'bought chorerestock', 'bought choreclerk', 'bought chorevalet', 'bought chorepond', 'bought sellnormal', 'bought sellmagic', 'bought selllevel', 'bought chorecook', 'bought choredonate', 'bought route', 'bought choregamble', 'bought museum', 'bought tavern', 'bought guildhall', 'bought deed1', 'bought deed2', 'bought deed3', 'bought chapterhouse', 'bought kennel'] + ([f'bought {k}' for k in sorted(CLEAR, key=lambda k: (ORDER.index(CLEAR[k]), COST[k]['gold']))] if A['classes'] else []) + [f'first clear: {d}' for d in ORDER]:
    xs = [w for w in (when(s, ev) for s in runs) if w]
    if not xs: print(f'{ev:26}  never'); continue
    print(f"{ev:26} {med([x[0] for x in xs]):5.1f} {med([x[1] for x in xs]):5} {med([x[2] for x in xs]):5} {med([x[3] for x in xs]):7}" + ('' if len(xs) == len(runs) else f'  ({len(xs)}/{len(runs)})'))
print(f"Hard runs: {med([s['hardruns'] for s in runs])} of {med([s['idle'] for s in runs])} Idle runs")
print(f"end: {med([s['t'] / 60 for s in runs]):.1f} hours, level {med([s['lvl'] for s in runs])}, {med([s['hand'] for s in runs])} runs by hand, {med([s['idle'] for s in runs])} on Idle")
# Back-farming: a player who stops at the Briarwood and idles it.
def backfarm(d, n_list=(10, 25, 50, 100, 200)):
    xp, lvl, out, hrs = NEED[D[d]['levels'][1]], D[d]['levels'][1], [], 0
    for i in range(1, max(n_list) + 1):
        xp += run_xp(d, lvl); lvl = level_for(xp); hrs += (CAL[d]['idle']['min'] + 0.1) / 60
        if i in n_list: out.append(f'{i} runs ({hrs:.1f} h) -> {lvl}')
    return out
for d in ['briarwood', 'mine', 'grove', 'cinderdeep']:
    print(f"back-farm {d:10} from level {D[d]['levels'][1]}: " + ' · '.join(backfarm(d)))
if A['show']:
    for h, L, n, hn, m in runs[0]['log']: print(f'  {h:5.1f}h  L{L:<3} run {n:<4} hand {hn:<3} {m}')
