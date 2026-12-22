const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  const out = {};
  const key = async k => { await p.keyboard.press(k); await p.waitForTimeout(60); };
  const bump = async (x, y) => { await p.evaluate(([x, y]) => { GQ.G.town.p = { x: x + 1, y }; GQ.drawTown(); }, [x, y]); await key('ArrowLeft'); };
  const remake = () => p.evaluate(async () => { const t = await import('/js/town.js'); GQ.G.town = t.makeTown({ x: 10, y: 10 }, GQ.G.save); GQ.drawTown(); });
  await p.evaluate(() => { const s = GQ.G.save; s.name = 'Tess'; s.quests = { warren: 'done', workshop: 'done', jobboard: 'done', captain: 'done', greyvein: 'done' };
    s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1 }; s.upgrades = ['workshop', 'board']; s.supplies = { scrap: 50, timber: 50, ore: 50, heartwood: 80 }; });
  await remake();
  out.before = await p.evaluate(() => GQ.G.town.folk.map(f => f.name).filter(n => /Pyro|Warden|Wren/.test(n)));
  await bump(22, 5); out.forgeLot = await p.evaluate(() => GQ.G.town.say?.text);
  const crit0 = await p.evaluate(() => GQ.G.stats.burningPct || 0);
  await bump(6, 7);
  for (const id of ['forge', 'grove', 'den', 'guildhall']) { await p.evaluate(id => document.querySelector(`[data-upbuy="${id}"]`)?.click(), id); await p.waitForTimeout(80); }
  out.ups = await p.evaluate(() => GQ.G.save.upgrades.join(','));
  out.burning = [crit0, await p.evaluate(() => GQ.G.stats.burningPct)];
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  await remake();
  out.after = await p.evaluate(() => GQ.G.town.folk.map(f => f.name).filter(n => /Pyro|Warden|Wren/.test(n)));
  out.marks = await p.evaluate(() => GQ.G.town.marks.map(m => m.m + '@' + m.x + ',' + m.y).join(' '));
  await bump(22, 5); out.forgeSay = await p.evaluate(() => GQ.G.town.say?.text);
  await bump(13, 13); out.guild = await p.evaluate(() => !document.getElementById('modal').hidden && document.querySelector('.place h2')?.textContent);
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  // build mode: town proper refused, outskirts fine
  out.why = await p.evaluate(async () => { const b = await import('/js/buildings.js'); return [b.whyNot(GQ.G.save, 12, 3), b.whyNot(GQ.G.save, 35, 6)]; });
  out.built = await p.evaluate(async () => { const b = await import('/js/buildings.js'); return !!b.build(GQ.G.save, 'garden', 35, 6); });
  await remake(); await p.waitForTimeout(100);
  await p.screenshot({ path: `${S}/lots_town.png` });
  // old save: guild hall in the fields becomes the lot; a teacher's quest brings their building
  out.old = await p.evaluate(async () => { const sv = await import('/js/save.js'); const s = sv.newSave(); s.quests = { warren: 'done', wren: 'active', cinder: 'done' }; s.upgrades = ['workshop'];
    s.buildings = [{ uid: 1, id: 'guildhall', x: 5, y: 3 }, { uid: 2, id: 'garden', x: 12, y: 3 }];
    localStorage.setItem('gamerquest-slot-3', JSON.stringify(s)); const m = sv.loadSave(3); return { ups: m.upgrades.join(','), b: JSON.stringify(m.buildings) }; });
  out.fixed = await p.evaluate(async () => { const b = await import('/js/buildings.js'); const s = { buildings: [{ uid: 2, id: 'garden', x: 12, y: 3 }], upgrades: [] }; b.fixOverlaps(s); return s.buildings[0]; });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
