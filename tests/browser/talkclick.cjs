const { chromium } = require('playwright'); const S = process.env.S;
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 1300, height: 850 } }); p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1200);
  const at = await p.evaluate(async () => { const { walkable } = await import('/js/game.js'); const { view } = await import('/js/render.js'); const cr = document.getElementById('cv').getBoundingClientRect(); const s = GQ.G.save; s.name = 'T'; s.clears.warren = 1; GQ.enterDungeon('briarwood');
    const r = GQ.G.run; r.monsters = []; const m = r.map; let best = null;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const d = Math.max(Math.abs(x - r.p.x), Math.abs(y - r.p.y));
      if (d >= 4 && r.vis[y * m.w + x] && walkable(x, y) && (() => { const sx = cr.left + x * view.ts - view.ox, sy = cr.top + y * view.ts - view.oy; return sx > 200 && sy > 80 && sx < innerWidth - 320 && sy < innerHeight - 150; })() && !r.items.some(i => i.x === x && i.y === y) && (!best || d > best.d)) best = { x, y, d }; }
    const tmpl = Object.values(GQ.D?.objectives || {})[0];
    r.objective = { ...(r.objective || {}), kind: 'return', item: 'Locket', offer: '"Have you seen my locket?"', thanks: '"Thanks!"', npc: { name: 'Lost traveller', sprite: [25, 0], color: '#cfa' }, floor: 0, met: false, done: false };
    r.onpc = { x: best.x, y: best.y, ...r.objective.npc }; GQ.draw?.();
    return best; });
  console.log('npc at', at);
  await p.keyboard.press('Space'); await p.waitForTimeout(300);
  const xy = await p.evaluate(async ([x, y]) => { const { view } = await import('/js/render.js'); const c = document.getElementById('cv').getBoundingClientRect();
    return [c.left + x * view.ts - view.ox + view.ts / 2, c.top + y * view.ts - view.oy + view.ts / 2]; }, [at.x, at.y]);
  console.log('click', xy, await p.evaluate(async ([cx, cy]) => { const { view } = await import('/js/render.js'); const rect = document.getElementById('cv').getBoundingClientRect(); const r = GQ.G.run; const tx = Math.floor((cx - rect.left + view.ox) / view.ts), ty = Math.floor((cy - rect.top + view.oy) / view.ts); return [tx, ty, r.seen[ty * r.map.w + tx], document.elementFromPoint(cx, cy)?.id, r.onpc]; }, xy));
  await p.mouse.click(xy[0], xy[1]); await p.waitForTimeout(3000);
  console.log(await p.evaluate(() => { const r = GQ.G.run; return { p: [r.p.x, r.p.y], items: r.items.length, near: r.items.filter(i => Math.abs(i.x - r.p.x) + Math.abs(i.y - r.p.y) < 3).length, met: r.objective.met, log: r.log.slice(-2).map(l => l.text || l) }; }));
  await p.screenshot({ path: `${S}/talk.png` });
  console.log('ERRORS', errs); await b.close();
})();
