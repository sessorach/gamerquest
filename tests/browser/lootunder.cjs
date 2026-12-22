// An elite dies next to you: its loot never lands on your tile, and Idle carries on.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  const res = await p.evaluate(async () => {
    const g = await import('./js/game.js'), A = await import('./js/auto.js'); const s = GQ.G.save; s.name = 'T';
    s.quests = { warren: 'done' }; s.unlocked = ['warrior']; s.active = ['warrior']; s.xp.warrior = g.xpFor(30); s.totalXp = g.xpFor(30);
    let under = 0, stops = 0;
    for (let k = 0; k < 40; k++) {
      GQ.enterDungeon('warren'); const r = GQ.G.run;
      const d = [0, 1]; if (!g.walkable(r.p.x, r.p.y + 1)) continue; window.N = (window.N || 0) + 1;
      const base = r.monsters[0]; r.items = [];
      r.monsters = [{ ...base, x: r.p.x + d[0], y: r.p.y + d[1], hp: 1, asleep: false, def: { ...base.def, elite: true, name: 'Testy the ' + base.def.name } }];
      g.move(d[0], d[1]);
      if (r.items.some(o => o.x === r.p.x && o.y === r.p.y)) under++;
      if (A.autoChoice({ potHp: 'off' }, [], {}, true).stop) stops++;
    }
    return { tried: window.N, under, stops, last: GQ.G.run.log.slice(-2).map(l => l.msg) };
  });
  console.log(JSON.stringify(res)); console.log('ERRORS', errs); await b.close();
})();
