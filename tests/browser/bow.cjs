const { chromium } = require('playwright'); const S = process.env.S;
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 1300, height: 850 } }); p.on('pageerror', e => errs.push(e.stack));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1200);
  const info = await p.evaluate(async () => { const g = await import('/js/game.js'); const gear = await import('/js/gear.js');
    const s = GQ.G.save; s.name = 'T'; s.clears.warren = 1; let it; do it = gear.makeItem(3, 'normal', 0, 'weapon'); while (it.base !== 'bow'); s.equip.weapon = it;
    GQ.enterDungeon('briarwood'); const r = GQ.G.run, m = r.map; r.monsters = r.monsters.slice(0, 2);
    const spots = []; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const d = Math.max(Math.abs(x - r.p.x), Math.abs(y - r.p.y));
      if (g.walkable(x, y) && r.vis[y * m.w + x]) spots.push([x, y, d]); }
    const near = spots.find(s => s[2] === 3), far = spots.filter(s => s[2] >= 6).sort((a, b) => b[2] - a[2])[0];
    const [a, b2] = r.monsters; [a.x, a.y] = near; a.hp = a.maxHp = 999; a.stun = 99; if (far) { [b2.x, b2.y] = far; b2.hp = b2.maxHp = 999; b2.stun = 99; } else r.monsters = [a];
    return { near, far, lines: gear.itemLines(it), range: GQ.G.stats.range }; });
  console.log(info);
  await p.keyboard.press('Space'); await p.waitForTimeout(300);
  const click = async ([x, y]) => { const xy = await p.evaluate(async ([x, y]) => { const { view } = await import('/js/render.js'); const c = document.getElementById('cv').getBoundingClientRect(); return [c.left + x * view.ts - view.ox + view.ts / 2, c.top + y * view.ts - view.oy + view.ts / 2]; }, [x, y]); await p.mouse.click(xy[0], xy[1]); await p.waitForTimeout(150); await p.screenshot({ path: `${S}/bowq.png`, clip: { x: 400, y: 100, width: 600, height: 400 } }); await p.waitForTimeout(450); };
  const st = () => p.evaluate(() => ({ p: [GQ.G.run.p.x, GQ.G.run.p.y], hp: GQ.G.run.monsters.map(m => m.hp), log: GQ.G.run.log.slice(-1)[0].msg, fx: GQ.G.run.fx.filter(f => f.text).map(f => f.text) }));
  await click(info.near); console.log('near:', await st());
  if (info.far) { await click(info.far); console.log('far:', await st()); await p.screenshot({ path: `${S}/bow.png` }); }
  console.log('ERRORS', errs); await b.close();
})();
