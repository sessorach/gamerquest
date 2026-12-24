#!/usr/bin/env python3
"""Several games side by side: when each thing first happened, the longest waits for something new, what bunched up, and what piled up unspent.
Usage: tools/petgamer/paths.py <game folder> <game folder>...   (each with milestones.json and timeline.jsonl)"""
import json, sys, pathlib, statistics as st
G = {}
for d in map(pathlib.Path, sys.argv[1:]):
    m = json.loads((d / 'milestones.json').read_text()) if (d / 'milestones.json').exists() else []
    t = [json.loads(l) for l in (d / 'timeline.jsonl').read_text().splitlines()] if (d / 'timeline.jsonl').exists() else []
    G[d.name] = (m, t)
names = list(G); w = max(8, *(len(n) + 1 for n in names))
print('NOW'); 
for n, (m, t) in G.items():
    if t:
        e = t[-1]; k = [x['what'] for x in m]; sup = sorted((e.get('sup') or {}).items(), key=lambda x: -x[1])[:5]
        print(f"  {n:{w}} {e['h']:5.1f} h  {e['runs']:3} runs  {e['falls']:2} falls  level {e['lv']:3}  {e['gold']:7,} gold (most {max(x['gold'] for x in t):,})  {sum(x.startswith('class ') for x in k)} classes  {sum(x.startswith('clear ') for x in k)} dungeons  {sum(x.startswith('upgrade ') for x in k)} upgrades  | {', '.join(f'{a} {b}' for a, b in sup)}")
print('\nFIRST TIME (hours)'); print(' ' * 24 + ''.join(f'{n:>{w}}' for n in names))
at = {n: {x['what']: x['hours'] for x in m} for n, (m, t) in G.items()}
for what in sorted({k for a in at.values() for k in a}, key=lambda k: st.median(a[k] for a in at.values() if k in a)):
    print(f'{what:24}' + ''.join(f"{at[n][what]:{w}.1f}" if what in at[n] else ' ' * (w - 1) + '.' for n in names))
print('\nLONGEST WAITS for anything new, and the BUSIEST half hours')
for n, (m, t) in G.items():
    m = [x for x in m if not x['what'].startswith('level')]
    if not m: continue
    end = t[-1]['h'] if t else m[-1]['hours']; h = [(x['hours'], x['what']) for x in m] + [(end, 'now')]
    gaps = sorted(((b[0] - a[0], a, b) for a, b in zip(h, h[1:])), reverse=True)[:3]
    print(f"  {n:{w}} " + ' ; '.join(f"{g:.1f} h, {a[1]} to {b[1]}" for g, a, b in gaps if g > 0))
    busy = max(((sum(s <= x['hours'] < s + .5 for x in m), s) for s in sorted({x['hours'] for x in m})), default=None); print(f"  {'':{w}} busiest: {busy[0]} new things from {busy[1]:.1f} h")
