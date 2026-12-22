const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1100, height: 760 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  const fresh = async () => { await p.reload(); await p.waitForTimeout(800); await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200); };
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await fresh();
  await p.evaluate(async () => { const gear = await import('/js/gear.js'); const s = GQ.G.save; Object.assign(s.quests, { warren: 'done', captain: 'done' }); s.clears.warren = 1; s.clears.briarwood = 1; s.unlocked.push('warrior'); s.name = 'T'; s.readHelp = true; s.totalXp = 600;
    s.equip.offhand = gear.makeItem(7, 'magic', 0, 'offhand'); s.equip.weapon = gear.makeItem(7, 'normal', 0, 'weapon'); });
  const ev = (f, a) => p.evaluate(f, a);
  const goFloor = async f => { while (await ev(() => GQ.G.run.floor) < f) await ev(async () => { const g = await import('/js/game.js'); const r = GQ.G.run; r.p = { ...r.stairs }; g.interact(); }); };
  await ev(() => GQ.enterDungeon('mine')); await p.waitForTimeout(300);
  const qf = await ev(() => GQ.G.run.questFloor.embers); console.log('staff floor', qf);
  await goFloor(qf);
  const staff = await ev(() => { const r = GQ.G.run; const it = r.items.find(i => i.starts); return it && { x: it.x, y: it.y, name: it.gear.name }; });
  console.log('staff on floor:', staff);
  // step onto it from a neighbour
  await ev(async ({ x, y }) => { const g = await import('/js/game.js'); const r = GQ.G.run; r.monsters = []; for (const [dx, dy] of g.DIRS) { if (g.walkable(x - dx, y - dy)) { r.p = { x: x - dx, y: y - dy }; g.move(dx, dy); break; } } }, staff);
  console.log('quest:', await ev(() => GQ.G.save.quests.embers), 'bag:', await ev(() => GQ.G.run.bag.map(i => i.name)));
  // equip from bag: offhand should come off
  await ev(async () => { const g = await import('/js/game.js'); const it = GQ.G.run.bag.find(i => i.unique === 'emberstaff'); g.equipFromBag(it.uid, 'weapon'); });
  console.log('equip:', await ev(() => ({ w: GQ.G.save.equip.weapon?.name, off: GQ.G.save.equip.offhand?.name || null, bag: GQ.G.run.bag.map(i => i.name), fire: GQ.G.stats.fireHit, dmg: GQ.G.stats.dmg })));
  console.log('lines:', await ev(async () => (await import('/js/gear.js')).itemLines(GQ.G.save.equip.weapon)));
  // hit something: spawn burns?
  await goFloor(4);
  const res = await ev(async () => { const g = await import('/js/game.js'); const r = GQ.G.run; const boss = r.monsters.find(m => m.def.boss);
    r.monsters = [boss]; boss.hp = 1; boss.def.dodge = 0;
    for (const [dx, dy] of g.DIRS) if (g.walkable(boss.x - dx, boss.y - dy)) { r.p = { x: boss.x - dx, y: boss.y - dy }; g.move(dx, dy); break; }
    return { dead: !r.monsters.includes(boss) || boss.hp <= 0, readied: r.readied }; });
  console.log('abbot:', res);
  await ev(async () => { const g = await import('/js/game.js'); const r = GQ.G.run; r.p = { ...r.portal }; g.interact(); }); await p.waitForTimeout(1600); await ev(() => document.getElementById('home')?.click()); await p.waitForTimeout(400);
  console.log('home: quest', await ev(() => GQ.G.save.quests.embers), 'pyro in town:', await ev(() => GQ.G.town?.folk.map(f => f.name)), 'marks:', await ev(() => JSON.stringify(GQ.G.town?.marks)));
  await p.screenshot({ path: process.env.S + '/embers-town.png' });
  // hand in by walking into her
  await ev(async () => { const t = GQ.G.town; const f = t.folk.find(f => f.name === 'Hooded Pyromancer'); t.p = { x: f.x - 1, y: f.y }; });
  await ev(() => document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }))); await p.waitForTimeout(400);
  console.log('after hand-in:', await ev(() => ({ q: GQ.G.save.quests.embers, unlocked: GQ.G.save.unlocked, say: GQ.G.town.say?.text })));
  // Without the staff: a fresh quest-active run killing the abbot with a sword doesn't count
  await ev(async () => { const s = GQ.G.save; s.quests.embers2test = null; });
  console.log('ERRORS', errs); await b.close();
})();
