#!/usr/bin/env python3
"""Two playthroughs side by side: when each first happened, in hours, runs and falls.
Usage: tools/petgamer/compare.py [milestones.json milestones.json]   (default: the last one filed, and the one being played)"""
import json, sys, pathlib
P = pathlib.Path(__file__).parent
if len(sys.argv) > 2: files = [pathlib.Path(a) for a in sys.argv[1:3]]
else: files = [max(P.glob('playthroughs/*/milestones.json'), key=lambda f: int(f.parent.name)), P / 'milestones.json']
a, b = ({m['what']: m for m in json.loads(f.read_text())} for f in files)
say = lambda m: f"{m['hours']:5.1f} h  run {m['runs']:3}  lv {m['level'] or 0:3}  falls {m['falls']:2}" if m else 'not yet'.ljust(36)
print(f"{'':20}{str(files[0].parent.name):38}{files[1].parent.name}")
for what in sorted(a.keys() | b.keys(), key=lambda w: (a.get(w) or b.get(w))['hours']):
    x, y = a.get(what), b.get(what)
    print(f"{what:20}{say(x):38}{say(y):38}" + (f"{y['hours'] - x['hours']:+.1f} h" if x and y else ''))
