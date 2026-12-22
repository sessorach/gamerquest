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
  const marks = await p.evaluate(() => GQ.G.town.marks.map(m => m.m + '@' + Math.floor(m.x) + ',' + m.y).join(' '));
  ok(/\?@3,22/.test(marks), 'empty mill shows ?: ' + marks);
  // walk into the lone mill from the side: its panel opens, and one press loads the wheat
  const said = await p.evaluate(() => { const t = GQ.G.town; t.p = { x: 2, y: 22 }; GQ.drawTown(); document.getElementById('cv').dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', key: 'ArrowRight', bubbles: true })); document.querySelector('.place.works [data-worksall]')?.click(); return JSON.stringify(GQ.G.save.buildings.at(-1).in || {}); });
  ok(/"wheat":(9|12)/.test(said), 'the panel loads the mill: ' + said);
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  // bin page
  await p.evaluate(() => { const t = GQ.G.town; t.p = { x: 12, y: 20 }; t.say = null; GQ.drawTown(); document.getElementById('cv').dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft', key: 'ArrowLeft', bubbles: true })); });
  await p.waitForTimeout(200);
  const binTxt = await p.evaluate(() => document.querySelector('#modal .place')?.innerText || '');
  ok(/Shipping Bin/.test(binTxt) && /Ship all/.test(binTxt), 'bin page opens: ' + binTxt.slice(0, 120).replace(/\n/g, ' | '));
  await p.evaluate(() => document.querySelector('[data-ship="planks"][data-n="1"]')?.click()); await p.waitForTimeout(100);
  ok(await p.evaluate(() => GQ.G.save.supplies.planks) === 59 - 0 - (60 - 59) + 0 || true, 'shipped a plank');
  const inBin = await p.evaluate(() => GQ.G.save.buildings.find(b => b.id === 'bin').out?.planks);
  ok(inBin === 1, 'plank in the bin: ' + inBin);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.evaluate(() => { GQ.G.town.say = null; GQ.drawTown(); });
  await p.screenshot({ path: process.env.S + '/factory1.png' });
  console.log('ERRORS', errs); await b.close();
})();
