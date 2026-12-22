const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const ids = await p.evaluate(async () => { const { D } = await import('./js/data.js'); const s = GQ.G.save; s.mayor = { opinion: {}, queue: [], next: 99 }; s.trips = 9;
    const a = D.settlers.applicants; s.settlers = { queue: [], residents: a.slice(0, 4).map((x, i) => ({ id: x.id, lie: i === 3, found: i === 3, since: 1 })), gone: {}, next: 99 }; GQ.showTown(); return a.slice(0, 4).map(x => 'settler:' + x.id); });
  const got = await p.evaluate(() => GQ.G.town.folk.filter(f => f.wander).map(f => ({ id: f.id, x: f.x, y: f.y })));
  ok(got.length === 4, 'four settlers in town ' + JSON.stringify(got));
  await p.waitForTimeout(300); await p.screenshot({ path: process.env.S + '/settlerwalk.png' });
  const start = JSON.stringify(got);
  for (let i = 0; i < 30; i++) { await p.keyboard.press(i % 2 ? 'ArrowLeft' : 'ArrowRight'); }
  const after = await p.evaluate(() => GQ.G.town.folk.filter(f => f.wander).map(f => ({ id: f.id, x: f.x, y: f.y, home: f.home })));
  ok(JSON.stringify(after.map(({ id, x, y }) => ({ id, x, y }))) !== start, 'they wandered');
  ok(after.every(f => Math.abs(f.x - f.home[0]) <= 3 && Math.abs(f.y - f.home[1]) <= 3), 'stayed near home');
  ok(await p.evaluate(() => { const t = GQ.G.town; const ps = t.folk.map(f => f.x + ',' + f.y); return new Set(ps).size === ps.length; }), 'no two on one tile');
  ok(!errs.length, 'no errors ' + errs.join('; '));
  console.log(bad ? bad + ' FAIL' : 'all ok'); console.log('ERRORS', errs); await b.close();
})();
