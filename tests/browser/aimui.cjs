const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const built = await p.evaluate(async () => { const s = GQ.G.save; s.clears = { warren: 2, briarwood: 2, mine: 1 }; s.quests = { warren: 'done', workshop: 'done' };
    s.upgrades = ['workshop', 'board', 'hoe']; s.seen = { build: true }; s.gold = 3000; s.supplies = { scrap: 40, timber: 200, ore: 40, planks: 60, ingots: 30, wheat: 12 };
    const bm = await import('./js/buildings.js'), f = await import('./js/farm.js');
    const r = [];
    for (const [x, y] of [[5, 19], [6, 19], [7, 19], [5, 20], [5, 21], [6, 21], [7, 21]]) { r.push(bm.build(s, 'plot', x, y)); f.sow(s, s.buildings.at(-1), 'wheat'); }
    r.push(bm.build(s, 'thresher', 6, 20), bm.build(s, 'mill', 7, 20), bm.build(s, 'hopper', 8, 20), bm.build(s, 'bakery', 9, 20), bm.build(s, 'hopper', 10, 20), bm.build(s, 'bin', 11, 20), bm.build(s, 'mill', 3, 22));
    f.farmTick(s, 14); GQ.showTown(); return r; });
  ok(built.every(Boolean), 'built the chain: ' + built);
  await p.evaluate(() => document.getElementById('cv').dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyB', key: 'b', bubbles: true }))); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!GQ.G.town.build), 'build mode on');
  // hover the thresher at (6,20)
  const hov = async (x, y) => { const pt = await p.evaluate(([x, y]) => { const r = document.getElementById('cv').getBoundingClientRect(), v = GQ.view; return [r.left + (x + 0.5) * v.ts - v.ox, r.top + (y + 0.5) * v.ts - v.oy]; }, [x, y]); await p.mouse.move(pt[0], pt[1]); await p.waitForTimeout(150); };
  await hov(6, 20);
  const r1 = await p.evaluate(() => GQ.G.town.buildView?.reach);
  ok(r1 && r1.pick?.length === 7 && JSON.stringify(r1.to) === '[[7,20]]', 'hover thresher shows 7 picked, front 7,20: ' + JSON.stringify(r1));
  await p.screenshot({ path: process.env.S + '/aim1.png' });
  await hov(8, 20);
  const r2 = await p.evaluate(() => GQ.G.town.buildView?.reach);
  ok(r2 && JSON.stringify(r2.from) === '[[7,20]]' && JSON.stringify(r2.to) === '[[9,20]]', 'hover hopper: from 7,20 to 9,20: ' + JSON.stringify(r2));
  // pick up a new hopper and turn it
  await p.evaluate(() => { const bm = GQ.G.town.build; bm.sel = 'hopper'; bm.dir = 1; });
  await hov(12, 22);
  await p.evaluate(() => document.getElementById('cv').dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR', key: 'r', bubbles: true }))); await p.waitForTimeout(150);
  const r3 = await p.evaluate(() => ({ dir: GQ.G.town.build.dir, reach: GQ.G.town.buildView?.reach }));
  ok(r3.dir === 2 && JSON.stringify(r3.reach.to) === '[[12,23]]' && JSON.stringify(r3.reach.from) === '[[12,21]]', 'R turns the ghost to face down: ' + JSON.stringify(r3));
  const txt = await p.evaluate(() => document.getElementById('bar').innerText);
  ok(/Turn|R\b/.test(txt), 'placing text mentions turning: ' + txt.slice(0, 200).replace(/\n/g, ' | '));
  await p.screenshot({ path: process.env.S + '/aim2.png' });
  console.log('ERRORS', errs); await b.close();
})();
