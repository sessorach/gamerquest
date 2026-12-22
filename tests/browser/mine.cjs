const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1100, height: 760 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const fresh = async () => { await p.reload(); await p.waitForTimeout(800); await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(150); };
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await fresh();
  await p.evaluate(() => { const s = GQ.G.save; Object.assign(s.quests, { warren: 'done', captain: 'done' }); s.clears.warren = 1; s.clears.briarwood = 1; s.unlocked.push('warrior'); s.name = 'T'; s.readHelp = true; s.totalXp = 400;
    localStorage.setItem(Object.keys(localStorage).find(k => k.startsWith('gamerquest-slot')), JSON.stringify(s)); });
  await fresh();
  console.log('board specials:', await p.evaluate(async () => { const Q = await import('/js/quests.js'); const g = await import('/js/game.js'); return Q.boardQuests(GQ.G.save, g.levelFor).map(q => q.id); }));
  await p.evaluate(() => { GQ.G.save.quests.pilgrim = 'active'; GQ.G.save.quests.greyvein = 'active'; GQ.enterDungeon('mine'); });
  await p.waitForTimeout(600);
  console.log('run:', await p.evaluate(() => ({ d: GQ.G.run.dungeon.name, floor: GQ.G.run.floor, qf: GQ.G.run.questFloor, mons: GQ.G.run.monsters.map(m => m.id + '@' + m.def.lvl).join(' ') })));
  await p.screenshot({ path: process.env.S + '/mine-f1.png' });
  // jump to floor 4 (crypt)
  for (let f = 0; f < 3; f++) await p.evaluate(async () => { const g = await import('/js/game.js'); const r = GQ.G.run; r.p = { ...r.stairs }; g.interact(); });
  await p.evaluate(() => { const r = GQ.G.run; const free = []; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const x = r.p.x + dx, y = r.p.y + dy; if ((dx || dy) && r.map.t[y * r.map.w + x] === 1) free.push([x, y]); }
    r.monsters.forEach((m, i) => { if (free[i * 2]) { m.x = free[i * 2][0]; m.y = free[i * 2][1]; } }); });
  await p.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true })));
  await p.waitForTimeout(1500);
  console.log('after:', await p.evaluate(() => ({ floor: GQ.G.run.floor, style: GQ.G.run.map.style, shrine: !!GQ.G.run.shrine, mons: GQ.G.run.monsters.map(m => m.id).join(' ') })));
  await p.screenshot({ path: process.env.S + '/mine-f4.png' });
  console.log('ERRORS', errs); await b.close();
})();
