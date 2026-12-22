const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const out = {};
  await p.evaluate(async () => { const s = GQ.G.save; s.clears = { warren: 1, briarwood: 1, mine: 1 }; s.quests = { warren: 'done', workshop: 'done' }; s.upgrades = ['workshop', 'rod']; s.supplies = { timber: 60, scrap: 30, ore: 10 }; s.gold = 3000;
    const { D } = await import('./js/data.js'); D.fishing.wait = [0.1, 0.2]; D.fishing.baitWait = [0.1, 0.2]; GQ.showTown(); GQ.G.town.p = { x: 17, y: 12 }; GQ.drawTown(); });
  // Common fish -> Fish supply.
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); D.fishing.junk = 0; for (const c of Object.values(D.fishing.catches)) if (c.kind === 'rare') c.chance = 0; });
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(1500);
  out.common = await p.evaluate(() => ({ log: document.getElementById('log').innerText, fish: GQ.G.save.supplies.fish, gold: GQ.G.save.gold }));
  // Force rare fish.
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); for (const c of Object.values(D.fishing.catches)) if (c.kind === 'fish') c.chance = 0; else if (c.kind === 'rare') c.chance = 1; GQ.G.save.fish.got = ['stool', 'bait', 'wall']; GQ.G.save.fish.total = 30; });
  await p.keyboard.press('ArrowDown'); await p.waitForFunction(() => (GQ.G.save.fish?.creel?.length || 0) >= 2, null, { timeout: 40000 }); await p.waitForTimeout(300); // one to mount, one to sell
  await p.screenshot({ path: process.env.S + '/rare_town.png' });
  await p.keyboard.press('ArrowLeft');
  out.rare = await p.evaluate(() => ({ creel: GQ.G.save.fish.creel.length, log: document.getElementById('log').innerText.slice(0, 200) }));
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'home')); }); await p.waitForTimeout(300);
  await p.evaluate(() => GQ.openCottage('fish')); await p.waitForTimeout(200);
  await p.click('[data-fmount]'); await p.waitForTimeout(200);
  const g0 = await p.evaluate(() => GQ.G.save.gold); await p.click('[data-fsell]'); await p.waitForTimeout(200);
  out.wall = await p.evaluate(g0 => ({ wall: GQ.G.save.fish.wall.map(x => x.id), creel: GQ.G.save.fish.creel.length, sold: GQ.G.save.gold - g0 }), g0);
  out.wallFx = await p.evaluate(async () => (await import('./js/buildings.js')).townEffects(GQ.G.save).run);
  await p.screenshot({ path: process.env.S + '/creel.png', fullPage: false });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // Tavern: build it at Tobin's, then cook.
  await p.evaluate(() => { const s = GQ.G.save; s.upgrades.push('tavern', 'chorewheel', 'chorecook'); s.supplies.fish = 20; s.supplies.veg = 5; s.supplies.eggs = 6; GQ.showTown(); });
  out.hilde = await p.evaluate(() => GQ.G.town.folk.some(f => f.name === 'Hilde'));
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'tavern')); }); await p.waitForTimeout(300);
  await p.click('[data-cook="stew"]'); await p.waitForTimeout(200);
  await p.click('[data-mkeep="stew"]'); await p.waitForTimeout(100);
  out.cooked = await p.evaluate(async () => { const s = GQ.G.save, g = await import('./js/game.js'); return { meals: s.meals, keep: s.mealKeep, fish: s.supplies.fish, xpFind: g.computeStats(s).xpFind }; });
  out.full = await p.evaluate(() => document.querySelector('[data-cook="pie"]')?.title);
  await p.screenshot({ path: process.env.S + '/tavern.png' });
  // Trips home: runs go down, then Keep it coming re-cooks.
  out.trips = await p.evaluate(async () => { const s = GQ.G.save, bm = await import('./js/buildings.js'); const lines = []; for (let i = 0; i < 4; i++) lines.push(...bm.townTrip(s)); return { lines, meals: s.meals, fish: s.supplies.fish }; });
  // Food buildings.
  out.food = await p.evaluate(async () => { const s = GQ.G.save, bm = await import('./js/buildings.js'); const ok = [bm.build(s, 'patch', 5, 22), bm.build(s, 'hive', 6, 22), bm.build(s, 'coop', 9, 22)]; const v0 = s.supplies.veg || 0; const lines = []; for (let i = 0; i < 3; i++) lines.push(...bm.townTrip(s)); return { ok, veg: (s.supplies.veg || 0) - v0, honey: s.supplies.honey, eggs: s.supplies.eggs, lines: lines.filter(l => /made/.test(l)) }; });
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.evaluate(() => { GQ.showTown(); GQ.G.town.p = { x: 20, y: 13 }; GQ.drawTown(); }); await p.keyboard.press('KeyB'); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('[data-bldtab="make"]')?.click()); await p.waitForTimeout(200);
  await p.screenshot({ path: process.env.S + '/tavern_town.png' });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
