const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  const out = {};
  await p.evaluate(async () => { const gear = await import('./js/gear.js'), s = GQ.G.save; s.name = 'Tess';
    s.upgrades = ['workshop', 'rod', 'museum', 'chest', 'shelves']; s.clears = { warren: 1, briarwood: 1 }; s.quests = { warren: 'done', workshop: 'done' };
    for (let i = 0; i < 6; i++) s.stash.push(gear.makeUnique(i % 2 ? 'cleaver' : 'kindling', 5));
    s.potions = { health: 5, mana: 3, escape: 1 };
    s.fish = { total: 40, junk: 3, counts: { perch: 4, boot: 2, goldcarp: 1, roach: 1, mayor: 1 }, best: {}, got: ['stool', 'bait', 'wall'], wall: [{ id: 'goldcarp', lb: 5, uid: 'w' }], creel: [{ id: 'mayor', lb: 20, uid: 'm' }] };
    s.slain = { rat: 30, bat: 26, goblin: 4, chief: 3 }; s.supplies = { scrap: 80 };
    GQ.showTown(); const h = (await import('./js/data.js')).D.town.places.find(x => x.id === 'home'); GQ.G.town.p = { x: h.x + h.w, y: h.y }; GQ.drawTown(); });
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(300);
  out.inHome = await p.evaluate(() => ({ room: GQ.G.town.room, p: GQ.G.town.p, objs: GQ.G.town.objs.map(o => o.name + (o.ghost ? '(ghost)' : '')) }));
  await p.screenshot({ path: process.env.S + '/room_home.png' });
  // walk to the bucket (2,5) from the door (6,6): click it
  await p.evaluate(() => { GQ.G.town.p = { x: 3, y: 5 }; GQ.drawTown(); }); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(300);
  out.bucket = await p.evaluate(() => ({ page: !!document.querySelector('.place.home'), stash: !!document.querySelector('.place.home .hstash .sgrid, .place.home .hstash') }));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  out.backInRoom = await p.evaluate(() => GQ.G.town.room);
  await p.evaluate(() => { GQ.G.town.p = { x: 3, y: 2 }; GQ.drawTown(); }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300);
  out.mirror = await p.evaluate(() => !!document.querySelector('.solo #yname'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.evaluate(() => { GQ.G.town.p = { x: 7, y: 2 }; GQ.drawTown(); }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(200);
  out.rackGhost = await p.evaluate(() => GQ.G.town.say?.text);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  out.outside = await p.evaluate(() => ({ room: GQ.G.town.room || null, p: GQ.G.town.p }));
  // the museum
  await p.evaluate(async () => { const m = (await import('./js/data.js')).D.town.places.find(x => x.id === 'museum'); GQ.G.town.p = { x: m.x, y: m.y + 1 }; GQ.drawTown(); });
  out.museumMark = await p.evaluate(() => GQ.G.town.marks.some(k => k.m === '?'));
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300);
  out.inMuseum = await p.evaluate(() => ({ room: GQ.G.town.room, cases: GQ.G.town.cases.length, can: GQ.G.town.cases.filter(c => c.can).length, labels: GQ.G.town.labels.map(l => l.text) }));
  await p.screenshot({ path: process.env.S + '/room_museum0.png' });
  // donate the perch: walk into its case
  const perch = await p.evaluate(() => { const c = GQ.G.town.cases.find(c => c.id === 'perch'); GQ.G.town.p = { x: c.x, y: c.y - 1 }; GQ.drawTown(); return c; });
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(200);
  out.perch = await p.evaluate(() => ({ museum: GQ.G.save.museum?.fish, say: GQ.G.town.say?.text, done: GQ.G.town.cases.find(c => c.id === 'perch').done }));
  // the Mayor: rare, asks twice
  await p.evaluate(() => { const c = GQ.G.town.cases.find(c => c.id === 'mayor'); GQ.G.town.p = { x: c.x, y: c.y - 1 }; GQ.drawTown(); });
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(150);
  out.mayor1 = await p.evaluate(() => ({ say: GQ.G.town.say?.text, creel: GQ.G.save.fish.creel.length }));
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(150);
  out.mayor2 = await p.evaluate(() => ({ creel: GQ.G.save.fish.creel.length, done: GQ.G.save.museum.fish.includes('mayor') }));
  // donate everything else the page allows, then look again
  await p.evaluate(async () => { const M = await import('./js/museum.js'), s = GQ.G.save; for (const w of ['fish', 'junk', 'beasts']) M.donateAll(s, w); M.donate(s, 'relics', 'cleaver'); M.donate(s, 'curios', 'scrap'); GQ.drawTown(); });
  await p.evaluate(() => { GQ.G.town.p = { x: 13, y: 11 }; GQ.drawTown(); });
  await p.screenshot({ path: process.env.S + '/room_museum1.png' });
  // Ottilie opens the list
  await p.evaluate(() => { const f = GQ.G.town.folk[0]; GQ.G.town.p = { x: f.x, y: f.y + 1 }; GQ.drawTown(); }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300);
  out.ottilie = await p.evaluate(() => !!document.querySelector('.place.museum'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  // walk out of the door
  await p.evaluate(() => { GQ.G.town.p = { x: 13, y: 11 }; GQ.drawTown(); }); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(200);
  out.leftMuseum = await p.evaluate(() => GQ.G.town.room || null);
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
