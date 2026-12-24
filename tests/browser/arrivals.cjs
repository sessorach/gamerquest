// Whoever a building brings to town is there as soon as it's up, and an empty lot says what Tobin wants for it once you could get that.
const { chromium } = require('playwright');
const ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + JSON.stringify(x)}`);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 });
  await p.evaluate(() => { const s = GQ.G.save; s.name = 'T'; s.quests = { warren: 'done', workshop: 'done' }; s.clears = { warren: 1 }; s.unlocked = s.active = ['warrior']; s.upgrades = ['workshop']; s.gold = 0; s.supplies = {}; GQ.showTown ? GQ.showTown() : GQ.drawTown(); });
  // Walk into a lot from below or beside it, whichever has room.
  const lot = id => p.evaluate(async id => { const { D } = await import('/js/data.js'), { townWalkable } = await import('/js/town.js'), t = GQ.G.town, q = D.town.places.find(x => x.id === id);
    for (let x = q.x; x < q.x + q.w; x++) if (townWalkable(t, x, q.y + q.h)) { t.p = { x, y: q.y + q.h }; GQ.drawTown(); return 'ArrowUp'; } for (let y = q.y; y < q.y + q.h; y++) for (const [x, k] of [[q.x - 1, 'ArrowRight'], [q.x + q.w, 'ArrowLeft']]) if (townWalkable(t, x, y)) { t.p = { x, y }; GQ.drawTown(); return k; } return null; }, id);
  const says = async id => { const k = await lot(id); await p.keyboard.press(k); await p.waitForTimeout(150); return p.evaluate(() => GQ.G.town.say?.text || ''); };
  const early = await says('guildhall'); ok("no price while you've no way to get it", /coming soon/.test(early) && !/wants/.test(early), early);
  await p.evaluate(() => { GQ.G.save.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1 }; });
  const guild = await says('guildhall'); ok('the Guild Hall lot says what it takes', /Tobin wants 75 Heartwood, 50 Ore, 25 Scrap and 15 Planks\./i.test(guild), guild);
  const den = await says('den'); ok('and so does the shed', /Tobin.*He wants 50 Heartwood and 10 Planks\./i.test(den), den);
  const folk = () => p.evaluate(() => GQ.G.town.folk.map(f => f.name)); ok('no Wren yet', !(await folk()).includes('Wren'));
  await p.evaluate(async () => { const { D } = await import('/js/data.js'); GQ.G.save.supplies = { heartwood: 60, planks: 20 }; GQ.openPlace(D.town.places.find(x => x.id === 'carpenter')); });
  await p.evaluate(() => document.querySelector('[data-upbuy="den"]').click()); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  ok('Wren turns up as soon as the Card den does', (await folk()).includes('Wren'), await folk());
  ok('with a ! over her', await p.evaluate(() => { const t = GQ.G.town, w = t.folk.find(f => f.name === 'Wren'); return t.marks.some(m => m.m === '!' && Math.floor(m.x) === w.x && m.y === w.y); }));
  await p.screenshot({ path: `${process.env.S}/arrivals.png` });
  console.log('ERRORS', errs); await b.close();
})();
