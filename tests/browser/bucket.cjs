// The loot bucket: locked until Tobin builds it; then it filters the stash and sells exactly what's showing.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(900);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  await p.evaluate(async () => { const g = await import('./js/gear.js'), h = (await import('./js/data.js')).D.town.places.find(x => x.id === 'home'), s = GQ.G.save;
    s.name = 'Tess'; s.upgrades = ['workshop', 'chest']; s.quests = { warren: 'done' }; s.clears = { warren: 1 }; s.gold = 0;
    for (let i = 0; i < 4; i++) s.stash.push(...[['normal', 'boots'], ['magic', 'ring'], ['rare', 'helmet']].map(([r, sl]) => Object.assign(g.makeItem(10, r, 0, sl), { rarity: r })));
    for (const sl of ['boots', 'ring', 'helmet']) s.equip[sl] = Object.assign(g.makeItem(10, 'rare', 0, sl), { rarity: 'rare' }); s.equip.ring2 = Object.assign(g.makeItem(10, 'rare', 0, 'ring'), { rarity: 'rare' });
    GQ.showTown(); GQ.G.town.p = { x: h.x + h.w, y: h.y }; GQ.drawTown(); });
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(300);
  const bump = async () => { await p.evaluate(() => { GQ.G.town.p = { x: 3, y: 5 }; GQ.drawTown(); }); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250); };
  const st = () => p.evaluate(() => ({ stash: GQ.G.save.stash.map(i => i.rarity), gold: GQ.G.save.gold, open: !document.getElementById('modal').hidden, title: document.querySelector('#modal h2')?.innerText }));
  await bump(); ok(await p.evaluate(() => /Tobin/.test(GQ.G.town.say?.text)) && !(await p.$('#sellarm')), 'locked: it says Tobin can build one');
  await p.evaluate(() => GQ.openCottage('gear')); await p.waitForTimeout(100);
  ok(!(await p.$('#sellarm')) && !(await p.$('[data-hsort]')) && !!(await p.$('.doll')) && /loot bucket/.test(await p.innerText('.hstash')), 'the gear stand has no bulk selling, and points at the bucket');
  await p.screenshot({ path: process.env.S + '/stand.png' });
  await p.keyboard.press('Escape'); await p.evaluate(() => { GQ.G.save.upgrades.push('shelves'); GQ.drawTown(); }); await p.waitForTimeout(150);
  await p.evaluate(() => { const t = GQ.G.town; if (t.room !== 'home') throw new Error('left the room'); });
  await bump(); ok(/Loot bucket/i.test((await st()).title) && !(await p.$('.doll')), 'built: it opens the bucket');
  await p.click('[data-hrarity="magic"]'); await p.waitForTimeout(80); ok((await p.$$('.sitem')).length === 4, 'the rarity filter');
  await p.click('.sitem'); await p.waitForTimeout(80); await p.click('[data-sellout]'); await p.waitForTimeout(80);
  ok(/3 items/.test(await p.innerText('.sellrow')) && /1 left out/.test(await p.innerText('.sellrow')), 'one left out');
  await p.screenshot({ path: process.env.S + '/bucket.png' });
  await p.click('#sellarm'); await p.click('[data-hrarity="all"]'); await p.waitForTimeout(80); ok(!(await p.$('#sellall')), 'changing a filter calls the sale off');
  await p.click('[data-hrarity="magic"]'); await p.click('#sellarm'); await p.click('#sellall'); await p.waitForTimeout(100);
  const a = await st(), n = r => a.stash.filter(x => x === r).length;
  ok(n('normal') === 4 && n('magic') === 1 && n('rare') === 4 && a.gold > 0, 'sold only what was showing: ' + JSON.stringify(a));
  // A piece that beats what's equipped is left out of the sale until you say otherwise.
  await p.evaluate(async () => { const g = await import('./js/gear.js'); GQ.G.save.stash.push(Object.assign(g.makeItem(25, 'rare', 0, 'boots'), { rarity: 'rare', name: 'Better Boots', uid: 'bb' })); GQ.openCottage('bucket'); }); await p.waitForTimeout(150);
  ok(/9 items/.test(await p.innerText('.sellrow')) && /Not selling 1 piece better than what you've got on/.test(await p.innerText('.sellrow')) && !!(await p.$('[data-hsel="bb"].out')), 'better gear is kept back'); await p.screenshot({ path: process.env.S + '/kept.png' });
  await p.evaluate(() => { const s = GQ.G.save; s.stash = s.stash.filter(i => i.uid !== 'bb'); GQ.openCottage('bucket'); }); await p.waitForTimeout(100);
  await p.dblclick('.sitem'); await p.waitForTimeout(400); ok(await p.evaluate(() => GQ.G.save.stash.length === 9), 'double-click in the bucket equips nothing');
  if (!(await p.$('[data-tostand]'))) { await p.click('.sitem'); await p.waitForTimeout(80); }
  await p.click('[data-tostand]'); await p.waitForTimeout(100); ok(!!(await p.$('.doll')) && !!(await p.$('.hstash [data-equip]')), 'the gear stand opens with that item ready to equip');
  console.log('ERRORS', errs); await b.close();
})();
