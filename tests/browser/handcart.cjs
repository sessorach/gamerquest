// The Handcart's panel: what it loads, how much it leaves you, and the same choice from build mode. SHOTS=<dir> saves pictures.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 860 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  const shot = n => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#title [data-new]');
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town);
  await p.evaluate(async () => { const { D } = await import('./js/data.js'), s = GQ.G.save, ks = Object.keys(D.dungeons); s.name = 'T'; s.quests = { warren: 'done', workshop: 'done', pilgrim: 'done' }; s.clears = Object.fromEntries(ks.slice(0, ks.indexOf('bastion') + 1).map(k => [k, 2])); s.upgrades = ['workshop', 'hoe', 'waybastion'];
    s.supplies = { steel: 340, ingots: 80, timber: 40 }; s.buildings = [{ uid: 1, id: 'handcart', x: 6, y: 19 }, { uid: 2, id: 'fitter', x: 7, y: 19, dir: 1 }, { uid: 3, id: 'sawmill', x: 7, y: 20, dir: 1 }, { uid: 4, id: 'storehouse', x: 8, y: 19 }];
    GQ.showTown(); GQ.G.town.p = { x: 6, y: 20 }; GQ.drawTown(); });
  const text = () => p.evaluate(() => document.getElementById('modal').innerText);
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300); let t = await text(); await shot('cart');
  ok(/Loads the Fitter and the Sawmill from your supplies, up to 6 things a floor/.test(t), (t.match(/Loads.*/) || [t.slice(0, 100)])[0]);
  ok(/Steel you have 340, all of it for the Fitter/.test(t) && /Auto: keep 300, for the Causeway/.test(t), (t.match(/Steel.*/) || [''])[0]); ok(/Timber you have 40, all of it for the Sawmill/.test(t), (t.match(/Timber.*/) || [''])[0]); ok(/The Causeway needs what the Fitter and the Sawmill make too/.test(t), 'and why: the road needs Fittings and Planks');
  const y = () => p.evaluate(() => [...document.querySelectorAll('#modal select')].map(x => Math.round(x.getBoundingClientRect().top)).join()), y0 = await y();
  await p.selectOption('#modal select[data-k="steel"]', '100'); await p.waitForTimeout(150); t = await text();
  ok(/Steel you have 340, 240 to spare/.test(t) && await p.evaluate(() => GQ.G.save.buildings[0].keep.steel) === 100, 'a level of your own: ' + (t.match(/Steel.*/) || [''])[0]); ok(await y() === y0, 'and nothing moves');
  await p.evaluate(async () => { const f = await import('./js/farm.js'); window.L = f.farmTick(GQ.G.save, 8, () => 0.5); }); ok(await p.evaluate(() => /handcart loaded/.test(L.join(' ')) && GQ.G.save.supplies.timber < 40 && GQ.G.save.supplies.steel >= 100), 'it loads both, down to the level you set');
  // The workshop knows it's being fed.
  await p.keyboard.press('Escape'); await p.evaluate(() => { GQ.G.town.p = { x: 7, y: 18 }; GQ.drawTown(); }); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(300); t = await text(); ok(/Fitter/.test(t) && !/To keep it going/.test(t), 'no tip on a workshop that has one');
  await p.keyboard.press('Escape'); await p.evaluate(() => { const s = GQ.G.save; s.buildings = s.buildings.filter(x => x.id !== 'handcart'); GQ.G.town.p = { x: 7, y: 18 }; GQ.drawTown(); }); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(300); t = await text(); ok(/To keep it going through a long Idle: put a Handcart next to it/.test(t), 'and a tip on one that has not');
  // Build mode: it says what it would load where you're about to put it.
  await p.keyboard.press('Escape'); await p.evaluate(() => { const s = GQ.G.save; s.supplies = { planks: 50, tools: 20 }; GQ.showTown(); }); await p.keyboard.press('b'); await p.waitForTimeout(200); await p.evaluate(() => [...document.querySelectorAll('#bar [data-bldtab]')].find(x => x.dataset.bldtab === 'move').click()); await p.waitForTimeout(100);
  await p.evaluate(() => document.querySelector('#bar [data-bldsel="handcart"]').click()); await p.waitForTimeout(150); await p.evaluate(() => { GQ.G.town.build.at = { x: 6, y: 19 }; GQ.drawTown(); }); await p.waitForTimeout(150); await shot('cartbuild');
  t = await p.evaluate(() => document.getElementById('bar').innerText); ok(/Here it loads the Fitter and the Sawmill\./.test(t), (t.match(/Here it.*/) || [t.slice(0, 200)])[0]);
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
