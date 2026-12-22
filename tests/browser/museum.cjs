const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  const out = {};
  out.logic = await p.evaluate(async () => {
    const M = await import('./js/museum.js'), b = await import('./js/buildings.js'), gear = await import('./js/gear.js'), s = GQ.G.save;
    s.upgrades = ['workshop', 'rod', 'museum']; s.clears = { warren: 1 }; s.quests = { warren: 'done', workshop: 'done' };
    s.fish = { total: 5, junk: 1, counts: { perch: 2, boot: 1, goldcarp: 1 }, best: {}, wall: [], got: [], creel: [{ id: 'goldcarp', lb: 5, uid: 'x' }] };
    s.slain = { rat: 30, chief: 1, bat: 5 }; s.supplies = { scrap: 70, pepper: 3 };
    s.stash.push(gear.makeUnique('cleaver', 10));
    const sizes = Object.fromEntries(['fish', 'junk', 'beasts', 'relics', 'curios'].map(w => [w, M.progress(s, w)]));
    const r = {};
    r.sizes = sizes; r.any = M.anyToDonate(s);
    r.perch = !!M.donate(s, 'fish', 'perch'); r.perchAgain = M.donate(s, 'fish', 'perch'); r.roach = M.donate(s, 'fish', 'roach');
    r.rare = !!M.donate(s, 'fish', 'goldcarp'); r.creel = s.fish.creel.length;
    r.rat = !!M.donate(s, 'beasts', 'rat'); r.chief = M.donate(s, 'beasts', 'chief'); r.bat = M.donate(s, 'beasts', 'bat');
    r.cleaver = !!M.donate(s, 'relics', 'cleaver'); r.stashHasCleaver = s.stash.some(i => i.unique === 'cleaver');
    r.scrap = !!M.donate(s, 'curios', 'scrap'); r.scrapLeft = s.supplies.scrap; r.pepper = M.donate(s, 'curios', 'pepper');
    // half a wing: fake junk wing
    const junk = M.entries(s, 'junk'); for (const e of junk) s.fish.counts[e.id] = 1;
    const res = M.donateAll(s, 'junk'); r.junkAll = res.length; r.junkFull = res.some(x => x.full); r.fx = M.museumEffects(s); r.town = b.townEffects(s).run.goldFind;
    // complete everything
    for (const w of ['fish', 'beasts', 'relics', 'curios']) s.museum[w] = M.entries(s, w).map(e => e.id).slice(0, -1);
    const lastFish = M.entries(s, 'fish').find(e => !e.done); s.fish.counts[lastFish.id] = 1; if (lastFish.rare) s.fish.creel.push({ id: lastFish.id, lb: 1, uid: 'y' });
    for (const w of ['beasts', 'relics', 'curios']) s.museum[w] = M.entries(s, w).map(e => e.id);
    const fin = M.donate(s, 'fish', lastFish.id, 20); r.complete = M.complete(s); r.monocle = fin?.item?.name; r.allFx = M.museumEffects(s);
    return r;
  });
  // UI: walk into the curator
  await p.evaluate(async () => { const s = GQ.G.save; s.museum = {}; s.museumDone = false; s.fish.counts = { perch: 1, boot: 1 }; s.slain = { rat: 25, goblin: 3 };
    GQ.showTown(); const m = GQ.G.town.place.find(Boolean) && (await import('./js/data.js')).D.town.places.find(x => x.id === 'museum'); GQ.G.town.p = { x: m.x, y: m.y + 1 }; GQ.drawTown(); });
  out.mark = await p.evaluate(() => GQ.G.town.marks.some(m => m.m === '?'));
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300);
  await p.evaluate(() => { const f = GQ.G.town.folk.find(x => x.curator); GQ.G.town.p = { x: f.x, y: f.y + 1 }; GQ.drawTown(); });
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300);
  out.page = await p.evaluate(() => !!document.querySelector('.place.museum'));
  await p.screenshot({ path: process.env.S + '/museum_fish.png' });
  await p.click('[data-donate="fish:perch"]'); await p.waitForTimeout(150);
  await p.click('[data-mtab="beasts"]'); await p.waitForTimeout(150);
  await p.screenshot({ path: process.env.S + '/museum_beasts.png' });
  await p.click('[data-donate="beasts:rat"]'); await p.waitForTimeout(150);
  out.after = await p.evaluate(() => GQ.G.save.museum);
  // kills are counted in a run
  out.kill = await p.evaluate(async () => { const s = GQ.G.save; s.slain = {}; GQ.closePlace?.(); return 'ok'; });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
