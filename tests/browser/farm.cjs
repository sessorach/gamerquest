const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const out = {};
  await p.evaluate(() => { const s = GQ.G.save; s.clears = { warren: 2, briarwood: 2, mine: 1 }; s.quests = { warren: 'done', workshop: 'done' };
    s.upgrades = ['workshop', 'board', 'rod', 'hoe']; s.supplies = { timber: 80, scrap: 40, ore: 40, heartwood: 30 }; s.gold = 5000; GQ.showTown(); });
  // Build a plot, a scarecrow and a crab pot (the pot must touch the pond).
  out.build = await p.evaluate(async () => { const s = GQ.G.save, bm = await import('./js/buildings.js');
    return { plot: bm.build(s, 'plot', 5, 22), scare: bm.build(s, 'scarecrow', 6, 22), potFar: bm.whyNot(s, 5, 24, null, 'crabpot'), pot: bm.build(s, 'crabpot', 9, 21) }; });
  // Walk into the plot: the seed page.
  await p.evaluate(() => { GQ.showTown(); GQ.G.town.p = { x: 5, y: 23 }; GQ.drawTown(); });
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(400);
  out.page = await p.evaluate(() => ({ seeds: [...document.querySelectorAll('[data-sow]')].map(b => b.dataset.sow), title: document.querySelector('#place h2, .place h2')?.innerText }));
  await p.screenshot({ path: process.env.S + '/farm_plot.png' });
  await p.click('[data-sow="turnip"]'); await p.waitForTimeout(300);
  out.sown = await p.evaluate(() => GQ.G.save.buildings.find(b => b.id === 'plot').crop);
  // Floors cleared tick the clock.
  out.tick = await p.evaluate(async () => { const s = GQ.G.save, f = await import('./js/farm.js'); const lines = f.farmTick(s, 3, () => 0.1); const plot = s.buildings.find(b => b.id === 'plot'); return { lines, grown: plot.crop.grown, ripe: f.ripe(plot), clock: s.clock }; });
  out.tick2 = await p.evaluate(async () => { const s = GQ.G.save, f = await import('./js/farm.js'); const lines = f.farmTick(s, 8, () => 0.1); const plot = s.buildings.find(b => b.id === 'plot'), pot = s.buildings.find(b => b.id === 'crabpot'); return { lines, ripe: f.ripe(plot), held: pot.held, n: f.potCount(pot) }; });
  await p.evaluate(() => { GQ.showTown(); GQ.G.town.p = { x: 5, y: 21 }; GQ.drawTown(); });
  await p.waitForTimeout(200); await p.screenshot({ path: process.env.S + '/farm_ripe.png' });
  const v0 = await p.evaluate(() => GQ.G.save.supplies.veg || 0);
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(300);
  out.harvest = await p.evaluate(v0 => ({ veg: (GQ.G.save.supplies.veg || 0) - v0, crop: GQ.G.save.buildings.find(b => b.id === 'plot').crop || null, msg: document.getElementById('modal').innerText, again: document.activeElement?.dataset.sow }), v0); await p.keyboard.press('Enter'); await p.waitForTimeout(250); out.again = await p.evaluate(() => GQ.G.save.buildings.find(b => b.id === 'plot').crop); await p.evaluate(() => { GQ.G.save.buildings.find(b => b.id === 'plot').crop = null; });
  // Empty the pot by walking into it.
  await p.evaluate(() => { GQ.G.town.p = { x: 9, y: 22 }; GQ.drawTown(); });
  const f0 = await p.evaluate(() => GQ.G.save.supplies.fish || 0);
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300);
  out.pot = await p.evaluate(f0 => ({ fish: (GQ.G.save.supplies.fish || 0) - f0, crab: GQ.G.save.supplies.crab || 0, msg: document.getElementById('log').innerText }), f0);
  // Chore wheel: build it, sow again, run a real dungeon run end.
  await p.evaluate(() => { const s = GQ.G.save; s.upgrades.push('chorewheel', 'sellnormal'); });
  await p.evaluate(async () => { const s = GQ.G.save, f = await import('./js/farm.js'); f.sow(s, s.buildings.find(b => b.id === 'plot'), 'turnip'); f.farmTick(s, 7, () => 0.1); });
  // Cottage chore wheel furniture opens the chores page.
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace({ id: 'chores', name: 'Chore wheel', blurb: '' }); }); await p.waitForTimeout(300);
  out.chores = await p.evaluate(() => [...document.querySelectorAll('[data-chore]')].map(b => b.dataset.chore + ':' + b.dataset.v + (b.classList.contains('on') ? '*' : '')));
  await p.screenshot({ path: process.env.S + '/farm_chores.png' });
  await p.keyboard.press('Escape');
  out.chorerun = await p.evaluate(async () => { const s = GQ.G.save, f = await import('./js/farm.js'), gear = await import('./js/gear.js');
    const it = gear.makeItem(3, 'normal'); it.rarity = 'normal'; s.stash.push(it); const g0 = s.gold, v0 = s.supplies.veg;
    const lines = f.runChores(s, { bag: it ? [it] : [], charLevel: 10, price: gear.sellPrice, better: () => false });
    return { lines, gold: s.gold - g0, veg: s.supplies.veg - v0, replanted: !!s.buildings.find(b => b.id === 'plot').crop, stash: s.stash.length, hadItem: !!it }; });
  // Tavern room: walk in, Hilde inside.
  await p.evaluate(() => { const s = GQ.G.save; s.upgrades.push('tavern'); GQ.showTown(); });
  out.tavern = await p.evaluate(async () => { const { D } = await import('./js/data.js'); const pl = D.town.places.find(x => x.id === 'tavern'); GQ.G.town.p = { x: pl.door?.x ?? pl.x, y: (pl.door?.y ?? pl.y + pl.h) }; GQ.drawTown(); return pl.door || [pl.x, pl.y, pl.w, pl.h]; });
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(400);
  out.room = await p.evaluate(() => ({ room: GQ.G.town.room, folk: (GQ.G.town.folk || []).map(f => f.name), objs: (GQ.G.town.objs || []).map(o => o.name) }));
  await p.screenshot({ path: process.env.S + '/farm_tavern.png' });
  // Still replanting by hand? The page says there's a machine for it, once you can build one and until one's minding this plot.
  out.hint = await p.evaluate(async () => { const s = GQ.G.save, bm = await import('./js/buildings.js'), plot = s.buildings.find(b => b.id === 'plot'), seen = []; plot.crop = null; s.supplies = { timber: 90, planks: 90, ingots: 90 };
    const look = () => { GQ.openPlace({ id: 'plot', name: 'Crop Plot', uid: plot.uid, blurb: '' }); seen.push(/A Thresher next to it/.test(document.getElementById('modal').innerText)); };
    look(); s.clears.grove = 1; look(); const spot = [[-1, -1], [0, -1], [1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1]].map(([x, y]) => [plot.x + x, plot.y + y]).find(([x, y]) => !bm.whyNot(s, x, y, null, 'thresher'));
    for (let dir = 0; dir < 4 && !s.buildings.some(b => b.id === 'thresher'); dir++) if (bm.reachOf('thresher', ...spot, dir).pick.some(([x, y]) => x === plot.x && y === plot.y)) bm.build(s, 'thresher', ...spot, dir);
    look(); return seen; });
  console.log(out.hint.join() === 'false,true,false' ? 'ok' : 'FAIL', 'the plot page mentions the Thresher while it would help:', out.hint.join());
  console.log(/You pick the/.test(out.harvest.msg) && out.harvest.again === 'turnip' && out.again?.id === 'turnip' ? 'ok' : 'FAIL', 'picking a crop goes straight to planting, and Enter plants the same again');
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
