const { chromium } = require('playwright'); const S = process.env.S;
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 1300, height: 850 } }); p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1200);
  // a mage with Magic Missile and Fireball; an enemy off any of the eight lines
  const info = await p.evaluate(async () => { const g = await import('/js/game.js'); const s = GQ.G.save; s.name = 'T'; s.clears.warren = 1; s.clears.briarwood = 1;
    s.active = ['mage']; s.xp.mage = 400; s.totalXp = 400; GQ.enterDungeon('briarwood');
    const r = GQ.G.run, m = r.map; r.monsters = r.monsters.slice(0, 2); const [a, b2] = r.monsters;
    let spot = null;
    for (let y = 0; y < m.h && !spot; y++) for (let x = 0; x < m.w && !spot; x++) { const dx = x - r.p.x, dy = y - r.p.y;
      if (g.walkable(x, y) && r.vis[y * m.w + x] && Math.max(Math.abs(dx), Math.abs(dy)) === 3 && Math.abs(dx) !== Math.abs(dy) && dx && dy) spot = [x, y]; }
    a.x = spot[0]; a.y = spot[1]; b2.x = -10; b2.y = -10; r.monsters = [a]; a.hp = 999; a.maxHp = 999;
    GQ.draw?.(); return { p: [r.p.x, r.p.y], m: spot, bar: GQ.G.stats.abilities.map(x => x.id) }; });
  console.log(info);
  await p.keyboard.press('Space'); await p.waitForTimeout(300);
  const slot = await p.evaluate(() => [...document.querySelectorAll('#bar [data-ab]')].findIndex(b => b.textContent.includes('Magic Missile')) + 1);
  await p.keyboard.press(`Digit${slot}`); await p.waitForTimeout(200);
  console.log('prompt:', await p.evaluate(() => document.getElementById('prompt').textContent));
  await p.screenshot({ path: `${S}/aim1.png` });
  const hp0 = await p.evaluate(() => GQ.G.run.monsters[0].hp);
  await p.keyboard.press(`Digit${slot}`); await p.waitForTimeout(800);
  console.log('hp', hp0, '->', await p.evaluate(() => GQ.G.run.monsters[0]?.hp), await p.evaluate(() => GQ.G.run.log.slice(-2).map(l => l.msg)));
  console.log('ERRORS', errs); await b.close();
})();
