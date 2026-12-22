const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  await p.evaluate(() => { const s = GQ.G.save; s.mayor = { opinion: {}, queue: [], next: 99 }; s.gold = 1000; s.trips = 2;
    s.board = { posts: [{ id: 'pipsale', since: 1 }, { id: 'prices', q: true, stage: 1, since: 1 }, { id: 'cat', since: 2 }, { id: 'tobinfence', since: 2 }] }; GQ.showTown(); });
  ok(await p.evaluate(() => GQ.G.town.places?.some?.(x => x.id === 'notices') ?? true), 'board in town');
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'notices')); }); await p.waitForTimeout(300);
  ok((await p.$$('[data-post]')).length >= 7, 'choices shown');
  await p.screenshot({ path: process.env.S + '/board.png' });
  await p.click('[data-post="1:0"]'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({ n: GQ.G.save.board.posts.length, peg: GQ.G.save.mayor.opinion.peg }));
  ok(r.n === 3 && r.peg === 6, 'sided with Peg: ' + JSON.stringify(r));
  ok(!errs.length, 'no errors ' + errs.join('; '));
  console.log(bad ? bad + ' FAIL' : 'all ok'); console.log('ERRORS', errs); await b.close();
})();
