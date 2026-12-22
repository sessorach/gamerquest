// Workshops and crates open a panel: put goods in, take them back, and say what they're doing.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(900);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  await p.evaluate(() => { const s = GQ.G.save; s.name = 'T'; s.quests = { warren: 'done', workshop: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1 }; s.upgrades = ['workshop', 'hoe'];
    s.supplies = { timber: 30, ore: 5 }; s.buildings = [{ uid: 'a', id: 'sawmill', x: 3, y: 20 }, { uid: 'b', id: 'crate', x: 6, y: 20 }];
    GQ.showTown(); GQ.G.town.p = { x: 3, y: 21 }; GQ.drawTown(); });
  const st = () => p.evaluate(() => ({ t: GQ.G.save.supplies.timber || 0, planks: GQ.G.save.supplies.planks || 0, in: GQ.G.save.buildings[0].in || {}, out: GQ.G.save.buildings[0].out || {}, text: document.querySelector('.place.works')?.innerText || '' }));
  const act = async sel => { await p.click(sel); await p.waitForTimeout(80); return st(); };
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(200);
  let r = await st(); ok(/Sawmill/.test(r.text) && /It needs 4 Timber to start/.test(r.text) && r.t === 30, 'opens a panel, and takes nothing by itself');
  r = await act('[data-works="in:timber:4"]'); ok(r.t === 26 && r.in.timber === 4 && /Working/.test(r.text) && /1 batch\b/.test(r.text), 'put in a batch: ' + r.text.match(/Working.*/)?.[0]);
  r = await act('[data-works="in:timber:12"]'); ok(r.t === 18 && r.in.timber === 12 && /3 batches/.test(r.text), 'fill');
  ok(await p.isDisabled('[data-works="in:timber:4"]'), 'full: no more goes in'); await p.screenshot({ path: process.env.S + '/works.png' });
  r = await act('[data-works="back:timber:12"]'); ok(r.t === 30 && !r.in.timber, 'take it all back');
  await act('[data-works="in:timber:12"]');
  await p.evaluate(async () => { const f = await import('./js/factory.js'); window.N = f.workshopState(GQ.G.save, GQ.G.save.buildings[0]).floors; for (let i = 0; i < window.N; i++) f.factoryFloor(GQ.G.save); });
  r = await st(); ok(r.out.planks === 3, 'the floors it promises are right: ' + await p.evaluate(() => window.N));
  await p.keyboard.press('Escape'); await p.waitForTimeout(100); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(200);
  r = await act('[data-worksall]'); ok(r.planks === 3 && r.in.timber === 12 && !r.out.planks, 'take what is ready and fill it up');
  await p.keyboard.press('Escape'); await p.evaluate(() => { GQ.G.town.p = { x: 6, y: 21 }; GQ.drawTown(); }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(200);
  await p.click('[data-works="in:ore:10"]'); await p.waitForTimeout(80); ok(await p.evaluate(() => GQ.G.save.supplies.ore === 0 && GQ.G.save.buildings[1].out.ore === 5), 'crate: put in');
  await p.screenshot({ path: process.env.S + '/crate.png' });
  await p.click('[data-works="out:ore:1"]'); await p.waitForTimeout(80); await p.click('[data-worksall]'); await p.waitForTimeout(80); ok(await p.evaluate(() => GQ.G.save.supplies.ore === 5), 'crate: take out');
  console.log('ERRORS', errs); await b.close();
})();
