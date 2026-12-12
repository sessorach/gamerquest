#!/usr/bin/env python3
"""Sets each dungeon's XP multipliers from the bot's measurements (tools/calib.json)
and the curve in data/tuning.json (xpGrowth), so every dungeon pays the same kill
units per Idle minute and XP per minute depends only on the monsters' level.

  xp       scales kills: perMinute * Idle minutes per run / units killed per run
  questXp  scales story quest XP: new kill XP per run / what a run paid before
  jobXp    scales job board XP (jobs were already multiplied by the old xp)

Run after changing xpGrowth or re-measuring:  python3 tools/xpcal.py
"""
import json, os, re
R = os.path.join(os.path.dirname(__file__), '..')
cal = json.load(open(os.path.join(R, 'tools', 'calib.json')))
T = json.load(open(os.path.join(R, 'data', 'tuning.json'))); X = T['xpGrowth']
p = os.path.join(R, 'data', 'dungeons.json'); src = open(p).read(); D = json.loads(src)
for d, c in cal.items():
    lo, hi = D[d]['levels']; Lm = (lo + hi) / 2
    run = c.get('idle', c['hand'])
    xp = X['perMinute'] * run['min'] / c['units']
    new_run = X['perMinute'] * run['min'] * X['monster'] ** (Lm - 1) * T['killXp']
    ratio = new_run / run['kxp']
    vals = {'xp': round(xp, 4), 'questXp': round(ratio, 3), 'jobXp': round(c['xpOld'] * ratio, 3)}
    # Rewrite in place, keeping the file's layout: replace or add the keys after "levels".
    block = re.search(r'"%s":\s*\{' % d, src).end()
    for k, v in vals.items():
        m = re.compile(r'("%s":\s*)[-0-9.e]+' % k).search(src, block)
        nxt = re.compile(r'\n  "[a-z]+":\s*\{').search(src, block)
        if m and (not nxt or m.start() < nxt.start()): src = src[:m.start(1)] + m.group(1) + str(v) + src[m.end():]
        else:
            lv = re.compile(r'"levels":\s*\[[^\]]*\]').search(src, block)
            src = src[:lv.end()] + f', "{k}": {v}' + src[lv.end():]
    print(f'{d:11} xp {vals["xp"]:<8} questXp {vals["questXp"]:<8} jobXp {vals["jobXp"]:<8} (a kill run pays ~{new_run:,.0f})')
open(p, 'w').write(src); json.loads(src)
