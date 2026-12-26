const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  await p.evaluate(() => { const s = GQ.G.save; s.name = 'T'; s.clears = { warren: 1, briarwood: 1, mine: 1 }; s.supplies = { scrap: 200, timber: 200, ore: 200, heartwood: 50, planks: 40, ingots: 40 }; s.gold = 5000; GQ.showTown(); });
  await p.waitForTimeout(300);
  const open = await p.evaluate(() => { GQ.G.town.p = { x: 28, y: 11 }; GQ.drawTown(); return true; });
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.querySelector('.card.place.ridge h2')?.textContent.includes('Ridge')), 'walking east opens the Old Ridge');
  await p.evaluate(() => document.querySelector('[data-rgtab=towers]').click()); await p.waitForTimeout(100);
  await p.evaluate(() => document.querySelector('[data-rgbuy=archer]').click()); await p.waitForTimeout(60);
  ok(await p.evaluate(() => !document.querySelector('[data-rgup="0"]') && /ridge levels opened by Greyvein/.test(document.querySelector('.card.place').innerText)), 'upgrades wait for the ridge levels Greyvein opens');
  await p.evaluate(() => document.querySelector('[data-rgtab=maps]').click()); await p.waitForTimeout(80);
  ok(await p.evaluate(() => !document.querySelector('[data-rgmap="lane:0"]') && !!document.querySelector('[data-rgbuymap="lane"]')), 'Sheep Lane has to be paid for first');
  await p.evaluate(() => document.querySelector('[data-rgbuymap="lane"]').click()); await p.waitForTimeout(80);
  ok(await p.evaluate(() => GQ.G.save.ridge.bought?.lane === true), 'paying opens Sheep Lane');
  await p.evaluate(() => document.querySelector('[data-rgtab=towers]').click()); await p.waitForTimeout(100);
  { const n = await p.evaluate(() => document.querySelectorAll('[data-rgpath]').length);
    await p.evaluate(() => [...document.querySelectorAll('[data-rgpath]')].find(b => !b.dataset.rgpath.endsWith(':'))?.click()); await p.waitForTimeout(150);
    const set = await p.evaluate(() => GQ.G.save.ridge.towers.some(c => c.path));
    console.log(n > 0 && set ? 'ok   path chips switch a tower\'s path' : 'FAIL path chips (' + n + ')'); }
  for (let i = 0; i < 5; i++) { await p.evaluate(() => document.querySelector('[data-rgbuy=archer]').click()); await p.waitForTimeout(60); }
  ok(await p.evaluate(() => GQ.G.save.ridge.towers.length === 6), 'bought six archer posts');
  await p.evaluate(() => document.querySelector('[data-rgup="0"]').click()); await p.waitForTimeout(80);
  ok(await p.evaluate(() => GQ.G.save.ridge.towers[0].lvl === 1), 'upgraded one copy');
  await p.evaluate(() => document.querySelector('[data-rgtab=maps]').click()); await p.waitForTimeout(80);
  await p.evaluate(() => document.querySelector('[data-rgmap="lane:0"]').click()); await p.waitForTimeout(80);
  const pads = await p.evaluate(() => [...document.querySelectorAll('[data-rgpad]')].map(e => e.dataset.rgpad));
  for (const [i, pad] of [0, 1, 2, 3, 4, 5].map(i => [i, pads[i]])) { await p.evaluate(i => document.querySelector(`[data-rgsel="${i}"]`).click(), i); await p.evaluate(k => document.querySelector(`[data-rgpad="${k}"]`).click(), pad); await p.waitForTimeout(60); }
  ok(await p.evaluate(() => document.querySelectorAll('.rc.pad img').length === 6), 'six towers on pads');
  await p.screenshot({ path: process.env.S + '/ridge_place.png' });
  await p.evaluate(() => document.querySelector('[data-rggo]').click()); await p.evaluate(() => document.querySelector('[data-rgfast]').click()); ok(await p.evaluate(() => document.querySelector('[data-rgfast]').textContent.includes('on')), 'fast button turns on'); await p.waitForTimeout(1500);
  { const wave = () => p.evaluate(() => document.getElementById('rgboard')?.innerHTML); // walk off in the middle of it and come back
    await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok(await p.evaluate(() => document.getElementById('modal').hidden), 'you can leave in the middle of a raid');
    await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'ridge')); });
    const was = await wave(); await p.waitForTimeout(1000); ok(was && was !== await wave(), 'and it carries on when you come back'); }
  await p.screenshot({ path: process.env.S + '/ridge_fight.png' });
  await p.waitForFunction(() => document.querySelector('[data-rgback]'), null, { timeout: 60000 });
  const st = await p.evaluate(() => document.getElementById('rgstatus').textContent.trim());
  console.log(st); ok(/Held|got into/.test(st), 'fight finished with a result');
  await p.screenshot({ path: process.env.S + '/ridge_done.png' });
  console.log('ERRORS', errs); await b.close(); process.exit(bad ? 1 : 0);
})();
