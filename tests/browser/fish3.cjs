const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  const out = {};
  await p.evaluate(async () => { const s = GQ.G.save; s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1 }; s.quests = { warren: 'done', workshop: 'done' };
    s.upgrades = ['workshop', 'rod', 'reel', 'tackle', 'lure', 'tavern']; s.supplies = { thornberry: 5, fish: 30, veg: 10, eggs: 10, honey: 5, timber: 5, pepper: 10, mushroom: 10, crab: 10 }; s.gold = 100;
    const { D } = await import('./js/data.js'); D.fishing.wait = [0.3, 0.4]; GQ.showTown(); GQ.G.town.p = { x: 17, y: 12 }; GQ.drawTown(); });
  out.mods = await p.evaluate(async () => (await import('./js/fishing.js')).rodMods(GQ.G.save));
  // Bait: pick Thornberries in the cottage.
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'home')); }); await p.waitForTimeout(300);
  await p.evaluate(() => GQ.openCottage('fish')); await p.waitForTimeout(150); await p.click('[data-bait="thornberry"]'); await p.waitForTimeout(150);
  await p.screenshot({ path: process.env.S + '/fish3_tab.png' });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // Cast, wait for the dip, strike with Space.
  await p.evaluate(() => { GQ.G.town.p = { x: 17, y: 12 }; GQ.drawTown(); });
  await p.keyboard.press('ArrowDown');
  for (let i = 0; i < 40 && !(await p.evaluate(() => !!GQ.G.town.fishing?.bite)); i++) await p.waitForTimeout(50);
  await p.keyboard.press('Space'); await p.waitForTimeout(200);
  out.strike = await p.evaluate(() => ({ log: document.getElementById('log').innerText, berries: GQ.G.save.supplies.thornberry, creel: GQ.G.save.fish.creel.map(x => x.id) }));
  await p.keyboard.press('ArrowLeft');
  // Hilde's special.
  out.special = await p.evaluate(async () => { const c = await import('./js/cooking.js'), s = GQ.G.save; s.trips = 10; for (const k of 'fish veg eggs timber honey pepper mushroom crab flour bread heartwood thornberry snail firesalt pie ore scrap peat cinderstone'.split(' ')) s.supplies[k] = (s.supplies[k] || 0) + 50; const sp = c.special(s); s.fish.creel.push({ id: sp.rare, lb: 3, uid: 'a' }, { id: sp.rare, lb: 4, uid: 'b' }); return { ...sp, meal: c.specialMeal(s), why: c.whyNotSpecial(s) }; });
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'tavern')); }); await p.waitForTimeout(300);
  await p.screenshot({ path: process.env.S + '/fish3_tavern.png' });
  await p.click('[data-special]'); await p.waitForTimeout(200);
  out.ordered = await p.evaluate(async () => { const s = GQ.G.save, g = await import('./js/game.js'); return { meals: s.meals, creel: s.fish.creel.length, st: g.computeStats(s) && Object.fromEntries(['xpFind','goldFind','magicFind','crit','dodge','supplyFind'].map(k => [k, g.computeStats(s)[k]])) }; });
  // Next special: sell instead.
  out.sold = await p.evaluate(async () => { const c = await import('./js/cooking.js'), s = GQ.G.save; s.trips = 13; const sp = c.special(s); s.fish.creel.push({ id: sp.rare, lb: 3, uid: 'c' }); const g0 = s.gold; const got = c.sellSpecial(s); return { got, diff: s.gold - g0, again: c.sellSpecial(s) }; });
  // Trips: the special wears off without re-cooking.
  out.trips = await p.evaluate(async () => { const bm = await import('./js/buildings.js'), s = GQ.G.save; const l = []; for (let i = 0; i < 6; i++) l.push(...bm.townTrip(s)); return { l, meals: s.meals }; });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
