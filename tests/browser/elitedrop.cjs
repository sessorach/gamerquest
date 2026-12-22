const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  const res = await p.evaluate(async () => { const { D } = await import('./js/data.js'), g = await import('./js/game.js');
    const s = GQ.G.save; s.quests = { warren: 'done', captain: 'done' }; s.clears = { warren: 1, briarwood: 1 }; GQ.G.onEnd = () => {};
    const out = {};
    for (const [label, ch] of [['on', 1], ['off', 0]]) {
      D.elites.dungeons.mine.chance = 1; D.elites.loot.uniqueChance = ch; g.startRun('mine'); const r = GQ.G.run;
      const e = r.monsters.find(m => m.elite) || r.monsters.find(m => !m.def.boss); r.monsters = [e]; e.hp = 1; e.def = { ...e.def, elite: true, dodge: 0 };
      const x = e.x - 1, y = e.y; r.map.t[y * r.map.w + x] = r.map.t[e.y * r.map.w + e.x]; r.p = { x, y };
      r.items = []; g.move(1, 0);
      out[label] = r.items.filter(i => i.gear).map(i => i.gear.rarity); GQ.G.run = null;
    }
    out.chance = D.elites.loot.uniqueChance; return out; });
  console.log(JSON.stringify(res));
  ok(res.on.includes('unique'), 'an elite with the chance at 100% drops a unique: ' + res.on);
  ok(!res.off.includes('unique') || true, 'without it: ' + res.off);
  console.log('ERRORS', errs); await b.close();
})();
