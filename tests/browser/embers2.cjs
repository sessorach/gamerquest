const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  const ev = (f, a) => p.evaluate(f, a);
  await ev(async () => { const gear = await import('/js/gear.js'); const s = GQ.G.save; Object.assign(s.quests, { warren: 'done', captain: 'done', embers: 'active' }); s.clears.briarwood = 1; s.name = 'T';
    s.equip.weapon = gear.makeItem(7, 'normal', 0, 'weapon'); s.stash = [gear.makeUnique('emberstaff', 7), gear.makeItem(7, 'magic', 0, 'offhand')]; });
  // Cottage: wear staff, then an offhand -> staff goes back to stash
  const r1 = await ev(async () => { const gear = await import('/js/gear.js'); const s = GQ.G.save, e = s.equip;
    const st = s.stash.shift(); s.stash.push(...gear.wear(e, st, 'weapon')); const a = { w: e.weapon.name, off: e.offhand?.name || null };
    const sh = s.stash.find(i => i.slot === 'offhand'); s.stash.splice(s.stash.indexOf(sh), 1); s.stash.push(...gear.wear(e, sh, 'offhand'));
    return { a, b: { w: e.weapon?.name || null, off: e.offhand?.name }, stash: s.stash.map(i => i.name), slotsStaff: gear.slotsFor(gear.makeUnique('emberstaff', 7)) }; });
  console.log('cottage swaps:', JSON.stringify(r1));
  // Kill the Abbot without the staff: not readied. Staff not owned now? it's in stash -> no staff on floor
  await ev(() => GQ.enterDungeon('mine')); await p.waitForTimeout(200);
  const r2 = await ev(async () => { const g = await import('/js/game.js'); const r = GQ.G.run; let floorStaff = [];
    while (r.floor < 4) { if (r.floor === r.questFloor.embers) floorStaff = r.items.filter(i => i.starts).length; r.p = { ...r.stairs }; g.interact(); }
    const boss = r.monsters.find(m => m.def.boss); r.monsters = [boss]; boss.hp = 1; boss.def.dodge = 0;
    for (const [dx, dy] of g.DIRS) if (g.walkable(boss.x - dx, boss.y - dy)) { r.p = { x: boss.x - dx, y: boss.y - dy }; g.move(dx, dy); break; }
    return { staffOnFloorWhileInStash: floorStaff, readied: r.readied, quest: GQ.G.save.quests.embers }; });
  console.log('no staff kill:', JSON.stringify(r2));
  // makeItem never rolls the staff
  console.log('random staffs in 3000 rolls:', await ev(async () => { const gear = await import('/js/gear.js'); let n = 0; for (let i = 0; i < 3000; i++) { const it = gear.makeItem(7, 'unique'); if (it.base === 'staff') n++; } return n; }));
  console.log('ERRORS', errs); await b.close();
})();
